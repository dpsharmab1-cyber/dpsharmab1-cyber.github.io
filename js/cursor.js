// The cursor: a pocket black hole (Dec 2026).
// A small dark core with an ember photon ring and a thin tilted disk turning
// round it (the landing's black hole, at -45 degrees). Moving it sheds dust,
// and the core's gravity pulls that dust back and swallows it in spirals.
// Links make it swell and pull harder; clicks send out a shockwave.
// On white paper sections it draws in ink and red instead of light.
//
// Same API as before: state(kind, label) with kind 'big' (the round red
// "View"-style button over project cards) or '' to go back to normal.
const fine = matchMedia('(pointer: fine)').matches;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const HOT = 'a, button, .chips li, input, textarea, label, [role="button"]';
const TILT = -Math.PI / 4;

export class Cursor {
  constructor() {
    this.el = document.querySelector('.cursor'); this.lab = document.querySelector('.cursor-label');
    this.x = this.y = this.cx = this.cy = -200; this.vx = this.vy = 0;
    this.r = 5; this.link = false; this.kind = ''; this.paper = false; this.seen = false;
    this.dust = []; this.waves = []; this.spin = 0;
    if (!fine || reduced || !this.el) return;
    const c = (this.c = document.createElement('canvas'));
    c.className = 'cursor-cv'; c.setAttribute('aria-hidden', 'true');
    this.el.prepend(c); this.g = c.getContext('2d');
    this.resize(); addEventListener('resize', () => this.resize());
    document.documentElement.classList.add('has-cursor');
    addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      this.x = e.clientX; this.y = e.clientY;
      if (!this.seen) { this.cx = this.x; this.cy = this.y; this.seen = true; }
      this.surface(e.target);
    }, { passive: true });
    document.addEventListener('pointerover', (e) => { if (!this.kind && e.target.closest?.(HOT)) this.link = true; });
    document.addEventListener('pointerout', (e) => { if (e.target.closest?.(HOT)) this.link = false; });
    addEventListener('pointerdown', () => this.boom());
    document.addEventListener('mouseleave', () => { this.seen = false; this.x = this.y = this.cx = this.cy = -200; });
    const loop = () => { this.frame(); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }
  resize() {
    const d = Math.min(2, devicePixelRatio || 1);
    this.W = innerWidth; this.H = innerHeight;
    this.c.width = this.W * d; this.c.height = this.H * d; this.g.setTransform(d, 0, 0, d, 0, 0);
  }
  // white paper sections get ink-coloured dust
  surface(t) {
    const s = t.closest?.('[data-surface]');
    this.paper = !!s && s.dataset.surface === 'paper';
  }
  state(kind, label = '') {
    this.kind = kind || ''; this.forced = !!kind; this.link = false;
    this.el.classList.toggle('is-big', kind === 'big');
    this.lab.textContent = label;
  }
  boom() {
    this.waves.push({ t: 0 });
    for (let i = 0; i < 14; i++) {
      const a = Math.random() * 6.283, s = 2 + Math.random() * 4;
      this.dust.push({ x: this.cx, y: this.cy, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0, hot: Math.random() < 0.5 });
    }
  }
  frame() {
    const g = this.g, W = this.W, H = this.H;
    g.clearRect(0, 0, W, H);
    if (!this.seen) return;
    // follow: quick, with a touch of weight
    const px = this.cx, py = this.cy;
    this.cx += (this.x - this.cx) * 0.38; this.cy += (this.y - this.cy) * 0.38;
    this.vx = this.cx - px; this.vy = this.cy - py;
    const speed = Math.hypot(this.vx, this.vy);
    const big = this.kind === 'big', goal = big ? 44 : this.link ? 9 : 5;
    this.r += (goal - this.r) * 0.16;
    this.spin += 0.035 + speed * 0.004;
    // over links on black the disk turns white, so it still shows on the red buttons
    const r = this.r, ink = this.paper ? '17,17,17' : '255,255,255', ember = this.paper ? '224,0,0' : this.link ? '255,255,255' : '255,74,40';

    // shed dust behind a moving core
    const n = Math.min(4, speed * 0.25) + (this.link ? 0.35 : 0.08);
    for (let i = 0; i < n; i++) if (Math.random() < n - i) {
      const a = Math.random() * 6.283, off = r * (1.6 + Math.random() * 2);
      this.dust.push({ x: this.cx + Math.cos(a) * off - this.vx * 2, y: this.cy + Math.sin(a) * off - this.vy * 2,
        vx: -this.vx * 0.25 + (Math.random() - 0.5) * 1.2, vy: -this.vy * 0.25 + (Math.random() - 0.5) * 1.2, life: 0, hot: Math.random() < 0.4 });
    }
    if (this.dust.length > 160) this.dust.splice(0, this.dust.length - 160);

    // gravity: pull every grain in, with a sideways swirl so it spirals
    const G = this.link ? 2.2 : 1.2;
    g.lineCap = 'round';
    this.dust = this.dust.filter((p) => {
      const dx = this.cx - p.x, dy = this.cy - p.y, d2 = dx * dx + dy * dy, d = Math.sqrt(d2) + 0.001;
      const f = Math.min(1.6, (G * 60) / (d2 * 0.02 + 30));
      p.vx += (dx / d) * f + (-dy / d) * f * 0.55; p.vy += (dy / d) * f + (dx / d) * f * 0.55;
      p.vx *= 0.9; p.vy *= 0.9;
      const ox = p.x, oy = p.y; p.x += p.vx; p.y += p.vy; p.life += 1 / 60;
      if (d < r * 0.9 || p.life > 2.4) return false;
      const a = Math.min(1, p.life * 4) * Math.min(1, (2.4 - p.life) * 2) * Math.min(1, d / (r * 3));
      g.globalAlpha = a * 0.9; g.strokeStyle = p.hot ? `rgb(${ember})` : `rgb(${ink})`; g.lineWidth = 1.2;
      g.beginPath(); g.moveTo(ox, oy); g.lineTo(p.x, p.y); g.stroke();
      return true;
    });

    // shockwaves from clicks
    this.waves = this.waves.filter((w) => {
      w.t += 1 / 40;
      g.globalAlpha = (1 - w.t) * 0.7; g.strokeStyle = `rgb(${ember})`; g.lineWidth = 1.2;
      g.beginPath(); g.arc(this.cx, this.cy, r + w.t * 70, 0, 6.283); g.stroke();
      return w.t < 1;
    });

    g.save(); g.translate(this.cx, this.cy);
    // a faint glow
    const gl = g.createRadialGradient(0, 0, r * 0.8, 0, 0, r * 4.5);
    gl.addColorStop(0, `rgba(${ember},${this.paper ? 0.12 : 0.28})`); gl.addColorStop(1, `rgba(${ember},0)`);
    g.globalAlpha = 1; g.fillStyle = gl; g.fillRect(-r * 5, -r * 5, r * 10, r * 10);
    // the disk: far half, the core, then the near half crossing in front
    const disk = (front) => {
      g.save(); g.rotate(TILT + Math.sin(this.spin * 0.3) * 0.05);
      const rx = r * (big ? 1.7 : 2.6), ry = rx * 0.26;
      g.setLineDash([rx * 0.5, rx * 0.22]); g.lineDashOffset = -this.spin * rx * 0.6;
      g.strokeStyle = `rgb(${ember})`; g.lineWidth = big ? 1.6 : 1.3; g.globalAlpha = 0.95;
      g.beginPath(); g.ellipse(0, 0, rx, ry, 0, front ? 0 : Math.PI, front ? Math.PI : Math.PI * 2); g.stroke();
      g.setLineDash([]); g.restore();
    };
    disk(false);
    g.globalAlpha = 1; g.fillStyle = '#000'; g.beginPath(); g.arc(0, 0, r, 0, 6.283); g.fill();
    g.strokeStyle = `rgb(${ember})`; g.lineWidth = big ? 1.6 : 1.2; g.stroke();
    // the photon ring's hot crescent, on the side the disk is moving towards
    g.strokeStyle = this.paper ? '#ff3b30' : '#ffd2c4'; g.lineWidth = 1;
    g.beginPath(); g.arc(0, 0, r * 1.18, TILT - 0.9, TILT + 0.9); g.stroke();
    disk(true);
    g.restore();
    g.globalAlpha = 1;
    this.el.style.setProperty('--x', this.cx + 'px'); this.el.style.setProperty('--y', this.cy + 'px');
  }
}
