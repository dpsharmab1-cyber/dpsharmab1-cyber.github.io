// Selected works (Dec 2026): the planet, re-made as particles. A very dense
// ball of points shaped like ferrofluid from the lab: spikes stand up out of
// it and lean toward the pointer (the magnet). Round it a wide disk of ring
// dust turns, inner rings faster than outer ones. Asteroids drift on looser,
// tilted orbits, and the stars behind are bent round the planet, as if its
// mass were pulling the space round it.
// Everything is drawn as GL points in one pass; points behind the planet are
// hidden by a sphere test in the vertex shader. The old picture stays in the
// page as a backup: it shows again if WebGL is missing.

const VS = `
precision highp float;
attribute vec4 a;          // xyz: per kind (see build), w: random 0..1
attribute float k;         // 0 planet, 1 ring, 2 asteroid, 3 star
uniform float T, F, PX, LENS, DPR;
uniform vec2 S;            // canvas size in px
uniform vec3 C, R, U, W;   // camera position and basis (W looks at the planet)
uniform vec3 M;            // the magnet: a direction, in planet space
uniform vec3 SP[60];       // spike directions, in planet space
varying vec4 vC; varying float vK, vR;

mat3 rotY(float t){ float c = cos(t), s = sin(t); return mat3(c, 0., -s, 0., 1., 0., s, 0., c); }
mat3 rotX(float t){ float c = cos(t), s = sin(t); return mat3(1., 0., 0., 0., c, s, 0., -s, c); }
// is the point hidden behind the planet (seen from the camera)?
float hidden(vec3 p, float rad){
  vec3 d = p - C; float L = length(d); d /= L;
  float b = dot(C, d), c = dot(C, C) - rad * rad, h = b * b - c;
  if (h < 0.) return 0.;
  float t0 = -b - sqrt(h);
  return t0 > 0. && t0 < L - .02 ? 1. : 0.;
}
void main(){
  vK = k; vR = a.w;
  vec3 p; vec3 col; float size = 1.;
  mat3 body = rotX(.18) * rotY(T * .05);
  vec3 L = normalize(vec3(-.55, .65, .5));
  if (k < .5) {
    // the planet: a shell of points, thick enough to look solid, with
    // ferrofluid spikes standing up round the spike directions
    vec3 n = normalize(a.xyz);
    float f = 0.;
    for (int i = 0; i < 60; i++) {
      // a cone round each spike direction: sharp tips, like ferrofluid
      float ang = acos(clamp(dot(n, SP[i]), -1., 1.));
      float lift = .6 + .4 * sin(T * .9 + float(i) * 1.7);
      f = max(f, pow(max(0., 1. - ang / .12), 2.) * lift);
    }
    float mag = .45 + .9 * smoothstep(.2, 1., dot(n, M));
    float r = .985 + a.w * .03 + f * .45 * mag;
    p = body * (n * r);
    vec3 wn = body * n;
    float lam = max(dot(wn, L), 0.), rim = pow(1. - max(dot(wn, normalize(C - p)), 0.), 3.);
    vec3 h = normalize(L + normalize(C - p)); float spec = pow(max(dot(wn, h), 0.), 40.);
    col = vec3(.22, .01, .008) + vec3(.9, .08, .03) * lam * .6 + vec3(1., .35, .2) * rim * .55 + vec3(1., .8, .7) * spec * (.6 + f * 1.4);
    col *= .95 + f * 1.1;
    size = 1.35 + f * .9;
    if (hidden(p, .97) > .5) col = vec3(0.);
  } else if (k < 1.5) {
    // the ring disk: a.x radius, a.y angle, a.z height; inner dust goes faster
    float rr = a.x, an = a.y + T * .22 * pow(rr / 1.6, -1.5);
    p = vec3(cos(an) * rr, a.z, sin(an) * rr);
    p = rotX(.18) * p;
    float band = .55 + .45 * sin(rr * 23. + 1.3) * sin(rr * 7.1);
    col = mix(vec3(.95, .9, .88), vec3(1., .3, .18), smoothstep(.55, .95, a.w)) * (.28 + .5 * band);
    float lam = .5 + .5 * dot(normalize(p), L);
    col *= .55 + .45 * lam;
    size = 1.;
    if (hidden(p, 1.) > .5) col = vec3(0.);
  } else if (k < 2.5) {
    // asteroids: lumps on looser, tilted orbits
    float rr = a.x, an = a.y + T * .05 * pow(rr / 3., -1.5);
    p = vec3(cos(an) * rr, 0., sin(an) * rr);
    p = rotX(.18 + a.z) * p;
    col = mix(vec3(.5, .42, .4), vec3(.9, .25, .15), a.w) * (.55 + .45 * dot(normalize(p), L));
    size = 2.2 + a.w * 4.5;
    if (hidden(p, 1.) > .5) col = vec3(0.);
  } else {
    // stars, far off; bent round the planet on the screen below
    p = C + normalize(a.xyz) * 60.;
    col = vec3(.85, .8, .8) * (.25 + .75 * a.w * a.w);
    size = .8 + a.w * 1.3;
  }
  vec3 q = p - C;
  float z = dot(q, W);
  vec2 s = vec2(dot(q, R), dot(q, U)) / z * F;
  if (k > 2.5) {
    // gravitational lensing: push each star out from the planet's centre,
    // most when it is close (r' = r + E^2 / r); the ones right behind vanish
    vec2 cc = vec2(dot(-C, R), dot(-C, U)) / dot(-C, W) * F;
    vec2 v = s - cc; float rl = length(v);
    s = cc + v / max(rl, 1.) * (rl + LENS * LENS / max(rl, 1.));
    col *= smoothstep(LENS * .7, LENS * 1.05, rl);
  }
  vC = vec4(col, 1.);
  gl_Position = vec4(s / (S * .5), 0., 1.);
  gl_PointSize = size * DPR * PX;
}`;

