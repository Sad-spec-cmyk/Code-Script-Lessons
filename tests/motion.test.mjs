import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {JSDOM} from 'jsdom';

const script = await fs.readFile(new URL('../motion.js', import.meta.url), 'utf8');
const stylesheet = await fs.readFile(new URL('../motion.css', import.meta.url), 'utf8');
const fixture = `<!doctype html><main>
  <article class="language-card">Visible course</article>
  <section class="learning-panel">Visible search</section>
  <section class="section is-collapsed"><button class="section-header" aria-expanded="false"><span>Lesson</span></button><div class="section-content">Existing lesson</div></section>
  <section class="section" hidden>Filtered lesson</section>
  <details class="lesson-disclosure"><summary>Answer</summary><div class="lesson-disclosure-body">Native disclosure content</div></details>
  <a href="#practice" class="learning-button">Practice</a>
</main>`;

function setup({reduced = false, media = true, intersection = true, animations = true, throwingAnimation = false} = {}) {
  const dom = new JSDOM(fixture, {url: 'https://example.test/lesson.html', runScripts: 'outside-only'});
  const {window: win} = dom;
  const calls = [], observers = [], mediaListeners = [];
  const preference = {matches: reduced, addEventListener: (type, callback) => mediaListeners.push(callback)};
  if (media) win.matchMedia = () => preference;
  if (intersection) win.IntersectionObserver = class {
    constructor(callback) { this.callback = callback; this.observed = new Set(); this.disconnected = false; observers.push(this); }
    observe(element) { this.observed.add(element); }
    unobserve(element) { this.observed.delete(element); }
    disconnect() { this.observed.clear(); this.disconnected = true; }
    enter(element) { this.callback([{target: element, isIntersecting: true}]); }
  };
  if (animations) win.Element.prototype.animate = function(frames, options) {
    if (throwingAnimation) throw new Error('Animation unavailable');
    const animation = new win.EventTarget();
    animation.cancelled = false;
    animation.cancel = () => { animation.cancelled = true; animation.dispatchEvent(new win.Event('cancel')); };
    animation.finish = () => animation.dispatchEvent(new win.Event('finish'));
    calls.push({element: this, frames, options, animation});
    return animation;
  };
  const header = win.document.querySelector('.section-header');
  header.addEventListener('click', () => {
    const collapsed = header.closest('.section').classList.toggle('is-collapsed');
    header.setAttribute('aria-expanded', String(!collapsed));
  });
  win.eval(script);
  return {
    dom, win, doc: win.document, calls, observers,
    setReduced(value) { preference.matches = value; mediaListeners.forEach(callback => callback({matches: value})); }
  };
}

test('motion progressively enhances content without hiding it or requiring animation APIs', () => {
  for (const options of [{media: false}, {animations: false}, {intersection: false}]) {
    const {dom, doc, observers, calls} = setup(options);
    assert.equal(doc.querySelector('.language-card').textContent, 'Visible course');
    assert.equal(doc.querySelector('.language-card').hasAttribute('style'), false);
    assert.equal(doc.querySelectorAll('[hidden]').length, 1, 'Only the original filtered section is hidden');
    doc.querySelector('.section-header').click();
    assert.equal(doc.querySelector('.section-header').getAttribute('aria-expanded'), 'true');
    assert.equal(doc.querySelector('.section').classList.contains('is-collapsed'), false);
    assert.equal(observers.length, 0);
    if (options.media === false || options.animations === false) assert.equal(calls.length, 0);
    dom.window.close();
  }
});

test('reduced motion skips all animation while preserving section and native disclosure behavior', () => {
  const {dom, win, doc, calls, observers} = setup({reduced: true});
  doc.querySelector('.section-header').click();
  const details = doc.querySelector('details');
  details.open = true;
  details.dispatchEvent(new win.Event('toggle'));
  assert.equal(doc.querySelector('.section-header').getAttribute('aria-expanded'), 'true');
  assert.equal(details.open, true);
  assert.equal(calls.length, 0);
  assert.equal(observers.length, 0);
  dom.window.close();
});

