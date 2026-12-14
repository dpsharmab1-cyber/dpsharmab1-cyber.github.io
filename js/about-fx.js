// About: three assets from the Ember library (lab/assets), set into the section.
//   burst  - filaments shoot out from where the dive ends; About comes out of them
//   well   - the gravity-well grid behind the stats; the pointer is the mass
//   orbits - one orbit per role behind Experience; hovering a role lights its ring
// Each is a canvas with a presence k (0 gone .. 1 in) that scroll drives, so they
// appear and disappear in both directions. Drawing stops when off screen.

const TAU = Math.PI * 2;
const C = { red: '#ff2a1f', hot: '#ff6b4a', deep: '#b30000', white: '#ffffff' };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, t) => a + (b - a) * t;
const E = {
  out3: (x) => 1 - (1 - x) ** 3,
  io3: (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2),
};
const stag = (k, d, span = 0.4) => clamp((k - d) / (1 - span));
const rng = (seed = 1) => () => {
  seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const P = new Uint8Array(512);
{ const r = rng(1337), p = [...Array(256).keys()]; for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; } for (let i = 0; i < 512; i++) P[i] = p[i & 255]; }
const sm = (t) => t * t * (3 - 2 * t);
const h2 = (x, y) => P[(P[x & 255] + y) & 255] / 255;
const noise2 = (x, y) => {
  const xi = Math.floor(x), yi = Math.floor(y), u = sm(x - xi), v = sm(y - yi);
  return mix(mix(h2(xi, yi), h2(xi + 1, yi), u), mix(h2(xi, yi + 1), h2(xi + 1, yi + 1), u), v);
};
const glow = (g, x, y, r, a, col = '255,42,31') => {
  if (a <= 0 || r <= 0) return;
  const gr = g.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, `rgba(${col},${a})`); gr.addColorStop(1, `rgba(${col},0)`);
  g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
};

// one canvas, one drawing, one presence
class Stage {
  constructor(host, cls, draw, make, { still = false, layout = null } = {}) {
    this.layout = layout;
    this.cv = document.createElement('canvas');
    this.cv.className = 'afx ' + cls;
    this.cv.setAttribute('aria-hidden', 'true');
    host.prepend(this.cv);
    this.g = this.cv.getContext('2d');
    this.draw = draw; this.make = make; this.still = still;
    this.k = 0; this.t = 0; this.p = { x: 0, y: 0, on: false }; this.vis = false; this.dirty = true;
    this.resize();
    new ResizeObserver(() => { this.resize(); this.dirty = true; }).observe(this.cv);
    new IntersectionObserver(([e]) => { this.vis = e.isIntersecting; }, { rootMargin: '80px' }).observe(this.cv);
  }
  resize() {
    // offset sizes, not screen rects: About scales in, and that must not skew the drawing
    const d = Math.min(devicePixelRatio || 1, 1.5);
    this.w = Math.max(1, this.cv.offsetWidth); this.h = Math.max(1, this.cv.offsetHeight);
    this.cv.width = Math.round(this.w * d); this.cv.height = Math.round(this.h * d);
    this.g.setTransform(d, 0, 0, d, 0, 0);
    this.s = this.make(this.w, this.h);
    this.layout?.(this);
  }
  frame(dt) {
    if (!this.vis) return;
    if (this.still) { if (!this.dirty) return; this.dirty = false; } else this.t += dt;
    const g = this.g;
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.setLineDash([]);
    g.clearRect(0, 0, this.w, this.h);
    if (this.k <= 0.001) return;
    this.draw(g, this.s, this.w, this.h, this.t, this.k, this.p);
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  }
}

// ---------------------------------------------------------------- burst
// filaments from a point at the top of the section (the far end of the dive)
const burstMake = () => {
  const r = rng(17);
  return { f: Array.from({ length: 220 }, () => ({ a: r() * TAU, L: 0.45 + r() * 0.55, sd: r() * 100, d: r() * 0.35, red: r() < 0.2 })) };
};
function burstDraw(g, s, w, h, t, k) {
  g.globalCompositeOperation = 'lighter';
  const cx = w * 0.5, cy = Math.min(h * 0.12, 160), R = Math.hypot(w * 0.55, h * 0.8);
  // the opening flash fades as the filaments settle into a quiet backdrop
  const flash = clamp(1 - Math.abs(k - 0.35) / 0.35);
  glow(g, cx, cy, R * 0.22, 0.35 * flash + 0.08 * k, '255,107,74');
  g.lineWidth = 0.7;
  for (const q of s.f) {
    const e = E.out3(stag(k, q.d, 0.35)); if (e <= 0) continue;
    const L = q.L * R * e; let x = cx, y = cy;
    g.beginPath(); g.moveTo(cx, cy);
    for (let j = 1; j <= 12; j++) {
      const u = j / 12, a = q.a + (noise2(q.sd, u * 2 + t * 0.25) - 0.5) * 0.8 * u;
      x = cx + Math.cos(a) * L * u; y = cy + Math.sin(a) * L * u; g.lineTo(x, y);
    }
    g.strokeStyle = q.red ? C.red : C.white; g.globalAlpha = (q.red ? 0.22 : 0.09) + 0.25 * flash; g.stroke();
    g.globalAlpha = 0.25 + 0.5 * flash; g.fillStyle = q.red ? C.hot : C.white; g.fillRect(x - 1, y - 1, 2, 2);
  }
}

