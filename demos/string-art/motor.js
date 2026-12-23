// Motor de string-art. Funciona como Web Worker (y en Node para pruebas).
// La luz se calcula en espacio lineal: un hilo de grosor real tapa una fracción real del tablero.
const LADO = 320;

function gauss(src, S, sigma) {
  const r = Math.max(1, Math.ceil(3 * sigma)), k = new Float32Array(2 * r + 1);
  let s = 0;
  for (let i = -r; i <= r; i++) s += k[i + r] = Math.exp(-(i * i) / (2 * sigma * sigma));
  for (let i = 0; i < k.length; i++) k[i] /= s;
  const t = new Float32Array(S * S), o = new Float32Array(S * S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    let v = 0;
    for (let i = -r; i <= r; i++) { const q = x + i; v += k[i + r] * src[y * S + (q < 0 ? 0 : q >= S ? S - 1 : q)]; }
    t[y * S + x] = v;
  }
  for (let y = 0; y < S; y++) for (let i = -r; i <= r; i++) {
    const q = y + i, a = (q < 0 ? 0 : q >= S ? S - 1 : q) * S, b = y * S, w = k[i + r];
    for (let x = 0; x < S; x++) o[b + x] += w * t[a + x];
  }
  return o;
}

// Foto gris (0..1) -> objetivo: contraste local igualado, tonos comprimidos y luz lineal.
function objetivo(g, S, { detalle = 1, claridad = 0.5 }) {
  const n = S * S, rad = S * 0.06, b = gauss(g, S, rad), d = new Float32Array(n), d2 = new Float32Array(n);
  for (let i = 0; i < n; i++) { d[i] = g[i] - b[i]; d2[i] = d[i] * d[i]; }
  const v = gauss(d2, S, rad * 1.3), f = gauss(g, S, S * 0.012), t = new Float32Array(n), M = new Uint8Array(n), en = [];
  for (let y = 0, i = 0; y < S; y++) for (let x = 0; x < S; x++, i++) {
    t[i] = (b[i] - 0.5) * 0.35 + detalle * (d[i] / (Math.sqrt(v[i]) + 0.07) * 0.208 + (g[i] - f[i]) * 1.2);
    if (Math.hypot(x - (S - 1) / 2, y - (S - 1) / 2) < S / 2 - 2) { M[i] = 1; en.push(t[i]); }
  }
  en.sort((p, q) => p - q);
  const p = en[Math.floor(en.length * 0.02)], q = en[Math.floor(en.length * 0.99)];
  const lo = 0.14 + 0.16 * claridad, hi = 0.74 + 0.16 * claridad;
  for (let i = 0; i < n; i++) t[i] = Math.pow(lo + (hi - lo) * Math.min(1, Math.max(0, (t[i] - p) / (q - p || 1))), 2.2);
  return { T: t, M };
}

function peso(S, M, caras) {
  const w = new Float32Array(S * S);
  for (let y = 0, i = 0; y < S; y++) for (let x = 0; x < S; x++, i++) if (M[i]) {
    let m = caras.length ? 0 : 1;
    for (const c of caras) {
      const q = ((x / S - c.x) / c.r) ** 2 + ((y / S - c.y) / (c.r * 1.35)) ** 2;
      m = Math.max(m, 1 / (1 + Math.exp((q - 1) * 5)));
    }
    w[i] = 0.3 + 0.7 * m;
  }
  return w;
}

