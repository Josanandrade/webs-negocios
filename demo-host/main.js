(() => {
  /* If the Booksy photos cannot load, hide their frames instead of showing empty boxes */
  const checkEmpty = () => {
    const work = document.querySelector('.work');
    if (work && !work.querySelector('[data-slot] > img')) work.classList.add('is-empty');
    document.querySelectorAll('.portrait').forEach((f) => f.classList.toggle('is-empty', !f.querySelector('[data-slot] > img')));
    const team = document.querySelector('.team');
    if (team) team.classList.toggle('no-portraits', !team.querySelector('.portrait [data-slot] > img'));
  };
  document.querySelectorAll('[data-slot] > img').forEach((i) => i.addEventListener('error', () => setTimeout(checkEmpty, 0)));
  checkEmpty();

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Reveals: rows, heads and photo lids enter once */
  const targets = document.querySelectorAll('[data-reveal], [data-lid]');
  if (!('IntersectionObserver' in window) || reduce) {
    targets.forEach((el) => el.classList.add('is-in'));
  } else {
    // A clipped lid has no visible area, so its parent is watched instead
    const owner = new Map();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        (owner.get(e.target) || [e.target]).forEach((el) => el.classList.add('is-in'));
        io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0 });
    targets.forEach((el) => {
      const watch = el.hasAttribute('data-lid') ? el.parentElement : el;
      if (watch !== el) { if (!owner.has(watch)) owner.set(watch, []); owner.get(watch).push(el); }
      io.observe(watch);
    });
  }

  /* Dark bands open from a slit, like an eyelid, as they scroll in */
  const bands = [...document.querySelectorAll('.band[data-open]')];
  if (!reduce && bands.length) {
    let ticking = false;
    const update = () => {
      ticking = false;
      const vh = window.innerHeight;
      bands.forEach((b) => {
        const top = b.getBoundingClientRect().top;
        // 0 when the band top is at the bottom of the screen, 1 once it has risen a quarter of the screen
        let p = (vh - top) / (vh * 0.28);
        p = Math.min(1, Math.max(0, p));
        const eased = 1 - Math.pow(1 - p, 3);
        b.style.setProperty('--open', eased.toFixed(3));
      });
    };
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll, { passive: true });
    update();
  }

  /* Lash prices: primer tratamiento / mantenimiento */
  const seg = document.querySelector('.seg');
  const list = document.querySelector('.lash-list');
  if (seg && list) {
    const buttons = [...seg.querySelectorAll('button[data-mode]')];
    seg.dataset.active = 'first';
    const setMode = (mode, focus) => {
      if (list.dataset.mode === mode) return;
      list.dataset.mode = mode;
      seg.dataset.active = mode;
      buttons.forEach((b) => {
        const on = b.dataset.mode === mode;
        b.setAttribute('aria-checked', String(on));
        b.tabIndex = on ? 0 : -1;
        if (on && focus) b.focus();
      });
      list.querySelectorAll('li').forEach((li, i) => {
        li.querySelectorAll('[data-first]').forEach((el) => {
          const next = el.dataset[mode];
          if (el.textContent === next) return;
          if (reduce || !el.animate) { el.textContent = next; return; }
          const delay = i * 40;
          el.animate([{ opacity: 1, transform: 'translateY(0)' }, { opacity: 0, transform: 'translateY(-10px)' }],
            { duration: 140, delay, easing: 'cubic-bezier(0.7, 0, 0.84, 0)', fill: 'forwards' })
            .finished.then(() => {
              el.textContent = next;
              el.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'translateY(0)' }],
                { duration: 320, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'forwards' });
            });
        });
      });
    };
    buttons.forEach((b, idx) => {
      b.tabIndex = b.getAttribute('aria-checked') === 'true' ? 0 : -1;
      b.addEventListener('click', () => setMode(b.dataset.mode, false));
      b.addEventListener('keydown', (e) => {
        if (['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(e.key)) {
          e.preventDefault();
          const n = buttons[(idx + 1) % buttons.length];
          setMode(n.dataset.mode, true);
        }
      });
    });
  }

  /* Mobile booking bar: only once the hero's buttons have left the screen */
  const bar = document.getElementById('bookbar');
  const heroActions = document.getElementById('hero-actions');
  const close = document.getElementById('llegar');
  if (bar && heroActions && 'IntersectionObserver' in window) {
    let heroGone = false, closeIn = false;
    const sync = () => bar.classList.toggle('is-on', heroGone && !closeIn);
    new IntersectionObserver(([e]) => { heroGone = !e.isIntersecting && e.boundingClientRect.top < 0; sync(); }).observe(heroActions);
    if (close) new IntersectionObserver(([e]) => { closeIn = e.isIntersecting; sync(); }, { threshold: 0.25 }).observe(close);
  }
})();
