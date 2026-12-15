// Contact (Dec 2026): space in negative. The section stays white paper, and
// its sky is drawn in black: a sparse field of black stars and dust drifting
// slowly, a few four-point sparkles that breathe, now and then a black
// shooting star, and a small ringed planet, outlined, turning in one corner.
// Quiet on purpose: it sits behind the form. It only draws while on screen;
// with reduced motion it is one still frame.

export class NegSky {
  constructor(section, { gsap, reduced }) {
    const c = (this.c = document.createElement('canvas'));
    c.className = 'neg-sky'; c.setAttribute('aria-hidden', 'true');
    section.prepend(c);
    this.g = c.getContext('2d');
    const R = Math.random;
    this.dots = Array.from({ length: 140 }, () => ({ x: R(), y: R(), r: 0.4 + R() * R() * 1.6, a: 0.15 + R() * 0.45, v: 0.002 + R() * 0.006 }));
    this.spk = Array.from({ length: 9 }, () => ({ x: R(), y: R(), s: 4 + R() * 7, p: R() * 6.283, v: 0.5 + R() }));
    this.shot = null; this.next = 3;
    this.on = false;
    this.fit(); addEventListener('resize', () => this.fit());
    if (reduced) { this.draw(10, 0); return; }
    gsap.ticker.add((t, dt) => {
      const r = c.getBoundingClientRect();
      this.on = r.bottom > -60 && r.top < innerHeight + 60;
      if (this.on) this.draw(t, Math.min(0.05, dt / 1000));
    });
  }
  fit() {
    const r = this.c.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
    this.W = r.width; this.H = r.height;
    this.c.width = Math.round(this.W * d); this.c.height = Math.round(this.H * d);
    this.g.setTransform(d, 0, 0, d, 0, 0);
  }
  draw(t, dt) {
    const g = this.g, W = this.W, H = this.H;
    if (!W || !H) return;
    g.clearRect(0, 0, W, H);
    g.fillStyle = '#0d0b0c';
    // dust, drifting left very slowly
    for (const d of this.dots) {
      const x = ((d.x - t * d.v * 0.1) % 1 + 1) % 1 * W;
      g.globalAlpha = d.a; g.beginPath(); g.arc(x, d.y * H, d.r, 0, 6.283); g.fill();
    }
    // four-point sparkles that breathe
    for (const s of this.spk) {
      const k = 0.55 + 0.45 * Math.sin(t * s.v + s.p), x = s.x * W, y = s.y * H, L = s.s * k, w = L * 0.16;
      g.globalAlpha = 0.25 + 0.5 * k;
      g.beginPath();
      g.moveTo(x, y - L); g.quadraticCurveTo(x + w, y - w, x + L, y); g.quadraticCurveTo(x + w, y + w, x, y + L);
      g.quadraticCurveTo(x - w, y + w, x - L, y); g.quadraticCurveTo(x - w, y - w, x, y - L); g.fill();
    }
    // a small ringed planet, outlined, in open paper: under the details on a
    // wide screen, top right on a phone
    const wide = W > 900, px = wide ? W * 0.34 : W * 0.84, py = wide ? H - 95 : 70, pr = wide ? 26 : 16;
    g.globalAlpha = 0.85; g.strokeStyle = '#0d0b0c'; g.lineWidth = 1.2;
    g.beginPath(); g.arc(px, py, pr, 0, 6.283); g.stroke();
    g.save(); g.translate(px, py); g.rotate(-0.35 + Math.sin(t * 0.2) * 0.05);
    g.beginPath(); g.ellipse(0, 0, pr * 1.9, pr * 0.42, 0, Math.PI * 0.02, Math.PI * 0.98, true); g.stroke();
    g.restore();
    g.globalAlpha = 1; g.beginPath(); g.arc(px + Math.cos(t * 0.6) * pr * 2.6, py + Math.sin(t * 0.6) * pr * 0.6, 2.2, 0, 6.283); g.fill();
    // now and then a black shooting star
    if (dt) {
      this.next -= dt;
      if (!this.shot && this.next <= 0) { this.shot = { x: 0.2 + Math.random() * 0.6, y: Math.random() * 0.4, k: 0 }; this.next = 6 + Math.random() * 6; }
      if (this.shot) {
        const s = this.shot; s.k += dt / 0.9;
        const x0 = s.x * W + s.k * 260, y0 = s.y * H + s.k * 110, gr = g.createLinearGradient(x0 - 120, y0 - 50, x0, y0);
        gr.addColorStop(0, 'rgba(13,11,12,0)'); gr.addColorStop(1, 'rgba(13,11,12,.8)');
        g.globalAlpha = Math.sin(Math.min(1, s.k) * Math.PI); g.strokeStyle = gr; g.lineWidth = 1.4;
        g.beginPath(); g.moveTo(x0 - 120, y0 - 50); g.lineTo(x0, y0); g.stroke();
        if (s.k >= 1) this.shot = null;
      }
    }
    g.globalAlpha = 1;
  }
}