// ---------------------------------------------------------------- well
// the grid draws itself, then sags into the mass; the pointer drags the mass
const wellMake = () => ({ mx: 0.5, my: 0.55 });
function wellDraw(g, s, w, h, t, k, p) {
  const tx = p.on ? p.x / w : 0.5 + Math.sin(t * 0.4) * 0.22, ty = p.on ? p.y / h : 0.55 + Math.cos(t * 0.33) * 0.12;
  s.mx = mix(s.mx, tx, 0.06); s.my = mix(s.my, ty, 0.06);
  const mx = s.mx * w, my = s.my * h, S = Math.min(w, h) * 0.32;
  const drawn = k > 0.5 ? 1 : E.out3(k * 2);
  const str = S * 1.5 * (k <= 0.5 ? 0 : E.io3((k - 0.5) * 2));
  const warp = (x, y) => { const dx = x - mx, dy = y - my, r = Math.hypot(dx, dy) + 1e-3, f = str * S / (r + S * 0.6), m = Math.min(f, r * 0.96); return [x - dx / r * m, y - dy / r * m, f / (S * 1.5)]; };
  const gap = 22, NX = Math.ceil(w / gap), NY = Math.ceil(h / gap);
  g.lineWidth = 1;
  for (const dir of [0, 1]) for (let i = 0; i <= (dir ? NX : NY); i++) {
    g.beginPath(); let depth = 0;
    const len = (dir ? h : w) * drawn;
    for (let u = 0; u <= len; u += 5) {
      const [X, Y, d] = dir ? warp(i * gap, u) : warp(u, i * gap); depth = Math.max(depth, d);
      u === 0 ? g.moveTo(X, Y) : g.lineTo(X, Y);
    }
    g.strokeStyle = depth > 0.45 ? C.red : '#ffffff'; g.globalAlpha = depth > 0.45 ? 0.2 + 0.35 * Math.min(1, depth) : 0.06 + 0.1 * Math.min(1, depth); g.stroke();
  }
  const ke = clamp(k * 2 - 1);
  glow(g, mx, my, S * 0.8, 0.18 * ke);
  g.globalAlpha = ke; g.fillStyle = '#000'; g.beginPath(); g.arc(mx, my, S * 0.16, 0, TAU); g.fill();
  g.strokeStyle = C.hot; g.globalAlpha = 0.6 * ke; g.stroke();
}

