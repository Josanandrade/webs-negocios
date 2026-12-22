// Triwod · Páginas de soluciones de días ya terminados (E37), generadas en el servidor para que Google pueda leerlas.
// /soluciones            → lista de días cerrados
// /soluciones/AAAA-MM-DD → soluciones y datos reales de ese día
// Los datos salen de Supabase con la clave pública: soluciones_dia() y soluciones_lista() solo devuelven días
// cerrados, así que el reto en curso nunca se publica. Nada de esto se guarda en el repositorio.
const fs = require('fs'), path = require('path');

const SB_URL = 'https://mncfpdlkkrgnitrrhyoq.supabase.co', SB_KEY = 'sb_publishable_siUqRmPbe5Z5M0ajD0wNKg_1rffrIsO';
const WEB = 'https://www.triwod.com';
const PUBLICO = true;    // false: noindex (para probar sin que Google lo vea)
const PAIS = 'ES', EDICION = 'es-ES';

const rpc = async (fn, args) => {
  const r = await fetch(`${SB_URL}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { apikey: SB_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(args) });
  if (!r.ok) throw new Error(`${fn}: ${r.status}`);
  return r.json();
};

// Diccionario del juego (el mismo que usa la web) para dar una solución más corta cuando nadie la encontró.
let DIC = null;
function diccionario() {
  if (DIC) return DIC;
  const dir = path.join(process.cwd(), 'palabras'), f = fs.readdirSync(dir).find(x => x.startsWith(EDICION + '.'));
  const d = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')), S = {}, C = {};
  for (const n of Object.keys(d.palabras)) { S[n] = new Set(d.palabras[n].split(' ')); C[n] = new Set((d.comunes?.[n] || '').split(' ')); }
  const abc = [...new Set(Object.values(d.palabras).join('').replace(/\s/g, ''))];
  return (DIC = { S, C, abc });
}
function masCorta(ini, fin) {
  const { S: SS, C: CC, abc } = diccionario(), n = String(fin.length), S = SS[n], C = CC[n];
  if (!S || !S.has(ini) || !S.has(fin)) return null;
  const vec = w => { const o = []; for (let k = 0; k < w.length; k++) for (const c of abc) if (c !== w[k]) { const x = w.slice(0, k) + c + w.slice(k + 1); if (S.has(x)) o.push(x); } return o; };
  const dist = new Map([[fin, 0]]), q = [fin];
  while (q.length) { const x = q.shift(); if (x === ini) break; for (const y of vec(x)) if (!dist.has(y)) { dist.set(y, dist.get(x) + 1); q.push(y); } }
  if (!dist.has(ini)) return null;
  const sol = []; let x = ini;
  while (x !== fin) { const op = vec(x).filter(y => dist.get(y) === dist.get(x) - 1); op.sort((a, b) => (C.has(b) ? 1 : 0) - (C.has(a) ? 1 : 0)); x = op[0]; sol.push(x); }
  return sol;
}

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const MAY = w => w.toLocaleUpperCase('es');
const fechaLarga = f => new Intl.DateTimeFormat('es-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(f + 'T12:00:00Z'));
const fechaCorta = f => new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(f + 'T12:00:00Z'));
const reloj = ms => { const s = Math.round(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const personas = n => n === 1 ? '1 persona' : `${n} personas`;
const fila = (w, cls = '') => `<div class="f ${cls}">${[...w].map(c => `<span>${esc(MAY(c))}</span>`).join('')}</div>`;

const CSS = `:root{color-scheme:light dark;--bg:light-dark(#ffd23f,#17153b);--card:light-dark(#fffdf5,#24215a);--ink:light-dark(#17153b,#fff6d6);--mute:light-dark(#4a4670,#c9c3f0);--acc:#ff5a36;--ok:light-dark(#1e9e6a,#3ddc97)}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.55 Nunito,system-ui,sans-serif}
.app{max-width:620px;margin:0 auto;padding:12px 16px 40px}a{color:inherit}
header{display:flex;align-items:center;justify-content:space-between;padding:4px 0 14px}
.logo{display:flex;gap:3px;text-decoration:none}.logo i{font:800 15px/1 Rubik,sans-serif;font-style:normal;width:24px;height:26px;display:grid;place-items:center;border-radius:6px;background:var(--ink);color:var(--bg)}.logo i.v{background:var(--ok);color:#fff}
h1{font:800 28px/1.15 Rubik,sans-serif;margin:6px 0 10px}h2{font:800 21px/1.2 Rubik,sans-serif;margin:0 0 8px}
.card{background:var(--card);border:3px solid var(--ink);border-radius:18px;padding:16px;box-shadow:5px 5px 0 var(--ink);margin:0 0 18px}
.f{display:flex;gap:4px;justify-content:center;margin:4px 0}.f span{width:34px;height:36px;display:grid;place-items:center;border:2.5px solid var(--ink);border-radius:8px;background:var(--card);font:800 17px Rubik,sans-serif}
.f.ini span{background:var(--ink);color:var(--bg)}.f.fin span{background:var(--acc);color:#fff;border-color:var(--acc)}
.dato{color:var(--mute);font-size:15px;margin:10px 0 0}.mini{font-size:15px;color:var(--mute)}
.btn{display:block;text-align:center;text-decoration:none;background:var(--acc);color:#fff;border:3px solid var(--ink);border-radius:14px;box-shadow:0 4px 0 var(--ink);font:800 20px Rubik,sans-serif;padding:12px;margin:8px 0}
table{width:100%;border-collapse:collapse;font-size:16px}td,th{padding:6px 4px;border-bottom:1.5px solid color-mix(in srgb,var(--ink) 20%,transparent);text-align:left}th{font-size:13px;color:var(--mute)}
nav.dias{display:flex;justify-content:space-between;gap:8px;font-weight:700;margin:0 0 18px}
ul.lista{list-style:none;padding:0;margin:0}ul.lista li{padding:10px 0;border-bottom:1.5px solid color-mix(in srgb,var(--ink) 20%,transparent)}ul.lista a{font-weight:800;text-decoration:none}
ul.lista .escs{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 4px}.esc{display:inline-flex;align-items:center;gap:6px;border:2px solid var(--ink);border-radius:10px;padding:3px 8px 3px 3px;font:800 14px Rubik,sans-serif;background:var(--bg)}
.n{display:inline-grid;place-items:center;width:22px;height:22px;border-radius:6px;background:var(--ink);color:var(--bg);font:800 13px Rubik,sans-serif;flex:none}
h2 .n{width:30px;height:30px;font-size:17px;border-radius:8px;margin-right:8px;vertical-align:2px}
footer{font-size:14px;color:var(--mute);text-align:center;margin-top:24px}`;

function pagina({ titulo, desc, canonica, indexar, cuerpo, ld }) {
  return `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(titulo)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${canonica}">
${indexar ? '' : '<meta name="robots" content="noindex">'}
<meta property="og:type" content="article"><meta property="og:site_name" content="Triwod"><meta property="og:title" content="${esc(titulo)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${canonica}"><meta property="og:image" content="${WEB}/og.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Rubik:wght@700;800&family=Nunito:wght@400;700&display=swap" rel="stylesheet">
<style>${CSS}</style>${ld ? `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>` : ''}</head>
<body><div class="app"><header><a class="logo" href="/" aria-label="Triwod">${[...'TRIWOD'].map((c, i) => `<i class="${i < 3 ? 'v' : ''}">${c}</i>`).join('')}</a><a href="/soluciones">Soluciones</a></header>
${cuerpo}
<a class="btn" href="/">▶ Jugar el reto de hoy</a><p class="mini" style="text-align:center;margin:0">Gratis · Reto nuevo cada día a las 9:00 (hora de España) · Suma puntos para tu provincia</p>
<footer><a href="/privacidad">Privacidad</a> · <a href="/condiciones">Condiciones</a></footer></div></body></html>`;
}

function paginaDia(d) {
  const f = d.fecha, largo = fechaLarga(f), escs = d.escaleras || [];
  const titulo = `Soluciones de Triwod del ${largo}`;
  const desc = `Soluciones de las 3 escaleras de Triwod del ${largo}: ${escs.map(e => `${MAY(e.inicio)} → ${MAY(e.fin)}`).join(', ')}. Caminos más usados, tiempos y provincia ganadora.`;
  const bloques = escs.map((e, i) => {
    const real = e.caminos?.[0]?.pasos, sol = real || masCorta(e.inicio, e.fin) || [e.fin];
    const otros = (e.caminos || []).slice(1);
    const datos = e.completaron
      ? `La ${e.completaron === 1 ? 'completó' : 'completaron'} ${personas(e.completaron)}${e.en_minimo ? `, ${e.en_minimo} en el mínimo de pasos` : ''}${e.sin_pistas ? ` y ${e.sin_pistas} sin pedir pistas` : ''}. ${e.completaron === 1 ? 'Tiempo' : 'Tiempo mediano'}: ${reloj(e.mediana_ms)}.`
      : 'Nadie la completó ese día.';
    return `<section class="card"><h2><span class="n">${i + 1}</span>De ${esc(MAY(e.inicio))} a ${esc(MAY(e.fin))}</h2>
<p style="margin:0 0 8px">Mínimo ${e.minimo} pasos, cambiando una letra cada vez. ${real ? `El camino que más se usó${e.caminos[0].veces > 1 ? ` (${e.caminos[0].veces} veces)` : ''}:` : 'Una solución en el mínimo de pasos:'}</p>
${fila(e.inicio, 'ini')}${sol.map((w, k) => fila(w, k === sol.length - 1 ? 'fin' : '')).join('')}
${otros.length ? `<p class="dato">Otros caminos usados: ${otros.map(c => c.pasos.map(MAY).join(' → ')).join(' · ')}.</p>` : ''}
<p class="dato">${datos}</p></section>`;
  }).join('');
  const ter = d.territorios || [];
  const clasif = ter.length
    ? `<section class="card"><h2>Clasificación de provincias</h2><table><tr><th>#</th><th>Provincia</th><th>Jugadores</th><th>Puntos</th></tr>${ter.map((t, i) => `<tr><td>${i + 1}</td><td>${esc(t.nombre)}</td><td>${t.jugadores}</td><td><b>${t.puntos}</b></td></tr>`).join('')}</table>
<p class="dato">${esc(ter[0].nombre)} ganó el ${esc(fechaCorta(f))}. Cada partida de una cuenta suma puntos para su provincia.</p></section>`
    : `<section class="card"><h2>Clasificación de provincias</h2><p style="margin:0">Ninguna provincia sumó puntos ese día. ¿Será la tuya la primera hoy?</p></section>`;
  const resumen = d.jugadores
    ? (d.jugadores === 1
      ? `<p>El ${esc(largo)} jugó 1 persona en España${d.completaron ? ' y completó las tres escaleras' : ''}. Estas son las soluciones, con el camino que siguió.</p>`
      : `<p>El ${esc(largo)} jugaron ${personas(d.jugadores)} en España${d.completaron ? ` y ${d.completaron === d.jugadores ? 'todas' : d.completaron} completaron las tres escaleras` : ''}. Estas son las soluciones, con los caminos que más usaron.</p>`)
    : `<p>Estas son las soluciones de las tres escaleras del ${esc(largo)}.</p>`;
  const nav = `<nav class="dias"><span>${d.anterior ? `<a href="/soluciones/${d.anterior}">← ${esc(fechaCorta(d.anterior))}</a>` : ''}</span><a href="/soluciones">Todos los días</a><span>${d.siguiente ? `<a href="/soluciones/${d.siguiente}">${esc(fechaCorta(d.siguiente))} →</a>` : ''}</span></nav>`;
  const canonica = `${WEB}/soluciones/${f}`;
  return pagina({ titulo, desc, canonica, indexar: PUBLICO && escs.some(e => e.completaron > 0),   // los días sin nadie que terminara no se indexan (contenido pobre)
    cuerpo: `<h1>${esc(titulo)}</h1>${resumen}${bloques}${clasif}${nav}`,
    ld: { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Triwod', item: WEB + '/' },
      { '@type': 'ListItem', position: 2, name: 'Soluciones', item: WEB + '/soluciones' },
      { '@type': 'ListItem', position: 3, name: titulo, item: canonica }] } });
}

function paginaLista(dias) {
  const titulo = 'Soluciones de Triwod de días anteriores';
  const li = dias.map(d => `<li><a href="/soluciones/${d.fecha}">${esc(fechaLarga(d.fecha))}</a><div class="escs">${(d.escaleras || []).map(([a, b], i) => `<span class="esc"><span class="n">${i + 1}</span>${esc(MAY(a))} → ${esc(MAY(b))}</span>`).join('')}</div>${d.jugadores ? `<span class="mini">${d.jugadores === 1 ? 'Jugó' : 'Jugaron'} ${personas(d.jugadores)}</span>` : ''}</li>`).join('');
  return pagina({ titulo, desc: 'Todas las soluciones de Triwod, el juego diario de escaleras de palabras: las 3 escaleras de cada día, los caminos más usados y la provincia ganadora.',
    canonica: `${WEB}/soluciones`, indexar: PUBLICO,
    cuerpo: `<h1>${titulo}</h1><p>Cada día a las 9:00 hay 3 escaleras nuevas: cambia una letra en cada paso hasta llegar a la palabra final. Aquí tienes las soluciones de los días que ya han terminado; las del reto de hoy aparecen mañana.</p>
<section class="card"><ul class="lista">${li || '<li>Todavía no hay días terminados.</li>'}</ul></section>` });
}

module.exports = async (req, res) => {
  const fecha = String((req.query && req.query.fecha) || '').replace(/\/$/, '');
  const enviar = (status, html, cache) => {
    res.statusCode = status; res.setHeader('Content-Type', 'text/html; charset=utf-8'); res.setHeader('Cache-Control', cache);
    if (!PUBLICO) res.setHeader('X-Robots-Tag', 'noindex'); res.end(html);
  };
  try {
    if (!fecha) return enviar(200, paginaLista(await rpc('soluciones_lista', { p_pais: PAIS, p_limite: 400 })), 'public, s-maxage=600, stale-while-revalidate=3600');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return enviar(404, pagina({ titulo: 'Página no encontrada · Triwod', desc: '', canonica: `${WEB}/soluciones`, indexar: false, cuerpo: '<h1>Esa fecha no existe</h1><p><a href="/soluciones">Ver todos los días</a></p>' }), 'public, s-maxage=3600');
    const d = await rpc('soluciones_dia', { p_pais: PAIS, p_fecha: fecha });
    if (!d) return enviar(404, pagina({ titulo: 'Soluciones aún no disponibles · Triwod', desc: '', canonica: `${WEB}/soluciones`, indexar: false,
      cuerpo: '<h1>Todavía no hay soluciones de ese día</h1><p>Las soluciones se publican cuando el reto termina (a las 9:00 del día siguiente, hora de España). <a href="/soluciones">Ver los días anteriores</a>.</p>' }), 'public, s-maxage=300');
    // Un día cerrado ya no cambia: se guarda un día en la caché de Vercel.
    return enviar(200, paginaDia(d), 'public, s-maxage=86400, stale-while-revalidate=604800');
  } catch (e) {
    console.error(e);
    return enviar(500, pagina({ titulo: 'Triwod', desc: '', canonica: `${WEB}/soluciones`, indexar: false, cuerpo: '<h1>No se han podido cargar las soluciones</h1><p>Inténtalo de nuevo en un momento.</p>' }), 'no-store');
  }
};
