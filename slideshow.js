// Moves on by itself, holds still under the mouse, and a click shows the next picture.
(() => {
  const WAIT = 3500;
  const GLIDE = 800; // same as the transition time in the page's CSS
  const show = document.querySelector('.slideshow');
  if (!show || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const slides = [...show.querySelectorAll('figure')];
  let now = 0;
  let timer;
  let held = false;
  let autoMovedAt = -Infinity;

  // The picture that leaves goes to the given side: "before" (left) or "after" (right).
  function change(to, side) {
    slides.forEach((slide, i) => {
      slide.className = i === to ? 'current' : i === now ? side : '';
    });
    now = to;
  }

  function schedule() {
    clearTimeout(timer);
    if (held) return;
    timer = setTimeout(() => {
      autoMovedAt = performance.now();
      change((now + 1) % slides.length, 'before');
      schedule();
    }, WAIT);
  }

  function hold() {
    if (held) return;
    held = true;
    clearTimeout(timer);
    // Caught halfway through a change: bring back the picture that was leaving.
    if (performance.now() - autoMovedAt < GLIDE) {
      change((now - 1 + slides.length) % slides.length, 'after');
    }
    autoMovedAt = -Infinity;
  }

  function release() {
    held = false;
    schedule();
  }

  function next() {
    autoMovedAt = -Infinity;
    change((now + 1) % slides.length, 'before');
    schedule();
  }

  show.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && hold());
  show.addEventListener('pointerleave', (e) => e.pointerType === 'mouse' && release());
  show.addEventListener('click', next);
  show.addEventListener('focus', () => show.matches(':focus-visible') && hold());
  show.addEventListener('blur', () => held && !show.matches(':hover') && release());
  show.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') {
      e.preventDefault();
      next();
    }
  });
  schedule();
})();
