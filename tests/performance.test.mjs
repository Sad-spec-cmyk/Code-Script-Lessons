import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {JSDOM} from 'jsdom';
import {buildPractice} from '../tools/practice-bundle.mjs';
import {installInitialState} from '../tools/initial-state.mjs';

test('first-paint state resolves saved, query and direct lesson anchors without storage failures',()=>{
  for(const [query,saved,expected] of [['','professional','professional'],['?level=beginner','professional','beginner'],['?level=professional#topic-1','professional','beginner'],['?level=unknown',null,'all']]){
    const dom=new JSDOM('<html><head></head><body><main><section data-level="beginner"><article id="topic-1"></article></section></main></body></html>',{url:'https://example.test/python.html'+query,runScripts:'outside-only'});
    if(saved)dom.window.localStorage.setItem('lessons:level:v1',saved);
    else Object.defineProperty(dom.window,'localStorage',{get(){throw new Error('Storage disabled');}});
    installInitialState(dom.window.document);
    dom.window.eval(dom.window.document.querySelector('script').textContent);
    assert.equal(dom.window.document.documentElement.dataset.learningLevel,expected);
    dom.window.close();
  }
});

test('production documents avoid advertising, blocking addon CSS and eager offscreen images',async()=>{
  const manifest=JSON.parse(await fs.readFile('dist/build-manifest.json','utf8'));
  for(const {file,page,lesson} of manifest.pages){
    const html=await fs.readFile(`dist/${file}`,'utf8');
    assert.doesNotMatch(html,/googlesyndication|adsbygoogle|ca-pub-/i,file);
    const dom=new JSDOM(html);const doc=dom.window.document;
    assert.equal(doc.querySelectorAll('link[rel="stylesheet"]').length,0,file);
    assert.ok(doc.querySelector('style[data-enhancements]'),file);
    assert.ok(doc.querySelector('script[data-initial-state]'),file);
    if(page!=='index'&&page!=='javascript')assert.ok(!doc.querySelector('script[src*="runtime-"]'),file);
    if(page==='index')for(const image of doc.querySelectorAll('.language-visual img')){
      assert.equal(image.getAttribute('loading'),'lazy',file);
      assert.equal(image.getAttribute('decoding'),'async',file);
      assert.ok(Number(image.getAttribute('width'))>0&&Number(image.getAttribute('height'))>0,file);
    }
    const favicon=doc.querySelector('link[rel~="icon"]');
    if(favicon?.getAttribute('type')==='image/png')assert.match(favicon.getAttribute('href'),/favicon-32-/);
    if(!lesson&&page!=='index')assert.ok(doc.querySelector(`script[src$="practice-${page}.js"]`),file);
    dom.window.close();
  }
});

test('practice bundles contain only the current guide and keep original draft order',async()=>{
  const source=await fs.readFile('practice.js','utf8');
  const python=buildPractice('python',source);
  assert.ok(Buffer.byteLength(python)<30000);
  assert.match(python,/const tasks = \{"python":/);
  assert.ok(!python.includes('const tasks = {\n    html:'));
  assert.equal(buildPractice('index',source),'');
  assert.throws(()=>buildPractice('missing',source),/Missing practice/);
  assert.throws(()=>buildPractice('python','const changed = {};'),/declaration changed/);
});
