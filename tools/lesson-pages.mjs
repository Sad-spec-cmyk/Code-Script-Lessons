import path from 'node:path';
import {guides,locales} from './ui.mjs';
import {applySeo,fileRoute,route,relativeUrl,seoUi} from './seo.mjs';
import {installInitialState} from './initial-state.mjs';

function append(parent,tag,attrs={},text) {
  const el=parent.ownerDocument.createElement(tag);
  for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
  if(text!==undefined)el.textContent=text;parent.append(el);return el;
}
export function makeLessonPage(source,{page,lang,origin,copy,lesson,lessons,config,indexable}) {
  const doc=source.cloneNode(true);
  doc.documentElement.dataset.lessonLevel=lesson.level;
  const from=fileRoute(page,lang,lesson.id);
  const prefix='../'.repeat(path.posix.dirname(from).split('/').length);
  const guide=relativeUrl(from,fileRoute(page,lang));
  const home=relativeUrl(from,fileRoute('index',lang));
  const wording=seoUi[lang];
  const module=doc.getElementById(lesson.level).cloneNode(true);
  module.querySelector('.section-header h2').textContent=copy.lessonContent;
  module.querySelector('.curriculum-lesson > h3')?.remove();
  for(const heading of module.querySelectorAll('.curriculum-lesson h4')) {
    const replacement=doc.createElement('h3');
    for(const attribute of heading.attributes)replacement.setAttribute(attribute.name,attribute.value);
    replacement.classList.add('lesson-subheading');replacement.textContent=heading.textContent;heading.replaceWith(replacement);
  }
  doc.querySelectorAll('script,.learning-tools').forEach(el=>el.remove());
  // Rebase existing resources before replacing the parent guide's content.
  for(const el of doc.querySelectorAll('[href],[src]')) {
    const attr=el.hasAttribute('href')?'href':'src';const raw=el.getAttribute(attr);
    if(raw.startsWith('#')||/^[a-z]+:/i.test(raw))continue;
    const target=new URL(raw,'https://local/'+fileRoute(page,lang));
    el.setAttribute(attr,relativeUrl(from,decodeURI(target.pathname.slice(1)))+target.search+target.hash);
  }
  const main=doc.querySelector('main');const hero=doc.querySelector('.hero');
  const heroInsideMain=main.contains(hero);
  const innerLayout=heroInsideMain?main.querySelector('.layout'):null;
  if(innerLayout?.querySelector('.content')) {
    innerLayout.querySelector('.content').replaceChildren(module);main.replaceChildren(hero,innerLayout);
  } else main.replaceChildren(...(heroInsideMain?[hero,module]:[module]));
  hero.replaceChildren();
  const breadcrumb=append(hero,'nav',{class:'learning-row','aria-label':wording.breadcrumb});
  append(breadcrumb,'a',{href:home},wording.home);append(breadcrumb,'span',{'aria-hidden':'true'},'›');
  append(breadcrumb,'a',{href:guide},guides[page]);append(breadcrumb,'span',{'aria-hidden':'true'},'›');
  append(breadcrumb,'span',{'aria-current':'page'},lesson.text.title);
  append(hero,'h1',{},`${guides[page]}: ${lesson.text.title}`);
  append(hero,'p',{},`${copy[lesson.level]} · ${lesson.text.prerequisites}`);
  const ordered=[...lessons].sort((a,b)=>['beginner','intermediate','professional'].indexOf(a.level)-['beginner','intermediate','professional'].indexOf(b.level));
  const sidebar=doc.querySelector('.sidebar');
  if(sidebar){sidebar.replaceChildren();append(sidebar,'p',{class:'sidebar-title'},wording.related);append(sidebar,'a',{href:guide},`${guides[page]} — ${wording.guide}`);
    for(const other of ordered)append(sidebar,'a',{href:relativeUrl(from,fileRoute(page,lang,other.id)),...(other.id===lesson.id?{'aria-current':'page'}:{})},other.text.title);
    append(sidebar,'a',{href:`${guide}?level=${lesson.level}&task=${lesson.id}#practice`},wording.practice);
  }
  const position=ordered.findIndex(item=>item.id===lesson.id);
  const pagination=append(module,'nav',{class:'lesson-pagination','aria-label':copy.route});
  if(position>0)append(pagination,'a',{href:relativeUrl(from,fileRoute(page,lang,ordered[position-1].id)),rel:'prev'},`${copy.previous}: ${ordered[position-1].text.title}`);
  if(position<ordered.length-1)append(pagination,'a',{href:relativeUrl(from,fileRoute(page,lang,ordered[position+1].id)),rel:'next'},`${copy.next}: ${ordered[position+1].text.title}`);
  else append(pagination,'a',{href:guide},copy.finish);
  for(const link of doc.querySelectorAll('header a[href^="#"]'))link.setAttribute('href',guide+(link.hash==='#home'?'':link.hash));
  for(const link of module.querySelectorAll('[data-select-level]')) {
    link.setAttribute('href',`${guide}?level=${lesson.level}&task=${lesson.id}#practice`);link.removeAttribute('data-select-level');
  }
  const localeUrls=Object.fromEntries(locales.map(locale=>[locale,relativeUrl(from,fileRoute(page,locale,lesson.id))]));
  for(const link of doc.querySelectorAll('.language-picker > a'))link.setAttribute('href',localeUrls[link.hreflang]);
  doc.querySelector('.language-menu input[name="u"]').value=origin+route(page,lang,lesson.id);
  const title=`${guides[page]}: ${lesson.text.title}`;
  const description=lesson.text.task;
  const url=applySeo(doc,{origin,page,lang,title,description,lesson,indexable});
  const nextConfig={...config,kind:'lesson',lessonId:lesson.id,lessonLevel:lesson.level,prefix,localeUrls,dictionary:{},curriculum:[]};
  installInitialState(doc);
  append(doc.body,'script',{},`window.SiteConfig=${JSON.stringify(nextConfig).replace(/</g,'\\u003c')};`);
  append(doc.body,'script',{src:prefix+'assets/boot.js',defer:''});
  append(doc.body,'script',{src:prefix+'assets/site.js',defer:''});
  append(doc.body,'script',{src:prefix+'assets/motion.js',defer:''});
  return {file:from,url,html:'<!DOCTYPE html>\n'+doc.documentElement.outerHTML};
}

export function summarizeModules(doc,{page,lang,lessons,copy}) {
  for(const lesson of lessons) {
    const article=doc.getElementById(`${lesson.level}-${lesson.id}`);
    const heading=article.querySelector('h3').cloneNode(true);
    article.dataset.search=[lesson.text.title,lesson.text.task,...lesson.text.criteria,lesson.code].join(' ');
    article.replaceChildren(heading);
    append(article,'p',{},lesson.text.explanation);
    append(article,'p',{},`${copy.prerequisites}: ${lesson.text.prerequisites}`);
    append(append(article,'p'),'a',{class:'learning-button',href:`lessons/${page}/${lesson.id}.html`},`${seoUi[lang].read}: ${lesson.text.title}`);
    append(append(article,'p'),'a',{href:`?level=${lesson.level}&task=${lesson.id}#practice`},`${copy.practice}: ${copy[lesson.level]}`);
  }
}
