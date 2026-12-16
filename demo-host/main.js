// Kiky Studio demo: reveals, gold seams, price tabs and the mobile booking dock.
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Staggered reveals and the gold seam that opens over each section
  const targets = document.querySelectorAll('[data-reveal], .seam');
  if (reduce || !('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('is-in', 'is-open'));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add(e.target.classList.contains('seam') ? 'is-open' : 'is-in');
        io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -12% 0px' });
    targets.forEach((el) => io.observe(el));
  }

  // Price tabs
  document.querySelectorAll('[data-switch]').forEach((sw) => {
    const tabs = [...sw.querySelectorAll('[role="tab"]')];
    const panels = tabs.map((t) => document.getElementById(t.getAttribute('aria-controls')));
    const select = (i, focus) => {
      tabs.forEach((t, j) => {
        const on = i === j;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        panels[j].hidden = !on;
      });
      if (focus) tabs[i].focus({ preventScroll: true });
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(i, false));
      t.addEventListener('keydown', (ev) => {
        const k = ev.key;
        if (k !== 'ArrowRight' && k !== 'ArrowLeft' && k !== 'Home' && k !== 'End') return;
        ev.preventDefault();
        const n = k === 'Home' ? 0 : k === 'End' ? tabs.length - 1 : (i + (k === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
        select(n, true);
      });
    });
    select(0, false);
  });

  // Mobile dock: shows once the hero buttons are off screen
  const dock = document.getElementById('dock');
  const heroActions = document.getElementById('hero-actions');
  if (dock && heroActions && 'IntersectionObserver' in window) {
    const links = dock.querySelectorAll('a');
    new IntersectionObserver(([e]) => {
      const on = !e.isIntersecting && e.boundingClientRect.top < 0;
      dock.classList.toggle('is-on', on);
      dock.setAttribute('aria-hidden', String(!on));
      links.forEach((a) => { a.tabIndex = on ? 0 : -1; });
    }).observe(heroActions);
  }
})();
