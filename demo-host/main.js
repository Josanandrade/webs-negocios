(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Headline words rise one after another
  document.querySelectorAll('[data-split]').forEach((el) => {
    const words = el.textContent.trim().split(/\s+/);
    el.setAttribute('aria-label', el.textContent.trim());
    el.textContent = '';
    words.forEach((w, i) => {
      const s = document.createElement('span');
      s.className = 'w'; s.setAttribute('aria-hidden', 'true');
      s.style.setProperty('--i', i); s.textContent = w;
      el.append(s, i < words.length - 1 ? ' ' : '');
    });
  });
  document.querySelectorAll('.stick').forEach((s, i) => s.style.setProperty('--i', i));

  // Reveals, staggered within each group
  const targets = document.querySelectorAll('[data-reveal], [data-roll]');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.05 });
    document.querySelectorAll('section').forEach((sec) => {
      sec.querySelectorAll('[data-reveal]').forEach((el, i) => el.style.setProperty('--d', `${i * 120}ms`));
    });
    targets.forEach((t) => io.observe(t));
  } else {
    targets.forEach((t) => t.classList.add('is-in'));
  }

  // Carta tabs with a sliding pill
  const tablist = document.querySelector('[role="tablist"]');
  if (tablist) {
    const tabs = [...tablist.querySelectorAll('[role="tab"]')];
    const pill = tablist.querySelector('.tabs__pill');
    const place = (tab, animate) => {
      if (!pill) return;
      pill.style.transition = animate ? '' : 'none';
      pill.style.width = `${tab.offsetWidth}px`;
      pill.style.height = `${tab.offsetHeight}px`;
      pill.style.transform = `translate(${tab.offsetLeft}px, ${tab.offsetTop}px)`;
      pill.style.opacity = '1';
      if (!animate) { pill.getBoundingClientRect(); pill.style.transition = ''; }
    };
    const select = (tab, focus) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        const panel = document.getElementById(t.getAttribute('aria-controls'));
        if (!panel) return;
        if (on && panel.hidden) {
          panel.hidden = false;
          panel.querySelectorAll('.menu li').forEach((li, i) => li.style.setProperty('--i', i));
          if (!reduce) {
            panel.classList.remove('is-entering'); void panel.offsetWidth; panel.classList.add('is-entering');
          }
        } else if (!on) { panel.hidden = true; panel.classList.remove('is-entering'); }
      });
      place(tab, true);
      if (focus) tab.focus();
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(t));
      t.addEventListener('keydown', (e) => {
        let n = null;
        if (e.key === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
        if (e.key === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
        if (e.key === 'Home') n = tabs[0];
        if (e.key === 'End') n = tabs[tabs.length - 1];
        if (n) { e.preventDefault(); select(n, true); }
      });
    });
    const current = () => tabs.find((t) => t.getAttribute('aria-selected') === 'true') || tabs[0];
    const init = () => place(current(), false);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(init); else init();
    window.addEventListener('resize', init);
  }

  // Láser: sum real per-zone prices
  const zones = [...document.querySelectorAll('.zone')];
  const totalEl = document.querySelector('[data-total]');
  const timeEl = document.querySelector('[data-time]');
  const hintEl = document.querySelector('[data-hint]');
  const fmtTime = (m) => {
    const h = Math.floor(m / 60), r = m % 60;
    if (!h) return `${r} min`;
    return r ? `${h} h ${r} min` : `${h} h`;
  };
  const update = () => {
    const on = zones.filter((z) => z.getAttribute('aria-pressed') === 'true');
    const euros = on.reduce((a, z) => a + Number(z.dataset.price), 0);
    const mins = on.reduce((a, z) => a + Number(z.dataset.min), 0);
    totalEl.textContent = String(euros);
    if (!reduce) { totalEl.classList.remove('bump'); void totalEl.offsetWidth; totalEl.classList.add('bump'); }
    timeEl.textContent = on.length
      ? `${on.length} ${on.length === 1 ? 'zona' : 'zonas'}, unos ${fmtTime(mins)} de sesión`
      : 'Elige una o varias zonas';
    if (euros > 79) {
      hintEl.hidden = false;
      hintEl.textContent = 'Con esta suma te puede compensar el cuerpo completo.';
    } else { hintEl.hidden = true; }
  };
  zones.forEach((z) => z.addEventListener('click', () => {
    z.setAttribute('aria-pressed', String(z.getAttribute('aria-pressed') !== 'true'));
    update();
  }));

  // Mobile booking dock: only once the hero buttons have left the screen
  const dock = document.querySelector('[data-dock]');
  const heroActions = document.querySelector('[data-hero-actions]');
  const donde = document.getElementById('donde');
  if (dock && heroActions && 'IntersectionObserver' in window) {
    let heroGone = false, dondeIn = false;
    const sync = () => dock.classList.toggle('is-on', heroGone && !dondeIn);
    new IntersectionObserver(([e]) => { heroGone = !e.isIntersecting && e.boundingClientRect.top < 0; sync(); }).observe(heroActions);
    if (donde) new IntersectionObserver(([e]) => { dondeIn = e.isIntersecting; sync(); }, { threshold: 0.2 }).observe(donde);
  }
})();