test('intersection reveal runs once per visible container and never reveals filtered material', () => {
  const {dom, doc, calls, observers} = setup();
  const observer = observers[0], card = doc.querySelector('.language-card');
  assert.ok(observer.observed.has(card));
  observer.callback([{target: card, isIntersecting: false}]);
  assert.equal(calls.length, 0);
  observer.enter(doc.querySelector('[hidden]'));
  assert.equal(calls.length, 0);
  observer.enter(card);
  observer.enter(card);
  assert.equal(calls.length, 1);
  assert.equal(observer.observed.has(card), false);
  assert.equal(calls[0].options.fill, 'none');
  assert.ok(calls[0].frames.every(frame => frame.opacity > 0), 'Content is never completely invisible');
  assert.equal(card.hasAttribute('style'), false, 'Animation does not leave inline styles');
  dom.window.close();
});

test('enabling reduced motion immediately cancels active animations and disables future interactions', () => {
  const {dom, win, doc, calls, observers, setReduced} = setup();
  observers[0].enter(doc.querySelector('.language-card'));
  doc.querySelector('.section-header').click();
  assert.equal(calls.length, 2);
  setReduced(true);
  assert.ok(calls.every(call => call.animation.cancelled));
  assert.equal(observers[0].disconnected, true);
  const details = doc.querySelector('details');
  details.open = true; details.dispatchEvent(new win.Event('toggle'));
  assert.equal(calls.length, 2);
  setReduced(false);
  assert.equal(observers.length, 2);
  assert.equal(observers[1].observed.has(doc.querySelector('.language-card')), false, 'Already seen cards do not replay');
  observers[1].enter(doc.querySelector('.learning-panel'));
  assert.equal(calls.length, 3);
  dom.window.close();
});

test('opening effects leave existing click, focus and ARIA behavior under application control', () => {
  const {dom, win, doc, calls} = setup();
  const header = doc.querySelector('.section-header');
  header.focus();
  header.querySelector('span').click();
  assert.equal(header.getAttribute('aria-expanded'), 'true');
  assert.equal(doc.activeElement, header);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].element, doc.querySelector('.section-content'));
  header.click();
  assert.equal(header.getAttribute('aria-expanded'), 'false');
  assert.equal(calls[0].animation.cancelled, true);
  const click = new win.MouseEvent('click', {bubbles: true, cancelable: true});
  doc.querySelector('.learning-button').dispatchEvent(click);
  assert.equal(click.defaultPrevented, false, 'Motion does not consume navigation clicks');
  const details = doc.querySelector('details');
  details.open = true; details.dispatchEvent(new win.Event('toggle'));
  assert.equal(calls.at(-1).element, details.querySelector('.lesson-disclosure-body'));
  details.open = false; details.dispatchEvent(new win.Event('toggle'));
  assert.equal(calls.at(-1).animation.cancelled, true);
  dom.window.close();
});

test('animation failures and page suspension cannot leave a hidden or disabled lesson', () => {
  const unavailable = setup({throwingAnimation: true});
  assert.doesNotThrow(() => unavailable.observers[0].enter(unavailable.doc.querySelector('.language-card')));
  unavailable.doc.querySelector('.section-header').click();
  assert.equal(unavailable.doc.querySelector('.section-header').getAttribute('aria-expanded'), 'true');
  unavailable.dom.window.close();
  const {dom, win, doc, calls, observers} = setup();
  observers[0].enter(doc.querySelector('.language-card'));
  win.dispatchEvent(new win.PageTransitionEvent('pagehide', {persisted: true}));
  assert.equal(calls[0].animation.cancelled, true);
  assert.equal(observers[0].disconnected, true);
  win.dispatchEvent(new win.PageTransitionEvent('pageshow', {persisted: true}));
  assert.equal(observers.length, 2);
  assert.equal(doc.querySelector('.language-card').hasAttribute('style'), false);
  dom.window.close();
});

test('CSS reduction also disables pre-existing smooth scrolling and the large card hover jump', () => {
  const dom = new JSDOM(`<style>${stylesheet}</style>`);
  const rules = [...dom.window.document.styleSheets[0].cssRules];
  const reduced = rules.find(rule => rule.conditionText === '(prefers-reduced-motion: reduce)');
  assert.ok(reduced, 'Reduction has an explicit CSS fallback independent of JavaScript');
  const reducedRules = [...reduced.cssRules];
  assert.ok(reducedRules.some(rule => rule.style.getPropertyValue('scroll-behavior') === 'auto' && rule.style.getPropertyPriority('scroll-behavior') === 'important'));
  assert.ok(reducedRules.some(rule => rule.style.getPropertyValue('animation') === 'none' && rule.style.getPropertyValue('transition') === 'none'));
  assert.ok(reducedRules.some(rule => rule.selectorText.includes('.language-card:hover') && rule.style.getPropertyValue('transform') === 'none'));
  dom.window.close();
});
