// Explicit opt-in maintenance command: only public lesson prose is sent to translation.
// Normal builds are offline and reject missing translations.
import fs from 'node:fs/promises';
import {lessonNotes} from './lesson-notes.mjs';
import {extraLessonNotes} from './lesson-notes-extra.mjs';
const source={...lessonNotes,...extraLessonNotes};
if(!process.argv.includes('--advanced-only')){
  const {foundationNotes}=await import('./foundations.mjs');
  for(const [page,notes] of Object.entries(foundationNotes))source[`${page}:foundations`]=notes;
}
const file='teaching-translations.json';
const cache=await fs.readFile(file,'utf8').then(JSON.parse).catch(()=>({}));
const strings=[...new Set(Object.values(source).flatMap(notes=>Object.values(notes).flat()))];
const jobs=[];
for(const lang of ['en','ru','id','ja']){
  cache[lang] ||= {};
  let batch=[],size=0;
  for(const text of strings.filter(text=>!cache[lang][text])){
    if(batch.length&&size+text.length>2200){jobs.push({lang,strings:batch});batch=[];size=0;}
    batch.push(text);size+=text.length;
  }
  if(batch.length)jobs.push({lang,strings:batch});
}
console.log(`Translating ${jobs.length} teaching batches`);
let cursor=0,done=0,writes=Promise.resolve();
async function worker(){
  while(cursor<jobs.length){
    const {lang,strings}=jobs[cursor++];
    const tokens=[];
    const input=strings.map((value,i)=>`===${123000+i}===\n${value.replace(/\b[A-Za-z][A-Za-z0-9_]*(?:[.:/#][A-Za-z0-9_]+)*(?:\(\))?/g,token=>{const index=tokens.push(token)-1;return `__CODE_${index}__`;})}`).join('\n');
    const url=new URL('https://translate.googleapis.com/translate_a/single');
    url.search=new URLSearchParams({client:'gtx',sl:'uk',tl:lang,dt:'t',q:input});
    let output;
    for(let attempt=0;attempt<4;attempt++){
      try{
        const response=await fetch(url,{signal:AbortSignal.timeout(25000)});
        if(!response.ok)throw new Error(`Translation HTTP ${response.status}`);
        const data=await response.json();let text=data[0].map(part=>part[0]||'').join('');
        const seen=new Set();
        text=text.replace(/__\s*[\p{L}]+\s*_\s*(\d+)\s*__/gu,(_,value)=>{const id=Number(value);seen.add(id);if(!tokens[id])throw new Error('Invalid code marker');return tokens[id];});
        if(seen.size!==tokens.length){await fs.mkdir('.qa',{recursive:true});await fs.writeFile('.qa/translation-marker-debug.json',JSON.stringify({lang,tokens,output:text}));throw new Error('Technical terms were not preserved');}
        const parts=[...text.matchAll(/===\s*(\d+)\s*===\s*([\s\S]*?)(?====\s*\d+\s*===|$)/g)];
        if(parts.length!==strings.length)throw new Error('Translation field markers were not preserved');
        output=parts.map((part,i)=>{if(Number(part[1])!==123000+i||!part[2].trim())throw new Error('Invalid translation field');return part[2].trim();});break;
      }catch(error){
        if(attempt===3){
          if(strings.length>1&&/preserved/.test(error.message)){
            const middle=Math.ceil(strings.length/2);jobs.push({lang,strings:strings.slice(0,middle)},{lang,strings:strings.slice(middle)});break;
          }
          throw error;
        }
        await new Promise(resolve=>setTimeout(resolve,500*(attempt+1)));
      }
    }
    if(!output)continue;
    strings.forEach((value,i)=>cache[lang][value]=output[i]);done++;
    const snapshot=JSON.stringify(cache,null,2);writes=writes.then(()=>fs.writeFile(file,snapshot));await writes;
    if(done%10===0||done===jobs.length)console.log(`${done}/${jobs.length}`);
  }
}
const results=await Promise.allSettled([worker(),worker(),worker()]);await writes;
for(const result of results)if(result.status==='rejected')throw result.reason;
console.log('Teaching translations cached.');