const FS = `
precision highp float;
varying vec4 vC; varying float vK, vR;
void main(){
  vec2 d = gl_PointCoord - .5; float r = length(d);
  float a = smoothstep(.5, .15, r);
  if (vK > 1.5 && vK < 2.5) { float ang = atan(d.y, d.x); a = smoothstep(.42 + .08 * sin(ang * 3. + vR * 20.) + .05 * sin(ang * 5.), .2, r); }
  gl_FragColor = vec4(vC.rgb * a, 1.);
}`;

export class PlanetGL {
  constructor(system, { gsap, reduced }) {
    const c = (this.c = document.createElement('canvas'));
    c.className = 'planet-gl'; c.setAttribute('aria-hidden', 'true');
    system.prepend(c);
    const g = (this.g = c.getContext('webgl', { antialias: false, alpha: true, premultipliedAlpha: true }));
    if (!g) { c.remove(); throw new Error('no webgl'); }
    const sh = (type, src) => { const s = g.createShader(type); g.shaderSource(s, src); g.compileShader(s); if (!g.getShaderParameter(s, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(s)); return s; };
    const pr = (this.pr = g.createProgram());
    g.attachShader(pr, sh(g.VERTEX_SHADER, VS)); g.attachShader(pr, sh(g.FRAGMENT_SHADER, FS)); g.linkProgram(pr);
    if (!g.getProgramParameter(pr, g.LINK_STATUS)) throw new Error('link');
    g.useProgram(pr);
    this.build(innerWidth < 760 ? 0.5 : 1);
    this.u = {};
    for (const n of 'T F PX LENS DPR S C R U W M SP'.split(' ')) this.u[n] = g.getUniformLocation(pr, n === 'SP' ? 'SP[0]' : n);
    // spike directions, spread evenly (a Fibonacci sphere, shaken a little)
    const sp = [];
    for (let i = 0; i < 60; i++) { const y = 1 - (i + 0.5) / 30, r = Math.sqrt(Math.max(0, 1 - y * y)), t = i * 2.39996 + Math.random() * 0.2; sp.push(Math.cos(t) * r, y, Math.sin(t) * r); }
    g.uniform3fv(this.u.SP, new Float32Array(sp));
    this.m = [0, 0.3, 1]; this.mt = [0, 0.3, 1]; this.k = reduced ? 1 : 0; this.on = false;
    system.classList.add('has-gl');
    this.fit(); addEventListener('resize', () => this.fit());
    if (reduced) { this.draw(8); return; }
    addEventListener('pointermove', (e) => {
      if (!this.on) return;
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = 0.5 - (e.clientY - r.top) / r.height;
      const l = Math.hypot(x * 2, y * 2, 0.7); this.mt = [x * 2 / l, y * 2 / l, 0.7 / l];
    }, { passive: true });
    new IntersectionObserver(([en]) => { this.on = en.isIntersecting; }, { rootMargin: '100px' }).observe(c);
    gsap.ticker.add((t) => { if (this.on) this.draw(t); });
  }
  build(q) {
    const g = this.g, data = [], kind = [];
    const push = (x, y, z, w, k) => { data.push(x, y, z, w); kind.push(k); };
    const NP = Math.round(70000 * q), NR = Math.round(52000 * q), NA = Math.round(160 * q) + 40, NS = Math.round(2400 * q) + 400;
    for (let i = 0; i < NP; i++) { let x, y, z, l; do { x = Math.random() * 2 - 1; y = Math.random() * 2 - 1; z = Math.random() * 2 - 1; l = x * x + y * y + z * z; } while (l > 1 || l < 1e-4); push(x, y, z, Math.random(), 0); }
    // ring radii from 1.45 to 2.75 with a few dark gaps, like real rings
    for (let i = 0; i < NR; i++) {
      let r; do { r = 1.45 + Math.random() * 1.3; } while ((r > 1.92 && r < 1.98) || (r > 2.36 && r < 2.4 && Math.random() < 0.85));
      push(r, Math.random() * 6.283, (Math.random() - 0.5) * 0.025 * (r - 1), Math.random(), 1);
    }
    for (let i = 0; i < NA; i++) push(3 + Math.random() * 1.6, Math.random() * 6.283, (Math.random() - 0.5) * 0.35, Math.random(), 2);
    for (let i = 0; i < NS; i++) { const z = Math.random() * 2 - 1, t = Math.random() * 6.283, r = Math.sqrt(1 - z * z); push(Math.cos(t) * r, z, Math.sin(t) * r, Math.random(), 3); }
    this.n = kind.length;
    const ab = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, ab); g.bufferData(g.ARRAY_BUFFER, new Float32Array(data), g.STATIC_DRAW);
    const la = g.getAttribLocation(this.pr, 'a'); g.enableVertexAttribArray(la); g.vertexAttribPointer(la, 4, g.FLOAT, false, 0, 0);
    const kb = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, kb); g.bufferData(g.ARRAY_BUFFER, new Float32Array(kind), g.STATIC_DRAW);
    const lk = g.getAttribLocation(this.pr, 'k'); g.enableVertexAttribArray(lk); g.vertexAttribPointer(lk, 1, g.FLOAT, false, 0, 0);
  }
  fit() {
    const r = this.c.getBoundingClientRect(), d = (this.dpr = Math.min(1.5, devicePixelRatio || 1));
    const W = Math.round(r.width * d), H = Math.round(r.height * d);
    if (W && H && (W !== this.c.width || H !== this.c.height)) { this.c.width = W; this.c.height = H; }
  }
  draw(t) {
    const g = this.g, u = this.u, W = this.c.width, H = this.c.height;
    if (!W || !H) return;
    for (let i = 0; i < 3; i++) this.m[i] += (this.mt[i] - this.m[i]) * 0.04;
    // the camera: a little above the ring plane, rolled like the old picture
    const d = 9, el = 0.2, roll = -0.22;
    const C = [0, Math.sin(el) * d, Math.cos(el) * d], Wd = C.map((v) => -v / d);
    let R = [Wd[2], 0, -Wd[0]]; const rl = Math.hypot(...R); R = R.map((v) => v / rl);
    const U = [R[1] * Wd[2] - R[2] * Wd[1], R[2] * Wd[0] - R[0] * Wd[2], R[0] * Wd[1] - R[1] * Wd[0]];
    const cr = Math.cos(roll), sr = Math.sin(roll);
    const R2 = R.map((v, i) => v * cr + U[i] * sr), U2 = R.map((v, i) => -v * sr + U[i] * cr);
    const F = Math.min(W * 0.4 * d / 2.8, H * 0.46 * d / 1.5);
    g.viewport(0, 0, W, H);
    g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT);
    g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE);
    g.uniform1f(u.T, t); g.uniform1f(u.F, F); g.uniform1f(u.PX, Math.max(1, F / 900)); g.uniform1f(u.DPR, this.dpr);
    g.uniform1f(u.LENS, F / d * 1.25); g.uniform2f(u.S, W, H);
    g.uniform3fv(u.C, C); g.uniform3fv(u.R, R2); g.uniform3fv(u.U, U2); g.uniform3fv(u.W, Wd); g.uniform3fv(u.M, this.m);
    g.drawArrays(g.POINTS, 0, this.n);
  }
}
