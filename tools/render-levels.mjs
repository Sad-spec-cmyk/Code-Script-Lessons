import {levels} from './levels.mjs';
import {guides} from './ui.mjs';

function el(parent,tag,attrs={},text) {
  const node=parent.ownerDocument.createElement(tag);
  for(const [key,value] of Object.entries(attrs))node.setAttribute(key,value);
  if(text!==undefined)node.textContent=text;
  parent.append(node);return node;
}

export function renderLevels(doc,page,copy,lessons) {
  const main=doc.querySelector('main');
  const panel=doc.querySelector('.learning-panel');
  const controls=doc.createElement('div');controls.className='level-controls';
  el(controls,'label',{for:'learning-level'},copy.level);
  const row=el(controls,'div',{class:'learning-row'});
  const select=el(row,'select',{id:'learning-level',class:'learning-input','aria-describedby':'level-help'});
  for(const value of ['all',...levels])el(select,'option',{value},value==='all'?copy.allLevels:copy[value]);
  el(controls,'p',{id:'level-help'},copy.levelHelp);
  panel.prepend(controls);
  if(page==='index') {
    doc.querySelector('.hero h1').textContent=copy.hero;
    doc.querySelector('.info-panel > p').textContent=copy.about;
    const practiceSummary=doc.querySelector('.info-grid .info-card:nth-child(3) p');
    if(practiceSummary)practiceSummary.textContent=copy.reviewIntro;
    const paths=el(panel,'div',{class:'learning-paths',id:'learning-levels'});
    for(const level of levels) {
      const card=el(paths,'article');el(card,'h3',{},copy[level]);el(card,'p',{},copy[`${level}Plan`]);
      el(card,'a',{href:`?level=${level}#${main.id}`,'data-select-level':level},copy.openLevel);
    }
    el(panel,'p',{},copy.chooseGuide);
    return;
  }
  doc.querySelectorAll('main .section[id]').forEach(section=>{if(section.id!=='search')section.dataset.level='beginner';});
  const hero=doc.querySelector('.hero');
  const description=hero.querySelector('p');
  if(description)description.textContent=copy.guideDescription.replace('{name}',guides[page]);
  const start=hero.querySelector('a[href="#intro"]');
  if(start)start.dataset.startLevel='true';
  el(hero,'p',{class:'learning-status'},`${copy.beginner} · ${copy.intermediate} · ${copy.professional}`);
  const route=el(panel,'nav',{class:'course-route','aria-label':copy.route});
  el(route,'h2',{},copy.route);el(route,'p',{},copy.routeHelp);
  const sequence=el(route,'ol',{class:'course-sequence'});
  const ordered=[...lessons].sort((a,b)=>levels.indexOf(a.level)-levels.indexOf(b.level));
  for(const lesson of ordered) {
    const item=el(sequence,'li');el(item,'span',{class:'learning-status'},copy[lesson.level]);
    el(item,'a',{href:`lessons/${page}/${lesson.id}.html`},lesson.text.title);
  }
  for(const lesson of ordered) {
    const {level,id,text,code,reference}=lesson;
    const section=el(main,'section',{class:'section',id:level,'data-level':level});
    const header=el(section,'button',{class:'section-header',type:'button','aria-expanded':'true'});
    el(header,'h2',{},copy[level]);el(header,'span',{'aria-hidden':'true'},'⌄');
    const content=el(section,'div',{class:'section-content'});
    const article=el(content,'article',{class:'info-card curriculum-lesson',id:`${level}-${id}`,'data-level':level});
    el(article,'h3',{},text.title);
    for(const key of ['prerequisites','environment']) {
      const p=el(article,'p');el(p,'strong',{},`${copy[key]}: `);p.append(doc.createTextNode(text[key]));
    }
    el(article,'p',{},text.explanation);
    const anchor=key=>`${id}-${key}`;
    el(article,'h4',{id:anchor('goal')},copy.goal);el(article,'p',{},lesson.notes.goal);
    const toc=el(article,'nav',{class:'lesson-toc','aria-label':copy.contents});
    for(const key of ['workedExample','steps','checks','question','assignment','tradeoff'])el(toc,'a',{href:'#'+anchor(key)},copy[key]);
    el(article,'h4',{id:anchor('workedExample')},copy.workedExample);
    const wrap=el(article,'div',{class:'code-wrap'});
    el(wrap,'button',{class:'copy-btn',type:'button'},copy.copy);
    el(el(wrap,'pre'),'code',{translate:'no',class:'notranslate'},code);
    el(article,'h4',{id:anchor('steps')},copy.steps);
    const steps=el(article,'ol',{class:'lesson-steps'});
    for(const step of lesson.notes.steps)el(steps,'li',{class:'lesson-step'},step);
    el(article,'h4',{id:anchor('checks')},copy.checks);
    el(article,'p',{class:'learning-status'},copy.checklistHelp);
    const checks=el(article,'ol',{class:'lesson-checks'});
    for(const [index,check] of lesson.notes.checks.entries()) {
      const label=el(el(checks,'li'),'label');
      el(label,'input',{type:'checkbox','data-review-check':`${page}:${id}:${index}`});el(label,'span',{},check);
    }
    el(article,'p',{class:'learning-status','data-check-status':'',role:'status','aria-live':'polite'},`${copy.completedChecks}: 0 / ${lesson.notes.checks.length}`);
    el(article,'h4',{id:anchor('question')},copy.question);el(article,'p',{},lesson.notes.question);
    const answer=el(article,'details',{class:'lesson-disclosure'});el(answer,'summary',{},copy.answer);el(answer,'p',{},lesson.notes.answer);
    el(article,'h4',{},copy.pitfall);el(article,'p',{},text.pitfall);
    el(article,'h4',{id:anchor('assignment')},copy.assignment);el(article,'p',{},text.task);
    el(article,'h4',{},copy.criteria);
    const criteria=el(article,'ul',{class:'acceptance-criteria'});
    for(const item of text.criteria)el(criteria,'li',{},item);
    el(article,'h4',{id:anchor('tradeoff')},copy.tradeoff);el(article,'p',{},lesson.notes.tradeoff);
    el(article,'h4',{},copy.challenge);el(article,'p',{},lesson.notes.challenge);
    el(el(article,'p'),'a',{href:`?level=${level}#practice`,'data-select-level':level},`${copy.practice}: ${copy[level]}`);
    el(el(article,'p'),'a',{href:reference,target:'_blank',rel:'noopener noreferrer'},copy.source);
    const sidebar=doc.querySelector('.sidebar');
    if(sidebar)el(sidebar,'a',{href:`#${level}`,'data-level-link':level},copy[level]);
  }
}
