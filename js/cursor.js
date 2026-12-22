// The cursor: a designer's pointer (Dec 2026), like the ones in a design file.
// A sharp red arrow sits exactly on the pointer, with no lag. One small
// follower trails it on a spring and changes shape with what is underneath:
//   nothing          a dot that stretches with speed
//   links, buttons   an outline that wraps the element's own shape
//   the work         a tag beside the arrow: Open, Turn, View, Zoom, Close
// A click squashes the arrow and sends out a ring. Text fields keep the normal
// text cursor. Touch screens and reduced motion keep the normal cursor.
//
// state(kind, label): what the disc cases canvas has under the pointer
// (js/projects.js passes it on); '' for nothing.
const fine = matchMedia('(pointer: fine)').matches;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const TAGS = [['.lb-bg', 'Close'], ['.pj-grid figure, .pj-collage figure, .pj-set figure, .wl-i', 'Zoom'], ['.pcard', 'View']];
const HOT = 'a, button, [role="button"]';
const PAD = 5, DOT = 9, TAG_H = 28;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export class Cursor {
  constructor() {
    this.el = document.querySelector('.cursor');
    if (!fine || reduced || !this.el) return;
    this.el.innerHTML = '<i class="cur-ring"></i><div class="cur-fol"><b></b></div><svg class="cur-arrow" viewBox="0 0 24 24"><path d="M3 3 20.6 9.8 12.7 12.7 9.8 20.6Z"/></svg>';
    [this.ring, this.fol, this.arrow] = this.el.children; this.lab = this.fol.firstElementChild;
    this.x = this.y = -200; this.on = false; this.target = null; this.canvas = ''; this.mode = 'dot'; this.text = '';
    // the follower's springs: centre, size, corner, and how it leans
    this.s = { x: [0, 0], y: [0, 0], w: [DOT, 0], h: [DOT, 0], r: [DOT / 2, 0] };
    this.down = null; this.raf = 0; this.last = 0; this.busy = 0; this.checked = 0; this.wide = {};
    document.documentElement.classList.add('has-cursor');
    addEventListener('pointermove', (e) => this.move(e), { passive: true });
    addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse') return;
      this.down = { x: e.clientX, y: e.clientY, cv: !!e.target.closest?.('#dvC, .wl-rail') }; this.el.classList.add('is-down');
      this.ring.style.translate = `${this.x}px ${this.y}px`;
      this.ring.animate([{ scale: .2, opacity: .9 }, { scale: 1, opacity: 0 }], { duration: 480, easing: 'cubic-bezier(.2,.7,.2,1)' });
      this.stir(2200);                                  // pages open and close after a click
    }, { passive: true });
    const up = () => { this.down = null; this.drag = false; this.el.classList.remove('is-down'); this.stir(2200); };
    addEventListener('pointerup', up); addEventListener('pointercancel', up); addEventListener('blur', up);
    // the page can move under a still pointer: look again at what is there
    document.addEventListener('scroll', () => this.stir(300), { capture: true, passive: true });
    document.addEventListener('pointerover', (e) => { if (e.target.tagName === 'IFRAME') this.look(e.target); }, { passive: true });
    addEventListener('keyup', () => this.stir(1500));
    document.documentElement.addEventListener('mouseleave', () => { this.on = false; this.el.classList.remove('is-on'); });
  }
  state(kind, label = '') {
    if (!this.fol) return;
    this.canvas = kind && label ? label[0] + label.slice(1).toLowerCase() : ''; this.stir(100);
  }
  move(e) {
    if (e.pointerType !== 'mouse') return;
    this.x = e.clientX; this.y = e.clientY;
    if (!this.on) { this.on = true; this.s.x = [this.x, 0]; this.s.y = [this.y, 0]; this.el.classList.add('is-on'); }
    this.arrow.style.translate = `${this.x}px ${this.y}px`;
    if (this.down?.cv && !this.drag && Math.abs(this.x - this.down.x) > 12) this.drag = true;
    this.look(e.target); this.stir(0);
  }
  // keep running for a while, checking what is under the pointer
  stir(ms) {
    this.busy = Math.max(this.busy, performance.now() + ms);
    if (this.on && !this.raf) { this.last = 0; this.raf = requestAnimationFrame((t) => this.frame(t)); }
  }
  look(t) {
    if (t?.nodeType !== 1) return;
    if (t.tagName === 'IFRAME') { this.on = false; this.el.classList.remove('is-on'); return; }   // a live prototype has its own cursor
    this.target = t;
    const cv = t.id === 'dvC'; if (!cv) this.canvas = '';
    let mode = 'dot', text = '', hot = null;
    if (this.drag) { mode = 'tag'; text = 'Drag'; }
    else if (t.closest('input, textarea')) mode = 'text';
    else if (cv) { if (this.canvas) { mode = 'tag'; text = this.canvas; } }
    else {
      const tag = TAGS.find(([sel]) => t.closest(sel));
      if (tag) { mode = 'tag'; text = tag[1]; }
      else if ((hot = t.closest(HOT))) {
        const w = hot.offsetWidth || hot.getBoundingClientRect().width, h = hot.offsetHeight || hot.getBoundingClientRect().height;
        if (w < 520 && h < 220) mode = 'hug';
      }
    }
    if (mode === 'hug' && hot !== this.hot) {
      const v = getComputedStyle(hot).borderTopLeftRadius, m = Math.min(hot.offsetWidth || 0, hot.offsetHeight || 0) / 2;
      this.corner = Math.min(m || 8, v.endsWith('%') ? m * parseFloat(v) / 50 : parseFloat(v) || 0);
    }
    this.hot = mode === 'hug' ? hot : null;
    if (mode !== this.mode) { this.mode = mode; this.el.dataset.mode = mode; }
    if (text && text !== this.text) { this.text = text; this.lab.textContent = text; this.wide[text] ||= this.lab.offsetWidth + 24; }
  }
  frame(t) {
    this.raf = 0;
    const dt = clamp((t - (this.last || t - 16)) / 1000, .001, .25), steps = Math.ceil(dt / .008), q = dt / steps; this.last = t;   // small steps, so a slow frame still catches up
    if (t < this.busy && t - this.checked > 90) { this.checked = t; this.look(document.elementFromPoint(this.x, this.y)); }
    if (this.hot && !this.hot.isConnected) this.look(document.elementFromPoint(this.x, this.y));
    // where the follower wants to be
    let x = this.x + 15, y = this.y + 21, w = DOT, h = DOT, r = DOT / 2;
    if (this.mode === 'tag') {
      w = this.wide[this.text]; h = TAG_H; r = TAG_H / 2;
      x = this.x + 16 + w / 2; if (x + w / 2 > innerWidth - 8) x = this.x - 8 - w / 2;     // turn back at the edges
      y = this.y + 20 + h / 2; if (y + h / 2 > innerHeight - 8) y = this.y - 10 - h / 2;
    } else if (this.hot) {
      const b = this.hot.getBoundingClientRect(), ew = this.hot.offsetWidth || b.width, eh = this.hot.offsetHeight || b.height;
      x = b.left + b.width / 2; y = b.top + b.height / 2; w = ew + PAD * 2; h = eh + PAD * 2; r = this.corner + PAD;
    }
    if (this.down) { w *= .94; h *= .94; }
    const s = this.s, go = (k, to, stiff, damp) => {
      const a = s[k]; for (let i = 0; i < steps; i++) { a[1] += ((to - a[0]) * stiff - a[1] * damp) * q; a[0] += a[1] * q; }
      return Math.abs(to - a[0]) > .05 || Math.abs(a[1]) > .5;
    };
    const a = go('x', x, 420, 31), b = go('y', y, 420, 31), c = go('w', w, 380, 27), d = go('h', h, 380, 27), f = go('r', r, 380, 34);
    // speed stretches the dot along its path, and leans the tag
    const vx = s.x[1], vy = s.y[1], v = Math.hypot(vx, vy);
    let turn = 0, sx = 1, sy = 1;
    if (this.mode === 'dot') { const k = clamp(v / 1500, 0, 1.4) * clamp(2 - s.w[0] / DOT, 0, 1); turn = Math.atan2(vy, vx); sx = 1 + k; sy = 1 / (1 + k * .5); }
    else if (this.mode === 'tag') turn = clamp(vx / 6000, -.16, .16);
    const W = Math.max(2, s.w[0]), H = Math.max(2, s.h[0]), F = this.fol.style;
    F.width = W + 'px'; F.height = H + 'px'; F.borderRadius = Math.max(0, s.r[0]) + 'px';
    F.transform = `translate(${s.x[0] - W / 2}px,${s.y[0] - H / 2}px) rotate(${turn}rad) scale(${sx},${sy})`;
    // rest when everything has settled; a wrapped element may still move
    if (a || b || c || d || f || this.hot || t < this.busy) this.raf = requestAnimationFrame((n) => this.frame(n));
  }
}
