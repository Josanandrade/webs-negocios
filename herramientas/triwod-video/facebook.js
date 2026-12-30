// Triwod · Imágenes diarias para grupos de Facebook: un reto para jugar en los comentarios y la solución del reto del día anterior.
// Uso: node facebook.js SALIDA [--solucion AAAA-MM-DD:N] [--reto AAAA-MM-DD:N]
//
// Solo usa días YA CERRADOS (los mismos que publica www.triwod.com/soluciones), leídos con la clave pública: nunca el reto en curso.
// A primera hora (antes de las 9:00) el último día cerrado es el del vídeo diario, que enseña sus soluciones; por eso:
//   - reto     = el penúltimo día cerrado;
//   - solución = el antepenúltimo (es decir, el reto que se publicó el día anterior).
// De cada día se usa una sola escalera, que va rotando (fácil, media, difícil) según la fecha: escalera = (días desde 1970 + 2) % 3.
// --reto / --solucion fuerzan otro día y escalera (N = 0, 1 o 2), por ejemplo para enlazar con un reto publicado a mano.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');

const SB_URL = 'https://mncfpdlkkrgnitrrhyoq.supabase.co', SB_KEY = 'sb_publishable_siUqRmPbe5Z5M0ajD0wNKg_1rffrIsO';
const OUT = path.resolve(process.argv[2] || 'salida-facebook') + '/';
const opcion = k => { const i = process.argv.indexOf(k); if (i < 0) return null; const [f, n] = process.argv[i + 1].split(':'); return { fecha: f, idx: Number(n) }; };

