import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {JSDOM,VirtualConsole} from 'jsdom';
import {buildRuntime,runtimeTranslationKeys} from '../tools/runtime.mjs';
import {guides} from '../tools/ui.mjs';

const html=Object.fromEntries(await Promise.all(['index','javascript'].map(async page=>[
  page,await fs.readFile(new URL(`../${page}.html`,import.meta.url),'utf8')
])));
function browser(t,page,{lang='uk',dictionary={},suffix=''}={}) {
  const errors=[];
  const console=new VirtualConsole();console.on('jsdomError',error=>errors.push(error.message));
  const dom=new JSDOM(html[page],{
    url:`file:///C:/lessons/${page}.html${suffix}`,runScripts:'outside-only',virtualConsole:console
  });
  const {window}=dom;
  window.SiteConfig={lang,dictionary};
  window.LessonStorage={getItem:()=>null,setItem:()=>{}};
  window.Math.random=()=>0;
  t.after(()=>{dom.window.close();assert.deepEqual(errors,[],'Browser script errors');});
  const source=[...window.document.querySelectorAll('script:not([src])')]
    .filter(script=>!script.type||script.type==='text/javascript')
    .map(script=>`(()=>{const localStorage={getItem(k){return k==='siteLanguage'?'uk':k==='siteLanguageChoiceVersion'?'2':window.LessonStorage.getItem(k)},setItem(k,v){if(!k.startsWith('siteLanguage'))window.LessonStorage.setItem(k,v)}};\n${script.textContent}\n})()`)
    .join('\n');
  return {window,document:window.document,source};
}
const pressEnter=(window,element)=>element.dispatchEvent(new window.KeyboardEvent('keydown',{key:'Enter',bubbles:true}));
async function eventually(predicate) {
  for(let attempt=0;attempt<50;attempt++) {
    if(predicate())return;
    await new Promise(resolve=>setTimeout(resolve,2));
  }
  assert.ok(predicate(),'Asynchronous demo did not settle');
}

test('ordinary guides ship no legacy renderer; JavaScript demos leave static cards intact',t=>{
  for(const page of Object.keys(guides)) {
    if(page!=='javascript')assert.equal(buildRuntime(page,'throw new Error("must not run")'),'',page);
  }
  const {window,document,source}=browser(t,'javascript');
  const cards=[...document.querySelectorAll('main article')];
  const content=document.querySelector('main').innerHTML;
  const runtime=buildRuntime('javascript',source);
  assert.ok(Buffer.byteLength(runtime)<5000,'Only interactive demo code should ship');
  assert.ok(Buffer.byteLength(runtime)<Buffer.byteLength(source)/4);
  window.eval(runtime);
  assert.equal(document.querySelector('main').innerHTML,content);
  assert.deepEqual([...document.querySelectorAll('main article')],cards);
});

test('JavaScript click, counter, todo, text and calculator demos retain their behavior offline',t=>{
  const dictionary={'Подія click спрацювала.':'The click event fired.','Поле порожнє.':'The field is empty.','Результат':'Result'};
  const {window,document,source}=browser(t,'javascript',{lang:'en',dictionary});
  window.eval(buildRuntime('javascript',source));
  const element=id=>document.getElementById(id);
  element('helloButton').click();assert.equal(element('helloOutput').textContent,'The click event fired.');
  element('incrementBtn').click();element('incrementBtn').click();element('decrementBtn').click();
  assert.equal(element('counterValue').textContent,'1');
  element('resetCounterBtn').click();element('decrementBtn').click();
  assert.equal(element('counterValue').textContent,'-1');
  element('resetCounterBtn').click();assert.equal(element('counterValue').textContent,'0');

  const initialItems=element('todoList').children.length;
  element('todoInput').value='   ';element('addTodoBtn').click();
  assert.equal(element('todoList').children.length,initialItems);
  element('todoInput').value='  <b>literal task</b>  ';element('addTodoBtn').click();
  assert.equal(element('todoList').lastElementChild.textContent,'<b>literal task</b>');
  assert.equal(element('todoList').lastElementChild.children.length,0);
  assert.equal(element('todoInput').value,'');assert.equal(document.activeElement,element('todoInput'));
  element('todoInput').value='second task';pressEnter(window,element('todoInput'));
  assert.equal(element('todoList').children.length,initialItems+2);
  assert.equal(element('todoList').lastElementChild.textContent,'second task');

  element('textInput').value='   ';element('changeTextBtn').click();
  assert.equal(element('changeTextOutput').textContent,'The field is empty.');
  element('textInput').value='  Подія click спрацювала.  ';element('changeTextBtn').click();
  assert.equal(element('changeTextOutput').textContent,'Подія click спрацювала.','User input must remain unchanged');
  element('calcA').value='-2.5';element('calcB').value='3.25';element('calcBtn').click();
  assert.equal(element('calcOutput').textContent,'Result: 0.75');
  element('calcA').value='';element('calcB').value='0';element('calcBtn').click();
  assert.equal(element('calcOutput').textContent,'Result: 0');
});

test('fetch demo uses only a local data URL, localizes its output and reports errors',async t=>{
  const dictionary={
    'Завантаження...':'Loading...','Локальний API':'Local API','Помилка':'Error',
    'fetch успішно прочитав JSON з локального data URL. Інтернет не потрібен.':'JSON loaded from a local data URL without internet.'
  };
  const {window,document,source}=browser(t,'javascript',{lang:'en',dictionary});
  let requested;
  let release;
  window.fetch=url=>{requested=url;return new Promise(resolve=>{release=resolve;});};
  window.eval(buildRuntime('javascript',source));
  const output=document.getElementById('fetchOutput');
  document.getElementById('fetchDemoBtn').click();
  assert.equal(output.textContent,'Loading...');
  assert.ok(requested.startsWith('data:application/json;charset=utf-8,'));
  release(await fetch(requested));
  await eventually(()=>output.textContent==='Local API: JSON loaded from a local data URL without internet.');
  window.fetch=async()=>{throw new Error('offline test');};
  document.getElementById('fetchDemoBtn').click();
  await eventually(()=>output.textContent==='Error: offline test');
});

