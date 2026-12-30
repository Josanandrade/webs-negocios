(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const IG_DM = 'https://ig.me/m/studionervion';

  /* ---------- reveal once ---------- */
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('[data-reveal]').forEach((el) => io.observe(el));

  /* ---------- planner: days as lanes ---------- */
  const form = document.getElementById('planner');
  const lanesEl = document.getElementById('lanes');
  const msgEl = document.getElementById('planner-msg');
  const noteEl = document.getElementById('planner-note');
  const tardeOpt = document.querySelector('#seg-tarde input');
  const dayFmt = new Intl.DateTimeFormat('es-ES', { weekday: 'short' });
  const monthFmt = new Intl.DateTimeFormat('es-ES', { month: 'long' });
  const longFmt = new Intl.DateTimeFormat('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
  let chosen = null;

  const days = [];
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + 1);
  const festivos = ['1-1', '1-6', '2-28', '5-1', '8-15', '10-12', '11-1', '12-6', '12-8', '12-25'];
  while (days.length < 6) {
    const key = `${d.getMonth() + 1}-${d.getDate()}`;
    if (d.getDay() !== 0 && !festivos.includes(key)) days.push(new Date(d));
    d.setDate(d.getDate() + 1);
  }

  lanesEl.innerHTML = '';
  days.forEach((day, i) => {
    const sat = day.getDay() === 6;
    const li = document.createElement('li');
    li.className = 'lane';
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-pressed', i === 0 ? 'true' : 'false');
    b.dataset.sat = sat ? '1' : '0';
    b.dataset.label = longFmt.format(day);
    const wd = dayFmt.format(day).replace('.', '');
    b.innerHTML = `<span class="lane__day">${wd.charAt(0).toUpperCase() + wd.slice(1)} ${day.getDate()}</span>`
      + `<span class="lane__month">${monthFmt.format(day)}</span>`
      + `<span class="lane__pill">${sat ? 'Solo mañana' : 'Mañana y tarde'}</span>`;
    b.addEventListener('click', () => pick(b));
    li.appendChild(b);
    lanesEl.appendChild(li);
    if (i === 0) chosen = b;
  });

  function pick(b) {
    lanesEl.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    chosen = b;
    const sat = b.dataset.sat === '1';
    tardeOpt.disabled = sat;
    if (sat && tardeOpt.checked) form.querySelector('input[name="franja"][value="por la mañana"]').checked = true;
    compose();
  }

  function compose() {
    const fd = new FormData(form);
    const name = (fd.get('nombre') || '').toString().trim();
    const service = (fd.get('servicio') || '').toString().toLowerCase();
    const slot = fd.get('franja');
    const day = chosen ? chosen.dataset.label : '';
    const text = `Hola, soy ${name || '[tu nombre]'}. Quería cita de ${service} el ${day}, ${slot}. ¿Tenéis hueco?`;
    msgEl.textContent = text;
    return { text, name };
  }

  form.addEventListener('input', compose);
  form.addEventListener('change', compose);
  if (chosen) pick(chosen);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const { text, name } = compose();
    const nameInput = form.querySelector('input[name="nombre"]');
    if (!name) {
      noteEl.textContent = 'Escribe tu nombre para que sepamos quién eres.';
      nameInput.focus();
      return;
    }
    let copied = false;
    try { await navigator.clipboard.writeText(text); copied = true; } catch (err) { copied = false; }
    noteEl.textContent = copied
      ? 'Mensaje copiado. Se abre nuestro chat de Instagram: pégalo y envíalo.'
      : 'Se abre nuestro chat de Instagram: copia el mensaje de arriba y envíalo.';
    window.open(IG_DM, '_blank', 'noopener');
  });

  /* service links in the bento preselect the planner */
  document.querySelectorAll('[data-service]').forEach((a) => a.addEventListener('click', () => {
    const r = form.querySelector(`input[name="servicio"][value="${a.dataset.service}"]`);
    if (r) { r.checked = true; compose(); }
  }));

  /* ---------- trabajos: index follows the photo in view ---------- */
  const idx = document.querySelectorAll('.works__index li');
  const wio = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    const n = e.target.dataset.workFig;
    idx.forEach((li) => li.classList.toggle('is-active', li.dataset.work === n));
  }), { rootMargin: '-45% 0px -45% 0px' });
  document.querySelectorAll('[data-work-fig]').forEach((f) => wio.observe(f));

  /* ---------- mobile dock: only once the hero buttons have gone ---------- */
  const dock = document.getElementById('dock');
  const heroCta = document.querySelector('[data-hero-cta]');
  const booking = document.getElementById('reservar');
  let heroGone = false; let bookingIn = false;
  const setDock = () => {
    const on = heroGone && !bookingIn;
    dock.classList.toggle('is-on', on);
    dock.setAttribute('aria-hidden', String(!on));
    dock.querySelectorAll('a').forEach((a) => a.tabIndex = on ? 0 : -1);
  };
  new IntersectionObserver(([e]) => { heroGone = !e.isIntersecting && e.boundingClientRect.top < 0; setDock(); }).observe(heroCta);
  new IntersectionObserver(([e]) => { bookingIn = e.isIntersecting; setDock(); }, { threshold: 0.15 }).observe(booking);

  /* ---------- window light: across the hero photo, the paper beside it, one tile ---------- */
  const css = getComputedStyle(document.documentElement);
  const col = (n) => css.getPropertyValue(n).trim();
  const clearC = (c) => c.replace(')', ' / 0)');
  document.querySelectorAll('canvas.light').forEach((cv, k) => {
    const ctx = cv.getContext && cv.getContext('2d');
    if (!ctx) return;
    const onPaper = cv.classList.contains('light--paper');
    const bands = onPaper
      ? [{ c: col('--color-gold'), w: 0.26, off: 0.1, a: 0.32 }, { c: col('--spec-3'), w: 0.16, off: 0.52, a: 0.3 }, { c: col('--spec-2'), w: 0.12, off: 0.8, a: 0.45 }]
      : [{ c: col('--spec-2'), w: 0.36, off: 0.0, a: 0.85 }, { c: col('--spec-1'), w: 0.22, off: 0.45, a: 0.75 }];
    const cusp = col('--color-light');
    let W = 0; let H = 0; let raf = 0; let visible = true; let last = 0;
    const size = () => {
      const r = cv.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const draw = (t) => {
      ctx.clearRect(0, 0, W, H);
      const span = W + H;
      const phase = ((t + k * 9000) / 60000) % 1;
      ctx.save();
      ctx.translate(W / 2, H / 2);
      ctx.rotate(-0.42);
      bands.forEach((b) => {
        const x = (((phase + b.off) % 1) * span * 1.4) - span * 0.7;
        const bw = b.w * span;
        const g = ctx.createLinearGradient(x, 0, x + bw, 0);
        g.addColorStop(0, clearC(b.c));
        g.addColorStop(0.5, b.c);
        g.addColorStop(0.62, cusp);
        g.addColorStop(0.7, b.c);
        g.addColorStop(1, clearC(b.c));
        ctx.globalAlpha = b.a;
        ctx.fillStyle = g;
        ctx.fillRect(x, -span, bw, span * 2);
      });
      ctx.restore();
    };
    const loop = (t) => {
      raf = 0;
      if (!visible) return;
      if (t - last > 33) { draw(t); last = t; }
      raf = requestAnimationFrame(loop);
    };
    size();
    draw(18000);
    window.addEventListener('resize', () => { size(); draw(last || 18000); }, { passive: true });
    if (!reduce) {
      new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        if (visible && !raf) raf = requestAnimationFrame(loop);
      }).observe(cv);
    }
  });
})();