function calcular(op, avisar = () => {}) {
  const S = LADO, N = op.clavos, a = op.hilo * S / op.diametro, sg = S / 320;
  const { T, M } = objetivo(op.gris, S, op), W = peso(S, M, op.caras || []);
  const R = S / 2 - 1.5, C = (S - 1) / 2, px = new Float32Array(N), py = new Float32Array(N);
  for (let i = 0; i < N; i++) { px[i] = C + R * Math.sin(2 * Math.PI * i / N); py[i] = C - R * Math.cos(2 * Math.PI * i / N); }
  const A = [], B = [];
  for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) if (Math.min(j - i, N - j + i) >= N * 0.06) { A.push(i); B.push(j); }
  const L = A.length, num = new Uint8Array(L), veces = new Uint8Array(L), sc = new Float32Array(L);
  const I = new Float32Array(S * S).fill(1), E = new Float32Array(S * S), F1 = new Float32Array(S * S), F2 = new Float32Array(S * S);
  const Q = a / (2 * Math.sqrt(Math.PI) * Math.sqrt(sg * sg + 0.15));
  let mejor = Infinity, sin = 0, guard = new Uint8Array(L);

  function pasar(q, poner) {
    const x0 = px[A[q]], y0 = py[A[q]], dx = px[B[q]] - x0, dy = py[B[q]] - y0;
    const n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))), st = a * Math.hypot(dx, dy) / n, hor = Math.abs(dx) >= Math.abs(dy);
    for (let k = 0; k <= n; k++) {
      const x = x0 + dx * k / n, y = y0 + dy * k / n;
      let p, r, f;
      if (hor) { const Y = Math.floor(y); f = y - Y; p = Y * S + Math.round(x); r = p + S; }
      else { const X = Math.floor(x); f = x - X; p = Math.round(y) * S + X; r = p + 1; }
      const u = 1 - st * (1 - f), v = 1 - st * f;
      if (poner) { I[p] *= u; I[r] *= v; } else { I[p] /= u; I[r] /= v; }
    }
  }

  for (let it = 0; it < 2500; it++) {
    for (let i = 0; i < E.length; i++) E[i] = M[i] ? I[i] - T[i] : 0;
    const D = gauss(E, S, sg);
    let e = 0;
    for (let i = 0; i < D.length; i++) { e += W[i] * D[i] * D[i]; D[i] *= W[i]; }
    if (e < mejor) { sin = e < mejor * 0.9995 ? 0 : sin + 1; mejor = e; guard.set(num); } else sin++;
    if (sin > 40) break;
    const G = gauss(D, S, sg);
    for (let i = 0; i < G.length; i++) { F1[i] = 2 * I[i] * G[i]; F2[i] = Q * I[i] * I[i] * W[i]; }
    let tope = 0;
    for (let q = 0; q < L; q++) {
      sc[q] = 0;
      if (veces[q] > 6) continue;
      const x0 = px[A[q]] + 0.5, y0 = py[A[q]] + 0.5, dx = px[B[q]] - x0 + 0.5, dy = py[B[q]] - y0 + 0.5;
      const n = Math.max(Math.abs(dx), Math.abs(dy)) >> 1, sx = dx / n, sy = dy / n;
      let x = x0, y = y0, g = 0, c = 0;
      for (let k = 0; k <= n; k++) { const p = (y | 0) * S + (x | 0); g += F1[p]; c += F2[p]; x += sx; y += sy; }
      const len = Math.hypot(dx, dy) / n, mas = num[q] < 2 ? (g - c) * len : 0, menos = num[q] ? (-g - c) * len : 0;
      const v = mas > menos ? mas : menos > 0 ? -menos : 0;
      sc[q] = v; if (Math.abs(v) > tope) tope = Math.abs(v);
    }
    if (tope <= 0) break;
    const c = [];
    for (let q = 0; q < L; q++) if (Math.abs(sc[q]) > 0.7 * tope) c.push(q);
    c.sort((x, y) => Math.abs(sc[y]) - Math.abs(sc[x]));
    const uso = new Uint8Array(N);
    for (const q of c.slice(0, 24)) {
      let mal = 0;
      for (let d = -2; d <= 2; d++) mal |= uso[(A[q] + d + N) % N] | uso[(B[q] + d + N) % N];
      if (mal) continue;
      uso[A[q]] = uso[B[q]] = 1; veces[q]++;
      pasar(q, sc[q] > 0); num[q] += sc[q] > 0 ? 1 : -1;
    }
    if (it % 40 === 0) avisar({ it, lineas: lista(num) });
  }
  function lista(n) { const o = []; for (let q = 0; q < L; q++) for (let k = 0; k < n[q]; k++) o.push(A[q], B[q]); return o; }
  const lineas = lista(guard);
  return { lineas, sec: secuencia(lineas, N), error: Math.sqrt(mejor / W.reduce((s, x) => s + x, 0)) };
}

// Ordena las cuerdas como un único hilo continuo (camino euleriano).
// Devuelve clavos; un número negativo -(k+1) indica "ve al clavo k por fuera del borde".
function secuencia(lineas, N) {
  const ady = Array.from({ length: N }, () => []), ar = [], padre = [...Array(N).keys()];
  const raiz = i => padre[i] === i ? i : padre[i] = raiz(padre[i]);
  const une = (p, q, borde) => { ady[p].push(ar.length); ady[q].push(ar.length); ar.push([p, q, borde]); padre[raiz(p)] = raiz(q); };
  for (let i = 0; i < lineas.length; i += 2) une(lineas[i], lineas[i + 1], false);
  const usados = [...Array(N).keys()].filter(i => ady[i].length);
  if (!usados.length) return [];
  for (let k = 1; k < usados.length; k++) if (raiz(usados[k]) !== raiz(usados[k - 1])) { une(usados[k - 1], usados[k], true); une(usados[k], usados[k - 1], true); }
  const imp = usados.filter(i => ady[i].length % 2), m = imp.length;
  const coste = s => { let t = 0; for (let k = 0; k < m; k += 2) { const d = Math.abs(imp[(k + s) % m] - imp[(k + 1 + s) % m]); t += Math.min(d, N - d); } return t; };
  const s = coste(0) <= coste(1) ? 0 : 1;
  for (let k = 0; k < m; k += 2) une(imp[(k + s) % m], imp[(k + 1 + s) % m], true);
  const hecho = new Uint8Array(ar.length), pila = [[usados[0], false]], sal = [];
  while (pila.length) {
    const [v] = pila[pila.length - 1];
    while (ady[v].length && hecho[ady[v][ady[v].length - 1]]) ady[v].pop();
    if (!ady[v].length) sal.push(pila.pop());
    else { const e = ady[v].pop(); hecho[e] = 1; pila.push([ar[e][0] === v ? ar[e][1] : ar[e][0], ar[e][2]]); }
  }
  // al recorrer "sal" en su orden, el tipo de tramo pertenece al elemento anterior
  return sal.map((x, i) => i && sal[i - 1][1] ? -(x[0] + 1) : x[0]);
}

if (typeof module !== 'undefined') module.exports = { LADO, calcular, secuencia, objetivo };
else self.onmessage = e => { const r = calcular(e.data, p => self.postMessage({ tipo: 'avance', ...p })); self.postMessage({ tipo: 'fin', ...r }); };
