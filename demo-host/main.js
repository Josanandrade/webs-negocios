(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Reveals, band wipes and the gold thread: once, when they enter.
  const targets = document.querySelectorAll('[data-reveal], [data-band], [data-thread]');
  if (reduce || !('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('is-in'));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
    targets.forEach((el) => io.observe(el));
  }

  // Techniques: tabs that repaint the lock.
  const tabs = Array.from(document.querySelectorAll('.tech'));
  const lock = document.querySelector('.lock');
  const select = (tab, focus) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(t.getAttribute('aria-controls'));
      if (panel) panel.hidden = !on;
    });
    if (lock) {
      lock.dataset.show = tab.dataset.tech;
      lock.classList.remove('is-swap');
      void lock.offsetWidth;
      lock.classList.add('is-swap');
    }
    if (focus) tab.focus({ preventScroll: true });
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(tab, false));
    tab.addEventListener('keydown', (e) => {
      const dir = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (dir) { e.preventDefault(); select(tabs[(i + dir + tabs.length) % tabs.length], true); }
      if (e.key === 'Home') { e.preventDefault(); select(tabs[0], true); }
      if (e.key === 'End') { e.preventDefault(); select(tabs[tabs.length - 1], true); }
    });
  });

  // Today's hours, in Gijón's time zone.
  const hours = { 0: null, 1: null, 2: ['10:00', '18:00'], 3: ['10:00', '18:00'], 4: ['10:00', '18:00'], 5: ['10:00', '18:00'], 6: ['9:30', '13:30'] };
  const names = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  try {
    const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
    const wd = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[parts.find((p) => p.type === 'weekday').value];
    const now = Number(parts.find((p) => p.type === 'hour').value) * 60 + Number(parts.find((p) => p.type === 'minute').value);
    const toMin = (s) => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };
    const row = document.querySelector(`.horario tr[data-day="${wd}"]`);
    if (row) row.classList.add('is-today');
    const out = document.querySelector('[data-today]');
    const h = hours[wd];
    if (out) {
      if (h && now >= toMin(h[0]) && now < toMin(h[1])) out.textContent = `Hoy ${names[wd]} estamos abiertas hasta las ${h[1]}.`;
      else if (h && now < toMin(h[0])) out.textContent = `Hoy ${names[wd]} abrimos a las ${h[0]}.`;
      else {
        let n = (wd + 1) % 7; while (!hours[n]) n = (n + 1) % 7;
        out.textContent = `Ahora estamos cerradas. Volvemos el ${names[n]} a las ${hours[n][0]}.`;
      }
    }
  } catch (e) { /* the static line stays */ }

  // Mobile booking bar: only once the hero's buttons are gone.
  const bar = document.querySelector('[data-bar]');
  const heroActions = document.getElementById('hero-actions');
  const visita = document.getElementById('visitanos');
  if (bar && heroActions && 'IntersectionObserver' in window) {
    const state = { hero: true, visit: false };
    const sync = () => bar.classList.toggle('is-on', !state.hero && !state.visit);
    new IntersectionObserver(([e]) => { state.hero = e.isIntersecting || e.boundingClientRect.top > 0; sync(); }).observe(heroActions);
    if (visita) new IntersectionObserver(([e]) => { state.visit = e.isIntersecting; sync(); }, { threshold: 0.2 }).observe(visita);
  }
})();
