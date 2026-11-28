// VN Motion — infinite marquee (logos, partners, keywords). No dependencies.
// The track's children are cloned once so the strip loops seamlessly. Motion runs on its own
// clock, pauses on hover/focus, off screen and in hidden tabs, and stays still for reduced motion.

/** Horizontal offset in px for a loop of `width` px moving at `speed` px/s (negative = leftwards). */
export function marqueeOffset(seconds, speed, width, direction = 'left') {
  if (!(width > 0) || !Number.isFinite(seconds) || !Number.isFinite(speed)) return 0;
  const d = (seconds * Math.abs(speed)) % width;
  return direction === 'right' ? d - width : -d;
}

export function mountMarquee(track, {speed = 40, direction = 'left', pauseOnHover = true, gap = 0} = {}) {
  const mq = matchMedia('(prefers-reduced-motion: reduce)');
  const originals = [...track.children];
  const clones = originals.map(el => { const c = el.cloneNode(true); c.setAttribute('aria-hidden', 'true'); c.querySelectorAll('a,button,input,select,textarea,[tabindex]').forEach(n => n.setAttribute('tabindex', '-1')); return c; });
  track.append(...clones);
  Object.assign(track.style, {display: 'flex', width: 'max-content', gap: gap ? gap + 'px' : track.style.gap, willChange: 'transform'});
  let raf = 0, last = 0, time = 0, visible = false, hover = false, dead = false, loop = 0;
  const measure = () => { const first = originals[0], firstClone = clones[0]; loop = first && firstClone ? firstClone.offsetLeft - first.offsetLeft : 0; };
  const still = () => mq.matches;
  const active = () => !dead && visible && !hover && !document.hidden && !still() && loop > 0;
  function frame(now) {
    raf = 0; if (!active()) { last = 0; return; }
    time += last ? Math.min(.1, (now - last) / 1000) : 0; last = now;
    track.style.transform = `translate3d(${marqueeOffset(time, speed, loop, direction)}px,0,0)`;
    raf = requestAnimationFrame(frame);
  }
  const wake = () => { if (!raf && active()) raf = requestAnimationFrame(frame); };
  const sleep = () => { cancelAnimationFrame(raf); raf = 0; last = 0; };
  const apply = () => { if (still()) { sleep(); track.style.transform = 'none'; clones.forEach(c => (c.hidden = true)); } else { clones.forEach(c => (c.hidden = false)); measure(); wake(); } };
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? wake() : sleep(); });
  io.observe(track);
  const ro = new ResizeObserver(() => { measure(); wake(); }); ro.observe(track);
  const enter = () => { hover = true; sleep(); }, leave = () => { hover = false; wake(); };
  if (pauseOnHover) { track.addEventListener('pointerenter', enter); track.addEventListener('pointerleave', leave); track.addEventListener('focusin', enter); track.addEventListener('focusout', leave); }
  const onVisibility = () => (document.hidden ? sleep() : wake());
  document.addEventListener('visibilitychange', onVisibility); mq.addEventListener('change', apply);
  apply();
  return {
    setPaused(v) { hover = !!v; hover ? sleep() : wake(); },
    dispose() { dead = true; sleep(); io.disconnect(); ro.disconnect(); track.removeEventListener('pointerenter', enter); track.removeEventListener('pointerleave', leave); track.removeEventListener('focusin', enter); track.removeEventListener('focusout', leave); document.removeEventListener('visibilitychange', onVisibility); mq.removeEventListener('change', apply); clones.forEach(c => c.remove()); track.style.transform = ''; }
  };
}
