(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Reveal blocks once, 28px rise, staggered by --i
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -12% 0px' });
  document.querySelectorAll('[data-reveal], [data-wipe]').forEach((el) => io.observe(el));

  // Index filter with a sliding clip-path highlight
  const filter = document.querySelector('[data-filter]');
  const rows = [...document.querySelectorAll('.catalogue li')];
  if (filter) {
    const tabs = [...filter.querySelectorAll('[role="tab"]')];
    const pill = filter.querySelector('.filter__pill');
    const place = (tab) => {
      const W = filter.scrollWidth, H = filter.clientHeight;
      const top = tab.offsetTop, left = tab.offsetLeft, w = tab.offsetWidth, h = tab.offsetHeight;
      pill.style.width = W + 'px';
      pill.style.clipPath = `inset(${top}px ${W - left - w}px ${H - top - h}px ${left}px round 3px)`;
      if (filter.scrollWidth > filter.clientWidth) filter.scrollTo({ left: Math.max(0, left - 24), behavior: reduce ? 'auto' : 'smooth' });
    };
    const select = (tab, focus) => {
      tabs.forEach((t) => { const on = t === tab; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; });
      if (focus) tab.focus();
      place(tab);
      const g = tab.dataset.group;
      let i = 0;
      rows.forEach((r) => {
        const show = g === 'todo' || r.dataset.g === g;
        r.hidden = !show;
        r.classList.remove('is-entering');
        if (show && !reduce) { r.style.setProperty('--i', i++); void r.offsetWidth; r.classList.add('is-entering'); }
      });
    };
    tabs.forEach((tab, idx) => {
      tab.addEventListener('click', () => select(tab));
      tab.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault();
        const n = tabs[(idx + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
        select(n, true);
      });
    });
    place(tabs[0]);
    requestAnimationFrame(() => filter.classList.add('is-ready'));
    addEventListener('resize', () => place(filter.querySelector('[aria-selected="true"]')), { passive: true });

    // Hero contents rows jump to their group
    document.querySelectorAll('[data-jump]').forEach((a) => a.addEventListener('click', () => {
      const t = tabs.find((x) => x.dataset.group === a.dataset.jump);
      if (t) select(t);
    }));
  }

  // Mobile dock: only once the hero buttons have left the screen
  const dock = document.getElementById('dock');
  const heroActions = document.getElementById('hero-actions');
  const visit = document.getElementById('visita');
  if (dock && heroActions) {
    let heroGone = false, visitIn = false;
    const sync = () => dock.classList.toggle('is-on', heroGone && !visitIn);
    new IntersectionObserver(([e]) => { heroGone = !e.isIntersecting && e.boundingClientRect.top < 0; sync(); }).observe(heroActions);
    if (visit) new IntersectionObserver(([e]) => { visitIn = e.isIntersecting; sync(); }, { rootMargin: '0px 0px -30% 0px' }).observe(visit);
  }
})();
