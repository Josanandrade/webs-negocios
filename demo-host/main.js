(() => {
  const PHONE = '34696606965';

  // Composer: the chosen service, the town and the details become the WhatsApp text.
  const form = document.querySelector('[data-composer]');
  if (form) {
    const preview = form.querySelector('[data-preview]');
    const hidden = form.querySelector('[data-text]');
    const where = form.querySelector('#donde');
    const detail = form.querySelector('#detalle');
    const build = () => {
      const svc = form.querySelector('input[name="servicio"]:checked');
      let t = 'Hola, quería información sobre ' + (svc ? svc.value : 'mi piscina') + '.';
      const w = where.value.trim();
      if (w) t += ' La piscina está en ' + w + '.';
      const d = detail.value.trim();
      if (d) t += ' ' + d;
      preview.textContent = t;
      hidden.value = t;
      return t;
    };
    form.addEventListener('input', build);
    form.addEventListener('change', build);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const url = 'https://wa.me/' + PHONE + '?text=' + encodeURIComponent(build());
      window.open(url, '_blank', 'noopener');
    });
    build();
  }

  // Water rising into each section, and staggered reveals.
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fills = document.querySelectorAll('[data-fill]');
  const reveals = document.querySelectorAll('[data-reveal]');
  if (reduce || !('IntersectionObserver' in window)) {
    fills.forEach((el) => el.classList.add('is-filled'));
    reveals.forEach((el) => el.classList.add('is-in'));
  } else {
    const fo = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-filled'); fo.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
    fills.forEach((el) => fo.observe(el));
    const ro = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); ro.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' });
    reveals.forEach((el) => ro.observe(el));
  }

  // Mobile bottom bar: only once the hero buttons have left the screen.
  const bar = document.querySelector('[data-bar]');
  const actions = document.querySelector('[data-hero-actions]');
  const contact = document.querySelector('#contacto');
  if (bar && actions && 'IntersectionObserver' in window) {
    let heroOut = false, contactIn = false;
    const sync = () => {
      const on = heroOut && !contactIn;
      bar.classList.toggle('is-on', on);
      bar.setAttribute('aria-hidden', on ? 'false' : 'true');
      bar.querySelectorAll('a').forEach((a) => a.setAttribute('tabindex', on ? '0' : '-1'));
    };
    let raf = 0;
    const stage = document.querySelector('[data-dive-stage]');
    // During the pinned dive the stage fills the screen: the bar waits until the dive has scrolled away.
    const check = () => { raf = 0; heroOut = actions.getBoundingClientRect().bottom < 0 && (!stage || stage.getBoundingClientRect().bottom < innerHeight * 0.6); sync(); };
    addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(check); }, { passive: true });
    check();
    if (contact) new IntersectionObserver(([e]) => { contactIn = e.isIntersecting; sync(); }).observe(contact);
  }
})();
