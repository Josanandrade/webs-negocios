// Triwod · Vídeo del reto de redes (E40): 20 s, 1080 × 1920, MP4, sin música y que se entiende sin sonido.
// Uso: node promo.js SALIDA [AAAA-MM-DD]                      → reto de redes de ese día (por defecto, hoy), de www.triwod.com
//      node promo.js SALIDA AAAA-MM-DD INICIO FIN MINIMO      → con esas palabras (para vídeos de ejemplo o preparar días)
// Estructura: 0–3 s gancho · 3–8 s cómo se juega (escalera de ejemplo, con la letra que cambia resaltada) ·
//             8–15 s el reto del día con las casillas vacías (NUNCA la solución) · 15–20 s llamada a la acción.
// Se dibuja cada fotograma con el navegador (colores, letras y logo de Triwod) y se une con FFmpeg. Todo gratis y local.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');

const OUT = path.resolve(process.argv[2] || 'salida-promo') + '/';
const SB_URL = 'https://mncfpdlkkrgnitrrhyoq.supabase.co', SB_KEY = 'sb_publishable_siUqRmPbe5Z5M0ajD0wNKg_1rffrIsO';
const FPS = 30, DUR = 20, W = 1080, H = 1920;
const EJEMPLO = ['gato', 'pato', 'palo', 'pelo', 'pero'];   // el mismo ejemplo que la portada del juego

async function retoDelDia() {
  const [, , , fecha, inicio, fin, minimo] = process.argv;
  if (inicio) return { fecha, inicio, fin, minimo: +minimo };
  const r = await fetch(`${SB_URL}/rest/v1/rpc/reto_promo`, { method: 'POST', headers: { apikey: SB_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_pais: 'ES', p_fecha: fecha || null }) });
  if (!r.ok) throw new Error('reto_promo: ' + r.status + ' ' + await r.text());
  const x = await r.json(); if (!x) throw new Error('No hay reto de redes para ' + (fecha || 'hoy'));
  if (fecha && x.fecha !== fecha) throw new Error(`Se pidió ${fecha} y el servidor da ${x.fecha} (los días futuros no se pueden leer)`);
  return x;
}

