(() => {
  const order = ['30', '60', '90'];
  const label = { '30': 'media hora', '60': 'una hora', '90': 'hora y media' };
  const lists = new Map([...document.querySelectorAll('[data-list]')].map((l) => [l.dataset.list, l]));
  const segs = [...document.querySelectorAll('[data-seg]')];
  const fills = [...document.querySelectorAll('[data-fill]')];
  const count = document.querySelector('[data-count]');
  const countLabel = document.querySelector('[data-count-label]');
  const from = document.querySelector('[data-from]');

  const stats = (t) => {
    const prices = [...lists.get(t).querySelectorAll('li b')].map((b) => parseFloat(b.textContent));
    return { n: prices.length, min: Math.min(...prices) };
  };

  const set = (t, animateRows) => {
    const idx = order.indexOf(t);
    segs.forEach((seg) => {
      seg.style.setProperty('--seg', idx);
      seg.querySelectorAll('button').forEach((b) => {
        const on = b.dataset.t === t;
        b.setAttribute('aria-checked', on);
        b.tabIndex = on ? 0 : -1;
      });
    });
    lists.forEach((l, k) => {
      const on = k === t;
      l.classList.toggle('is-on', on);
      if (on && animateRows) {
        l.querySelectorAll('li').forEach((li, i) => {
          li.style.setProperty('--r', i);
          li.style.animation = 'none';
          void li.offsetWidth;
          li.style.animation = '';
        });
      }
    });
    fills.forEach((f) => f.style.setProperty('--fill', (Number(t) / 90).toFixed(4)));
    const s = stats(t);
    if (count) count.textContent = s.n;
    if (countLabel) countLabel.textContent = (s.n === 1 ? 'sesión cabe en ' : 'sesiones caben en ') + label[t];
    if (from) from.textContent = s.min + '\u00a0€';
  };

  segs.forEach((seg) => {
    const btns = [...seg.querySelectorAll('button')];
    btns.forEach((b, i) => {
      b.addEventListener('click', () => set(b.dataset.t, true));
      b.addEventListener('keydown', (e) => {
        let j = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') j = (i + 1) % btns.length;
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') j = (i - 1 + btns.length) % btns.length;
        if (j === null) return;
        e.preventDefault();
        set(btns[j].dataset.t, true);
        btns[j].focus();
      });
    });
  });

  // the bar starts empty and settles at the default hour
  fills.forEach((f) => f.style.setProperty('--fill', 0));
  lists.get('60').classList.add('is-on');
  requestAnimationFrame(() => setTimeout(() => set('60', false), 1100));

  document.querySelectorAll('.hero__title .w').forEach((w, i) => w.style.setProperty('--w', i));

  // reveals
  const reveals = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-in'));
  }

  // mobile booking bar: only once the hero buttons have left the screen
  const bar = document.getElementById('bookbar');
  const heroActions = document.getElementById('hero-actions');
  if (bar && heroActions && 'IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => {
      bar.classList.toggle('is-on', !e.isIntersecting && e.boundingClientRect.top < 0);
    }).observe(heroActions);
  }
})();
