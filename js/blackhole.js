// The landing's black hole (7 Dec 2026). Drawn, not an image, so its disk
// always runs from the bottom-left corner to the top-right corner, whatever
// the screen. Flat red bands like the rest of the Red Planet art, a black
// core with a thin photon ring, and a slow drift of sparks along the disk.
//   grow: 0..1, the disk stretching out from the core (after the loader)
//   zoom: 1..n, the camera flying into the core (scroll)
//   px, py: pointer offset, -1..1 (a few pixels of parallax)
export class BlackHole {
  constructor(canvas) {
    this.c = canvas; this.g = canvas.getContext('2d');
    this.grow = 0; this.zoom = 1; this.px = 0; this.py = 0; this.tx = 0; this.ty = 0; this.on = true;
    this.resize(); addEventListener('resize', () => this.resize());
    new IntersectionObserver(([e]) => { this.on = e.isIntersecting; }).observe(canvas);
  }
  resize() {
    const dpr = Math.min(2, devicePixelRatio || 1), r = this.c.getBoundingClientRect();
    this.W = r.width || innerWidth; this.H = r.height || innerHeight;
    this.c.width = Math.round(this.W * dpr); this.c.height = Math.round(this.H * dpr);
    this.g.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.D = Math.hypot(this.W, this.H) / 2;              // half the diagonal
    this.ang = -Math.atan2(this.H, this.W);              // bottom-left -> top-right
    this.R = Math.max(72, Math.min(this.W, this.H) * (this.W < 700 ? 0.21 : 0.2));
    this.k = 0.105;                                      // disk tilt (ry / rx)
    const n = Math.round(Math.min(520, this.D * 0.45));
    this.sp = Array.from({ length: n }, () => {
      const rx = this.R * 1.25 + Math.pow(Math.random(), 0.8) * (this.D * 1.02 - this.R * 1.25);
      return { rx, a: Math.random() * 6.283, w: 0.06 * Math.pow(this.R / rx, 1.2) * (0.7 + Math.random() * 0.6), s: Math.random() * 1.3 + 0.4, hot: Math.random() < 0.35 };
    });
  }
  // the corner the outer band must reach, for checks: [x0, y0, x1, y1] in CSS px
  ends() {
    const L = this.D * 1.06, c = Math.cos(this.ang), s = Math.sin(this.ang), cx = this.W / 2, cy = this.H / 2;
    return [cx - L * c, cy - L * s, cx + L * c, cy + L * s];
  }
  band(rxO, rxI, fill) {
    const g = this.g, k = this.k;
    g.beginPath();
    g.ellipse(0, 0, rxO, rxO * k, 0, 0, 6.2832);
    g.ellipse(0, 0, rxI, rxI * k, 0, 6.2832, 0, true);
    g.fillStyle = fill; g.fill('evenodd');
  }
  disk(e) {
    const D = this.D, R = this.R;
    const L = (f) => R * 1.15 + (D * f - R * 1.15) * e;  // bands reach out as the disk grows
    this.band(L(1.07), L(0.6), 'rgba(90,0,0,.55)');
    this.band(L(0.95), L(0.42), 'rgba(150,0,0,.7)');
    this.band(L(0.8), R * 1.34, '#c80000');
    this.band(L(0.56), R * 1.26, '#ff0000');
    this.band(R * 1.26, R * 1.16, '#ff3b30');   // the hot inner edge
  }
  sparks(t, front, e) {
    const g = this.g, k = this.k, R = this.R;
    for (const p of this.sp) {
      const a = p.a + t * p.w, y = Math.sin(a);
      if ((y > 0) !== front) continue;
      const rx = R * 1.15 + (p.rx - R * 1.15) * e, x = Math.cos(a) * rx, yy = y * rx * k;
      if (!front && x * x + yy * yy < R * R * 1.02) continue;          // hidden behind the core
      g.globalAlpha = (0.25 + 0.6 * Math.abs(Math.sin(t * p.s + p.a))) * e;
      g.fillStyle = p.hot ? '#fff' : '#ff8a80';
      g.fillRect(x, yy, p.s, p.s);
    }
    g.globalAlpha = 1;
  }
  frame(t) {
    if (!this.on && this.zoom === 1) return;
    const g = this.g, W = this.W, H = this.H, R = this.R;
    // flying in: the disk fades away so the core can fill the screen
    const e = this.grow * Math.max(0, 1 - (this.zoom - 1) / 2.2);
    this.tx += (this.px - this.tx) * 0.05; this.ty += (this.py - this.ty) * 0.05;
    g.clearRect(0, 0, W, H);
    if (e <= 0.001 && this.zoom === 1 && !this.core) return;
    g.save();
    g.translate(W / 2 + this.tx * 10, H / 2 + this.ty * 8);
    g.scale(this.zoom, this.zoom);
    // glow behind everything
    const gl = g.createRadialGradient(0, 0, R * 0.8, 0, 0, R * 3.2);
    gl.addColorStop(0, `rgba(255,0,0,${0.32 * e})`); gl.addColorStop(1, 'rgba(255,0,0,0)');
    g.fillStyle = gl; g.beginPath(); g.arc(0, 0, R * 3.2, 0, 6.2832); g.fill();
    g.rotate(this.ang);
    // far half of the disk, then its sparks
    if (e > 0.001) { this.disk(e); this.sparks(t, false, e); }
    g.rotate(-this.ang);
    // the lensed light: the far side of the disk bent over the top of the core
    if (e > 0.001) {
      g.save(); g.rotate(this.ang);
      g.lineWidth = R * 0.035; g.strokeStyle = `rgba(255,30,20,${0.7 * e})`;
      g.beginPath(); g.ellipse(0, 0, R * 1.1, R * 1.06, 0, Math.PI, 0); g.stroke();
      g.restore();
    }
    // the core
    const cg = g.createRadialGradient(-R * 0.2, -R * 0.25, R * 0.1, 0, 0, R);
    cg.addColorStop(0, '#000'); cg.addColorStop(0.82, '#000'); cg.addColorStop(1, '#2a0000');
    g.fillStyle = cg; g.beginPath(); g.arc(0, 0, R, 0, 6.2832); g.fill();
    g.lineWidth = Math.max(1, R * 0.018); g.strokeStyle = `rgba(255,255,255,${0.2 + 0.45 * e})`;
    g.beginPath(); g.arc(0, 0, R * 1.01, 0, 6.2832); g.stroke();
    // near half of the disk crosses in front of the core
    if (e > 0.001) {
      g.rotate(this.ang);
      g.save(); g.beginPath(); g.rect(-this.D * 1.2, 0, this.D * 2.4, this.D); g.clip();
      this.disk(e); g.restore();
      this.sparks(t, true, e);
    }
    g.restore();
  }
}
