{
const $ = i => document.getElementById(i), S = 320;
let img = null, vista = { x: 0, y: 0, z: 1 }, caras = [], res = null, w = null, paso = 0, bajar = null, reloj = 0, lineasVivas = null;
const esp = n => Number(n).toLocaleString('es-ES'), di = t => { $('estado').textContent = t; };
const guarda = (k, v) => { try { localStorage.setItem('sa-' + k, JSON.stringify(v)); } catch {} };
const lee = k => { try { return JSON.parse(localStorage.getItem('sa-' + k)); } catch { return null; } };

// ---------- foto y encuadre (vista.x/y: centro en la foto; z=1: el círculo ocupa el lado menor)
const lado = () => Math.min(img.width, img.height) / vista.z;
function pintaFoto(cx, L, marcas) {
  const k = L / lado(), x = L / 2 - vista.x * k, y = L / 2 - vista.y * k, W = img.width * k, H = img.height * k;
  // fuera de la foto se prolonga el borde
  const c = (sx, sy, sw, sh, dx, dy, dw, dh) => dw > 0 && dh > 0 && cx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
  const iw = img.width, ih = img.height;
  c(0, 0, 1, 1, 0, 0, x + 1, y + 1); c(iw - 1, 0, 1, 1, x + W - 1, 0, L - x - W + 1, y + 1);
  c(0, ih - 1, 1, 1, 0, y + H - 1, x + 1, L - y - H + 1); c(iw - 1, ih - 1, 1, 1, x + W - 1, y + H - 1, L - x - W + 1, L - y - H + 1);
  c(0, 0, iw, 1, x, 0, W, y + 1); c(0, ih - 1, iw, 1, x, y + H - 1, W, L - y - H + 1);
  c(0, 0, 1, ih, 0, y, x + 1, H); c(iw - 1, 0, 1, ih, x + W - 1, y, L - x - W + 1, H);
  cx.imageSmoothingQuality = 'high'; cx.drawImage(img, x, y, W, H);
  if (!marcas) return;
  cx.lineWidth = 5; cx.strokeStyle = '#ff6483';
  for (const f of carasRel()) { cx.beginPath(); cx.ellipse(f.x * L, f.y * L, f.r * L, f.r * 1.35 * L, 0, 0, 7); cx.stroke(); }
}
const carasRel = () => caras.map(c => ({ x: (c.x - vista.x) / lado() + .5, y: (c.y - vista.y) / lado() + .5, r: c.r / lado() }));
function foto() { if (img) { $('vacio').hidden = true; pintaFoto($('foto').getContext('2d'), 640, true); } $('generar').disabled = !img; }
function pon(i, v, f) { img = i; vista = v || { x: i.width / 2, y: i.height / 2, z: 1 }; caras = f || []; $('zoom').value = vista.z; foto(); }
async function carga(blob) {
  const b = await createImageBitmap(blob, { imageOrientation: 'from-image' }), e = Math.min(1, 1600 / Math.max(b.width, b.height)), c = document.createElement('canvas');
  c.width = Math.round(b.width * e); c.height = Math.round(b.height * e); c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); return c;
}
$('archivo').onchange = async e => {
  const f = e.target.files[0]; if (!f) return;
  try { pon(await carga(f)); ver('foto'); di('Encuadra la foto y toca las caras.'); } catch { di('No he podido abrir esa imagen. Prueba con JPG o PNG.'); }
  e.target.value = '';
};
{
  const c = $('foto'), dedos = new Map(); let mov = 0, dist = 0;
  const rel = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
  c.onpointerdown = e => { if (!img) return; c.setPointerCapture(e.pointerId); dedos.set(e.pointerId, rel(e)); if (dedos.size === 1) mov = 0; else mov = 1; dist = 0; };
  c.onpointermove = e => {
    if (!dedos.has(e.pointerId)) return;
    const a = dedos.get(e.pointerId), b = rel(e); dedos.set(e.pointerId, b);
    if (dedos.size === 1) { mov += Math.hypot(b[0] - a[0], b[1] - a[1]); if (mov > .015) { vista.x -= (b[0] - a[0]) * lado(); vista.y -= (b[1] - a[1]) * lado(); } }
    else { const [p, q] = [...dedos.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (dist) { vista.z = Math.min(4, Math.max(.6, vista.z * d / dist)); $('zoom').value = vista.z; } dist = d; }
    foto();
  };
  c.onpointercancel = e => dedos.delete(e.pointerId);
  c.onpointerup = e => {
    if (!dedos.delete(e.pointerId) || dedos.size || mov > .015) return;
    const [x, y] = rel(e), i = carasRel().findIndex(f => ((x - f.x) / f.r) ** 2 + ((y - f.y) / f.r / 1.35) ** 2 < 1);
    if (i >= 0) caras.splice(i, 1); else caras.push({ x: vista.x + (x - .5) * lado(), y: vista.y + (y - .5) * lado(), r: $('tam').value * lado() });
    foto();
  };
}
$('zoom').oninput = e => { if (img) { vista.z = +e.target.value; foto(); ver('foto'); } };
$('tam').oninput = e => { if (caras.length) { caras[caras.length - 1].r = e.target.value * lado(); foto(); ver('foto'); } };
$('sinCaras').onclick = () => { caras = []; foto(); };

// ---------- vista del hilo: cobertura lineal y después gamma, como lo ve el ojo
function pintaHilo(cv, lineas, N, hilo, diam) {
  const L = cv.width, cx = cv.getContext('2d', { willReadFrequently: true }), R = L / 2 - 2;
  cx.setTransform(1, 0, 0, 1, 0, 0); cx.fillStyle = '#fff'; cx.fillRect(0, 0, L, L);
  cx.strokeStyle = '#000'; cx.lineWidth = hilo * L / diam;
  const P = Array.from({ length: N }, (_, i) => [L / 2 + R * Math.sin(2 * Math.PI * i / N), L / 2 - R * Math.cos(2 * Math.PI * i / N)]);
  for (let i = 0; i < lineas.length; i += 2) { cx.beginPath(); cx.moveTo(...P[lineas[i]]); cx.lineTo(...P[lineas[i + 1]]); cx.stroke(); }
  const d = cx.getImageData(0, 0, L, L), t = Uint8Array.from({ length: 256 }, (_, v) => 255 * Math.pow(.008 + .992 * v / 255, 1 / 2.2));
  for (let i = 0; i < d.data.length; i += 4) d.data[i] = d.data[i + 1] = d.data[i + 2] = t[d.data[i]];
  cx.putImageData(d, 0, 0);
  cx.fillStyle = '#8a8a8a'; for (const p of P) { cx.beginPath(); cx.arc(p[0], p[1], 2, 0, 7); cx.fill(); }
}
function ver(q) {
  const h = q === 'hilo'; $('foto').hidden = h; $('hilo').hidden = !h; $('vacio').hidden = h || !!img;
  $('vFoto').setAttribute('aria-pressed', !h); $('vHilo').setAttribute('aria-pressed', h);
}
$('vFoto').onclick = () => ver('foto'); $('vHilo').onclick = () => ver('hilo');
$('lejos').onclick = e => { const a = e.currentTarget.getAttribute('aria-pressed') !== 'true'; e.currentTarget.setAttribute('aria-pressed', a); $('hilo').style.transform = a ? 'scale(.38)' : ''; ver('hilo'); };

// ---------- cálculo
const rot = () => { $('oClavos').value = $('clavos').value; $('oClar').value = Math.round($('claridad').value * 100) + ' %'; $('oDet').value = Math.round($('detalle').value * 100) + ' %'; };
for (const i of ['clavos', 'claridad', 'detalle']) $(i).oninput = rot; rot();
async function trabajador() {
  try { const t = await (await fetch('motor.js')).text(); return new Worker(URL.createObjectURL(new Blob([t], { type: 'text/javascript' }))); } catch { return new Worker('motor.js'); }
}
$('generar').onclick = async () => {
  if (w) { w.terminate(); w = null; $('generar').textContent = 'Generar cuadro'; $('prog').hidden = true; di('Cálculo cancelado.'); if (res) muestra(); return; }
  const diam = Math.min(120, Math.max(25, +$('diam').value || 60)), N = +$('clavos').value, hilo = +$('grosor').value; $('diam').value = diam;
  const c = document.createElement('canvas'); c.width = c.height = 640; pintaFoto(c.getContext('2d'), 640);
  const d = c.getContext('2d').getImageData(0, 0, 640, 640).data, gris = new Float32Array(S * S);
  for (let y = 0; y < 640; y++) for (let x = 0; x < 640; x++) { const p = (y * 640 + x) * 4; gris[(y >> 1) * S + (x >> 1)] += (.299 * d[p] + .587 * d[p + 1] + .114 * d[p + 2]) / 1020; }
  $('generar').textContent = 'Cancelar'; $('prog').hidden = false; $('prog').value = 0; di('Preparando…');
  const op = { gris, clavos: N, hilo, diametro: diam * 10, caras: carasRel(), claridad: +$('claridad').value, detalle: +$('detalle').value };
  const fin = () => { w?.terminate(); w = null; $('generar').textContent = 'Generar cuadro'; $('prog').hidden = true; };
  try { w = await trabajador(); } catch { fin(); di('Este navegador no permite el cálculo.'); return; }
  w.onerror = () => { fin(); di('El cálculo ha fallado. Prueba con menos clavos.'); };
  w.onmessage = ({ data }) => {
    if (data.tipo === 'avance') { $('prog').value = 1 - Math.exp(-data.it / 350); di(esp(data.lineas.length / 2) + ' líneas colocadas'); pintaHilo($('hilo'), data.lineas, N, hilo, diam * 10); ver('hilo'); return; }
    fin(); res = { v: 1, clavos: N, hilo, diam, sec: data.sec }; paso = 0; guarda('proyecto', res); guarda('paso', 0); di('Cuadro terminado.'); muestra();
  };
  w.postMessage(op);
};
const cl = v => v < 0 ? -v - 1 : v;
function cuerdas(r) { const o = []; for (let i = 1; i < r.sec.length; i++) if (r.sec[i] >= 0) o.push(cl(r.sec[i - 1]), r.sec[i]); return o; }
function muestra() {
  const l = cuerdas(res), n = l.length / 2; let m = 0;
  for (let i = 0; i < l.length; i += 2) m += res.diam / 100 * Math.sin(Math.PI * Math.abs(l[i] - l[i + 1]) / res.clavos);
  pintaHilo($('hilo'), l, res.clavos, res.hilo, res.diam * 10); ver('hilo'); $('vHilo').disabled = $('lejos').disabled = false; $('datos').hidden = false;
  const f = [['Líneas', esp(n)], ['Hilo necesario', esp(Math.ceil(m * 1.08 / 50) * 50) + ' m'], ['Separación entre clavos', esp((Math.PI * res.diam * 10 / res.clavos).toFixed(1)) + ' mm'], ['Tiempo a 6 s por línea', esp((n * 6 / 3600).toFixed(1)) + ' h']];
  $('cifras').innerHTML = f.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join(''); pintaPaso();
}

// ---------- montaje
function pintaPaso(hablar) {
  const s = res?.sec; $('hecho').disabled = !s; if (!s) { $('orden').textContent = 'Genera primero un cuadro o abre un proyecto.'; return; }
  paso = Math.max(0, Math.min(s.length - 1, paso)); const c = cl(s[paso]) + 1, borde = s[paso] < 0;
  $('clavo').textContent = c; $('orden').textContent = paso === 0 ? 'Ata el hilo en el clavo' : borde ? 'Por fuera del borde, sin cruzar, hasta el clavo' : `Desde el ${cl(s[paso - 1]) + 1} cruza hasta el clavo`;
  $('sig').textContent = 'Después: ' + (s.slice(paso + 1, paso + 6).map(v => (v < 0 ? 'fuera ' : '') + (cl(v) + 1)).join(' · ') || 'fin');
  $('paso').max = s.length; $('paso').value = paso + 1; $('avance').value = paso / (s.length - 1);
  $('tAvance').textContent = `Paso ${esp(paso + 1)} de ${esp(s.length)}`; guarda('paso', paso);
  if (hablar && voz && window.speechSynthesis) { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance((borde ? 'por fuera, ' : '') + c); u.lang = 'es-ES'; speechSynthesis.speak(u); }
}
let voz = false;
if (!window.speechSynthesis) $('voz').hidden = true;
const va = d => { if (!res) return; paso += d; pintaPaso(true); if (paso >= res.sec.length - 1) para(); };
const para = () => { clearInterval(reloj); reloj = 0; $('auto').setAttribute('aria-pressed', false); };
const arranca = () => { clearInterval(reloj); reloj = setInterval(() => va(1), Math.max(2, +$('ritmo').value || 6) * 1000); $('auto').setAttribute('aria-pressed', true); };
$('hecho').onclick = () => va(1); $('atras').onclick = () => va(-1);
$('voz').onclick = e => { voz = !voz; e.currentTarget.setAttribute('aria-pressed', voz); pintaPaso(true); };
$('auto').onclick = () => reloj ? para() : res && arranca(); $('ritmo').onchange = () => reloj && arranca();
$('paso').onchange = e => { paso = (+e.target.value || 1) - 1; pintaPaso(); };
const modo = m => { $('crear').hidden = m; $('montar').hidden = !m; $('mCrear').setAttribute('aria-pressed', !m); $('mMontar').setAttribute('aria-pressed', m); if (!m) para(); pintaPaso(); };
$('mCrear').onclick = () => modo(false); $('mMontar').onclick = () => modo(true);

// ---------- descargas
function plantilla(r, a4) { // PDF vectorial a escala 1:1
  const u = 72 / 25.4, D = r.diam * 10, T = D + 40, c = T / 2, f = n => n.toFixed(2), N = r.clavos;
  let g = `${f(u)} 0 0 ${f(u)} 0 0 cm 0.2 w 0.6 G ${f(c - 6)} ${f(c)} m ${f(c + 6)} ${f(c)} l S ${f(c)} ${f(c - 6)} m ${f(c)} ${f(c + 6)} l S 0 G\n`.replace(/^\S+ 0 0 \S+/, `${u.toFixed(6)} 0 0 ${u.toFixed(6)}`);
  for (let i = 0; i < N; i++) {
    const a = 2 * Math.PI * i / N, s = Math.sin(a), o = Math.cos(a), x = c + D / 2 * s, y = c + D / 2 * o, cada = i % 5 === 0 || i === N - 1;
    g += `${f(x - 1.2)} ${f(y)} m ${f(x + 1.2)} ${f(y)} l S ${f(x)} ${f(y - 1.2)} m ${f(x)} ${f(y + 1.2)} l S\n`;
    const t = String(i + 1), h = cada ? 3.6 : 2.2, rr = D / 2 + (cada ? 9 : 4.5); g += `BT /F ${h} Tf ${f(c + rr * s - t.length * h * .278)} ${f(c + rr * o - h * .35)} Td (${t}) Tj ET\n`;
  }
  g += `BT /F 5 Tf ${f(c - 42)} ${f(c - 16)} Td (Regla de 100 mm: comprueba la escala) Tj ET ${f(c - 50)} ${f(c - 22)} m ${f(c + 50)} ${f(c - 22)} l S ${f(c - 50)} ${f(c - 24)} m ${f(c - 50)} ${f(c - 20)} l S ${f(c + 50)} ${f(c - 24)} m ${f(c + 50)} ${f(c - 20)} l S\n`;
  const pag = []; // origen en mm, tamaño
  const ob = [null, null, '<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>', `<</Type/XObject/Subtype/Form/BBox[0 0 ${f(T * u)} ${f(T * u)}]/Resources<</Font<</F 3 0 R>>>>/Length ${g.length}>>stream\n${g}\nendstream`];
  const pon = (W, H, cont) => { ob.push(`<</Length ${cont.length}>>stream\n${cont}\nendstream`); ob.push(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${f(W * u)} ${f(H * u)}]/Resources<</XObject<</M 4 0 R>>/Font<</F 3 0 R>>>>/Contents ${ob.length} 0 R>>`); pag.push(ob.length); };
  if (!a4) pon(T, T, '/M Do');
  else { const uw = 180, uh = 267, nx = Math.ceil(T / uw), ny = Math.ceil(T / uh), ox = (nx * uw - T) / 2, oy = (ny * uh - T) / 2; // margen de 15 mm
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const X = i * uw - ox, Y = (ny - 1 - j) * uh - oy, m = 15 * u;
      pon(210, 297, `q ${f(m)} ${f(m)} ${f(uw * u)} ${f(uh * u)} re W n 1 0 0 1 ${f(m - X * u)} ${f(m - Y * u)} cm /M Do Q 0.3 w 0.5 G ${f(m)} ${f(m)} ${f(uw * u)} ${f(uh * u)} re S BT /F 9 Tf ${f(m)} 22 Td (Fila ${j + 1}, columna ${i + 1} de ${ny} x ${nx}. Imprime al 100 %, recorta por el borde y une a tope) Tj ET`);
    } }
  ob[0] = '<</Type/Catalog/Pages 2 0 R>>'; ob[1] = `<</Type/Pages/Count ${pag.length}/Kids[${pag.map(p => p + ' 0 R').join(' ')}]>>`;
  let s = '%PDF-1.4\n'; const pos = ob.map((o, i) => { const p = s.length; s += `${i + 1} 0 obj\n${o}\nendobj\n`; return p; }), x = s.length;
  return s + `xref\n0 ${ob.length + 1}\n0000000000 65535 f \n${pos.map(p => String(p).padStart(10, '0') + ' 00000 n \n').join('')}trailer<</Size ${ob.length + 1}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`;
}
async function salva(nombre, blob) {
  try {
    if (bajar) await bajar.save({ filename: nombre, data: blob });
    else { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nombre; a.click(); }
  } catch { di('No se ha guardado el archivo.'); }
}
$('descargas').onclick = e => {
  const q = e.target.dataset?.d; if (!q || !res) return;
  if (q === 'a4' || q === 'grande') salva(`plantilla-${q}.pdf`, new Blob([plantilla(res, q === 'a4')], { type: 'application/pdf' }));
  if (q === 'json') salva('proyecto-string-art.json', new Blob([JSON.stringify({ ...res, paso })], { type: 'application/json' }));
  if (q === 'png') $('hilo').toBlob(b => salva('string-art.png', b));
  if (q === 'txt') { let t = `String-art: ${res.clavos} clavos, ${res.diam} cm, hilo ${res.hilo} mm\nClavo 1 arriba, sentido horario. (f) = ve por fuera del borde\n\n`; const s = res.sec.map(v => (cl(v) + 1) + (v < 0 ? '(f)' : '')); for (let i = 0; i < s.length; i += 10) t += `${i + 1}:  ${s.slice(i, i + 10).join('  ')}\n`; salva('secuencia.txt', new Blob([t], { type: 'text/plain' })); }
};
const valido = r => r && Number.isInteger(r.clavos) && r.clavos > 20 && r.clavos < 1000 && r.hilo > 0 && r.diam > 0 && Array.isArray(r.sec) && r.sec.length > 1 && r.sec.every(v => Number.isInteger(v) && cl(v) < r.clavos);
function abre(r) { res = { v: 1, clavos: r.clavos, hilo: +r.hilo, diam: +r.diam, sec: r.sec }; $('clavos').value = r.clavos; $('diam').value = r.diam; $('grosor').value = String(r.hilo); rot(); muestra(); }
$('abrir').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { const r = JSON.parse(await f.text()); if (!valido(r)) throw 0; paso = r.paso | 0; abre(r); guarda('proyecto', res); di('Proyecto abierto.'); } catch { di('Ese archivo no es un proyecto válido.'); } };

// ---------- arranque: foto de muestra si existe junto a la página, y último proyecto
foto();
(async () => {
  try { const r = await fetch('foto.jpg'); if (r.ok) { const i = await carga(await r.blob()); if (!img) pon(i, { x: 165, y: 150, z: i.width / 330 }, [{ x: 93, y: 150, r: 66 }, { x: 218, y: 133, r: 59 }]); } } catch {}
  let r = lee('proyecto'); if (valido(r)) paso = lee('paso') | 0; else { try { const q = await fetch('ejemplo.json'); r = q.ok ? await q.json() : null; } catch { r = null; } }
  if (valido(r) && !res && !w) abre(r);
})();
(async () => { if (window.claude?.use) { $('descargas').hidden = true; bajar = await claude.use('downloads'); $('descargas').hidden = !bajar; } })();
}
