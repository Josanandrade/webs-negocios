(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NS = 'http://www.w3.org/2000/svg';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  /* ---------- Geometría de la ceja ---------- */
  const X0 = 84, X1 = 566, ARCO = 0.62;
  const centro = (t) => {
    const y = t < ARCO ? Math.sin((t / ARCO) * Math.PI / 2) : 0.42 + 0.58 * Math.cos(((t - ARCO) / (1 - ARCO)) * Math.PI / 2);
    return 200 - 92 * y;
  };
  const grosor = (t) => Math.max(3, 76 * Math.pow(1 - t, 0.7) * (t < 0.08 ? 0.78 + 2.75 * t : 1));
  const punto = (t) => ({ x: X0 + (X1 - X0) * t, y: centro(t) });
  const N = 72;
  const arriba = [], abajo = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, p = punto(t), w = grosor(t);
    arriba.push([p.x, p.y - w * 0.5]);
    abajo.push([p.x, p.y + w * 0.5]);
  }
  const contorno = 'M' + arriba.map((q) => q.map((v) => v.toFixed(1)).join(' ')).join(' L') +
    ' L' + abajo.reverse().map((q) => q.map((v) => v.toFixed(1)).join(' ')).join(' L') + ' Z';
  ['ceja-clip-path', 'ceja-polvo', 'ceja-contorno'].forEach((id) => { const el = document.getElementById(id); if (el) el.setAttribute('d', contorno); });

  /* ---------- Líneas de medida ---------- */
  const nariz = { x: 118, y: 336 };
  const cabeza = punto(0), arco = punto(ARCO), cola = punto(1);
  const guia = (id, a, b, ext, g) => {
    const el = document.getElementById(id); if (!el) return;
    const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy);
    const ex = b.x + (dx / len) * ext, ey = b.y + (dy / len) * ext;
    el.setAttribute('x1', a.x); el.setAttribute('y1', a.y); el.setAttribute('x2', ex.toFixed(1)); el.setAttribute('y2', ey.toFixed(1));
    el.setAttribute('pathLength', '1'); el.style.setProperty('--g', g);
    return { x: ex, y: ey };
  };
  const pInicio = { x: cabeza.x + 4, y: cabeza.y }, pArco = { x: arco.x, y: arco.y - 12 }, pFinal = { x: cola.x, y: cola.y };
  const eI = guia('g-inicio', nariz, pInicio, 78, 0);
  const eA = guia('g-arco', nariz, pArco, 40, 1);
  const eF = guia('g-final', nariz, pFinal, 46, 2);
  const nodo = (id, p) => { const el = document.getElementById(id); if (el) { el.setAttribute('cx', p.x.toFixed(1)); el.setAttribute('cy', p.y.toFixed(1)); } };
  nodo('n-nariz', nariz); nodo('n-inicio', pInicio); nodo('n-arco', { x: arco.x, y: arco.y - 18 }); nodo('n-final', cola);
  const texto = (id, p, dx, dy) => { const el = document.getElementById(id); if (el) { el.setAttribute('x', (p.x + dx).toFixed(1)); el.setAttribute('y', (p.y + dy).toFixed(1)); } };
  if (eI) texto('t-inicio', eI, -24, -12);
  if (eA) texto('t-arco', eA, -12, -10);
  if (eF) texto('t-final', eF, -30, -14);

  const base = document.querySelector('.guia--base');
  if (base) { const yb = (centro(0) + grosor(0) * 0.5).toFixed(1); base.setAttribute('x1', 40); base.setAttribute('x2', 600); base.setAttribute('y1', yb); base.setAttribute('y2', yb); }

  /* ---------- Pelos (semilla fija para que salga siempre igual) ---------- */
  let semilla = 11;
  const rnd = () => { semilla = (semilla * 16807) % 2147483647; return (semilla - 1) / 2147483646; };
  const grupo = document.getElementById('ceja-pelos');
  const pelos = [];
  if (grupo) {
    for (let i = 0; i < 260; i++) {
      const t = Math.pow(rnd(), 0.92) * 0.98;
      const w = grosor(t);
      const u = rnd() - 0.5;
      const p = punto(t);
      const x = p.x + (rnd() - 0.5) * 3, y = p.y + u * w * 0.92;
      const p2 = punto(Math.min(1, t + 0.01));
      const tang = Math.atan2(p2.y - p.y, p2.x - p.x);
      let ang;
      if (t < 0.36) {
        const k = t / 0.36;
        ang = (-Math.PI / 2 + 0.28) * (1 - k) + (tang - 0.32 + u * 0.18) * k + (rnd() - 0.5) * 0.07;
      } else if (u > 0.12) ang = tang + 0.2 + (rnd() - 0.5) * 0.08;
      else ang = tang - 0.22 + u * 0.3 + (rnd() - 0.5) * 0.08;
      const L = Math.max(10, Math.min(30, w * 0.42 + 9 + rnd() * 7));
      const sx = x - Math.cos(ang) * L * 0.45, sy = y - Math.sin(ang) * L * 0.45;
      const ex = x + Math.cos(ang) * L * 0.55, ey = y + Math.sin(ang) * L * 0.55;
      const bend = (u > 0 ? 1 : -1) * L * 0.14;
      const cx = (sx + ex) / 2 - Math.sin(ang) * bend, cy = (sy + ey) / 2 + Math.cos(ang) * bend;
      const el = document.createElementNS(NS, 'path');
      el.setAttribute('d', `M${sx.toFixed(1)} ${sy.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`);
      el.setAttribute('pathLength', '1');
      el.setAttribute('class', 'pelo');
      el.style.strokeWidth = (0.9 + rnd() * 0.8).toFixed(2);
      el.style.opacity = (0.62 + rnd() * 0.36).toFixed(2);
      grupo.appendChild(el);
      pelos.push({ el, t });
    }
    pelos.sort((a, b) => a.t - b.t);
  }

  /* ---------- Técnicas ---------- */
  const mapa = $('.mapa');
  const notas = {
    polvo: 'Sombreado de puntos que se va degradando hacia el inicio. Sesión de 2 h 45 min.',
    pelo: 'Cada pelo dibujado a mano, siguiendo la dirección del tuyo. Sesión de 2 h 45 min.',
    hibrida: 'Pelo dibujado en el inicio y sombra en el cuerpo. Sesión de 2 h 45 min.'
  };
  let timers = [];
  const pintar = (modo, animar) => {
    if (!mapa) return;
    timers.forEach(clearTimeout); timers = [];
    mapa.dataset.modo = modo;
    const visibles = pelos.filter((p) => modo === 'pelo' || (modo === 'hibrida' && p.t < 0.42));
    const set = new Set(visibles);
    pelos.forEach((p) => { if (!set.has(p)) { p.el.classList.remove('is-on'); p.el.classList.add('is-off'); } });
    visibles.forEach((p, i) => {
      p.el.classList.remove('is-off');
      if (!animar || reduce) { p.el.classList.add('is-on'); return; }
      p.el.classList.remove('is-on');
      void p.el.getBoundingClientRect();
      timers.push(setTimeout(() => p.el.classList.add('is-on'), Math.min(900, i * (900 / Math.max(visibles.length, 1)))));
    });
  };
  const tabsT = $$('.tecnica');
  const marca = $('.tecnicas__marca');
  const nota = document.getElementById('mapa-nota');
  const elegir = (btn, animar = true, foco = false) => {
    tabsT.forEach((b) => { const on = b === btn; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
    if (marca) marca.style.setProperty('--idx', tabsT.indexOf(btn));
    if (foco) btn.focus();
    const modo = btn.dataset.modo;
    if (nota) {
      if (reduce || !animar) nota.textContent = notas[modo];
      else { nota.classList.add('is-swapping'); setTimeout(() => { nota.textContent = notas[modo]; nota.classList.remove('is-swapping'); }, 180); }
    }
    pintar(modo, animar);
  };
  tabsT.forEach((b, i) => {
    b.addEventListener('click', () => elegir(b));
    b.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      const n = tabsT[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabsT.length) % tabsT.length];
      elegir(n, true, true);
    });
  });

  if (mapa) {
    mapa.dataset.modo = 'hibrida';
    if (reduce) { mapa.classList.add('is-drawn'); pintar('hibrida', false); }
    else {
      requestAnimationFrame(() => requestAnimationFrame(() => mapa.classList.add('is-drawn')));
      setTimeout(() => pintar('hibrida', true), 650);
    }
  }

  /* ---------- Carta: pestañas ---------- */
  const tabsC = $$('.pestanas [role="tab"]');
  const abrir = (btn, foco = false) => {
    tabsC.forEach((b) => {
      const on = b === btn; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(b.getAttribute('aria-controls'));
      if (!panel) return;
      panel.hidden = !on;
      if (on && !reduce) { panel.classList.remove('is-entering'); void panel.offsetWidth; panel.classList.add('is-entering'); }
    });
    if (foco) btn.focus({ preventScroll: true });
  };
  tabsC.forEach((b, i) => {
    b.addEventListener('click', () => abrir(b));
    b.addEventListener('keydown', (e) => {
      const next = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (!next) return;
      e.preventDefault();
      abrir(tabsC[(i + next + tabsC.length) % tabsC.length], true);
    });
  });

  /* ---------- Revelados y trazos de sección ---------- */
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -12% 0px' });
  $$('[data-reveal], .trazo').forEach((el) => io.observe(el));

  /* ---------- Línea de repasos, ligada al scroll ---------- */
  const linea = $('[data-linea]');
  const tinta = linea && $('.linea__tinta', linea);
  const pasos = linea ? $$('.paso', linea) : [];
  const movil = window.matchMedia('(max-width: 60rem)');
  let pendiente = false;
  const actualizar = () => {
    pendiente = false;
    if (!linea || !tinta) return;
    const r = linea.getBoundingClientRect(), vh = window.innerHeight;
    const p = reduce ? 1 : Math.min(1, Math.max(0, (vh * 0.82 - r.top) / (r.height + vh * 0.25)));
    tinta.style.setProperty('--p', p.toFixed(3));
    pasos.forEach((li, i) => {
      const umbral = movil.matches ? (li.offsetTop / Math.max(1, linea.offsetHeight)) : i / pasos.length;
      li.classList.toggle('is-lit', p >= umbral + 0.02 || p >= 0.999);
    });
  };
  const pedir = () => { if (!pendiente) { pendiente = true; requestAnimationFrame(actualizar); } };
  window.addEventListener('scroll', pedir, { passive: true });
  window.addEventListener('resize', pedir);
  actualizar();

  /* ---------- Barra de reserva en móvil ---------- */
  const barra = document.getElementById('barra');
  const acciones = document.getElementById('hero-actions');
  const visita = document.querySelector('.visita__actions');
  if (barra && acciones && 'IntersectionObserver' in window) {
    const visto = new Map();
    const ioB = new IntersectionObserver((es) => {
      es.forEach((e) => visto.set(e.target, e.isIntersecting));
      const fuera = !visto.get(acciones) && acciones.getBoundingClientRect().bottom < 0;
      const on = fuera && !(visita && visto.get(visita));
      barra.classList.toggle('is-on', on);
      barra.setAttribute('aria-hidden', String(!on));
      const a = barra.querySelector('a'); if (a) a.tabIndex = on ? 0 : -1;
    });
    ioB.observe(acciones); if (visita) ioB.observe(visita);
  }
})();
