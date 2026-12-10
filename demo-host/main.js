// Bella Beauty Montequinto · demo estática
// PENDIENTE: cuando Estefi confirme su número, escribirlo aquí con prefijo (p. ej. '34600000000').
// Con número, todos los botones "Pedir cita" abren WhatsApp; sin número, abren su Instagram.
const WHATSAPP_NUMBER = '';

(() => {
  if (WHATSAPP_NUMBER) {
    const msg = encodeURIComponent('Hola Estefi, me gustaría pedir cita en Bella Beauty.');
    document.querySelectorAll('[data-cita]').forEach((a) => {
      a.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`;
      if (a.textContent.includes('Instagram')) a.textContent = 'Pedir cita por WhatsApp';
    });
  }

  // nav: hairline once the page scrolls
  const nav = document.querySelector('[data-nav]');
  const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // staggered entrances: siblings inside the same parent rise one after another
  const groups = new Map();
  document.querySelectorAll('[data-reveal]').forEach((el) => {
    const p = el.parentElement;
    const n = groups.get(p) || 0;
    el.style.setProperty('--i', n);
    groups.set(p, n + 1);
  });

  const sections = document.querySelectorAll('.cat, .estefi, .centro, .visit');
  if (!('IntersectionObserver' in window)) {
    document.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('is-in'));
    sections.forEach((s) => s.classList.add('is-in'));
    return;
  }
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -12% 0px' });
  document.querySelectorAll('[data-reveal]').forEach((el) => io.observe(el));
  sections.forEach((s) => io.observe(s));

  // nav: mark the section in view
  const links = [...document.querySelectorAll('.nav__links a')];
  const spy = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    links.forEach((a) => a.toggleAttribute('aria-current', a.getAttribute('href') === `#${e.target.id}`));
    links.forEach((a) => { if (a.hasAttribute('aria-current')) a.setAttribute('aria-current', 'true'); });
  }), { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('main section[id]').forEach((s) => spy.observe(s));
})();
