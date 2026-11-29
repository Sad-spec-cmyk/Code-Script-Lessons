import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {curriculum} from './curriculum.mjs';

export async function checkSeo(directory='dist') {
  const root=path.resolve(directory);
  const manifest=JSON.parse(await fs.readFile(path.join(root,'build-manifest.json'),'utf8'));
  const documents=new Map();const titles=new Set(),descriptions=new Set();
  const errors=[];let localLinks=0,codeExamples=0;
  const check=(condition,message)=>{if(!condition)errors.push(message);};
  for(const page of manifest.pages) {
    const html=await fs.readFile(path.join(root,page.file),'utf8');
    const dom=new JSDOM(html,{url:page.url});const doc=dom.window.document;
    const title=doc.title;const description=doc.querySelector('meta[name="description"]')?.content;
    check(!titles.has(title),`Duplicate title: ${page.file}`);titles.add(title);
    check(description && !descriptions.has(description),`Missing or duplicate description: ${page.file}`);descriptions.add(description);
    check(doc.querySelectorAll('h1').length===1,`Expected one H1: ${page.file}`);
    check(doc.documentElement.lang===page.lang,`Wrong document language: ${page.file}`);
    check(doc.querySelectorAll('link[rel="canonical"]').length===1,`Expected one canonical: ${page.file}`);
    check(doc.querySelector('link[rel="canonical"]')?.href===page.url,`Wrong canonical: ${page.file}`);
    check(!new URL(page.url).search&&!new URL(page.url).hash,`Parameters in canonical: ${page.file}`);
    check(doc.querySelectorAll('meta[property="og:title"]').length===1,`Duplicate social tags: ${page.file}`);
    const robots=doc.querySelector('meta[name="robots"]')?.content||'';
    check(manifest.indexable?!robots.includes('noindex'):robots.includes('noindex'),`Wrong indexing policy: ${page.file}`);
    check(doc.querySelectorAll('link[hreflang]').length===6,`Incomplete language alternatives: ${page.file}`);
    const schema=JSON.parse(doc.querySelector('script[type="application/ld+json"]')?.textContent||'null');
    check(schema?.['@graph']?.[1]?.url===page.url,`Wrong structured URL: ${page.file}`);
    if(page.lesson) {
      const source=curriculum[page.page].find(l=>l.id===page.lesson);
      check(doc.querySelector('main pre code')?.textContent===source.code,`Example changed: ${page.file}`);codeExamples++;
      check(doc.querySelectorAll('.acceptance-criteria li').length===3,`Missing task criteria: ${page.file}`);
      check(doc.querySelector('nav[aria-label] [aria-current="page"]')?.textContent,`No visible breadcrumbs: ${page.file}`);
      check(!doc.querySelector('script[src*="runtime-"]'),`Parent guide runtime on a lesson: ${page.file}`);
    }
    const alternates=[...doc.querySelectorAll('link[hreflang]')].map(a=>({lang:a.hreflang,url:a.href}));
    const ids=new Set([...doc.querySelectorAll('[id]')].map(el=>el.id));
    check(ids.size===doc.querySelectorAll('[id]').length,`Duplicate element IDs: ${page.file}`);
    const links=[];
    for(const el of doc.querySelectorAll('a[href],script[src],link[rel="stylesheet"],img[src]')) {
      const raw=el.getAttribute('href')||el.getAttribute('src');
      if(!raw || /^(mailto:|tel:|data:)/.test(raw))continue;
      const target=new URL(raw,page.url);if(target.origin!==manifest.origin)continue;
      links.push({url:target.href,anchor:el.tagName==='A'});localLinks++;
      const name=decodeURIComponent(target.pathname.slice(1))+(target.pathname.endsWith('/')?'index.html':'');
      try{await fs.access(path.join(root,name));}catch{errors.push(`Broken local link in ${page.file}: ${raw}`);}
      if(el.tagName==='IMG') {
        check(el.hasAttribute('width')&&el.hasAttribute('height'),`Unreserved image dimensions: ${page.file}: ${raw}`);
        for(const candidate of (el.getAttribute('srcset')||'').split(',').filter(Boolean)) {
          const image=new URL(candidate.trim().split(/\s+/)[0],page.url);
          try{await fs.access(path.join(root,decodeURIComponent(image.pathname.slice(1))));}catch{errors.push(`Broken responsive image: ${page.file}`);}
        }
      }
    }
    documents.set(page.url,{page,alternates,ids,links});dom.window.close();
  }
  const incoming=new Map([...documents.keys()].map(url=>[url,0]));
  for(const [url,entry] of documents) {
    for(const alternate of entry.alternates) {
      const target=documents.get(alternate.url);
      check(Boolean(target),`Noncanonical language alternative: ${url} → ${alternate.url}`);
      if(target)check(target.alternates.some(a=>a.lang===entry.page.lang&&a.url===url),`Nonreciprocal language alternative: ${url}`);
    }
    for(const link of entry.links.filter(link=>link.anchor)) {
      const parsed=new URL(link.url);const hash=decodeURIComponent(parsed.hash.slice(1));parsed.hash='';parsed.search='';
      const target=documents.get(parsed.href);
      if(target) {
        if(parsed.href!==url)incoming.set(parsed.href,incoming.get(parsed.href)+1);
        if(hash && hash!=='practice')check(target.ids.has(hash),`Broken topic anchor: ${url} → ${link.url}`);
      }
    }
  }
  for(const [url,count] of incoming)check(count>0,`Orphan page: ${url}`);
  const sitemap=new JSDOM(await fs.readFile(path.join(root,'sitemap.xml'),'utf8'),{contentType:'application/xml'});
  const listed=[...sitemap.window.document.querySelectorAll('loc')].map(el=>el.textContent);
  check(listed.length===(manifest.indexable?manifest.pages.length:0),'Wrong sitemap page count');
  check(new Set(listed).size===listed.length,'Duplicate sitemap entries');
  for(const url of listed)check(documents.has(url),`Invalid sitemap URL: ${url}`);
  sitemap.window.close();
  const robots=await fs.readFile(path.join(root,'robots.txt'),'utf8');
  check(!/Disallow:\s*\/\s*$/m.test(robots),'Robots blocks content from being crawled');
  check(!manifest.indexable||robots.includes(`Sitemap: ${manifest.origin}/sitemap.xml`),'Robots does not reference the sitemap');
  const headers=await fs.readFile(path.join(root,'_headers'),'utf8');
  check(manifest.indexable?!headers.includes('X-Robots-Tag: noindex'):headers.includes('X-Robots-Tag: noindex'),'Wrong header indexing policy');
  const redirects=await fs.readFile(path.join(root,'_redirects'),'utf8');
  check(!/^\/\*\s+\/index\.html\s+200/m.test(redirects),'Soft-404 catch-all rewrite');
  const notFound=new JSDOM(await fs.readFile(path.join(root,'404.html'),'utf8'));
  check(notFound.window.document.querySelector('meta[name="robots"]')?.content==='noindex','404 page is indexable');notFound.window.close();
  assert.deepEqual(errors,[],errors.join('\n'));
  return {pages:manifest.pages.length,lessonPages:codeExamples,localLinks,indexable:manifest.indexable,uniqueTitles:titles.size,uniqueDescriptions:descriptions.size,errors:0};
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  const report=await checkSeo(process.argv[2]);
  await fs.mkdir('.qa',{recursive:true});await fs.writeFile('.qa/seo-report.json',JSON.stringify(report,null,2));
  console.log(JSON.stringify(report,null,2));
}