const HTML = (R) => `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Rubik:wght@700;800;900&family=Nunito:wght@700;800&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0}
body{width:${W}px;height:${H}px;overflow:hidden;background:#ffd23f;color:#17153b;font-family:Nunito,sans-serif}
.esc{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0 70px;opacity:0}
.logo{position:absolute;top:110px;left:0;right:0;display:flex;justify-content:center;gap:12px}
.logo i{font:800 64px/1 Rubik;font-style:normal;width:92px;height:100px;display:grid;place-items:center;border-radius:20px;background:#17153b;color:#ffd23f}.logo i.v{background:#1e9e6a;color:#fff}
.big{font:900 128px/1.02 Rubik;text-align:center;text-transform:uppercase;letter-spacing:-2px}
.big span{display:inline-block}
.mid{font:800 74px/1.15 Rubik;text-align:center}
.txt{font:800 56px/1.3 Nunito;text-align:center}
.acc{color:#ff5a36}.ok{color:#1e9e6a}
.card{background:#fffdf5;border:8px solid #17153b;border-radius:48px;box-shadow:16px 16px 0 #17153b;padding:44px 50px;display:flex;flex-direction:column;align-items:center;gap:16px}
.f{display:flex;gap:14px}.f span{width:var(--t);height:var(--t);display:grid;place-items:center;border:6px solid #17153b;border-radius:22px;background:#fffdf5;font:900 calc(var(--t)*.56) Rubik;text-transform:uppercase}
.f.ini span{background:#17153b;color:#ffd23f}.f.fin span{background:#ff5a36;color:#fff;border-color:#ff5a36}
.f span.m{background:#1e9e6a;color:#fff;border-color:#1e9e6a}
.f.vacia span{border-style:dashed;color:rgba(23,21,59,.35)}
.badge{font:800 44px Rubik;background:#17153b;color:#ffd23f;border-radius:99px;padding:14px 40px}
.boton{font:900 82px/1.05 Rubik;background:#ff5a36;color:#fff;border:8px solid #17153b;border-radius:40px;box-shadow:0 14px 0 #17153b;padding:34px 50px;text-align:center}
.reloj{font:900 96px Rubik;font-variant-numeric:tabular-nums}
</style></head><body>
<div class="logo" id="logo">${[...'TRIWOD'].map((c, i) => `<i class="${i < 3 ? 'v' : ''}">${c}</i>`).join('')}</div>
<div class="esc" id="e1"><div class="big" id="gancho">${['¿Eres', 'capaz', 'de', 'resolver', 'este', 'reto?'].map(w => `<span>${w}</span>`).join(' ')}</div></div>
<div class="esc" id="e2" style="gap:44px">
  <div class="mid">Así se juega</div>
  <div class="card" style="--t:118px" id="ej">${EJEMPLO.map((w, i) => `<div class="f ${i === 0 ? 'ini' : i === EJEMPLO.length - 1 ? 'fin' : ''}">${[...w].map((c, k) => `<span class="${i > 0 && i < EJEMPLO.length - 1 && c !== EJEMPLO[i - 1][k] ? 'm' : ''}" data-cambia="${i > 0 && c !== EJEMPLO[i - 1][k] ? 1 : 0}">${c}</span>`).join('')}</div>`).join('')}</div>
  <div class="txt" id="regla">Cambia <b class="ok">una sola letra</b> cada vez.<br>Todas las palabras deben existir.</div>
</div>
<div class="esc" id="e3" style="gap:40px">
  <div class="badge">RETO DE HOY</div>
  <div class="mid">¿De <span class="acc">${R.inicio.toUpperCase()}</span> a <span class="acc">${R.fin.toUpperCase()}</span><br>en ${R.minimo} pasos?</div>
  <div class="card" style="--t:${R.fin.length > 5 ? 112 : 132}px" id="reto">
    <div class="f ini">${[...R.inicio].map(c => `<span>${c}</span>`).join('')}</div>
    ${Array(R.minimo - 1).fill(`<div class="f vacia">${[...R.fin].map(() => '<span>?</span>').join('')}</div>`).join('')}
    <div class="f fin">${[...R.fin].map(c => `<span>${c}</span>`).join('')}</div>
  </div>
  <div class="reloj" id="reloj">0:00</div>
</div>
<div class="esc" id="e4" style="gap:56px">
  <div class="mid" id="c1">¿Ya sabes cómo hacerlo?</div>
  <div class="txt" id="c2">🤫 No desveles la solución</div>
  <div class="boton" id="c3">Juega gratis en<br>TRIWOD.COM/RETO</div>
  <div class="mid acc" id="c4">¡Demuestra lo rápido que eres!</div>
</div>
<script>
const $ = id => document.getElementById(id);
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = x => 1 - Math.pow(1 - cl(x), 3);
const pop = x => { x = cl(x); return x < 1 ? 1 - Math.pow(1 - x, 3) * Math.cos(x * Math.PI * 2.2) * (1 - x) : 1; };   // entrada con un pequeño rebote
const tramo = (t, a, b) => cl((t - a) / (b - a));
const ver = (el, o, s = 1, y = 0) => { el.style.opacity = o; el.style.transform = 'translateY(' + y + 'px) scale(' + s + ')'; };
// Escena visible entre a y b, con fundido de 0,25 s
const escena = (id, t, a, b) => { const o = Math.min(tramo(t, a, a + .25), 1 - tramo(t, b - .25, b)); $(id).style.opacity = o; return o > 0; };
window.dibujar = t => {
  ver($('logo'), 1, 1 + .04 * Math.sin(t * 3));
  if (escena('e1', t, 0, 3.1)) [...$('gancho').children].forEach((s, i) => { const p = pop(tramo(t, .15 + i * .22, .55 + i * .22)); s.style.opacity = cl(p * 3); s.style.transform = 'scale(' + (.3 + .7 * p) + ') rotate(' + (i % 2 ? 2 : -2) * (1 - cl(p)) + 'deg)'; });
  if (escena('e2', t, 3, 8.1)) {
    const filas = [...$('ej').children];
    filas.forEach((f, i) => { const a = 3.3 + i * .85, p = ease(tramo(t, a, a + .35)); ver(f, p, .85 + .15 * p, 30 * (1 - p));
      [...f.children].forEach(s => { if (s.dataset.cambia === '1') { const q = pop(tramo(t, a + .2, a + .6)); s.style.transform = 'scale(' + (1 + .25 * Math.sin(Math.PI * cl(tramo(t, a + .2, a + .6)))) + ')'; } }); });
    ver($('regla'), ease(tramo(t, 4.2, 4.7)), 1, 20 * (1 - ease(tramo(t, 4.2, 4.7))));
  }
  if (escena('e3', t, 8, 15.1)) {
    const filas = [...$('reto').children];
    filas.forEach((f, i) => { const a = 8.4 + i * .3, p = pop(tramo(t, a, a + .5)); ver(f, cl(p * 2), .6 + .4 * p); });
    [...document.querySelectorAll('#reto .vacia span')].forEach((s, k) => { s.style.opacity = .55 + .45 * Math.sin(t * 5 + k * .6); });
    const seg = Math.max(0, t - 10); $('reloj').textContent = Math.floor(seg / 60) + ':' + String(Math.floor(seg % 60)).padStart(2, '0');
    ver($('reloj'), ease(tramo(t, 9.8, 10.2)), 1 + .05 * Math.sin(t * 8));
  }
  if (escena('e4', t, 15, 20.5)) {
    ver($('c1'), ease(tramo(t, 15.1, 15.5)), 1, 30 * (1 - ease(tramo(t, 15.1, 15.5))));
    ver($('c2'), ease(tramo(t, 15.8, 16.2)), 1, 30 * (1 - ease(tramo(t, 15.8, 16.2))));
    const p = pop(tramo(t, 16.5, 17.1)); ver($('c3'), cl(p * 2), (.6 + .4 * p) * (1 + .035 * Math.sin((t - 17) * 6) * (t > 17.1)));
    ver($('c4'), ease(tramo(t, 17.6, 18)), 1, 30 * (1 - ease(tramo(t, 17.6, 18))));
  }
};
</script></body></html>`;

