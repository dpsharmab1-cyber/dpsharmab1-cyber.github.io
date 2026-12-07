// The landing's black hole (7 Dec 2026). Drawn, not an image, so its disk
// always runs from the bottom-left corner to the top-right corner, whatever
// the screen. Flat red bands like the rest of the Red Planet art, a big dark
// core lit a smooth red from below, and a slow drift of sparks along the disk.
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
    // the hole sits a little above the middle, clear of the big word below
    this.cy = -this.H * (this.W >= 700 ? 0.075 : 0.05);
    this.D = Math.hypot(this.W / 2, this.H / 2 - this.cy);  // to the far corner
    this.ang = -Math.atan2(this.H, this.W);              // bottom-left -> top-right
    // a big core: the landing is about the black hole itself
    this.R = Math.max(96, Math.min(this.W, this.H) * (this.W < 700 ? 0.33 : 0.3));
    this.k = 0.105;                                      // disk tilt (ry / rx)
    const n = Math.round(Math.min(520, this.D * 0.45));
    this.sp = Array.from({ length: n }, () => {
      const rx = this.R * 1.25 + Math.pow(Math.random(), 0.8) * (this.D * 1.02 - this.R * 1.25);
      return { rx, a: Math.random() * 6.283, w: 0.06 * Math.pow(this.R / rx, 1.2) * (0.7 + Math.random() * 0.6), s: Math.random() * 1.3 + 0.4, hot: Math.random() < 0.35 };
    });
  }
  // the corner the outer band must reach, for checks: [x0, y0, x1, y1] in CSS px
  ends() {
    const L = this.D * 1.06, c = Math.cos(this.ang), s = Math.sin(this.ang), cx = this.W / 2, cy = this.H / 2 + this.cy;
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
    g.translate(W / 2 + this.tx * 10, H / 2 + this.cy * Math.max(0, 1 - (this.zoom - 1) / 3) + this.ty * 8);
    g.scale(this.zoom, this.zoom);
    // glow behind everything
    const gl = g.createRadialGradient(0, 0, R * 0.9, 0, 0, R * 3.4);
    gl.addColorStop(0, `rgba(255,0,0,${0.2 * e})`); gl.addColorStop(0.5, `rgba(200,0,0,${0.07 * e})`); gl.addColorStop(1, 'rgba(255,0,0,0)');
    g.fillStyle = gl; g.beginPath(); g.arc(0, 0, R * 3.2, 0, 6.2832); g.fill();
    g.rotate(this.ang);
    // far half of the disk, then its sparks
    if (e > 0.001) { this.disk(e); this.sparks(t, false, e); }
    g.rotate(-this.ang);
    // the lensed light: a soft red arc bent over the top of the core
    // the core: a dark sphere, lit from below by the disk with a smooth red
    // that fades to black (no hard ring)
    g.save(); g.rotate(this.ang);
    g.beginPath(); g.arc(0, 0, R, 0, 6.2832); g.fillStyle = '#000'; g.fill();
    g.save(); g.clip();
    const lit = Math.max(0, this.grow * (1 - (this.zoom - 1) / 2.4));
    if (lit > 0.001) {
      const lg = g.createRadialGradient(R * 0.5, R * 0.3, R * 0.05, R * 0.25, R * 0.25, R * 1.45);
      lg.addColorStop(0, `rgba(255,40,24,${0.95 * lit})`);
      lg.addColorStop(0.28, `rgba(225,0,0,${0.75 * lit})`);
      lg.addColorStop(0.55, `rgba(110,0,0,${0.4 * lit})`);
      lg.addColorStop(0.8, `rgba(30,0,0,${0.12 * lit})`);
      lg.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = lg; g.fillRect(-R, -R, R * 2, R * 2);
      // a thin warm rim on the lit side only
      g.lineWidth = R * 0.04; g.strokeStyle = `rgba(255,60,40,${0.18 * lit})`;
      g.beginPath(); g.arc(0, 0, R * 0.99, -0.5, 1.4); g.stroke();
    }
    g.restore(); g.restore();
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
