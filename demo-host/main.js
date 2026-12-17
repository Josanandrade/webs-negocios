/* Versátil Glow · demo */
(() => {
  // Número de WhatsApp (solo cifras, con prefijo 34). Vacío = se envía por Instagram.
  const WHATSAPP_NUMBER = '';
  const IG_HANDLE = 'versatil.glow';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Reveals, once each */
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('[data-reveal]').forEach((el) => io.observe(el));

  /* Contact links: WhatsApp when the number exists */
  if (WHATSAPP_NUMBER) {
    document.querySelectorAll('[data-ig-link]').forEach((a) => {
      a.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent('Hola, quería pedir cita en Versátil Glow.')}`;
      a.textContent = 'Pedir cita por WhatsApp';
    });
    const send = document.querySelector('[data-send-label]');
    if (send) send.textContent = 'Enviar por WhatsApp';
  }

  /* Booking card: builds the message */
  const form = document.querySelector('[data-booking]');
  if (form) {
    const name = form.querySelector('#b-name');
    const help = form.querySelector('#b-help');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const ok = name.value.trim().length > 1;
      name.toggleAttribute('aria-invalid', !ok);
      if (!ok) { name.setAttribute('aria-describedby', 'b-help'); help.textContent = 'Falta tu nombre para poder escribirte.'; name.focus(); return; }
      const fd = new FormData(form);
      const text = `Hola, soy ${fd.get('nombre').trim()}. Quería pedir cita para ${fd.get('motivo')}, mejor ${fd.get('cuando')}.`;
      if (WHATSAPP_NUMBER) {
        window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
        help.textContent = 'Se ha abierto WhatsApp con tu mensaje escrito.';
        return;
      }
      let copied = false;
      try { await navigator.clipboard.writeText(text); copied = true; } catch (err) { copied = false; }
      window.open(`https://ig.me/m/${IG_HANDLE}`, '_blank', 'noopener');
      help.textContent = copied
        ? 'Mensaje copiado. Pégalo en el chat de Instagram que se ha abierto.'
        : `Escribe esto en el chat de Instagram: «${text}»`;
    });
  }

  /* Services switcher: arrows move between tabs; without script every list shows */
  document.querySelectorAll('[data-switch]').forEach((sw) => {
    const tabs = [...sw.querySelectorAll('[role="tab"]')];
    const show = (t, focus) => {
      tabs.forEach((x) => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; document.getElementById(x.getAttribute('aria-controls')).hidden = !on; });
      if (focus) t.focus();
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => show(t));
      t.addEventListener('keydown', (e) => {
        const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (d) { e.preventDefault(); show(tabs[(i + d + tabs.length) % tabs.length], true); }
      });
    });
    show(tabs.find((t) => t.getAttribute('aria-selected') === 'true') || tabs[0]);
  });

  /* Mobile booking bar: only once the hero buttons are gone, and not over the booking card */
  const bar = document.querySelector('[data-mbar]');
  const heroActions = document.querySelector('[data-hero-actions]');
  const cita = document.querySelector('#cita');
  if (bar && heroActions && cita) {
    const st = { hero: true, cita: false };
    const sync = () => bar.classList.toggle('is-on', !st.hero && !st.cita);
    new IntersectionObserver(([e]) => { st.hero = e.isIntersecting || e.boundingClientRect.top > 0; sync(); }).observe(heroActions);
    new IntersectionObserver(([e]) => { st.cita = e.isIntersecting; sync(); }, { rootMargin: '0px 0px -20% 0px' }).observe(cita);
  }

  /* The air: a slow luminous haze behind the hero (WebGL, half size) */
  const canvas = document.querySelector('[data-air]');
  const toggle = document.querySelector('[data-air-toggle]');
  if (!canvas) return;
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, premultipliedAlpha: false });
  if (!gl) { if (toggle) toggle.hidden = true; return; }
  const css = getComputedStyle(document.documentElement);
  const toRGB = (v) => { const c = document.createElement('canvas').getContext('2d'); c.fillStyle = v; c.fillRect(0, 0, 1, 1); const d = c.getImageData(0, 0, 1, 1).data; return [d[0] / 255, d[1] / 255, d[2] / 255]; };
  const paper = toRGB(css.getPropertyValue('--color-paper').trim());
  const lit = toRGB(css.getPropertyValue('--color-card').trim());
  const taupe = toRGB(css.getPropertyValue('--color-taupe').trim());
  const vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const fs = `precision mediump float;uniform vec2 r;uniform float t;uniform vec3 a;uniform vec3 b;uniform vec3 c;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float fbm(vec2 p){float v=0.,w=.5;for(int i=0;i<5;i++){v+=w*n(p);p*=2.02;w*=.5;}return v;}
  void main(){vec2 uv=gl_FragCoord.xy/r;vec2 q=uv*vec2(r.x/r.y,1.)*1.6;
  vec2 w=vec2(fbm(q+vec2(0.,t*.035)),fbm(q+vec2(5.2,1.3-t*.03)));
  float v=fbm(q+2.2*w+vec2(0.,-t*.02));
  vec3 col=mix(a,b,smoothstep(.35,.75,v));col=mix(col,c,smoothstep(.62,.95,v)*.22);
  gl_FragColor=vec4(col,1.);}`;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { if (toggle) toggle.hidden = true; return; }
  gl.useProgram(pr);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const uR = gl.getUniformLocation(pr, 'r'), uT = gl.getUniformLocation(pr, 't');
  gl.uniform3fv(gl.getUniformLocation(pr, 'a'), paper);
  gl.uniform3fv(gl.getUniformLocation(pr, 'b'), lit);
  gl.uniform3fv(gl.getUniformLocation(pr, 'c'), taupe);
  const size = () => { const s = 0.5; canvas.width = Math.max(1, Math.round(canvas.clientWidth * s)); canvas.height = Math.max(1, Math.round(canvas.clientHeight * s)); gl.viewport(0, 0, canvas.width, canvas.height); gl.uniform2f(uR, canvas.width, canvas.height); };
  const state = { seen: true, held: reduce, raf: 0, t0: performance.now(), t: 8 };
  const draw = () => { gl.uniform1f(uT, state.t); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
  const loop = (now) => { state.t = 8 + (now - state.t0) / 1000; draw(); state.raf = requestAnimationFrame(loop); };
  const sync = () => {
    cancelAnimationFrame(state.raf);
    if (state.seen && !state.held) { state.t0 = performance.now() - (state.t - 8) * 1000; state.raf = requestAnimationFrame(loop); } else draw();
    if (toggle) toggle.textContent = state.held ? 'Mover fondo' : 'Pausar fondo';
  };
  size(); draw(); sync();
  addEventListener('resize', () => { size(); draw(); }, { passive: true });
  new IntersectionObserver(([e]) => { state.seen = e.isIntersecting; sync(); }).observe(canvas);
  if (toggle) toggle.addEventListener('click', () => { state.held = !state.held; sync(); });
})();