test('homepage quiz still validates normalized answers and resets on course/next changes',t=>{
  const {window,document,source}=browser(t,'index');
  window.eval(buildRuntime('index',source));
  const element=id=>document.getElementById(id);
  assert.equal(element('quiz-question').textContent,'Який тег створює найбільший заголовок?');
  assert.equal(element('donation-button-wrap').hidden,true);
  element('quiz-answer').value='no';element('quiz-check').click();
  assert.ok(element('quiz-result').classList.contains('error'));
  assert.equal(element('donation-button-wrap').hidden,true);
  element('quiz-answer').value='  `<H1>`;  ';pressEnter(window,element('quiz-answer'));
  assert.ok(element('quiz-result').classList.contains('success'));
  assert.equal(element('donation-button-wrap').hidden,false);
  element('quiz-next').click();
  assert.equal(element('quiz-answer').value,'');assert.equal(element('quiz-result').textContent,'');
  assert.equal(element('donation-button-wrap').hidden,true);
  element('quiz-course').value='python';element('quiz-course').dispatchEvent(new window.Event('change'));
  assert.equal(element('quiz-question').textContent,'Яке ключове слово створює функцію в Python?');
  element('quiz-answer').value='def';element('quiz-check').click();
  assert.equal(element('donation-button-wrap').hidden,false);
});

test('quiz uses the page locale, including translated questions for Indonesian/Japanese',t=>{
  const expected={uk:'Правильно.',en:'Correct.',ru:'Правильно.',id:'Benar.',ja:'正解です。'};
  for(const [lang,prefix] of Object.entries(expected)) {
    const dictionary={'Який тег створює найбільший заголовок?':`Localized question (${lang})`};
    const {window,document,source}=browser(t,'index',{lang,dictionary,suffix:'?lang=uk'});
    window.eval(buildRuntime('index',source));
    assert.equal(document.getElementById('quiz-question').textContent,`Localized question (${lang})`);
    document.getElementById('quiz-answer').value='h1';document.getElementById('quiz-check').click();
    assert.ok(document.getElementById('quiz-result').textContent.startsWith(prefix),lang);
  }
});

test('quiz source edits fail clearly instead of silently removing or breaking handlers',t=>{
  const {source}=browser(t,'index');
  assert.throws(()=>buildRuntime('index',source.replace('const lang = supported.includes(requested)','const lang = "uk"')),/Homepage quiz source changed/);
  assert.throws(()=>buildRuntime('index',source+'\nconst lang = supported.includes(requested)'),/Homepage quiz source changed/);
  assert.throws(()=>buildRuntime('index',source.replace('questionText.textContent = currentQuestion.q[lang]','questionText.innerText = currentQuestion.q[lang]')),/Homepage quiz source changed/);
});

test('runtime translation keys contain only seven demo strings or the 57 complete quiz questions',t=>{
  const expectedDemoKeys=[
    'Подія click спрацювала.','Поле порожнє.','Результат','Завантаження...','Локальний API',
    'fetch успішно прочитав JSON з локального data URL. Інтернет не потрібен.','Помилка'
  ];
  assert.deepEqual(runtimeTranslationKeys('javascript',buildRuntime('javascript','')),expectedDemoKeys);
  for(const page of Object.keys(guides)) {
    if(page!=='javascript')assert.deepEqual(runtimeTranslationKeys(page,''),[],page);
  }
  const {window,document,source}=browser(t,'index');
  const runtime=buildRuntime('index',source);
  const keys=runtimeTranslationKeys('index',runtime);
  // C and C++ share the address-of question: 57 entries need 56 dictionary keys.
  assert.equal(keys.length,56);assert.equal(new Set(keys).size,56);
  for(const generic of ['HTML','CSS','const','Текст','Помилка','Який','Правильно.'])assert.ok(!keys.includes(generic),generic);
  // Compare extraction against every question actually rendered by the original
  // quiz handlers, rather than duplicating their object parser in this test.
  window.eval(runtime);
  const observed=new Set();
  let questionCount=0;
  const select=document.getElementById('quiz-course');
  for(const option of select.options) {
    select.value=option.value;
    for(const position of [0.1,0.5,0.9]) {
      window.Math.random=()=>position;
      select.dispatchEvent(new window.Event('change'));
      observed.add(document.getElementById('quiz-question').textContent);
      questionCount++;
    }
  }
  assert.equal(questionCount,57);
  assert.deepEqual([...observed].sort(),keys.slice().sort());
});

test('question key extraction rejects missing, ambiguous or changed question-bank structure',t=>{
  const {source}=browser(t,'index');
  const runtime=buildRuntime('index',source);
  assert.throws(()=>runtimeTranslationKeys('index',runtime.replace('const questions = ','const renamedQuestions = ')),/question bank changed/);
  assert.throws(()=>runtimeTranslationKeys('index',runtime+'\nconst questions = {}'),/question bank changed/);
  assert.throws(()=>runtimeTranslationKeys('index',runtime.replace('const courseSelect = ','const renamedCourseSelect = ')),/question bank changed/);
  assert.throws(()=>runtimeTranslationKeys('index',runtime.replace('uk: "Який тег створює найбільший заголовок?"','uk: 42')),/expected q.uk and answers/);
  assert.throws(()=>runtimeTranslationKeys('index',runtime.replace('html: [','html: undefined, ignored: [')),/expected questions for html/);
});
