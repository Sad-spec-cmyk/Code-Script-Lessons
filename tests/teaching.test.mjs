import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {JSDOM} from 'jsdom';
import {curriculum} from '../tools/curriculum.mjs';
import {sourceNotes} from '../tools/teaching.mjs';
import {locales} from '../tools/ui.mjs';
import {fileRoute} from '../tools/seo.mjs';

test('every guide has a complete three-stage learning sequence with distinct editorial notes',()=>{
  const goals=new Set();
  for(const [page,lessons] of Object.entries(curriculum)){
    assert.deepEqual(lessons.map(l=>l.level).sort(),['beginner','intermediate','professional']);
    for(const lesson of lessons){
      const notes=sourceNotes(page,lesson);assert.equal(notes.steps.length,3);assert.equal(notes.checks.length,3);
      for(const value of Object.values(notes).flat())assert.ok(typeof value==='string'&&value.trim().length>0,`${page}/${lesson.id}: missing teaching content`);
      assert.ok(!goals.has(notes.goal),`${page}/${lesson.id}: duplicate learning goal`);goals.add(notes.goal);
      assert.equal(lesson.text.criteria.length,3);assert.ok(lesson.code.trim().length>80);
    }
  }
});

test('all localized lessons expose real walkthroughs, review cases and a connected learning sequence',async()=>{
  for(const [page,lessons] of Object.entries(curriculum))for(const lang of locales){
    const ordered=['beginner','intermediate','professional'].map(level=>lessons.find(l=>l.level===level));
    for(const [index,lesson] of ordered.entries()){
      const file=fileRoute(page,lang,lesson.id);const dom=new JSDOM(await fs.readFile(`dist/${file}`,'utf8'));const doc=dom.window.document;
      assert.equal(doc.querySelectorAll('.lesson-step').length,3,file);
      assert.equal(doc.querySelectorAll('[data-review-check]').length,3,file);
      assert.equal(doc.querySelectorAll('.lesson-disclosure').length,1,file);
      assert.ok(!doc.querySelector('.lesson-disclosure').open,'Answer must initially be concealed, not removed');
      assert.equal(doc.querySelectorAll('h1').length,1,file);
      assert.equal(doc.querySelector('.curriculum-lesson').querySelector('h2,h3,h4').tagName,'H3',`${file}: lesson subsections follow the section H2`);
      for(const link of doc.querySelectorAll('.lesson-toc a'))assert.ok(doc.getElementById(link.hash.slice(1)),`${file}: missing lesson anchor`);
      assert.equal(doc.querySelector('.lesson-pagination a[rel="prev"]')?.getAttribute('href'),index>0?`${ordered[index-1].id}.html`:undefined);
      assert.equal(doc.querySelector('.lesson-pagination a[rel="next"]')?.getAttribute('href'),index<2?`${ordered[index+1].id}.html`:undefined);
      assert.ok(doc.querySelector(`a[href*="task=${lesson.id}"]`),`${file}: practice does not target this lesson`);
      const schema=JSON.parse(doc.querySelector('script[type="application/ld+json"]').textContent);
      assert.deepEqual(schema['@graph'][1].educationalLevel,[{beginner:'Beginner',intermediate:'Intermediate',professional:'Advanced'}[lesson.level]]);
      if(lang!=='uk')assert.doesNotMatch(doc.querySelector('.lesson-steps').textContent,/[іїєґ]/i,`${file}: untranslated teaching notes`);
      dom.window.close();
    }
  }
});