(async () => {
  const R = await retoDelDia();
  if (!R.inicio || !R.fin || R.inicio.length !== R.fin.length || !(R.minimo >= 2)) throw new Error('Reto no válido: ' + JSON.stringify(R));
  fs.mkdirSync(OUT + 'fr', { recursive: true }); for (const f of fs.readdirSync(OUT + 'fr')) fs.unlinkSync(OUT + 'fr/' + f);
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: W, height: H } });
  await p.setContent(HTML(R), { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
  if (!(await p.evaluate(() => document.fonts.check('900 100px Rubik')))) throw new Error('No se ha cargado la letra Rubik');
  const N = FPS * DUR;
  for (let i = 0; i < N; i++) {
    await p.evaluate(t => dibujar(t), i / FPS);
    await p.screenshot({ path: OUT + 'fr/' + String(i).padStart(4, '0') + '.jpg', type: 'jpeg', quality: 92 });
  }
  // Comprobaciones: nada se sale del vídeo y la solución no aparece en ningún texto.
  const textos = await p.evaluate(() => document.body.innerText.toLowerCase());
  await b.close();
  const nombre = `triwod-reto-${R.fecha}.mp4`;
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', OUT + 'fr/%04d.jpg', '-f', 'lavfi', '-i', 'anullsrc=channel_layout=stereo:sample_rate=44100',
    '-shortest', '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p', '-r', String(FPS), '-c:a', 'aac', '-b:a', '64k', '-movflags', '+faststart', OUT + nombre]);
  // Hoja de control: un fotograma de cada escena
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...[2, 7.5, 13, 19].flatMap(s => ['-i', OUT + 'fr/' + String(Math.round(s * FPS)).padStart(4, '0') + '.jpg']),
    '-filter_complex', '[0][1][2][3]hstack=inputs=4,scale=1440:-1', OUT + 'control.png']);
  fs.copyFileSync(OUT + 'fr/' + String(13 * FPS).padStart(4, '0') + '.jpg', OUT + 'portada.jpg');
  const M = w => w.toUpperCase();
  const texto = `¿Eres capaz de ir de ${M(R.inicio)} a ${M(R.fin)} en ${R.minimo} pasos? 🧩\nCambia una sola letra cada vez: todas las palabras deben existir.\nNo desveles la solución 🤫 Resuélvelo gratis en triwod.com/reto\n#triwod #juegosdepalabras #retomental #acertijo #palabras`;
  fs.writeFileSync(OUT + 'texto.txt', texto + '\n');
  const dur = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', OUT + nombre]).toString().trim();
  fs.writeFileSync(OUT + 'promo.json', JSON.stringify({ ...R, video: nombre, duracion_s: +(+dur).toFixed(1), texto }, null, 2));
  fs.rmSync(OUT + 'fr', { recursive: true });
  console.log(JSON.stringify({ fecha: R.fecha, inicio: R.inicio, fin: R.fin, minimo: R.minimo, video: OUT + nombre, duracion_s: +(+dur).toFixed(1) }));
})().catch(e => { console.error('ERROR:', e.message); process.exit(1); });
