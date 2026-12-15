// About: one quiet window onto the asset library (Dec 2026). The live shaders
// from /lab/assets/ (ferrofluid, aurora, sea, soap film) play one at a time
// in a framed panel beside the experience list. Each comes in and goes out on
// its own presence K; Next or a 9 s timer moves on. The pointer steers it.
// It only draws while on screen; with reduced motion it shows a still frame.

const IDS = ['ferro', 'aurora', 'sea', 'bubble'];
const load = (src) => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); });

export class AboutLab {
  constructor(el, { gsap, reduced, v }) {
    this.el = el; this.gsap = gsap; this.reduced = reduced;
    this.c = el.querySelector('canvas'); this.n = el.querySelector('.al-n'); this.t = el.querySelector('.al-t');
    this.k = 0; this.i = 0; this.on = false; this.p = { x: 0.5, y: 0.5, z: 0 }; this.pp = { x: 0.5, y: 0.6, z: 0 }; this.ptr = { on: false, x: 0.5, y: 0.5 };
    this.ready = (async () => {
      window.ASSETS = window.ASSETS || [];
      if (!window.L) await load(`lab/assets/lib.js?v=${v}`);
      if (!window.GLSL_HEAD) await load(`lab/assets/assets-more.js?v=${v}`);
      this.list = IDS.map((id) => window.ASSETS.find((a) => a.id === id)).filter(Boolean);
      this.build();
    })().catch((e) => { console.warn('about lab', e); el.remove(); });
  }
  build() {
    const g = (this.gl = this.c.getContext('webgl', { antialias: false, premultipliedAlpha: false }));
    if (!g) throw new Error('no webgl');
    const sh = (type, src) => { const s = g.createShader(type); g.shaderSource(s, src); g.compileShader(s); return s; };
    const vs = sh(g.VERTEX_SHADER, 'attribute vec2 v;void main(){gl_Position=vec4(v,0.,1.);}');
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
    this.progs = this.list.map((a) => {
      const pr = g.createProgram(); g.attachShader(pr, vs); g.attachShader(pr, sh(g.FRAGMENT_SHADER, window.GLSL_HEAD + a.frag)); g.linkProgram(pr);
      return { a, pr, u: { R: g.getUniformLocation(pr, 'R'), T: g.getUniformLocation(pr, 'T'), K: g.getUniformLocation(pr, 'K'), P: g.getUniformLocation(pr, 'P') }, v: g.getAttribLocation(pr, 'v') };
    });
    const c = this.c;
    c.addEventListener('pointermove', (e) => { const r = c.getBoundingClientRect(); this.ptr.x = (e.clientX - r.left) / r.width; this.ptr.y = 1 - (e.clientY - r.top) / r.height; this.ptr.on = true; });
    c.addEventListener('pointerleave', () => { this.ptr.on = false; });
    this.el.querySelector('.al-next')?.addEventListener('click', () => this.next());
    new IntersectionObserver(([en]) => { this.on = en.isIntersecting; if (this.on && !this.started) this.start(); }, { rootMargin: '80px' }).observe(this.el);
    addEventListener('resize', () => this.fit());
    this.fit(); this.label();
    if (this.reduced) { this.k = 1; this.draw(4); }
  }
  fit() {
    const r = this.c.getBoundingClientRect(), d = Math.min(1.25, devicePixelRatio || 1) * (this.list[this.i].scale || 1);
    const W = Math.round(r.width * d), H = Math.round(r.height * d);
    if (W && H && (W !== this.c.width || H !== this.c.height)) { this.c.width = W; this.c.height = H; }
  }
  label() {
    const a = this.list[this.i];
    this.n.textContent = `${String(this.i + 1).padStart(2, '0')} / ${String(this.list.length).padStart(2, '0')}`;
    this.t.textContent = a.name;
  }
  start() {
    this.started = true;
    if (this.reduced) return;
    this.gsap.to(this, { k: 1, duration: 1.6, ease: 'power2.out' });
    this.timer = this.gsap.delayedCall(9, () => this.next());
    this.gsap.ticker.add((t) => { if (this.on) this.draw(t); });
  }
  next() {
    if (this.busy) return;
    this.busy = true; this.timer?.kill();
    const tl = this.gsap.timeline({ onComplete: () => { this.busy = false; if (!this.reduced) this.timer = this.gsap.delayedCall(9, () => this.next()); } });
    if (!this.reduced) tl.to(this, { k: 0, duration: 0.7, ease: 'power2.in' });
    tl.add(() => { this.i = (this.i + 1) % this.list.length; this.fit(); this.label(); if (this.reduced) this.draw(4); });
    if (!this.reduced) tl.to(this, { k: 1, duration: 1.4, ease: 'power2.out' });
  }
  draw(t) {
    const g = this.gl, P = this.progs[this.i], pp = this.pp, p = this.ptr;
    if (!P) return;
    pp.x += ((p.on ? p.x : 0.5 + 0.3 * Math.sin(t * 0.3)) - pp.x) * 0.06;
    pp.y += ((p.on ? p.y : 0.62 + 0.15 * Math.cos(t * 0.23)) - pp.y) * 0.06;
    pp.z += ((p.on ? 1 : 0) - pp.z) * 0.06;
    g.useProgram(P.pr); g.enableVertexAttribArray(P.v); g.vertexAttribPointer(P.v, 2, g.FLOAT, false, 0, 0);
    g.viewport(0, 0, this.c.width, this.c.height);
    g.uniform2f(P.u.R, this.c.width, this.c.height); g.uniform1f(P.u.T, t); g.uniform1f(P.u.K, this.k); g.uniform3f(P.u.P, pp.x, pp.y, pp.z);
    g.drawArrays(g.TRIANGLES, 0, 3);
  }
}
