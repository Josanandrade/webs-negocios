(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NS = 'http://www.w3.org/2000/svg';

  // Reveals and band wipes: once, when they enter.
  const targets = document.querySelectorAll('[data-reveal], [data-band]');
  if (reduce || !('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('is-in'));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.06 });
    targets.forEach((el) => io.observe(el));
  }

  // The dyed name: strands painted from the root down, per technique.
  const recipes = {
    airtouch:   { n: 90,  w: [8, 18],  y: [90, 300],  sway: 22, cls: ['s1', 's2', 's1', 's3'], op: [0.6, 0.95] },
    balayage:   { n: 30,  w: [30, 56], y: [330, 560], sway: 60, cls: ['s2', 's3', 's2'],       op: [0.55, 0.85] },
    babylights: { n: 150, w: [3, 6],   y: [10, 90],   sway: 10, cls: ['s1', 's1', 's2'],       op: [0.5, 0.8] },
    starlights: { n: 26,  w: [10, 20], y: [140, 420], sway: 16, cls: ['s3', 's1'],             op: [0.9, 1] },
  };
  const seedRand = (seed) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const dye = document.querySelector('.dye');
  const svgs = dye ? Array.from(dye.querySelectorAll('.dye__svg')) : [];
  const paintOne = (svg, tech, first) => {
    const holder = svg.querySelector('[data-strands]');
    const W = +svg.dataset.w, H = +svg.dataset.h;
    const r = recipes[tech]; const rand = seedRand(7 + tech.length * 131 + W);
    const lerp = (a, t) => a[0] + (a[1] - a[0]) * t;
    const n = Math.round(r.n * W / 2482);
    const g = document.createElementNS(NS, 'g');
    // a second row of strands for the stacked layout's lower line
    const rows = H > 1200 ? [0, 1000] : [0];
    rows.forEach((off) => {
      for (let i = 0; i < n; i++) {
        const x = (i + rand() * 0.9) * (W / n);
        const y0 = off + lerp(r.y, rand());
        const a = (rand() - 0.5) * 2 * r.sway; const dx = (rand() - 0.5) * r.sway;
        const end = off + 1000; const h = end - y0;
        const p = document.createElementNS(NS, 'path');
        p.setAttribute('d', `M${x.toFixed(1)} ${y0.toFixed(1)}C${(x + a).toFixed(1)} ${(y0 + h / 3).toFixed(1)} ${(x - a).toFixed(1)} ${(y0 + 2 * h / 3).toFixed(1)} ${(x + dx).toFixed(1)} ${end}`);
        p.setAttribute('stroke-width', lerp(r.w, rand()).toFixed(1));
        p.setAttribute('class', r.cls[i % r.cls.length]);
        p.style.opacity = lerp(r.op, rand()).toFixed(2);
        if (!reduce) {
          p.style.transform = 'scaleY(0)';
          p.style.transition = `transform ${first ? 1100 : 760}ms cubic-bezier(0.16, 1, 0.3, 1) ${Math.round(rand() * (first ? 520 : 320)) + (off ? 120 : 0)}ms`;
        }
        g.appendChild(p);
      }
    });
    const old = Array.from(holder.children);
    holder.appendChild(g);
    if (reduce) { old.forEach((o) => o.remove()); return; }
    old.forEach((o) => { o.style.transition = 'opacity 260ms cubic-bezier(0.7, 0, 0.84, 0)'; o.style.opacity = '0'; setTimeout(() => o.remove(), 300); });
    requestAnimationFrame(() => requestAnimationFrame(() => g.querySelectorAll('path').forEach((p) => { p.style.transform = 'scaleY(1)'; })));
  };
  const paint = (tech, first) => svgs.forEach((svg) => paintOne(svg, tech, first));

  const picks = Array.from(document.querySelectorAll('.pick'));
  const ficha = document.querySelector('.ficha');
  const cap = { price: document.querySelector('[data-cap-price]'), time: document.querySelector('[data-cap-time]'), line: document.querySelector('[data-cap-line]') };
  const choose = (btn, focus) => {
    picks.forEach((b) => { const on = b === btn; b.setAttribute('aria-checked', String(on)); b.tabIndex = on ? 0 : -1; });
    if (dye.dataset.tech === btn.dataset.pick) return;
    dye.dataset.tech = btn.dataset.pick; paint(btn.dataset.pick, false);
    cap.price.textContent = btn.dataset.price; cap.time.textContent = btn.dataset.time; cap.line.textContent = btn.dataset.line;
    if (!reduce && ficha) { ficha.classList.remove('is-swap'); void ficha.offsetWidth; ficha.classList.add('is-swap'); }
    if (focus) btn.focus({ preventScroll: true });
  };
  picks.forEach((b, i) => {
    b.addEventListener('click', () => choose(b, false));
    b.addEventListener('keydown', (e) => {
      const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (d) { e.preventDefault(); choose(picks[(i + d + picks.length) % picks.length], true); }
    });
  });
  if (dye) paint(dye.dataset.tech, true);

  // Price tabs with a sliding mark.
  const tablist = document.querySelector('.tabs');
  const tabs = Array.from(document.querySelectorAll('.tabs [role="tab"]'));
  const mark = document.querySelector('.tabs__mark');
  const place = () => {
    const t = tabs.find((x) => x.getAttribute('aria-selected') === 'true');
    if (!t || !mark) return;
    mark.style.setProperty('--mark-y', `${t.offsetTop}px`);
    mark.style.setProperty('--mark-x', `${t.offsetLeft}px`);
    mark.style.setProperty('--mark-s', (t.offsetWidth / 100).toFixed(3));
  };
  const select = (tab, focus) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(t.getAttribute('aria-controls'));
      if (!panel) return;
      panel.hidden = !on;
      if (on && !reduce) {
        panel.querySelectorAll('li').forEach((li, i) => li.style.setProperty('--r', i));
        panel.classList.remove('is-swap'); void panel.offsetWidth; panel.classList.add('is-swap');
      }
    });
    place();
    if (focus) tab.focus({ preventScroll: true });
    if (tablist && tablist.scrollWidth > tablist.clientWidth) tab.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(tab, false));
    tab.addEventListener('keydown', (e) => {
      const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (d) { e.preventDefault(); select(tabs[(i + d + tabs.length) % tabs.length], true); }
      if (e.key === 'Home') { e.preventDefault(); select(tabs[0], true); }
      if (e.key === 'End') { e.preventDefault(); select(tabs[tabs.length - 1], true); }
    });
  });
  place();
  addEventListener('resize', place, { passive: true });
  if (document.fonts) document.fonts.ready.then(place);

  // Gloss: a shine passes once over each figure.
  document.querySelectorAll('[data-gloss]').forEach((el) => {
    const s = document.createElement('span');
    s.className = 'gloss__shine'; s.setAttribute('aria-hidden', 'true'); s.textContent = el.textContent;
    el.appendChild(s);
  });

  // Mobile booking bar: only once the hero's buttons are gone and before the address block.
  const bar = document.querySelector('[data-bar]');
  const heroActions = document.getElementById('hero-actions');
  const where = document.getElementById('donde');
  if (bar && heroActions && 'IntersectionObserver' in window) {
    const st = { hero: true, where: false };
    const sync = () => bar.classList.toggle('is-on', !st.hero && !st.where);
    new IntersectionObserver(([e]) => { st.hero = e.isIntersecting || e.boundingClientRect.top > 0; sync(); }).observe(heroActions);
    if (where) new IntersectionObserver(([e]) => { st.where = e.isIntersecting; sync(); }, { threshold: 0.15 }).observe(where);
  }
})();
