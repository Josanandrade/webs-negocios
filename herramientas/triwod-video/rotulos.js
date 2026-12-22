// Rótulos del vídeo (PNG transparentes a 1080 px de ancho) y la pantalla final, con la letra y colores de Triwod.
// Uso: node rotulos.js carpeta_salida AAAA-MM-DD (fecha del reto)
const { chromium } = require('playwright');
const OUT = (process.argv[2] || 'salida') + '/';
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const [, mes, dia] = (process.argv[3] || '').split('-').map(Number);
const DIA = dia ? `del ${dia} de ${MESES[mes - 1]}` : 'de ayer';
const FUENTES = '<link href="https://fonts.googleapis.com/css2?family=Rubik:wght@700;800&family=Nunito:wght@700;800&display=swap" rel="stylesheet">';
const caja = (html) => `${FUENTES}<style>html,body{margin:0;background:transparent}
  .c{margin:10px 12px;background:#17153b;color:#fff;border-radius:18px;padding:14px 16px;text-align:center;font:800 24px/1.2 Rubik;box-shadow:0 6px 0 rgba(0,0,0,.25)}
  .c b{color:#ffd23f;font-size:32px}.c small{display:block;font:800 19px/1.3 Rubik;color:#3ddc97;margin-top:6px}</style><div class="c">${html}</div>`;
const ROTULOS = {
  gancho: caja(`<b>El Triwod ${DIA}</b><br>3 escaleras, cambiando una letra cada vez<small>¿Cuánto tardas tú? 🤔</small>`),
  registro: caja('Pon tu nombre…<small>…y tu tiempo suma para tu provincia 🏆</small>'),
  clasificacion: caja('<b>¿Qué provincia gana hoy?</b><small>Juega y súmale puntos a la tuya</small>'),
};
(async () => {
  const br = await chromium.launch();
  const p = await br.newPage({ viewport: { width: 432, height: 300 }, deviceScaleFactor: 2.5 });
  for (const [k, html] of Object.entries(ROTULOS)) {
    await p.setContent(html); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
    const h = await p.evaluate(() => Math.ceil(document.querySelector('.c').getBoundingClientRect().bottom + 12));
    await p.screenshot({ path: OUT + k + '.png', omitBackground: true, clip: { x: 0, y: 0, width: 432, height: h } });
  }
  const t = (txt, v) => [...txt].map((c, i) => `<div class="t ${v.includes(i) ? 'v' : ''}">${c}</div>`).join('');
  await p.setViewportSize({ width: 432, height: 768 });
  await p.setContent(`${FUENTES}<style>
  body{margin:0;width:432px;height:768px;background:#ffd23f;color:#17153b;font-family:Rubik;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:22px}
  .f{display:flex;gap:6px}.t{width:52px;height:56px;display:grid;place-items:center;border-radius:11px;background:#17153b;color:#ffd23f;font:800 32px Rubik}.t.v{background:#1e9e6a;color:#fff}
  h1{font:800 40px/1.1 Rubik;margin:0;padding:0 24px}p{font:800 22px/1.35 Nunito;margin:0;color:#4a4670;padding:0 30px}
  .url{background:#ff5a36;color:#fff;border:4px solid #17153b;border-radius:16px;box-shadow:0 6px 0 #17153b;padding:14px 26px;font:800 34px Rubik}</style>
  <div class="f">${t('TRIWOD', [0, 1, 2])}</div><h1>¿Tú lo haces más rápido?</h1><div class="url">triwod.com</div><p>Gratis · Reto nuevo cada día a las 9:00<br>Suma puntos para tu provincia</p>`);
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(400);
  await p.screenshot({ path: OUT + 'cierre.jpg', type: 'jpeg', quality: 95 });
  await br.close();
})();
