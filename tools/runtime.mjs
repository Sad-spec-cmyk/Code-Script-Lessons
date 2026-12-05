// Static pages already contain the lesson cards. Ship only their real demos;
// source renderers remain available to the build, never to the browser.
function javascriptDemos() {
  'use strict';
  const element=id=>document.getElementById(id);
  const translate=value=>window.SiteConfig?.dictionary?.[value.normalize('NFKC').replace(/\s+/g,' ').trim()] || value;

  element('helloButton').addEventListener('click',()=>{
    element('helloOutput').textContent=translate('Подія click спрацювала.');
  });
  let counter=0;
  const setCounter=value=>{counter=value;element('counterValue').textContent=counter;};
  element('incrementBtn').addEventListener('click',()=>setCounter(counter+1));
  element('decrementBtn').addEventListener('click',()=>setCounter(counter-1));
  element('resetCounterBtn').addEventListener('click',()=>setCounter(0));

  element('addTodoBtn').addEventListener('click',()=>{
    const input=element('todoInput');
    const text=input.value.trim();
    if(!text)return;
    const item=document.createElement('li');
    item.textContent=text;
    element('todoList').appendChild(item);
    input.value='';input.focus();
  });
  element('todoInput').addEventListener('keydown',event=>{
    if(event.key==='Enter')element('addTodoBtn').click();
  });
  element('changeTextBtn').addEventListener('click',()=>{
    element('changeTextOutput').textContent=element('textInput').value.trim() || translate('Поле порожнє.');
  });
  element('calcBtn').addEventListener('click',()=>{
    const total=Number(element('calcA').value)+Number(element('calcB').value);
    element('calcOutput').textContent=translate('Результат')+': '+total;
  });
  element('fetchDemoBtn').addEventListener('click',async()=>{
    const output=element('fetchOutput');
    output.textContent=translate('Завантаження...');
    try {
      const data={title:'Локальний API',message:'fetch успішно прочитав JSON з локального data URL. Інтернет не потрібен.'};
      const response=await fetch('data:application/json;charset=utf-8,'+encodeURIComponent(JSON.stringify(data)));
      const result=await response.json();
      output.textContent=translate(result.title)+': '+translate(result.message);
    } catch(error) {
      output.textContent=translate('Помилка')+': '+error.message;
    }
  });
}

function replaceOnce(source,landmark,replacement) {
  if(source.split(landmark).length!==2) {
    throw new Error('Homepage quiz source changed; expected one occurrence of: '+landmark);
  }
  return source.replace(landmark,replacement);
}

export function buildRuntime(page,runtimeSource) {
  if(page==='javascript')return `(${javascriptDemos.toString()})();\n`;
  if(page!=='index')return '';
  // Keep the original question bank and answer normalization. These two explicit
  // landmarks fail the build if the source quiz changes instead of truncating it.
  let source=replaceOnce(runtimeSource,
    'const lang = supported.includes(requested)',
    'const lang = supported.includes(window.SiteConfig?.lang) ? window.SiteConfig.lang : supported.includes(requested)');
  source=replaceOnce(source,
    'questionText.textContent = currentQuestion.q[lang] || (lang === "id" || lang === "ja" ? currentQuestion.q.en : "") || currentQuestion.q.uk || messages[lang].placeholder;',
    'questionText.textContent = window.SiteConfig?.dictionary?.[currentQuestion.q.uk] || currentQuestion.q[lang] || currentQuestion.q.en || currentQuestion.q.uk || messages[lang].placeholder;');
  return source;
}
import {runInNewContext} from 'node:vm';


export function runtimeTranslationKeys(page,runtimeSource) {
  if(page==='javascript')return [
    'Подія click спрацювала.','Поле порожнє.','Результат','Завантаження...','Локальний API',
    'fetch успішно прочитав JSON з локального data URL. Інтернет не потрібен.','Помилка'
  ];
  if(page!=='index')return [];

  const start='const questions = ';
  const end='const courseSelect = document.getElementById("quiz-course");';
  for(const landmark of [start,end]) {
    if(typeof runtimeSource!=='string' || runtimeSource.split(landmark).length!==2) {
      throw new Error('Homepage quiz question bank changed; expected one occurrence of: '+landmark);
    }
  }
  const literal=runtimeSource.slice(runtimeSource.indexOf(start)+start.length,runtimeSource.indexOf(end)).trim();
  if(!literal.startsWith('{') || !literal.endsWith('};')) {
    throw new Error('Homepage quiz question bank changed; expected an object declaration before courseSelect');
  }
  let bank;
  try {
    // Evaluate only the trusted, bounded object literal, never the browser code
    // surrounding it. No DOM, storage, timers or Node globals enter this context.
    bank=runInNewContext(`(${literal.slice(0,-1)})`,Object.create(null),{
      timeout:100,contextCodeGeneration:{strings:false,wasm:false}
    });
  } catch(cause) {
    throw new Error('Homepage quiz question bank changed; could not read its object literal',{cause});
  }
  if(!bank || typeof bank!=='object' || Array.isArray(bank) || !Object.keys(bank).length) {
    throw new Error('Homepage quiz question bank changed; expected named course arrays');
  }
  const keys=[];
  for(const [course,questions] of Object.entries(bank)) {
    if(!Array.isArray(questions) || !questions.length) {
      throw new Error('Homepage quiz question bank changed; expected questions for '+course);
    }
    for(const question of questions) {
      if(!question || !question.q || typeof question.q.uk!=='string' || !question.q.uk.trim()
        || !Array.isArray(question.a) || !question.a.length || !question.a.every(answer=>typeof answer==='string')) {
        throw new Error('Homepage quiz question bank changed; expected q.uk and answers for '+course);
      }
      keys.push(question.q.uk);
    }
  }
  return [...new Set(keys)];
}
