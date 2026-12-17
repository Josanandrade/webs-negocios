/* The dive: their pool photo from the deck, a zoom into the mosaic frame on the floor,
   then a real-time WebGL pool with the same green gresite, through the surface and under the water.
   Runs only with motion allowed, WebGL available and GSAP + ScrollTrigger loaded; otherwise the
   static hero (deck + photo) stays as it is. */
(() => {
  const root = document.documentElement;
  const stage = document.querySelector('[data-dive-stage]');
  if (!stage) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  if (reduce.matches || !window.gsap || !window.ScrollTrigger) return;

  const canvas = stage.querySelector('[data-dive-gl]');
  const photo = stage.querySelector('[data-dive-photo]');
  const img = stage.querySelector('[data-dive-img]');
  const plate = stage.querySelector('[data-dive-plate]');
  const film = window.__diveFilm || null; // test hook: fixed clock for recordings

  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!film });
  if (!gl) return;

  const VERT = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const FRAG = `
precision highp float;
uniform vec2 uRes; uniform float uT; uniform vec3 uRo; uniform vec3 uTa; uniform float uBub; uniform float uFz;
const float W = 2.6; const float Z0 = -9.0; const float Z1 = 5.5; const float FL = -1.75;
const vec3 ABS = vec3(0.40, 0.085, 0.07);
const vec3 FOG = vec3(0.02, 0.21, 0.29);
vec3 SUN; vec3 SUNW;

float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), u.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), u.x), u.y); }

vec3 wave(vec2 p, float t){
  float h = 0.; vec2 g = vec2(0.); vec2 d; float k; float a; float ph;
  d = normalize(vec2(1.0, 0.3));  k = 2.1;  a = 0.0130; ph = dot(d, p) * k + t * 1.3; h += a * sin(ph); g += a * k * cos(ph) * d;
  d = normalize(vec2(-0.4, 1.0)); k = 3.3;  a = 0.0084; ph = dot(d, p) * k + t * 1.7; h += a * sin(ph); g += a * k * cos(ph) * d;
  d = normalize(vec2(0.7, -0.8)); k = 5.1;  a = 0.0052; ph = dot(d, p) * k + t * 2.3; h += a * sin(ph); g += a * k * cos(ph) * d;
  d = normalize(vec2(-0.9, -0.2)); k = 7.7; a = 0.0033; ph = dot(d, p) * k + t * 2.9; h += a * sin(ph); g += a * k * cos(ph) * d;
  d = normalize(vec2(0.25, 0.9)); k = 11.3; a = 0.0021; ph = dot(d, p) * k + t * 3.7; h += a * sin(ph); g += a * k * cos(ph) * d;
  d = normalize(vec2(-0.6, 0.7)); k = 17.9; a = 0.0012; ph = dot(d, p) * k + t * 4.6; h += a * sin(ph); g += a * k * cos(ph) * d;
  return vec3(h, g);
}
vec3 waveN(vec2 p, float t){ vec3 w = wave(p, t); return normalize(vec3(-w.y, 1.0, -w.z)); }

float caustic(vec2 uv, float t){
  vec2 p = mod(uv * 6.28318, 6.28318) - 250.0;
  vec2 i = p; float c = 1.0; float inten = 0.005;
  for (int n = 0; n < 4; n++) {
    float tt = t * (1.0 - (3.5 / float(n + 1)));
    i = p + vec2(cos(tt - i.x) + sin(tt + i.y), sin(tt - i.y) + cos(tt + i.x));
    c += 1.0 / length(vec2(p.x / (sin(i.x + tt) / inten), p.y / (cos(i.y + tt) / inten)));
  }
  c /= 4.0; c = 1.17 - pow(c, 1.4);
  return pow(abs(c), 8.0);
}

vec3 sky(vec3 d){
  float y = max(d.y, 0.);
  vec3 c = mix(vec3(0.80, 0.88, 0.95), vec3(0.28, 0.52, 0.92), pow(y, 0.6)) * 1.25;
  float hedge = smoothstep(0.30, 0.06, y);
  float leaf = noise(vec2(atan(d.x, -d.z) * 60., y * 140.)) * 0.6 + noise(vec2(atan(d.x, -d.z) * 17., y * 40.)) * 0.4;
  c = mix(c, vec3(0.03, 0.085, 0.03) * (0.45 + 1.1 * leaf), hedge * 0.95);
  c += vec3(14., 12., 9.) * pow(max(dot(d, SUN), 0.), 500.);
  return c;
}

vec3 gresite(vec2 uv, float fp){
  vec2 g = uv / 0.11; vec2 id = floor(g); vec2 f = fract(g);
  float h = hash(id);
  vec3 c = mix(vec3(0.36, 0.76, 0.72), vec3(0.52, 0.86, 0.80), h);
  float w = clamp(fp / 0.11, 0., 1.);
  c *= mix(0.88 + 0.24 * noise(uv * 37.0), 1.0, smoothstep(0.08, 0.3, w));
  float e = min(min(f.x, 1. - f.x), min(f.y, 1. - f.y));
  float gr = smoothstep(0.035, 0.035 + w + 0.025, e);
  gr = mix(gr, 0.88, smoothstep(0.25, 0.7, w));
  return mix(vec3(0.82, 0.92, 0.90), c, gr);
}
vec3 mosaic(vec2 uv, float fp){
  float far = smoothstep(0.01, 0.06, fp);
  vec2 g = uv / 0.017; vec2 id = floor(g); vec2 f = fract(g); float h = hash(id);
  vec3 c = vec3(0.03, 0.05, 0.09) * (0.8 + 0.4 * hash(id + 4.1));
  c = mix(c, vec3(0.60, 0.66, 0.70), step(0.68, h) * (1. - far));
  c = mix(c, vec3(0.17, 0.25, 0.38), step(0.92, h) * (1. - far));
  float e = min(min(f.x, 1. - f.x), min(f.y, 1. - f.y));
  c = mix(vec3(0.42, 0.50, 0.52), c, mix(smoothstep(0.04, 0.12, e), 1., far));
  return mix(c, vec3(0.13, 0.18, 0.25), far);
}

float traceBox(vec3 p, vec3 d, out vec3 n){
  float t = 1e5; n = vec3(0., 1., 0.);
  if (d.y < 0.) { float s = (FL - p.y) / d.y; if (s < t) { t = s; n = vec3(0., 1., 0.); } }
  if (d.x > 0.) { float s = (W - p.x) / d.x; if (s < t) { t = s; n = vec3(-1., 0., 0.); } }
  if (d.x < 0.) { float s = (-W - p.x) / d.x; if (s < t) { t = s; n = vec3(1., 0., 0.); } }
  if (d.z > 0.) { float s = (Z1 - p.z) / d.z; if (s < t) { t = s; n = vec3(0., 0., -1.); } }
  if (d.z < 0.) { float s = (Z0 - p.z) / d.z; if (s < t) { t = s; n = vec3(0., 0., 1.); } }
  return max(t, 0.);
}

vec3 shadePool(vec3 h, vec3 n, float dist, float pa, float cosv, float mos){
  vec2 uv = n.y > 0.5 ? h.xz : (abs(n.x) > 0.5 ? h.zy : h.xy);
  float fp = dist * pa / max(cosv, 0.18);
  vec3 alb = gresite(uv, fp);
  if (n.y > 0.5 && mos > 0.5) {
    vec2 q = abs(h.xz - vec2(0., -2.4));
    if (q.x < 1.5 && q.y < 1.0 && (q.x > 1.22 || q.y > 0.72)) alb = mosaic(h.xz, fp);
  }
  float depth = max(-h.y, 0.);
  vec2 cuv = h.xz + SUNW.xz * (depth / SUNW.y);
  if (n.y < 0.5) cuv = (abs(n.x) > 0.5 ? h.zy : h.xy) * vec2(1., 1.6);
  float ca = caustic(cuv * 0.27, uT * 0.55) * 0.65 + caustic(cuv * 0.46 + vec2(0.37, 0.11), uT * 0.7) * 0.45;
  ca = mix(ca, 0.32, smoothstep(0.06, 0.3, fp));
  float ndl = n.y > 0.5 ? SUNW.y : 0.35;
  vec3 lit = alb * (0.32 + ndl * (0.35 + 2.6 * ca));
  return lit * exp(-ABS * depth);
}

vec3 renderAbove(vec3 ro, vec3 rd, float pa){
  vec3 haze = vec3(0.78, 0.92, 0.93);
  if (rd.y >= -0.002) return mix(sky(rd), haze, 0.6);
  float t = -ro.y / rd.y; vec3 p = ro + rd * t;
  float out_ = max(max(abs(p.x) - W, p.z - Z1), Z0 - p.z);
  if (out_ > 0.) {
    vec3 stone = vec3(0.86, 0.83, 0.75) * (0.85 + 0.15 * noise(p.xz * 9.));
    vec3 grass = vec3(0.16, 0.30, 0.09) * (0.8 + 0.4 * noise(p.xz * 5.));
    return mix(mix(stone, grass, smoothstep(0.55, 0.6, out_)) * 1.1, haze, 1. - exp(-t * 0.12));
  }
  vec3 n = waveN(p.xz, uT);
  float cosi = max(dot(-rd, n), 0.);
  float F = 0.02 + 0.98 * pow(1. - cosi, 5.);
  vec3 refl = sky(reflect(rd, n));
  vec3 rr = refract(rd, n, 1. / 1.333);
  vec3 bn; float tb = traceBox(p, rr, bn);
  vec3 hb = p + rr * tb;
  vec3 col = shadePool(hb, bn, t + tb, pa, max(dot(-rr, bn), 0.), 1.);
  col *= exp(-ABS * tb * 0.6);
  col = mix(col, FOG * 1.3, 1. - exp(-tb * 0.05));
  return mix(col, refl, F);
}

float shafts(vec3 q){
  float s = -q.y / SUNW.y;
  vec2 uv = q.xz + SUNW.xz * s;
  float n = noise(uv * 1.7 + vec2(uT * 0.22, -uT * 0.15)) * 0.6 + noise(uv * 3.9 - vec2(uT * 0.31, uT * 0.12)) * 0.4;
  return pow(n, 6.0);
}

vec3 renderUnder(vec3 ro, vec3 rd, float pa, float jit){
  vec3 bn; float tb = traceBox(ro, rd, bn);
  float ts = rd.y > 0. ? -ro.y / rd.y : 1e5;
  vec3 col; float dist;
  if (ts < tb) {
    vec3 p = ro + rd * ts; dist = ts;
    vec3 n = -waveN(p.xz, uT);
    float ci = dot(-rd, n);
    float k = 1. - 1.777 * (1. - ci * ci);
    vec3 rr = reflect(rd, n); vec3 bn2; float t2 = traceBox(p, rr, bn2);
    vec3 mir = shadePool(p + rr * t2, bn2, ts + t2, pa * 5., max(dot(-rr, bn2), 0.), 0.) * 0.9;
    mir = mix(FOG * 1.2, mir, exp(-t2 * 0.12));
    float wT = smoothstep(0.0, 0.3, k);
    vec3 rt = refract(rd, n, 1.333);
    float y = max(rt.y, 0.);
    vec3 win = mix(vec3(0.72, 0.92, 0.96), vec3(0.50, 0.76, 0.98), y) * 1.35 + vec3(6., 5., 4.) * pow(max(dot(rt, SUN), 0.), 60.);
    col = mix(mir, win, wT);
  } else {
    vec3 p = ro + rd * tb; dist = tb;
    col = shadePool(p, bn, tb, pa, max(dot(-rd, bn), 0.), 1.);
  }
  col *= exp(-ABS * dist * 0.5);
  vec3 fogc = FOG * (0.6 + 0.6 * smoothstep(-0.8, 0.7, rd.y));
  col = mix(fogc, col, exp(-dist * 0.075));
  float L = min(dist, 9.0); float acc = 0.;
  for (int i = 0; i < 10; i++) {
    float s = (float(i) + jit) / 10. * L;
    vec3 q = ro + rd * s;
    acc += shafts(q) * exp(-s * 0.16) * smoothstep(0.0, -0.25, q.y);
  }
  col += vec3(0.45, 0.85, 0.88) * acc * 0.07 * L;
  return col;
}

float specks(vec2 uv, vec2 off){
  float s = 0.;
  for (int l = 0; l < 3; l++) {
    float fl = float(l);
    float sc = 9. + fl * 7.;
    vec2 g = (uv + off * (0.25 + 0.2 * fl) + vec2(uT * 0.004, uT * (0.003 + 0.002 * fl))) * sc;
    vec2 id = floor(g); vec2 f = fract(g) - 0.5;
    float h = hash(id + fl * 17.1);
    if (h > 0.8) {
      vec2 o = (vec2(hash(id + 3.1), hash(id + 7.7)) - 0.5) * 0.7;
      float d = length(f - o);
      s += smoothstep(0.05 + 0.03 * (2. - fl), 0.0, d) * (0.35 + 0.65 * hash(id + 1.3)) * (1.0 - 0.25 * fl);
    }
  }
  return s;
}
float bubbles(vec2 uv){
  float b = 0.;
  for (int l = 0; l < 3; l++) {
    float fl = float(l);
    vec2 g = uv * (4. + fl * 3.);
    g.y -= uT * (0.9 + fl * 0.5);
    vec2 id = floor(g); vec2 f = fract(g) - 0.5;
    float h = hash(id + fl * 9.3);
    if (h > 0.45) {
      vec2 o = (vec2(hash(id + 2.), hash(id + 5.)) - 0.5) * 0.45;
      o.x += sin(uT * 3. + h * 20.) * 0.06;
      float r = 0.06 + 0.14 * hash(id + 8.);
      float d = length(f - o);
      float ring = smoothstep(r, r - 0.025, d) * (1. - smoothstep(r - 0.03, r - 0.1, d) * 0.85);
      float glint = smoothstep(r * 0.35, 0., length(f - o - vec2(-r, r) * 0.35));
      b += (ring * 0.7 + glint) * (1. - 0.2 * fl);
    }
  }
  return b;
}

void main(){
  SUN = normalize(vec3(0.35, 0.85, -0.45));
  SUNW = -refract(-SUN, vec3(0., 1., 0.), 1. / 1.333);
  vec2 fc = gl_FragCoord.xy;
  vec2 uv = (fc - 0.5 * uRes) / uRes.y;
  vec3 ww = normalize(uTa - uRo);
  vec3 uu = normalize(cross(ww, vec3(0., 1., 0.)));
  vec3 vv = cross(uu, ww);
  vec3 rd = normalize(uv.x * uu + uv.y * vv + uFz * ww);
  float pa = 1.0 / (uRes.y * uFz);
  float jit = 0.5 + (hash(fc) - 0.5) * 0.35;
  vec3 o = uRo + rd * 0.12;
  float wh = wave(o.xz, uT).x;
  float dline = o.y - wh;
  vec3 col;
  float under = step(dline, 0.);
  if (under > 0.5) { o.y = min(o.y, -0.002); col = renderUnder(o, rd, pa, jit); }
  else { o.y = max(o.y, 0.002); col = renderAbove(o, rd, pa); }
  col = mix(col, vec3(0.78, 0.95, 1.0) * 1.1, exp(-abs(dline) * 140.) * 0.75);
  float uw = smoothstep(0.1, -0.4, uRo.y);
  col += vec3(0.75, 0.95, 1.0) * specks(uv, uRo.xz * 0.15) * 0.22 * uw;
  col += vec3(0.85, 0.97, 1.0) * bubbles(uv) * 0.55 * uBub;
  col = 1. - exp(-col * 1.35);
  col = pow(col, vec3(1. / 2.2));
  col = mix(col, col * col * (3. - 2. * col), 0.45);
  col *= 1. - 0.32 * dot(uv * vec2(0.8, 1.), uv * vec2(0.8, 1.));
  gl_FragColor = vec4(col, 1.);
}`;

  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn('dive shader', gl.getShaderInfoLog(s)); return null; } return s; };
  const vs = sh(gl.VERTEX_SHADER, VERT); const fs = sh(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return;
  const prog = gl.createProgram(); gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = {}; ['uRes', 'uT', 'uRo', 'uTa', 'uBub', 'uFz'].forEach((n) => { U[n] = gl.getUniformLocation(prog, n); });

  // From here the hero is layered for the dive.
  root.classList.add('dive-live');

  // Camera path: above the mosaic frame looking down, through the surface, then along the floor.
  const KEYS = [
    { p: 0.00, ro: [0, 1.05, -1.95], ta: [0, -1.75, -2.5] },
    { p: 0.34, ro: [0, 0.38, -0.6], ta: [0, -1.75, -3.4] },
    { p: 0.50, ro: [0, 0.07, 0.3], ta: [0, -2.3, -4.2] },
    { p: 0.64, ro: [0, -0.5, 1.2], ta: [0, -1.1, -5.4] },
    { p: 0.82, ro: [0.2, -0.95, 2.9], ta: [-0.15, -0.9, -6.5] },
    { p: 1.00, ro: [0.05, -1.05, 0.9], ta: [0, -1.45, -5.5] },
  ];
  const lerp = (a, b, t) => a + (b - a) * t;
  const ss = (t) => t * t * (3 - 2 * t);
  const cam = (p) => {
    let i = 0; while (i < KEYS.length - 2 && p > KEYS[i + 1].p) i++;
    const a = KEYS[i], b = KEYS[i + 1];
    const t = ss(Math.min(1, Math.max(0, (p - a.p) / (b.p - a.p))));
    return { ro: a.ro.map((v, k) => lerp(v, b.ro[k], t)), ta: a.ta.map((v, k) => lerp(v, b.ta[k], t)) };
  };

  const state = { gp: 0, on: false, visible: true };
  let scale = innerWidth < 700 ? 0.5 : 0.6;
  // Vertical field of view of 56deg, widened on portrait screens so the horizontal view stays near 44deg.
  const focal = () => { const asp = canvas.clientWidth / Math.max(1, canvas.clientHeight); return Math.min(0.5 / Math.tan(28 * Math.PI / 180), 0.5 * asp / Math.tan(22 * Math.PI / 180)); };
  const resize = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const w = Math.max(2, Math.round(canvas.clientWidth * dpr * scale));
    const h = Math.max(2, Math.round(canvas.clientHeight * dpr * scale));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
  };

  const draw = (t) => {
    resize();
    const p = state.gp;
    const c = cam(p);
    const sway = Math.min(1, Math.max(0, (p - 0.6) / 0.4));
    c.ro[0] += Math.sin(t * 0.37) * 0.06 * sway; c.ro[1] += Math.sin(t * 0.51) * 0.035 * sway;
    gl.uniform2f(U.uRes, canvas.width, canvas.height);
    gl.uniform1f(U.uT, t);
    gl.uniform3f(U.uRo, c.ro[0], c.ro[1], c.ro[2]);
    gl.uniform3f(U.uTa, c.ta[0], c.ta[1], c.ta[2]);
    gl.uniform1f(U.uFz, focal());
    const bub = Math.max(0, 1 - Math.abs(p - 0.57) / 0.13);
    gl.uniform1f(U.uBub, bub);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  // Loop only while the stage is on screen and the dive has begun; lower resolution if frames are slow.
  let raf = 0, last = 0, slow = 0;
  const t0 = performance.now();
  const loop = (now) => {
    raf = 0;
    if (!state.on || !state.visible || document.hidden) return;
    const dt = now - last; last = now;
    if (dt > 26 && dt < 200) { if (++slow > 20 && scale > 0.34) { scale -= 0.08; slow = 0; } } else slow = Math.max(0, slow - 1);
    draw((now - t0) / 1000);
    raf = requestAnimationFrame(loop);
  };
  const kick = () => { if (!film && !raf && state.on && state.visible) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  new IntersectionObserver(([e]) => { state.visible = e.isIntersecting; kick(); }).observe(stage);
  document.addEventListener('visibilitychange', kick);

  // Where the mosaic frame sits on screen, for the zoom (object-fit: cover, object-position 50% 45%).
  // At rest the frame must sit below the plate: on tall screens the photo is scaled up from its top edge.
  const FOCUS = { x: 0.418, y: 0.335, top: 0.265, w: 0.30 };
  const geo = () => {
    const W = photo.clientWidth, H = photo.clientHeight;
    const ds = Math.max(W / 1500, H / 2000);
    const dw = 1500 * ds, dh = 2000 * ds;
    const ox = (W - dw) * 0.5, oy = (H - dh) * 0.24;
    return { W, H, dw, px: ox + FOCUS.x * dw, py: oy + FOCUS.y * dh, top: oy + FOCUS.top * dh };
  };
  const rest = () => {
    const g = geo();
    const need = plate.offsetHeight + 28;
    const s = Math.min(1.9, Math.max(1, need / Math.max(1, g.top)));
    return { x: g.W / 2 - (g.W / 2) * s, y: 0, s };
  };
  const zoomTarget = () => {
    const g = geo();
    const s = Math.min(4.2, Math.max(2.4, g.W / (FOCUS.w * g.dw)));
    return { x: g.W / 2 - g.px * s, y: g.H * 0.5 - g.py * s, s };
  };

  const { gsap, ScrollTrigger } = window;
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });

  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: stage,
      start: 'top top',
      end: () => '+=' + Math.round(innerHeight * 2.6),
      pin: true,
      scrub: film ? true : 0.7,
      invalidateOnRefresh: true,
      onUpdate: (self) => { const on = self.progress > 0.18; if (on !== state.on) { state.on = on; kick(); } },
    },
  });
  tl.to(plate, { yPercent: -102, duration: 1.3, ease: 'power1.in' }, 0)
    .fromTo(img, { x: () => rest().x, y: 0, scale: () => rest().s }, { x: () => zoomTarget().x, y: () => zoomTarget().y, scale: () => zoomTarget().s, duration: 4.4, ease: 'power2.in' }, 0.2)
    .to(canvas, { opacity: 1, duration: 0.9 }, 3.5)
    .to(photo, { autoAlpha: 0, duration: 0.9 }, 3.75)
    .fromTo(state, { gp: 0 }, { gp: 1, duration: 6.0, ease: 'power1.inOut' }, 3.4)
    .to(canvas, { opacity: 0.45, duration: 0.8, ease: 'power1.in' }, 9.2);

  // While diving, what HL Piscinas does: one card per step, so the scroll always carries information.
  const cards = stage.querySelectorAll('[data-dive-card]');
  const slots = [1.25, 3.4, 5.55, 7.7];
  cards.forEach((card, i) => {
    const at = slots[i];
    tl.fromTo(card, { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power2.out' }, at);
    if (i < cards.length - 1) tl.to(card, { autoAlpha: 0, y: -28, duration: 0.4, ease: 'power2.in' }, slots[i + 1] - 0.1);
  });

  if (film) {
    window.__diveDraw = (t) => { state.on = true; draw(t); };
  }

  reduce.addEventListener('change', (e) => { if (e.matches) location.reload(); });
  addEventListener('load', () => ScrollTrigger.refresh());
})();
