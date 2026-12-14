// Pestañas de la carta: sin JavaScript se ven todas las secciones.
const tabs = [...document.querySelectorAll('[role="tab"]')];
const panels = tabs.map((t) => document.getElementById(t.getAttribute('aria-controls')));
document.documentElement.classList.add('js');

function select(i, focus) {
  tabs.forEach((t, j) => {
    const on = i === j;
    t.setAttribute('aria-selected', String(on));
    t.tabIndex = on ? 0 : -1;
    panels[j].hidden = !on;
  });
  if (focus) tabs[i].focus();
}

tabs.forEach((t, i) => {
  t.addEventListener('click', () => select(i, false));
  t.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') select((i + 1) % tabs.length, true);
    if (e.key === 'ArrowLeft') select((i - 1 + tabs.length) % tabs.length, true);
  });
});
if (tabs.length) select(0, false);
