(() => {
  const root = document.documentElement;
  root.classList.add('js');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('is-ready')));

  // One reveal: staggered 28px rise, once.
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  document.querySelectorAll('.reveal, .dist').forEach((el) => io.observe(el));

  // Cera: toggle and time sum.
  const seg = document.querySelector('.seg');
  const sets = document.querySelectorAll('.zonas');
  const total = document.querySelector('[data-total]');
  const txt = document.querySelector('[data-total-txt]');
  const sum = () => {
    const visible = document.querySelector('.zonas:not([hidden])');
    const checked = [...visible.querySelectorAll('input:checked')];
    const min = checked.reduce((a, i) => a + Number(i.value), 0);
    if (total.textContent !== String(min)) {
      total.textContent = min;
      if (!reduce) { total.classList.remove('tick'); void total.offsetWidth; total.classList.add('tick'); }
    }
    if (!checked.length) { txt.textContent = 'Marca una zona para sumar el tiempo en cabina.'; return; }
    const priced = checked.filter((i) => i.dataset.price);
    let t = checked.length === 1 ? 'Una zona, tiempo aproximado en cabina.' : `${checked.length} zonas, tiempo aproximado en cabina.`;
    if (priced.length && priced.length === checked.length) t += ` Suman ${priced.reduce((a, i) => a + Number(i.dataset.price), 0)} €.`;
    else t += ' El precio de cada zona, en Booksy.';
    txt.textContent = t;
  };
  seg.querySelectorAll('.seg__opt').forEach((b) => b.addEventListener('click', () => {
    const k = b.dataset.set;
    seg.dataset.on = k;
    seg.querySelectorAll('.seg__opt').forEach((o) => o.setAttribute('aria-checked', String(o === b)));
    sets.forEach((f) => { f.hidden = f.dataset.set !== k; });
    sum();
  }));
  seg.addEventListener('keydown', (e) => {
    if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    const opts = [...seg.querySelectorAll('.seg__opt')];
    const next = opts.find((o) => o.getAttribute('aria-checked') !== 'true');
    next.click(); next.focus(); e.preventDefault();
  });
  document.querySelectorAll('.zonas input').forEach((i) => i.addEventListener('change', sum));

  // Mobile booking bar: only once the hero buttons have left the screen.
  const barra = document.getElementById('barra');
  const heroActions = document.querySelector('.fichero__front');
  const pie = document.querySelector('.pie');
  let heroGone = false, pieIn = false;
  const setBar = () => {
    const on = heroGone && !pieIn;
    barra.classList.toggle('is-on', on);
    barra.setAttribute('aria-hidden', String(!on));
    barra.querySelector('a').tabIndex = on ? 0 : -1;
  };
  new IntersectionObserver(([e]) => { heroGone = !e.isIntersecting && e.boundingClientRect.top < 0; setBar(); }).observe(heroActions);
  new IntersectionObserver(([e]) => { pieIn = e.isIntersecting; setBar(); }).observe(pie);

  // Rail progress bar for native scroll (mobile and reduced motion).
  const rail = document.querySelector('.rail');
  const bar = document.querySelector('.rail__bar');
  const setP = (p) => bar.style.setProperty('--p', Math.max(0.12, Math.min(1, p)).toFixed(3));
  rail.addEventListener('scroll', () => { const m = rail.scrollWidth - rail.clientWidth; if (m > 0) setP(rail.scrollLeft / m); }, { passive: true });

  if (reduce || !window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  const mm = gsap.matchMedia();
  mm.add('(min-width: 60.0625rem)', () => {
    // Pinned price rail: vertical scroll moves the cards sideways; every frame shows prices.
    const track = document.querySelector('.rail__track');
    rail.style.overflowX = 'hidden';
    const dist = () => Math.max(0, track.scrollWidth - rail.clientWidth + 2 * parseFloat(getComputedStyle(rail).paddingLeft) - parseFloat(getComputedStyle(rail).paddingLeft));
    const tween = gsap.to(track, {
      x: () => -Math.max(0, track.scrollWidth - (rail.clientWidth - 2 * parseFloat(getComputedStyle(rail).paddingLeft))),
      ease: 'none',
      scrollTrigger: {
        trigger: '.precios__pin', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 0.6, invalidateOnRefresh: true,
        onUpdate: (s) => setP(s.progress)
      }
    });
    return () => { rail.style.overflowX = ''; tween.scrollTrigger && tween.scrollTrigger.kill(); gsap.set(track, { x: 0 }); };
  });

  // Section transition: the coral reviews field opens from the centre as it arrives.
  gsap.fromTo('.resenas', { '--open': '12%' }, {
    '--open': '0%', ease: 'none',
    scrollTrigger: { trigger: '.resenas', start: 'top 95%', end: 'top 35%', scrub: 0.5 }
  });
})();
