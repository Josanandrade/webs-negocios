// Entrada escalonada de bloques al hacer scroll y barra superior que se recoge al bajar.
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
  });
}, { rootMargin: '0px 0px -10% 0px' });
document.querySelectorAll('[data-reveal]').forEach((el) => io.observe(el));

const nav = window.matchMedia('(min-width: 60.01rem)').matches ? document.querySelector('[data-nav]') : null;
let last = window.scrollY;
let ticking = false;
window.addEventListener('scroll', () => {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    const y = window.scrollY;
    if (nav) nav.classList.toggle('is-hidden', y > last && y > 80 && !nav.contains(document.activeElement));
    last = y;
    ticking = false;
  });
}, { passive: true });

// Barra de reserva en móvil: aparece cuando el botón de la portada ya no se ve.
const bar = document.querySelector('.bookbar');
const hero = document.querySelector('.hero');
if (bar && hero) {
  new IntersectionObserver(([e]) => bar.classList.toggle('is-shown', !e.isIntersecting), { threshold: 0 }).observe(hero);
}
