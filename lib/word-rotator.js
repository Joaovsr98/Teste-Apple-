// VN Motion — rotating word inside a headline ("Transporte para o [Chile | Brasil | Uruguai]").
// No dependencies; uses the Web Animations API. Screen readers get the full sentence once through
// aria-label instead of hearing every swap. Reduced motion shows the first word without rotating.

/** Index of the word shown at `ms` milliseconds for `count` words changing every `interval` ms. */
export function rotatorIndex(ms, count, interval = 2400) {
  if (!(count > 0) || !(interval > 0) || !Number.isFinite(ms) || ms < 0) return 0;
  return Math.floor(ms / interval) % count;
}

/** Accessible label: "a, b ou c" style list joined with the given conjunction. */
export function rotatorLabel(words, conjunction = 'ou') {
  const list = words.filter(Boolean);
  return list.length < 2 ? list.join('') : list.slice(0, -1).join(', ') + ' ' + conjunction + ' ' + list[list.length - 1];
}

export function mountWordRotator(el, {words = [], interval = 2400, conjunction = 'ou', duration = 520} = {}) {
  const list = words.filter(Boolean);
  const mq = matchMedia('(prefers-reduced-motion: reduce)');
  el.setAttribute('aria-label', rotatorLabel(list, conjunction));
  el.textContent = '';
  Object.assign(el.style, {display: 'inline-grid', verticalAlign: 'bottom', overflow: 'hidden'});
  const spans = list.map((w, i) => { const s = document.createElement('span'); s.textContent = w; s.setAttribute('aria-hidden', 'true'); Object.assign(s.style, {gridArea: '1/1', whiteSpace: 'nowrap', opacity: i ? '0' : '1'}); el.append(s); return s; });
  let index = 0, timer = 0, visible = false, dead = false;
  const ease = 'cubic-bezier(.2,.7,.2,1)';
  function show(next) {
    if (next === index || !spans[next]) return;
    const out = spans[index], inn = spans[next]; index = next;
    out.animate([{transform: 'translateY(0)', opacity: 1, filter: 'blur(0)'}, {transform: 'translateY(-60%)', opacity: 0, filter: 'blur(4px)'}], {duration, easing: ease, fill: 'forwards'});
    inn.animate([{transform: 'translateY(60%)', opacity: 0, filter: 'blur(4px)'}, {transform: 'translateY(0)', opacity: 1, filter: 'blur(0)'}], {duration, easing: ease, fill: 'forwards'});
  }
  const stop = () => { clearInterval(timer); timer = 0; };
  const start = () => { if (!timer && !dead && visible && !document.hidden && !mq.matches && spans.length > 1) timer = setInterval(() => show((index + 1) % spans.length), interval); };
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? start() : stop(); });
  io.observe(el);
  const onVisibility = () => (document.hidden ? stop() : start());
  const onPreference = () => { if (mq.matches) { stop(); spans.forEach((s, i) => { s.getAnimations().forEach(a => a.cancel()); s.style.opacity = i ? '0' : '1'; }); index = 0; } else start(); };
  document.addEventListener('visibilitychange', onVisibility); mq.addEventListener('change', onPreference);
  return {
    show(i) { show(((i % spans.length) + spans.length) % spans.length); },
    dispose() { dead = true; stop(); io.disconnect(); document.removeEventListener('visibilitychange', onVisibility); mq.removeEventListener('change', onPreference); el.textContent = list[0] || ''; el.removeAttribute('aria-label'); }
  };
}
