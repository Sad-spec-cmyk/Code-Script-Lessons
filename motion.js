(() => {
  'use strict';

  // Content has its normal, visible styles before, during and without this enhancement.
  if (typeof window.matchMedia !== 'function') return;
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const seen = new WeakSet();
  const running = new Set();
  const byElement = new WeakMap();
  let observer;
  let suspended = false;

  const allowed = () => !preference.matches && !suspended;
  function cancelFor(element) {
    byElement.get(element)?.cancel();
  }
  function reveal(element, distance = 4) {
    if (!allowed() || !element?.isConnected || element.closest('[hidden]') ||
        typeof element.animate !== 'function') return;
    cancelFor(element);
    let animation;
    try {
      animation = element.animate(
        [{opacity: 0.82, transform: `translateY(${distance}px)`},
         {opacity: 1, transform: 'translateY(0)'}],
        {duration: 200, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'none'}
      );
    } catch { return; }
    running.add(animation);
    byElement.set(element, animation);
    const release = () => {
      running.delete(animation);
      if (byElement.get(element) === animation) byElement.delete(element);
    };
    animation.addEventListener('finish', release, {once: true});
    animation.addEventListener('cancel', release, {once: true});
  }

  function observePending() {
    observer?.disconnect();
    observer = undefined;
    if (!allowed() || typeof window.IntersectionObserver !== 'function' ||
        typeof Element.prototype.animate !== 'function') return;
    observer = new IntersectionObserver(entries => {
      for (const {target, isIntersecting} of entries) {
        if (!isIntersecting || !allowed() || seen.has(target) || target.closest('[hidden]')) continue;
        seen.add(target);
        observer?.unobserve(target);
        reveal(target);
      }
    }, {threshold: 0, rootMargin: '0px 0px -16px 0px'});
    // Observe containers, not every code line or paragraph. No scroll listener is needed.
    document.querySelectorAll('.language-card, .learning-panel, main .section').forEach(element => {
      if (!seen.has(element)) observer.observe(element);
    });
  }

  function stop() {
    observer?.disconnect();
    observer = undefined;
    for (const animation of running) animation.cancel();
    running.clear();
  }

  // Existing handlers own expanded state, focus and ARIA. This listener runs afterwards.
  document.addEventListener('click', event => {
    const header = event.target instanceof Element && event.target.closest('.section-header');
    if (!header) return;
    const section = header.closest('.section');
    const content = section?.querySelector('.section-content');
    if (!content) return;
    if (section.classList.contains('is-collapsed')) cancelFor(content);
    else reveal(content, 2);
  });

  // The native details element stays keyboard-accessible and works with scripts disabled.
  document.addEventListener('toggle', event => {
    const details = event.target;
    if (!(details instanceof Element) || !details.matches('details.lesson-disclosure')) return;
    const content = details.querySelector('.lesson-disclosure-body') ||
      [...details.children].find(child => child.tagName !== 'SUMMARY');
    if (!content) return;
    if (details.open) reveal(content, 2);
    else cancelFor(content);
  }, true);

  const updatePreference = () => {
    stop();
    if (allowed()) observePending();
  };
  if (typeof preference.addEventListener === 'function') preference.addEventListener('change', updatePreference);
  else if (typeof preference.addListener === 'function') preference.addListener(updatePreference);

  window.addEventListener('pagehide', () => { suspended = true; stop(); });
  window.addEventListener('pageshow', event => {
    if (event.persisted) { suspended = false; observePending(); }
  });
  observePending();
})();
