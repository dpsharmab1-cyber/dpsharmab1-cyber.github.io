// The footer: "Long exposure" from the Ember asset library.
// Star trails circle the mantra emblem, which stands in for the pole star.
// A black ridge carries the footer's links, with an ember-hour glow behind it
// and a lone mast with a blinking red light. Scrolling into the footer opens
// the shutter: the trails grow from points into long arcs, and shrink back if
// you scroll up again. Drawing stops when the footer is off screen.
const TAU = Math.PI * 2;
const rng = (seed = 1) => () => {
  seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const P = new Uint8Array(512);
{ const r = rng(1337), p = [...Array(256).keys()]; for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; } for (let i = 0; i < 512; i++) P[i] = p[i & 255]; }
const sm = (t) => t * t * (3 - 2 * t), lerp = (a, b, t) => a + (b - a) * t;
const h2 = (x, y) => P[(P[x & 255] + y) & 255] / 255;
const noise = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), u = sm(x - xi), v = sm(y - yi); return lerp(lerp(h2(xi, yi), h2(xi + 1, yi), u), lerp(h2(xi, yi + 1), h2(xi + 1, yi + 1), u), v); };
const fbm = (x, y) => { let s = 0, a = 0.5, n = 0; for (let i = 0; i < 4; i++) { s += a * noise(x, y); n += a; x *= 2.03; y *= 2.03; a *= 0.5; } return s / n; };
const io3 = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);

export class FooterSky {
  constructor(foot, { gsap, reduced }) {
    this.foot = foot; this.pole = foot.querySelector('.mantra'); this.grid = foot.querySelector('.foot-grid');
    this.cv = document.createElement('canvas'); this.cv.className = 'foot-sky'; this.cv.setAttribute('aria-hidden', 'true');
    foot.prepend(this.cv); this.g = this.cv.getContext('2d');
    this.k = reduced ? 1 : 0; this.t = 0; this.vis = false; this.reduced = reduced;
    this.resize();
    new ResizeObserver(() => { this.resize(); this.draw(); }).observe(foot);
    new IntersectionObserver(([e]) => { this.vis = e.isIntersecting; }, { rootMargin: '100px' }).observe(foot);
    if (!reduced) {
      // the shutter: read from where the footer sits on screen each frame (so the
      // content above loading late never throws it off), from its top at 55% of
      // the screen to its foot at the bottom, eased a little
      gsap.ticker.add((t, dt) => {
        if (!this.vis) return;
        const s = Math.min(0.05, dt / 1000), r = foot.getBoundingClientRect(), vh = innerHeight;
        const a = vh * 0.55 - r.top, b = r.bottom - vh, goal = a <= 0 ? 0 : b <= 0 ? 1 : a / (a + b);
        this.k += (goal - this.k) * (1 - Math.exp(-s * 4));
        this.t += s; this.draw();
      });
    } else this.draw();
  }
  resize() {
    const d = Math.min(devicePixelRatio || 1, 1.5);
    this.w = this.foot.clientWidth; this.h = this.foot.clientHeight;
    this.cv.width = Math.round(this.w * d); this.cv.height = Math.round(this.h * d);
    this.g.setTransform(d, 0, 0, d, 0, 0);
    // the pole: the mantra's centre, measured without its scroll-in transform
    const m = this.pole;
    this.px = m ? m.offsetLeft + m.offsetWidth / 2 : this.w / 2;
    this.py = m ? m.offsetTop + m.offsetHeight / 2 : this.h * 0.3;
    this.ridgeY = this.grid ? this.grid.offsetTop - 30 : this.h * 0.7;
    const far = Math.hypot(Math.max(this.px, this.w - this.px), Math.max(this.py, this.h - this.py));
    const r = rng(71), inner = m ? m.offsetWidth * 0.36 : 60;
    this.stars = Array.from({ length: Math.round(Math.min(900, this.w * 0.55)) }, () => {
      const c = r();
      return { r: inner + Math.sqrt(r()) * (far - inner), a: r() * TAU, b: 0.25 + r() * 0.75, c: c < 0.07 ? 2 : c < 0.24 ? 1 : 0, lw: r() < 0.06 ? 1.4 : 0.7 };
    });
    // the ridge line, fixed per size so it does not crawl
    this.ridge = [];
    for (let x = 0; x <= this.w + 6; x += 6) this.ridge.push([x, this.ridgeY - fbm(x / this.w * 3 + 0.4, 2.7) * 150 + noise(x / 26, 5) * 6 + 40]);
    const mi = Math.round(this.ridge.length * 0.16); this.mast = this.ridge[mi] || [this.w * 0.16, this.ridgeY];
  }
  draw() {
    const { g, w, h } = this;
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    // ember hour: black sky warming to a low red glow at the ridge
    const sky = g.createLinearGradient(0, 0, 0, this.ridgeY + 40);
    sky.addColorStop(0, '#000'); sky.addColorStop(0.62, '#070101'); sky.addColorStop(0.86, '#2c0603'); sky.addColorStop(1, '#6a1207');
    g.fillStyle = sky; g.fillRect(0, 0, w, h);
    // the trails
    g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    const ex = io3(this.k) * 1.25 + 0.012, rot = this.t * 0.015;
    for (const q of this.stars) {
      const a0 = q.a + rot;
      g.strokeStyle = q.c === 2 ? '#ff6b4a' : q.c === 1 ? '#ffd9cf' : '#cfcac6';
      g.globalAlpha = q.b * 0.55; g.lineWidth = q.lw;
      g.beginPath(); g.arc(this.px, this.py, q.r, a0, a0 + ex); g.stroke();
    }
    // the ridge, solid black to the bottom, carrying the links
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.fillStyle = '#000';
    g.beginPath(); g.moveTo(0, h); for (const [x, y] of this.ridge) g.lineTo(x, y); g.lineTo(w, h); g.closePath(); g.fill();
    // a lone mast on the ridge with a red light
    const [mx, my] = this.mast, top = my - 64;
    g.strokeStyle = '#000'; g.lineWidth = 2; g.beginPath(); g.moveTo(mx, my + 4); g.lineTo(mx, top); g.moveTo(mx - 9, my + 4); g.lineTo(mx, top + 20); g.lineTo(mx + 9, my + 4); g.stroke();
    const blink = this.reduced ? 1 : 0.5 + 0.5 * Math.sin(this.t * 2.6);
    const gl = g.createRadialGradient(mx, top, 0, mx, top, 16);
    gl.addColorStop(0, `rgba(255,42,31,${0.55 * blink})`); gl.addColorStop(1, 'rgba(255,42,31,0)');
    g.fillStyle = gl; g.fillRect(mx - 16, top - 16, 32, 32);
    g.fillStyle = '#ff2a1f'; g.globalAlpha = 0.45 + 0.55 * blink; g.fillRect(mx - 1.5, top - 1.5, 3, 3);
    g.globalAlpha = 1;
  }
}
