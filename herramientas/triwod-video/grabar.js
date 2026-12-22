// Graba una partida del reto de un día ya terminado sobre la web publicada (www.triwod.com).
// Uso: node grabar.js datos.json [carpeta_salida]
// datos.json sale de consulta.sql (reto del día, partidas reales sin nombres, rivales y configuración de ese día).
// La web habla con un servidor simulado sobre PostgreSQL local: nada de esta partida llega a la base real.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { db, sql, api, camino, SB } = require('./servidor.js');

const DATOS = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const OUT = path.resolve(process.argv[3] || path.join(__dirname, 'salida')) + '/';
const NOMBRE = process.env.TRIWOD_NOMBRE || 'Triwod';
const espera = ms => new Promise(r => setTimeout(r, ms));
const azar = (a, b) => a + Math.random() * (b - a);

// Camino de cada escalera: el más repetido entre los jugadores reales que lo hicieron en el mínimo de pasos;
// si nadie lo hizo, el más corto que da el diccionario del juego.
function rutas() {
  return DATOS.retos.map((r, i) => {
    const cuenta = new Map();
    for (const j of DATOS.jugadores || []) { const x = (j.partidas || []).find(p => p.idx === i);
      if (x && x.pasos && x.pasos.length === r.minimo && x.pasos[x.pasos.length - 1] === r.fin) { const k = x.pasos.join(' '); cuenta.set(k, (cuenta.get(k) || 0) + 1); } }
    const mejor = [...cuenta].sort((a, b) => b[1] - a[1])[0];
    return { inicio: r.inicio, fin: r.fin, pasos: mejor ? mejor[0].split(' ') : camino(r.inicio, r.fin, 'es-ES'), real: !!mejor };
  });
}

async function cargar() {
  const [{ d }] = await sql(null, "select public.dia_mercado('ES')::text d");
  if (DATOS.config) { const c = DATOS.config; c.anuncios = { ...(c.anuncios || {}), activos: false }; await sql(null, 'update public.config set datos = $1 where id = 1', [JSON.stringify(c)]); }
  if (DATOS.pais) await sql(null, "update public.paises set config = $1, hora_reinicio = $2, estado = $3 where codigo = 'ES'", [JSON.stringify(DATOS.pais.config || {}), DATOS.pais.hora_reinicio, DATOS.pais.estado]);
  // La copia escribe a la velocidad de una persona rápida; que el antitrampas no la aparte de la clasificación.
  await sql(null, `update public.paises set config = coalesce(config, '{}') || '{"antitrampas":{"ms_min_paso":0}}' where codigo = 'ES'`);
  for (const t of ['rivales_resultados', 'rivales_dia', 'partidas', 'perfiles', 'retos', 'dias']) await sql(null, `delete from public.${t}`).catch(() => {});
  await sql(null, 'delete from auth.users');
  await sql(null, "insert into public.dias select * from jsonb_populate_record(null::public.dias, $1)", [JSON.stringify({ ...DATOS.dia, pais: 'ES', fecha: d })]);
  for (const r of DATOS.retos) await sql(null, "insert into public.retos (fecha, tipo, inicio, fin, minimo, edicion) values ($1, $2, $3, $4, $5, 'es-ES')", [d, r.tipo, r.inicio, r.fin, r.minimo]);
  // Jugadores reales de ese día, sin nombres: mismo territorio, código postal, pasos, pistas y tiempos.
  let n = 0;
  for (const j of DATOS.jugadores || []) {
    const uid = crypto.randomUUID(); n++;
    await sql(null, 'insert into auth.users (id, is_anonymous) values ($1, true)', [uid]);
    if (j.territorio) await sql(null, "insert into public.perfiles (id, usuario, pais, territorio, cp, idioma) values ($1, $2, 'ES', $3, $4, 'es')", [uid, 'jugador_' + n, j.territorio, j.cp]);
    let t = Date.now() - 6 * 3600e3;
    for (const x of j.partidas) {
      await sql(null, "insert into public.partidas (usuario_id, pais, fecha, idx, idioma, edicion, tipo, empezada, terminada, pasos, pistas, ms, penal_ms, sospecha) values ($1, 'ES', $2, $3, 'es', 'es-ES', $4, to_timestamp($5 / 1000.0), to_timestamp(($5 + $6) / 1000.0), $7, $8, $6, $9, $10)",
        [uid, d, x.idx, x.tipo, t, x.ms, x.pasos, x.pistas, x.penal_ms, x.sospecha]); t += x.ms + 20000; }
  }
  // Rivales virtuales tal como quedaron ese día (ya visibles todos: es el estado final de la jornada).
  for (const [territorio, rivales, recurrentes, objetivo, subir_desde, apagado] of DATOS.rivales_dia || [])
    await sql(null, 'insert into public.rivales_dia select * from jsonb_populate_record(null::public.rivales_dia, $1)', [JSON.stringify({ pais: 'ES', fecha: d, territorio, rivales, recurrentes, objetivo, subir_desde, apagado })]);
  const visible = new Date(Date.now() - 60e3).toISOString();
  for (const [rival, total_ms, puntos, pasos, pistas] of DATOS.rivales_resultados || [])
    await sql(null, 'insert into public.rivales_resultados select * from jsonb_populate_record(null::public.rivales_resultados, $1)', [JSON.stringify({ rival, fecha: d, edicion: 'es-ES', total_ms, puntos, pasos, pistas, visible_desde: visible, creado: visible })]);
  await sql(null, 'delete from public.clasificacion_cache').catch(() => {});
  return { d, n };
}

