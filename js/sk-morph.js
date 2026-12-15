// "What I do": one asset from the Ember library (Particle morph), in the corner
// of the dark discipline panel. The same dust regroups into a small emblem for
// each discipline when you switch tabs: a screen, a ring, an open book, a game
// pad, a cube, a heart, a globe. It gathers out of a loose cloud the first time
// the panel shows, and stops drawing when off screen.
const TAU = Math.PI * 2, N = 900;
const rng = (seed = 1) => () => {
  seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const io3 = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
const clamp = (x) => Math.min(1, Math.max(0, x));

// points along a list of segments [[x1,y1,z1],[x2,y2,z2]], spread by length
function onLines(segs, n, r, jit = 0.012) {
  const len = segs.map(([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]));
  const tot = len.reduce((s, l) => s + l, 0), out = [];
  for (let i = 0; i < n; i++) {
    let u = r() * tot, j = 0;
    while (u > len[j] && j < segs.length - 1) u -= len[j++];
    const [a, b] = segs[j], f = len[j] ? u / len[j] : 0;
    out.push([a[0] + (b[0] - a[0]) * f + (r() - 0.5) * jit, a[1] + (b[1] - a[1]) * f + (r() - 0.5) * jit, a[2] + (b[2] - a[2]) * f + (r() - 0.5) * jit]);
  }
  return out;
}
const circle = (cx, cy, rad, m = 40, z = 0) => Array.from({ length: m }, (_, i) => { const a = i / m * TAU, b = (i + 1) / m * TAU; return [[cx + Math.cos(a) * rad, cy + Math.sin(a) * rad, z], [cx + Math.cos(b) * rad, cy + Math.sin(b) * rad, z]]; });
const rect = (x0, y0, x1, y1, z = 0) => [[[x0, y0, z], [x1, y0, z]], [[x1, y0, z], [x1, y1, z]], [[x1, y1, z], [x0, y1, z]], [[x0, y1, z], [x0, y0, z]]];

const SHAPES = {
  ui: (r) => onLines([...rect(-0.85, -0.6, 0.85, 0.55), ...rect(-0.85, -0.6, 0.85, -0.42), [[-0.65, -0.18, 0], [0.1, -0.18, 0]], [[-0.65, 0.02, 0], [-0.1, 0.02, 0]], ...rect(0.25, -0.24, 0.65, 0.32), [[-0.65, 0.3, 0], [0.05, 0.3, 0]], [[-0.2, 0.55, 0], [-0.3, 0.8, 0]], [[0.2, 0.55, 0], [0.3, 0.8, 0]], [[-0.45, 0.8, 0], [0.45, 0.8, 0]]], N, r),
  brand: (r) => Array.from({ length: N }, () => { const a = r() * TAU, b = r() * TAU, R = 0.72, q = 0.13; return [(R + q * Math.cos(b)) * Math.cos(a), (R + q * Math.cos(b)) * Math.sin(a) * 0.98, q * Math.sin(b)]; }),
  print: (r) => {
    const page = (s) => { const P = (u, v) => [s * u * Math.cos(0.5), v, -u * Math.sin(0.5) * 0.9]; const L = [[P(0, -0.7), P(0.95, -0.7)], [P(0.95, -0.7), P(0.95, 0.7)], [P(0.95, 0.7), P(0, 0.7)]]; for (let i = 0; i < 6; i++) { const v = -0.45 + i * 0.18; L.push([P(0.15, v), P(i === 5 ? 0.55 : 0.8, v)]); } return L; };
    return onLines([...page(1), ...page(-1), [[0, -0.7, 0], [0, 0.7, 0]]], N, r);
  },
  game: (r) => {
    const L = [[[-0.55, -0.4, 0], [0.55, -0.4, 0]], [[-0.55, 0.4, 0], [0.55, 0.4, 0]]];
    for (let i = 0; i < 24; i++) { const a = Math.PI / 2 + i / 24 * Math.PI, b = Math.PI / 2 + (i + 1) / 24 * Math.PI; L.push([[-0.55 + Math.cos(a) * 0.4, Math.sin(a) * 0.4, 0], [-0.55 + Math.cos(b) * 0.4, Math.sin(b) * 0.4, 0]]); L.push([[0.55 - Math.cos(a) * 0.4, Math.sin(a) * 0.4, 0], [0.55 - Math.cos(b) * 0.4, Math.sin(b) * 0.4, 0]]); }
    L.push([[-0.72, 0, 0], [-0.38, 0, 0]], [[-0.55, -0.17, 0], [-0.55, 0.17, 0]]);
    return onLines([...L, ...circle(0.45, 0.1, 0.08, 16), ...circle(0.65, -0.1, 0.08, 16)], N, r);
  },
  '3d': (r) => {
    const s = 0.55, V = [[-s, -s, -s], [s, -s, -s], [s, s, -s], [-s, s, -s], [-s, -s, s], [s, -s, s], [s, s, s], [-s, s, s]];
    const E = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
    return onLines(E.map(([a, b]) => [V[a], V[b]]), N, r, 0.02);
  },
  social: (r) => {
    const L = [];
    for (let i = 0; i < 80; i++) { const h = (t) => [16 * Math.sin(t) ** 3 / 19, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 19, 0]; L.push([h(i / 80 * TAU), h((i + 1) / 80 * TAU)]); }
    return onLines(L, N, r, 0.03);
  },
  web: (r) => Array.from({ length: N }, () => {
    const R = 0.78;
    if (r() < 0.5) { const lat = (Math.floor(r() * 5) - 2) * 0.5, a = r() * TAU; return [Math.cos(a) * Math.cos(lat) * R, Math.sin(lat) * R, Math.sin(a) * Math.cos(lat) * R]; }
    const lon = Math.floor(r() * 6) / 6 * Math.PI, a = r() * TAU; return [Math.cos(a) * Math.cos(lon) * R, Math.sin(a) * R, Math.cos(a) * Math.sin(lon) * R];
  }),
};

export class SkMorph {
  constructor(stage, first) {
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.cv = document.createElement('canvas'); this.cv.className = 'sk-morph'; this.cv.setAttribute('aria-hidden', 'true');
    stage.append(this.cv); this.g = this.cv.getContext('2d');
    const r = rng(41);
    this.shapes = {}; for (const k in SHAPES) this.shapes[k] = SHAPES[k](rng(k.length * 97 + 3));
    this.p = Array.from({ length: N }, () => { const a = r() * TAU, z = r() * 2 - 1, d = 1.4 + r() * 1.4; return { x: Math.cos(a) * d, y: Math.sin(a) * d * 0.7, z: z * d * 0.5, d: r() * 0.35, red: r() < 0.12, s: r() }; });
    this.from = this.p.map((q) => [q.x, q.y, q.z]); this.to = this.shapes[first] || this.shapes.ui;
    this.e = still ? 1 : 0; this.t = 0; this.vis = false; this.still = still; this.started = still; this.yaw = 0; this.pitch = 0; this.pt = null;
    this.resize();
    new ResizeObserver(() => { this.resize(); this.dirty = true; }).observe(this.cv);
    new IntersectionObserver(([e]) => { this.vis = e.isIntersecting; if (this.vis) this.started = true; }, { threshold: 0.3 }).observe(this.cv);
    stage.addEventListener('pointermove', (e) => { const b = this.cv.getBoundingClientRect(); this.pt = [(e.clientX - b.left) / b.width - 0.5, (e.clientY - b.top) / b.height - 0.5]; });
    stage.addEventListener('pointerleave', () => { this.pt = null; });
    let last = performance.now();
    const loop = (now) => { const dt = Math.min(0.05, (now - last) / 1000); last = now; this.frame(dt); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }
  resize() {
    const d = Math.min(devicePixelRatio || 1, 2);
    this.w = this.cv.offsetWidth || 1; this.h = this.cv.offsetHeight || 1;
    this.cv.width = Math.round(this.w * d); this.cv.height = Math.round(this.h * d);
    this.g.setTransform(d, 0, 0, d, 0, 0);
  }
  show(k) {
    const to = this.shapes[k]; if (!to || to === this.to) return;
    // start from wherever each grain is right now, so a quick double switch still flows
    this.from = this.p.map((q) => [q.x, q.y, q.z]); this.to = to; this.e = this.still ? 1 : 0; this.dirty = true;
  }
  frame(dt) {
    if (!this.vis || (this.still && !this.dirty)) return;
    this.dirty = false;
    if (this.started && !this.still) { this.t += dt; this.e = Math.min(1, this.e + dt / 1.4); }
    const g = this.g, w = this.w, h = this.h, S = Math.min(w, h) * 0.36, cx = w * 0.5, cy = h * 0.5;
    const ty = this.pt ? this.pt[0] * 1.1 : Math.sin(this.t * 0.35) * 0.55, tp = this.pt ? this.pt[1] * 0.7 : 0.18 + Math.sin(this.t * 0.27) * 0.12;
    this.yaw += (ty - this.yaw) * 0.05; this.pitch += (tp - this.pitch) * 0.05;
    const cyw = Math.cos(this.yaw), syw = Math.sin(this.yaw), cp = Math.cos(this.pitch), sp = Math.sin(this.pitch);
    g.clearRect(0, 0, w, h); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < N; i++) {
      const q = this.p[i], a = this.from[i], b = this.to[i];
      const f = io3(clamp((this.e - q.d) / 0.65));
      // mid-flight the grains bow outward a little, like dust swept round a mass
      const bow = Math.sin(f * Math.PI) * 0.35;
      q.x = a[0] + (b[0] - a[0]) * f; q.y = a[1] + (b[1] - a[1]) * f; q.z = a[2] + (b[2] - a[2]) * f;
      const x = q.x * (1 + bow), y = q.y * (1 + bow), z = q.z + Math.sin(this.t * 1.3 + q.s * 9) * 0.01;
      let X = x * cyw + z * syw, Z = -x * syw + z * cyw;
      const Y = y * cp - Z * sp; Z = y * sp + Z * cp;
      const pr = 3 / (3 + Z), sz = 1.5 * pr;
      g.globalAlpha = clamp(0.25 + 0.6 * (1 - Z) / 2) * (0.35 + 0.65 * f);
      g.fillStyle = q.red ? '#ff4a2a' : '#f1ece6';
      g.fillRect(cx + X * S * pr - sz / 2, cy + Y * S * pr - sz / 2, sz, sz);
    }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  }
}
