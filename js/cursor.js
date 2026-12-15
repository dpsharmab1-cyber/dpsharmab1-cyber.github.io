// The cursor: a target lock (Dec 2026), from the Tracking boxes asset.
// A small red dot sits exactly on the pointer; four corner brackets follow it
// with a little weight. Over a link or button the brackets let go of the dot
// and lock onto the element's own edges. A click pinches them in.
// On white paper sections it draws in ink instead of white.
//
// Same API as before: state(kind, label) with kind 'big' (the round red
// "View"-style button over project cards) or '' to go back to normal.
const fine = matchMedia('(pointer: fine)').matches;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const HOT = 'a, button, .chips li, input, textarea, label, [role="button"]';
const mix = (a, b, t) => a + (b - a) * t;
// is the first solid background behind this element a light one? (cached per element)
const seen = new WeakMap();
function light(el) {
  if (!el || el.nodeType !== 1) return false;
  if (seen.has(el)) return seen.get(el);
  let v = false;
  for (let n = el; n && n.nodeType === 1; n = n.parentElement) {
    const m = getComputedStyle(n).backgroundColor.match(/[\d.]+/g);
    if (m && (m[3] === undefined || +m[3] > 0.5)) { v = 0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2] > 150; break; }
  }
  seen.set(el, v);
  return v;
}

export class Cursor {
  constructor() {
    this.el = document.querySelector('.cursor'); this.lab = document.querySelector('.cursor-label');
    this.x = this.y = -200; this.seen = false; this.kind = ''; this.paper = false;
    this.hot = null; this.pinch = 0; this.dr = 3;
    // the box: centre, half width, half height
    this.b = { x: -200, y: -200, w: 11, h: 11 };
    if (!fine || reduced || !this.el) return;
    const c = (this.c = document.createElement('canvas'));
    c.className = 'cursor-cv'; c.setAttribute('aria-hidden', 'true');
    this.el.prepend(c); this.g = c.getContext('2d');
    this.resize(); addEventListener('resize', () => this.resize());
    document.documentElement.classList.add('has-cursor');
    addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      this.x = e.clientX; this.y = e.clientY;
      if (!this.seen) { this.b.x = this.x; this.b.y = this.y; this.seen = true; }
      this.paper = light(e.target);
    }, { passive: true });
    document.addEventListener('pointerover', (e) => { const h = e.target.closest?.(HOT); if (h) this.hot = h; });
    document.addEventListener('pointerout', (e) => { const h = e.target.closest?.(HOT); if (h && h === this.hot && !h.contains(e.relatedTarget)) this.hot = null; });
    addEventListener('pointerdown', () => { this.pinch = 1; });
    document.addEventListener('mouseleave', () => { this.seen = false; });
    const loop = () => { this.frame(); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }
  resize() {
    const d = Math.min(2, devicePixelRatio || 1);
    this.W = innerWidth; this.H = innerHeight;
    this.c.width = this.W * d; this.c.height = this.H * d; this.g.setTransform(d, 0, 0, d, 0, 0);
  }
  state(kind, label = '') {
    this.kind = kind || ''; this.hot = null;
    this.el.classList.toggle('is-big', kind === 'big');
    this.lab.textContent = label;
  }
  frame() {
    const g = this.g, b = this.b;
    g.clearRect(0, 0, this.W, this.H);
    if (!this.seen) return;
    const big = this.kind === 'big';
    // where the box wants to be: round the dot, or locked onto the element
    let tx = this.x, ty = this.y, tw = 11, th = 11, k = 0.3;
    if (big) { tw = th = 54; k = 0.22; }
    else if (this.hot?.isConnected) {
      // the element's own layout size, not its transformed box, so a tilt or a
      // hover scale can't make the lock grow and shrink under the pointer
      const h = this.hot, r = h.getBoundingClientRect(), w = h.offsetWidth || r.width, hh = h.offsetHeight || r.height;
      if (w < 520 && hh < 220) { tx = r.left + r.width / 2; ty = r.top + r.height / 2; tw = w / 2 + 6; th = hh / 2 + 6; k = 0.32; }
    }
    this.pinch *= 0.86;
    const p = 1 - this.pinch * 0.35;
    b.x = mix(b.x, tx, k); b.y = mix(b.y, ty, k); b.w = mix(b.w, tw * p, 0.24); b.h = mix(b.h, th * p, 0.24);
    const locked = !!this.hot && !big, hotLight = locked && light(this.hot);
    // locked brackets sit just outside the element, so they take the colour of what is round it
    const around = locked ? light(this.hot.parentElement) : this.paper;
    const ink = around ? '#111' : '#fff', red = this.paper ? '#e00000' : '#ff2a1f';

    if (big) {
      g.globalAlpha = 1; g.fillStyle = red;
      g.beginPath(); g.arc(this.x, this.y, 44, 0, 6.283); g.fill();
    }
    // the brackets: a corner arm grows with the box, but stays short
    const arm = Math.min(9, Math.max(4, Math.min(b.w, b.h) * 0.55));
    g.strokeStyle = ink;
    g.lineWidth = 1.5; g.lineCap = 'square'; g.globalAlpha = 0.95;
    g.beginPath();
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const X = b.x + sx * b.w, Y = b.y + sy * b.h;
      g.moveTo(X - sx * arm, Y); g.lineTo(X, Y); g.lineTo(X, Y - sy * arm);
    }
    g.stroke();
    // the dot, always exactly on the pointer
    this.dr = mix(this.dr, big ? 0 : locked ? 2.2 : 3, 0.25);
    if (this.dr > 0.3) {
      g.fillStyle = locked ? (hotLight ? '#111' : '#fff') : red;
      g.beginPath(); g.arc(this.x, this.y, this.dr, 0, 6.283); g.fill();
    }
    g.globalAlpha = 1;
    this.el.style.setProperty('--x', this.x + 'px'); this.el.style.setProperty('--y', this.y + 'px');
  }
}