const rpc = async (fn, args) => {
  const r = await fetch(`${SB_URL}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { apikey: SB_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(args) });
  if (!r.ok) throw new Error(`${fn}: ${r.status} ${await r.text()}`);
  return r.json();
};
const escaleraDe = f => (Math.round(Date.parse(f + 'T00:00:00Z') / 864e5) + 2) % 3;

// Camino más corto con el diccionario del juego (por si nadie hizo esa escalera en el mínimo), igual que en la web.
function masCorta(ini, fin) {
  const dir = path.join(__dirname, '../../prototipos/triwod/palabras'), f = fs.readdirSync(dir).find(x => x.startsWith('es-ES.'));
  const d = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')), n = String(fin.length);
  const S = new Set(d.palabras[n].split(' ')), C = new Set((d.comunes?.[n] || '').split(' ')), abc = [...new Set(Object.values(d.palabras).join('').replace(/\s/g, ''))];
  const vec = w => { const o = []; for (let k = 0; k < w.length; k++) for (const c of abc) if (c !== w[k]) { const x = w.slice(0, k) + c + w.slice(k + 1); if (S.has(x)) o.push(x); } return o; };
  const dist = new Map([[fin, 0]]), q = [fin];
  while (q.length) { const x = q.shift(); if (x === ini) break; for (const y of vec(x)) if (!dist.has(y)) { dist.set(y, dist.get(x) + 1); q.push(y); } }
  const sol = []; let x = ini;
  while (x !== fin) { const op = vec(x).filter(y => dist.get(y) === dist.get(x) - 1).sort((a, b) => C.has(b) - C.has(a)); x = op[0]; sol.push(x); }
  return sol;
}

async function escalera({ fecha, idx }) {
  const d = await rpc('soluciones_dia', { p_pais: 'ES', p_fecha: fecha });
  if (!d) throw new Error('Ese día no está cerrado o no existe: ' + fecha);
  const e = d.escaleras[idx];
  const pasos = e.caminos?.[0]?.pasos || masCorta(e.inicio, e.fin);
  return { fecha, idx, inicio: e.inicio, fin: e.fin, minimo: e.minimo, pasos, camino_real: !!e.caminos?.[0],
    otros_caminos: (e.caminos || []).slice(1).map(c => c.pasos), completaron: e.completaron, en_minimo: e.en_minimo,
    url: `https://www.triwod.com/soluciones/${fecha}` };
}

const MAY = w => w.toLocaleUpperCase('es');
const fila = (w, cls) => `<div class="f ${cls}">${[...w].map(c => `<span>${c}</span>`).join('')}</div>`;
const css = n => { const t = n <= 5 ? 96 : n === 6 ? 84 : 74; return `body{margin:0;width:1080px;height:1350px;background:#ffd23f;color:#17153b;font-family:Nunito,sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:56px 60px 52px;box-sizing:border-box}
.logo{display:flex;gap:8px}.logo i{font:800 44px/1 Rubik;font-style:normal;width:62px;height:68px;display:grid;place-items:center;border-radius:14px;background:#17153b;color:#ffd23f}.logo i.v{background:#1e9e6a;color:#fff}
h1{font:800 62px/1.12 Rubik;text-align:center;margin:0}h1 b{color:#ff5a36}
.card{background:#fffdf5;border:6px solid #17153b;border-radius:36px;box-shadow:12px 12px 0 #17153b;padding:30px 44px;display:flex;flex-direction:column;align-items:center;gap:${n > 5 ? 9 : 12}px}
.f{display:flex;gap:10px}.f span{width:${t}px;height:${t}px;display:grid;place-items:center;border:5px solid #17153b;border-radius:16px;background:#fffdf5;font:800 ${Math.round(t * .54)}px Rubik}
.f.ini span{background:#17153b;color:#ffd23f}.f.fin span{background:#ff5a36;color:#fff;border-color:#ff5a36}.f.ok span{background:#1e9e6a;color:#fff;border-color:#1e9e6a}
.f.vacia span{border-style:dashed;color:#17153b55}
.regla{font:700 34px/1.35 Nunito;text-align:center;margin:0}.regla b{font-family:Rubik}
.pie{font:800 40px Rubik;text-align:center;margin:0}.pie small{display:block;font:700 30px Nunito;margin-top:6px}`; };
const pagina = (n, cuerpo) => `<!DOCTYPE html><html><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Rubik:wght@700;800&family=Nunito:wght@700;800&display=swap" rel="stylesheet"><style>${css(n)}</style></head><body>
<div class="logo">${[...'TRIWOD'].map((c, i) => `<i class="${i < 3 ? 'v' : ''}">${c}</i>`).join('')}</div>${cuerpo}</body></html>`;

(async () => {
  // Por fecha, no por posición (no depende de la hora de cambio del reto): reto de hace 3 días y solución del de hace 4
  // (el que se publicó ayer). Los dos tienen que ser días ya cerrados.
  const lista = await rpc('soluciones_lista', { p_pais: 'ES', p_limite: 10 });
  const hoy = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Madrid' });
  const hace = n => new Date(Date.parse(hoy + 'T12:00:00Z') - n * 864e5).toISOString().slice(0, 10);
  const dia = n => { const f = hace(n); if (!lista.some(x => x.fecha === f)) throw new Error(`El día ${f} no está cerrado todavía`); return { fecha: f, idx: escaleraDe(f) }; };
  const R = opcion('--reto') || dia(3);
  const Sl = opcion('--solucion') || dia(4);
  const reto = await escalera(R), sol = await escalera(Sl);
  if (reto.pasos.length !== reto.minimo || sol.pasos.length !== sol.minimo) throw new Error('Camino que no está en el mínimo de pasos');
  const n = reto.fin.length, m = sol.fin.length, hueco = '?'.repeat(n);
  const htmlReto = pagina(n, `<h1>¿Sabes ir de <b>${MAY(reto.inicio)}</b><br>a <b>${MAY(reto.fin)}</b> en ${reto.minimo} pasos?</h1>
<div class="card">${fila(MAY(reto.inicio), 'ini')}${Array(reto.minimo - 1).fill(fila(hueco, 'vacia')).join('')}${fila(MAY(reto.fin), 'fin')}</div>
<p class="regla">Cambia <b>una sola letra</b> en cada paso.<br>Cada paso tiene que ser una palabra real.</p>
<p class="pie">¡Deja tu camino en los comentarios!<small>Mañana, la solución · Juega cada día en triwod.com</small></p>`);
  const htmlSol = pagina(m, `<h1>Solución: de <b>${MAY(sol.inicio)}</b><br>a <b>${MAY(sol.fin)}</b> en ${sol.minimo} pasos</h1>
<div class="card">${fila(MAY(sol.inicio), 'ini')}${sol.pasos.slice(0, -1).map(w => fila(MAY(w), 'ok')).join('')}${fila(MAY(sol.fin), 'fin')}</div>
<p class="regla">¿Lo sacaste? Hoy hay un reto nuevo:<br><b>3 escaleras</b> y tu tiempo suma para tu provincia.</p>
<p class="pie">Juega gratis en triwod.com<small>Soluciones de cada día en triwod.com/soluciones</small></p>`);
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  for (const [f, h] of [['facebook-reto.png', htmlReto], ['facebook-solucion.png', htmlSol]]) {
    await p.setContent(h, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
    if (await p.evaluate(() => document.body.scrollHeight > 1350)) throw new Error('La imagen no cabe: ' + f);
    await p.screenshot({ path: OUT + f });
  }
  await b.close();
  const res = { reto, solucion: sol };
  fs.writeFileSync(OUT + 'facebook.json', JSON.stringify(res, null, 2));
  console.log(JSON.stringify(res, null, 2));
})().catch(e => { console.error('ERROR:', e.message); process.exit(1); });