// ---------------------------------------------------------------- orbits
// one ring per role, innermost is now; a lit ring follows the hovered role
const orbitsMake = (n) => () => {
  const r = rng(23);
  return { lit: -1, cx: 0, cy: 0, radii: [], L: Array(n).fill(0), rings: Array.from({ length: n }, (_, i) => ({ sp: (0.4 + r() * 0.5) * (i % 2 ? -1 : 1) / (1 + i * 0.6), dash: i % 3 === 2, n: Array.from({ length: 1 + Math.floor(r() * 3) }, () => ({ a: r() * TAU })) })) };
};
// the current role is the mass; each earlier role sits on a ring that runs
// through its own row, so the further back the role, the wider the orbit
const orbitsLayout = (roles) => (st) => {
  const cv = st.cv, pt = (li) => [li.offsetLeft - cv.offsetLeft - 14, li.offsetTop - cv.offsetTop + 25];
  if (!roles.length) return;
  const [x0, y0] = pt(roles[0]);
  st.s.cx = x0; st.s.cy = y0;
  st.s.radii = roles.map((li) => pt(li)[1] - y0);
};
function orbitsDraw(g, s, w, h, t, k) {
  const { cx, cy } = s, N = s.rings.length;
  for (let i = 1; i < N; i++) {
    const q = s.rings[i], r = s.radii[i]; if (!r) continue;
    s.L[i] = mix(s.L[i], s.lit === i ? 1 : 0, s.snap ? 1 : 0.12);
    const e = E.io3(stag(k, i * 0.07, 0.42)); if (e <= 0) continue;
    const a0 = Math.PI / 2 + t * q.sp * 0.15, lit = s.L[i];
    g.setLineDash(q.dash ? [2, 6] : []);
    g.strokeStyle = lit > 0.05 ? C.red : C.white;
    g.globalAlpha = 0.17 + 0.4 * lit; g.lineWidth = 1 + 0.6 * lit;
    g.beginPath(); g.arc(cx, cy, r, a0, a0 + TAU * e); g.stroke();
    g.setLineDash([]);
    // the role's own node sits where its ring crosses its row
    const ne = clamp(e * 2 - 1);
    g.globalAlpha = ne; g.beginPath(); g.arc(cx, cy + r, 2.5 + 1.5 * lit, 0, TAU);
    g.fillStyle = lit > 0.3 ? C.red : '#000'; g.fill(); g.strokeStyle = lit > 0.3 ? C.red : 'rgba(255,255,255,.6)'; g.lineWidth = 1; g.stroke();
    if (lit > 0.05) glow(g, cx, cy + r, 16, 0.5 * lit * ne);
    for (const n of q.n) {
      const a = n.a + t * q.sp, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
      g.globalAlpha = ne * (0.35 + 0.65 * lit);
      g.beginPath(); g.arc(x, y, 2 + lit * 1.5, 0, TAU);
      if (lit > 0.3) { g.fillStyle = C.red; g.fill(); } else { g.strokeStyle = C.white; g.stroke(); }
    }
  }
  // the mass: the current role
  const ke = E.out3(k), R0 = 7;
  glow(g, cx, cy, 46, 0.35 * ke);
  g.globalAlpha = ke; g.fillStyle = '#000'; g.beginPath(); g.arc(cx, cy, R0, 0, TAU); g.fill();
  g.strokeStyle = C.hot; g.globalAlpha = 0.85 * ke; g.lineWidth = 1.2; g.stroke();
  g.save(); g.translate(cx, cy); g.rotate(-Math.PI / 4); g.scale(1, 0.32);
  g.strokeStyle = C.red; g.globalAlpha = 0.6 * ke; g.beginPath(); g.arc(0, 0, R0 * 2.4, 0, TAU); g.stroke(); g.restore();
  g.strokeStyle = '#fff'; g.globalAlpha = 0.12 * ke; g.lineWidth = 1; g.beginPath();
  const RT = (s.radii[N - 1] || 200) + 26;
  for (let i = 0; i < 160; i++) { const a = i / 160 * TAU - t * 0.012, r1 = RT - (i % 10 ? 4 : 10); g.moveTo(cx + Math.cos(a) * RT, cy + Math.sin(a) * RT); g.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); }
  g.stroke();
}

export function aboutFx({ gsap, reduced, fine }) {
  const sec = document.querySelector('#about');
  if (!sec) return null;
  const stats = sec.querySelector('.about-stats'), xp = sec.querySelector('.xp'), roles = [...sec.querySelectorAll('.xp-list li')];
  const still = reduced;
  const burst = new Stage(sec, 'afx-burst', burstDraw, burstMake, { still });
  const well = stats && new Stage(stats, 'afx-well', wellDraw, wellMake, { still });
  const orbits = xp && new Stage(xp, 'afx-orbits', orbitsDraw, orbitsMake(roles.length), { still, layout: orbitsLayout(roles) });
  const all = [burst, well, orbits].filter(Boolean);
  if (orbits) sec.classList.add('has-orbits');

  if (reduced) {
    all.forEach((s) => { s.k = 1; s.t = 4; });
  } else {
    const ST = (trigger, start, end) => ({ trigger, start, end, scrub: 0.6 });
    // the burst rides the same scroll that brings About out of the dive, and
    // falls away again as the section leaves
    gsap.timeline({ scrollTrigger: ST(sec, 'top 100%', 'bottom 0%') })
      .fromTo(burst, { k: 0 }, { k: 1, ease: 'none', duration: 0.35 })
      .to(burst, { k: 1, duration: 0.45 })
      .to(burst, { k: 0, ease: 'power1.in', duration: 0.2 });
    if (well) gsap.fromTo(well, { k: 0 }, { k: 1, ease: 'none', scrollTrigger: ST(stats, 'top 92%', 'top 50%') });
    if (orbits) gsap.fromTo(orbits, { k: 0 }, { k: 1, ease: 'none', scrollTrigger: ST(xp, 'top 90%', 'top 30%') });
  }

  // the pointer is the mass in the well, and a role lights its orbit
  if (well && fine && !reduced) {
    stats.addEventListener('pointermove', (e) => { const r = well.cv.getBoundingClientRect(); well.p.x = e.clientX - r.left; well.p.y = e.clientY - r.top; well.p.on = true; });
    stats.addEventListener('pointerleave', () => { well.p.on = false; });
  }
  if (orbits) roles.forEach((li, i) => {
    li.addEventListener('pointerenter', () => { orbits.s.lit = i; orbits.s.snap = still; orbits.dirty = true; });
    li.addEventListener('pointerleave', () => { if (orbits.s.lit === i) orbits.s.lit = -1; orbits.dirty = true; });
  });

  let last = performance.now();
  const tick = () => {
    const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now;
    for (const s of all) s.frame(dt);
  };
  gsap.ticker.add(tick);
  return { burst, well, orbits };
}
