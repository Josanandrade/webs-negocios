/* Nemes · demo */
(() => {
  /* Reveals, once each */
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('[data-reveal]').forEach((el) => io.observe(el));

  /* Price list: category chips + search */
  const chips = [...document.querySelectorAll('[data-chips] .chip')];
  const cats = [...document.querySelectorAll('.cat')];
  const input = document.querySelector('[data-filter]');
  const empty = document.querySelector('[data-empty]');
  const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  let current = 'all';
  chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.cat === current)));
  const apply = () => {
    const q = input ? norm(input.value) : '';
    let shown = 0;
    cats.forEach((cat) => {
      const inCat = current === 'all' || cat.dataset.cat === current;
      let rows = 0;
      cat.querySelectorAll('.row').forEach((row) => {
        const hit = inCat && (!q || norm(row.dataset.name).includes(q));
        row.classList.toggle('is-off', !hit);
        if (hit) rows += 1;
      });
      cat.classList.toggle('is-off', rows === 0);
      shown += rows;
    });
    if (empty) empty.hidden = shown > 0;
  };
  chips.forEach((chip) => chip.addEventListener('click', () => {
    current = chip.dataset.cat;
    chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
    apply();
  }));
  apply();
  if (input) input.addEventListener('input', () => {
    if (input.value && current !== 'all') {
      current = 'all';
      chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.cat === 'all')));
    }
    apply();
  });

  /* Mobile booking bar: only once the hero buttons are gone, and not over the address band */
  const bar = document.querySelector('[data-mbar]');
  const heroActions = document.querySelector('[data-hero-actions]');
  const studio = document.querySelector('#estudio');
  if (bar && heroActions && studio) {
    const st = { hero: true, studio: false };
    const sync = () => bar.classList.toggle('is-on', !st.hero && !st.studio);
    new IntersectionObserver(([e]) => { st.hero = e.isIntersecting || e.boundingClientRect.top > 0; sync(); }).observe(heroActions);
    new IntersectionObserver(([e]) => { st.studio = e.isIntersecting; sync(); }, { rootMargin: '0px 0px -30% 0px' }).observe(studio);
  }
})();
