import vm from 'node:vm';

// Only the current guide's original tasks are needed by the browser. Preserve
// their order because existing drafts use numeric task indexes.
function taskDeclaration(source) {
  const start=source.indexOf('  const tasks = {');
  const end=source.indexOf('\n  function t(value)',start);
  if(start<0||end<0)throw new Error('Practice task declaration changed; update the bundle extractor.');
  const declaration=source.slice(start,end);
  const tasks=vm.runInNewContext(`${declaration}\ntasks`,Object.create(null),{timeout:1000});
  return {start,end,tasks};
}
export function buildPractice(page, source) {
  if(page==='index')return '';
  const {start,end,tasks}=taskDeclaration(source);
  if(!Array.isArray(tasks[page]))throw new Error(`Missing practice tasks: ${page}`);
  return source.slice(0,start)+`  const tasks = ${JSON.stringify({[page]:tasks[page]}).replace(/</g,'\\u003c')};\n`+source.slice(end);
}

export function practiceTranslationKeys(page, source) {
  if(page==='index')return [];
  const {tasks}=taskDeclaration(source);
  if(!Array.isArray(tasks[page]))throw new Error(`Missing practice tasks: ${page}`);
  return tasks[page].flatMap(task=>[task.title?.uk||task.title,task.body?.uk||task.body,...(task.hints?.uk||[])])
    .filter(value=>typeof value==='string').map(value=>value.normalize('NFKC').replace(/\s+/g,' ').trim());
}
