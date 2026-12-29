(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const eur = (v) => (Number.isInteger(v) ? String(v) : v.toFixed(2).replace('.', ',')) + '\u00a0€';
  const dur = (m) => (m < 60 ? m + '\u00a0min' : (m % 60 ? Math.floor(m / 60) + '\u00a0h ' + (m % 60) + '\u00a0min' : m / 60 + '\u00a0h'));

  /* ---------- Tu cita: every row can be added ---------- */
  const picked = new Map(); // id -> {name, price, min}
  const rows = [...document.querySelectorAll('[data-id]')];
  const list = document.querySelector('[data-list]');
  const empty = document.querySelector('[data-empty]');
  const clear = document.querySelector('[data-clear]');
  const swashes = document.querySelectorAll('.swash');
  const copy = document.querySelector('[data-copy]');
  const copyStatus = document.querySelector('[data-copy-status]');
  const totals = document.querySelectorAll('[data-total]');
  const heroTime = document.querySelector('[data-time]');
  const shortTime = document.querySelector('[data-time-short]');
  const count = document.querySelector('[data-count]');
  let lastAdded = null;

  const tick = (el, text) => {
    if (el.textContent === text) return;
    el.textContent = text;
    if (reduce) return;
    el.classList.remove('is-ticking'); void el.offsetWidth; el.classList.add('is-ticking');
  };

  const render = () => {
    let sum = 0, min = 0;
    picked.forEach((p) => { sum += p.price; min += p.min; });
    totals.forEach((el) => tick(el, eur(Math.round(sum * 100) / 100)));
    if (heroTime) heroTime.textContent = picked.size ? `${picked.size} ${picked.size === 1 ? 'servicio' : 'servicios'}, unos ${dur(min)}` : 'Toca el + para sumar';
    if (shortTime) tick(shortTime, dur(min));
    if (count) count.textContent = picked.size ? `Tu cita, ${picked.size}` : 'Tu cita';
    rows.forEach((r) => {
      const on = picked.has(r.dataset.id);
      r.classList.toggle('is-on', on);
      const b = r.querySelector('.add');
      b.setAttribute('aria-pressed', String(on));
      const n = r.querySelector('.row__name').textContent;
      b.setAttribute('aria-label', (on ? 'Quitar ' : 'Añadir ') + n + (on ? ' de tu cita' : ' a tu cita'));
    });
    list.replaceChildren(...[...picked].map(([id, p]) => {
      const li = document.createElement('li');
      if (id === lastAdded && !reduce) li.className = 'is-new';
      li.innerHTML = `<span></span><span class="num"></span><button type="button" aria-label="Quitar"><svg aria-hidden="true" viewBox="0 0 14 14"><path d="M3 3l8 8M11 3l-8 8"/></svg></button>`;
      li.children[0].textContent = p.name;
      li.children[1].textContent = eur(p.price);
      li.children[2].setAttribute('aria-label', 'Quitar ' + p.name);
      li.children[2].addEventListener('click', () => toggle(id));
      return li;
    }));
    empty.hidden = picked.size > 0;
    clear.disabled = picked.size === 0;
    lastAdded = null;
    if (copy) copy.disabled = picked.size === 0;
    if (!reduce) swashes.forEach((s) => { s.classList.remove('is-drawing'); void s.getBoundingClientRect(); s.classList.add('is-drawing'); });
  };

  const toggle = (id) => {
    if (picked.has(id)) picked.delete(id);
    else {
      const r = rows.find((x) => x.dataset.id === id);
      picked.set(id, { name: r.querySelector('.row__name').textContent, price: Number(r.dataset.price), min: Number(r.dataset.min) });
      lastAdded = id;
    }
    render();
  };

  rows.forEach((r) => r.querySelector('.add').addEventListener('click', () => toggle(r.dataset.id)));
  clear.addEventListener('click', () => { picked.clear(); render(); });
  if (copy) copy.addEventListener('click', async () => {
    let sum = 0; const lines = [...picked.values()].map((p) => { sum += p.price; return '- ' + p.name + ' (' + eur(p.price) + ')'; });
    const text = 'Mi cita con Laura Luque:\n' + lines.join('\n') + '\nTotal: ' + eur(Math.round(sum * 100) / 100);
    try { await navigator.clipboard.writeText(text); copyStatus.textContent = 'Lista copiada. Pégala en Booksy o en un mensaje.'; }
    catch { copyStatus.textContent = 'No se ha podido copiar desde este navegador.'; }
  });

  /* ---------- Tabs with a sliding ink line ---------- */
  const tabs = [...document.querySelectorAll('[role="tab"]')];
  const panels = tabs.map((t) => document.getElementById(t.getAttribute('aria-controls')));
  const ink = document.querySelector('.tabs__ink');
  const moveInk = (t) => { if (!ink) return; ink.style.setProperty('--x', t.offsetLeft + 'px'); ink.style.setProperty('--w', t.offsetWidth / 100); };
  const select = (i, focus) => {
    tabs.forEach((t, j) => { t.setAttribute('aria-selected', String(i === j)); t.tabIndex = i === j ? 0 : -1; panels[j].hidden = i !== j; });
    const p = panels[i];
    if (!reduce) { p.querySelectorAll('.row').forEach((r, n) => r.style.setProperty('--n', Math.min(n, 10))); p.classList.remove('is-entering'); void p.offsetWidth; p.classList.add('is-entering'); }
    moveInk(tabs[i]);
    if (focus) { tabs[i].focus({ preventScroll: true }); tabs[i].scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(i, false));
    t.addEventListener('keydown', (e) => {
      const k = e.key; let n = null;
      if (k === 'ArrowRight') n = (i + 1) % tabs.length; else if (k === 'ArrowLeft') n = (i - 1 + tabs.length) % tabs.length; else if (k === 'Home') n = 0; else if (k === 'End') n = tabs.length - 1;
      if (n !== null) { e.preventDefault(); select(n, true); }
    });
  });
  if (tabs.length) {
    panels.forEach((p, j) => { p.hidden = j !== 0; });
    requestAnimationFrame(() => { ink.style.transition = 'none'; moveInk(tabs[0]); requestAnimationFrame(() => { ink.style.transition = ''; }); });
    addEventListener('resize', () => moveInk(tabs.find((t) => t.getAttribute('aria-selected') === 'true')), { passive: true });
    document.fonts && document.fonts.ready.then(() => moveInk(tabs.find((t) => t.getAttribute('aria-selected') === 'true')));
  }

  /* ---------- Reveals and bands ---------- */
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
  document.querySelectorAll('[data-reveal], .band').forEach((el) => io.observe(el));

  /* ---------- Mobile dock: only once the hero buttons are gone, never over Tu cita ---------- */
  const dock = document.querySelector('[data-dock]');
  const heroActions = document.querySelector('[data-hero-actions]');
  const cita = document.getElementById('tu-cita');
  const foot = document.querySelector('.foot');
  if (dock && heroActions) {
    const state = { past: false, cita: false, foot: false };
    const sync = () => {
      const on = state.past && !state.cita && !state.foot;
      dock.classList.toggle('is-on', on);
      dock.setAttribute('aria-hidden', String(!on));
      dock.querySelectorAll('a').forEach((a) => (a.tabIndex = on ? 0 : -1));
    };
    new IntersectionObserver(([e]) => { state.past = !e.isIntersecting && e.boundingClientRect.top < 0; sync(); }).observe(heroActions);
    new IntersectionObserver(([e]) => { state.cita = e.isIntersecting; sync(); }).observe(cita);
    new IntersectionObserver(([e]) => { state.foot = e.isIntersecting; sync(); }).observe(foot);
  }

  /* Opens with the most booked service already added, so the sum shows itself working */
  toggle('manos-1');
})();
