(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Reveals and ribbons: once, when they enter.
  const targets = document.querySelectorAll('[data-reveal], [data-grow]');
  if (reduce || !('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('is-in'));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    targets.forEach((el) => io.observe(el));
  }

  // Mobile booking bar: only once the hero's buttons have left the screen.
  const bar = document.querySelector('.bookbar');
  const actions = document.getElementById('hero-actions');
  if (bar && actions && 'IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => {
      const off = !e.isIntersecting && e.boundingClientRect.top < 0;
      bar.classList.toggle('is-on', off);
    }).observe(actions);
  }
})();