// Provincia del vídeo: cambia cada día (todas por turno), para que cada provincia se vea representada.
async function provincia() {
  const ts = await sql(null, "select codigo, nombre, cp_patron from public.territorios where pais = 'ES' and cp_patron ~ '^[0-9]{2}$' order by codigo");
  const t = ts[Math.floor(Date.parse(DATOS.fecha) / 864e5) % ts.length];
  return { ...t, cp: t.cp_patron + '001' };
}

(async () => {
  const { d, n } = await cargar(); const R = rutas(), PROV = await provincia();
  console.log(`reto del ${DATOS.fecha} cargado como día local ${d} | jugadores reales: ${n} | rivales: ${(DATOS.rivales_resultados || []).length} | provincia: ${PROV.nombre} (${PROV.cp})`);
  R.forEach((r, i) => console.log(`escalera ${i + 1}: ${r.inicio} → ${r.pasos.join(' → ')} (${r.real ? 'camino de jugadores reales' : 'camino más corto del diccionario'})`));

  const br = await chromium.launch();
  const W = 432, H = 768, F = 2.5;
  const c = await br.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: F, isMobile: true, hasTouch: false, locale: 'es-ES', timezoneId: 'Europe/Madrid' });
  await c.addInitScript(() => {
    localStorage.setItem('triwod-cookies', JSON.stringify({ v: 'no', t: Date.now() }));
    addEventListener('pointerdown', e => { const k = document.createElement('div');
      k.style.cssText = `position:fixed;left:${e.clientX - 22}px;top:${e.clientY - 22}px;width:44px;height:44px;border-radius:50%;background:rgba(23,21,59,.28);pointer-events:none;z-index:9999;transition:transform .35s,opacity .35s`;
      document.documentElement.appendChild(k); requestAnimationFrame(() => { k.style.transform = 'scale(1.5)'; k.style.opacity = '0'; }); setTimeout(() => k.remove(), 400); }, true);
  });
  await c.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ status: 200, headers: { 'content-type': 'text/javascript', 'access-control-allow-origin': '*' }, body: SB }));
  await c.route('https://mncfpdlkkrgnitrrhyoq.supabase.co/**', api);
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  // Primera visita: pasa la comprobación de Vercel; luego se borra cualquier sesión y se vuelve a entrar.
  // La comprobación de seguridad de Vercel a veces tarda o no se resuelve a la primera: se reintenta.
  const entrar = async () => { for (let k = 1; ; k++) { try { await p.goto('https://www.triwod.com/', { timeout: 60000 }); await p.waitForSelector('html[data-listo]', { state: 'attached', timeout: 60000 }); return; }
    catch (e) { if (k >= 5) throw e; console.log('reintento de carga', k, e.message.split('\n')[0]); await espera(8000 * k); } } };
  await entrar();
  await p.evaluate(() => { for (const k of Object.keys(localStorage)) if (/^sb-|^triwod-ES-|^triwod-perfil|^triwod-pk/.test(k)) localStorage.removeItem(k); });
  fs.rmSync(OUT + 'fr', { recursive: true, force: true }); fs.mkdirSync(OUT + 'fr', { recursive: true });
  const cdp = await c.newCDPSession(p); const frames = []; let grabando = false, bucle = null;
  const capturar = async () => { while (grabando) { const t = Date.now() / 1000;
      const v = (await cdp.send('Page.getLayoutMetrics')).cssVisualViewport;
      const r = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 90, optimizeForSpeed: true, clip: { x: v.pageX, y: v.pageY, width: W, height: H, scale: F } });
      const nombre = String(frames.length).padStart(5, '0') + '.jpg'; fs.writeFileSync(OUT + 'fr/' + nombre, Buffer.from(r.data, 'base64')); frames.push([nombre, (t + Date.now() / 1000) / 2]); } };
  await entrar();
  const modo = await p.getAttribute('html', 'data-listo');
  if (modo !== 'servidor') throw new Error('La web no ha arrancado en modo servidor: ' + modo);
  await espera(500);
  grabando = true; bucle = capturar(); const ahora = () => Date.now() / 1000; const cortes = [], marcas = {}, textos = {};
  // Pausa de pensar: se graba, y en el montaje se acorta (el reloj del juego sigue marcando el tiempo real).
  const pensar = async (a, b) => { const t = ahora(); await espera(azar(a, b)); cortes.push([t + 0.35, ahora() - 0.15]); };
  const tap = async sel => { const b = await (await p.waitForSelector(sel, { state: 'visible' })).boundingBox(); await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 4 }); await p.mouse.down(); await espera(70); await p.mouse.up(); };
  const escribir = async (sel, txt, a = 150, b = 230) => { await tap(sel); for (const ch of txt) { await p.keyboard.type(ch); await espera(azar(a, b)); } };
  const marca = k => { marcas[k] = ahora(); };
  marca('portada'); await espera(3000);
  await tap('#go'); await espera(900);
  if (await p.$('#cp')) { await escribir('#cp', PROV.cp); await espera(600); await tap('#go'); }
  await p.waitForSelector('#kb .k'); await espera(700);
  for (let k = 0; k < 3; k++) {
    await p.waitForSelector('#kb .k'); marca('escalera' + (k + 1));
    const ini = await p.evaluate(() => [...document.querySelectorAll('.row.start .t')].map(x => x.textContent).join('').toLowerCase());
    const r = R.find(x => x.inicio === ini); if (!r) throw new Error('Escalera inesperada: ' + ini);
    for (const w of r.pasos) {
      await pensar(2500, 7000);
      for (const ch of w) { await tap(`.k[data-k="${ch}"]`); await espera(azar(120, 210)); }
      await espera(azar(200, 350)); await tap('.k[data-k="enter"]'); await espera(800);
    }
    await espera(600);
  }
  await p.waitForSelector('#total'); marca('final'); await espera(2600);
  textos.total = (await p.textContent('#total')).trim();
  // Registro: nombre del jugador → «juegas por <provincia>».
  await p.$eval('#ru', e => e.scrollIntoView({ block: 'center', behavior: 'smooth' })); await espera(1300); marca('registro');
  await escribir('#ru', NOMBRE, 170, 260); await espera(900);
  await tap('#rgo'); await p.waitForSelector('#gNo', { timeout: 20000 }); marca('guardado');
  // La clasificación se recalcula como mucho cada 5 minutos: se fuerza para no esperar (como si hubieran pasado).
  await sql(null, 'delete from public.clasificacion_cache'); await espera(2000);
  await tap('#gNo'); await espera(1200);
  // La página guarda la clasificación que leyó al entrar (la renueva cada 5 minutos): se recarga para leer la nueva.
  // La recarga no sale en el vídeo (se corta en el montaje).
  const t0 = ahora(); await entrar();
  await p.waitForSelector('#total'); await p.evaluate(() => scrollTo(0, 0)); await espera(1200); cortes.push([t0, ahora() - 0.05]);
  marca('cuenta'); await espera(800);
  textos.cuenta = await p.evaluate(() => (document.querySelector('.ok-box') || {}).textContent || '');
  await espera(1500);
  // Clasificación de provincias de ese día, con la provincia del jugador marcada.
  await tap('#verRanking'); await p.waitForSelector('#rkTabla table', { timeout: 20000 }); marca('clasificacion'); await espera(1500);
  await p.$eval('#rkTabla tr.me', e => e.scrollIntoView({ block: 'center', behavior: 'smooth' })).catch(() => {}); await espera(2600);
  textos.clasificacion = await p.evaluate(() => [...document.querySelectorAll('#rkTabla tr')].slice(0, 8).map(r => r.innerText.replace(/\s+/g, ' ')).join(' | '));
  textos.fila = await p.evaluate(() => (document.querySelector('#rkTabla tr.me') || {}).innerText || '');
  grabando = false; await bucle;
  fs.writeFileSync(OUT + 'frames.json', JSON.stringify({ frames, cortes, marcas }));
  const res = { fecha: DATOS.fecha, provincia: PROV.nombre, cp: PROV.cp, nombre: NOMBRE, rutas: R, total: textos.total, cuenta: textos.cuenta.trim(), fila: textos.fila.replace(/\s+/g, ' ').trim(),
    clasificacion: textos.clasificacion, jugadores_reales: n, fotogramas: frames.length, errores: errs };
  fs.writeFileSync(OUT + 'resultado.json', JSON.stringify(res, null, 2));
  console.log(JSON.stringify(res, null, 2));
  await c.close(); await br.close(); await db.end();
})().catch(async e => { console.error('ERROR:', e); process.exit(1); });
