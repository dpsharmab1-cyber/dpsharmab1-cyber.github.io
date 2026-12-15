// The record (Dec 2026): the Ember aurora from the asset library, behind the
// Resume head in the black. Curtains of light rise from a soft lower edge and
// ripple slowly; there is no horizon or ridge, the canvas just fades out at
// its edges (CSS mask) and is screened onto the page, so black is see-through.
// It draws only while on screen, at a low resolution (it is soft anyway);
// with reduced motion it is one still frame.

const FRAG = `
precision highp float;
uniform vec2 R; uniform float T, K; uniform vec2 P;
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 5; i++) { s += a * n2(p); p = p * 2.03 + 17.1; a *= .5; } return s; }
void main(){
  vec2 q = (gl_FragCoord.xy - .5 * R) / R.y + (P - .5) * vec2(.04, .02);
  vec3 tint = vec3(0.);
  for (int i = 0; i < 5; i++) {
    float fi = float(i), z = 1. + fi * .35;
    float x = q.x * 1.1 / z + fi * 3.7;
    float base = -.12 + .34 * fbm(vec2(x * 1.3 + T * (.03 + fi * .008), fi * 2.3)) + fi * .05 - (1. - K) * .5;
    float c = q.y - base;
    // sharp curtains: a hard lower edge, fine bright rays, a quick fall-off
    float rays = .25 + .75 * pow(n2(vec2(x * 70. + fi * 11., T * .35 + fi)), 1.6) + .35 * pow(n2(vec2(x * 190. + fi * 5., T * .5)), 3.);
    float a = smoothstep(-.004, .0, c) * exp(-max(c, 0.) * (6.5 - fi * .5)) * rays * (.75 - fi * .1) * K;
    vec3 col = mix(mix(vec3(1., .3, .2), vec3(1., .04, .02), smoothstep(.0, .02, c)), vec3(.6, 0., 0.), smoothstep(.035, .22, c));
    tint += col * a;
  }
  gl_FragColor = vec4(1. - exp(-tint * vec3(1.6, 1.2, 1.2)), 1.);
}`;

export class Aurora {
  constructor(section, { gsap, reduced }) {
    const c = (this.c = document.createElement('canvas'));
    c.className = 'au-sky'; c.setAttribute('aria-hidden', 'true');
    section.prepend(c);
    const g = (this.g = c.getContext('webgl', { antialias: false, premultipliedAlpha: false }));
    if (!g) { c.remove(); return; }
    const sh = (type, src) => { const s = g.createShader(type); g.shaderSource(s, src); g.compileShader(s); if (!g.getShaderParameter(s, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(s)); return s; };
    const pr = g.createProgram();
    g.attachShader(pr, sh(g.VERTEX_SHADER, 'attribute vec2 v;void main(){gl_Position=vec4(v,0.,1.);}'));
    g.attachShader(pr, sh(g.FRAGMENT_SHADER, FRAG));
    g.linkProgram(pr); g.useProgram(pr);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
    const loc = g.getAttribLocation(pr, 'v'); g.enableVertexAttribArray(loc); g.vertexAttribPointer(loc, 2, g.FLOAT, false, 0, 0);
    this.u = { R: g.getUniformLocation(pr, 'R'), T: g.getUniformLocation(pr, 'T'), K: g.getUniformLocation(pr, 'K'), P: g.getUniformLocation(pr, 'P') };
    this.k = reduced ? 1 : 0; this.p = { x: 0.5, y: 0.5 }; this.pp = { x: 0.5, y: 0.5 }; this.on = false;
    this.fit(); addEventListener('resize', () => { this.fit(); if (reduced) this.draw(6); });
    if (reduced) { this.draw(6); return; }
    addEventListener('pointermove', (e) => { if (this.on) { this.p.x = e.clientX / innerWidth; this.p.y = 1 - e.clientY / innerHeight; } }, { passive: true });
    new IntersectionObserver(([en]) => {
      this.on = en.isIntersecting;
      if (this.on && !this.shown) { this.shown = true; gsap.to(this, { k: 1, duration: 3, ease: 'power2.out' }); }
    }, { rootMargin: '60px' }).observe(c);
    gsap.ticker.add((t) => { if (this.on) this.draw(t); });
  }
  fit() {
    const r = this.c.getBoundingClientRect(), d = Math.min(1.5, devicePixelRatio || 1);
    const W = Math.max(1, Math.round(r.width * d)), H = Math.max(1, Math.round(r.height * d));
    if (W !== this.c.width || H !== this.c.height) { this.c.width = W; this.c.height = H; }
  }
  draw(t) {
    const g = this.g, pp = this.pp;
    pp.x += (this.p.x - pp.x) * 0.04; pp.y += (this.p.y - pp.y) * 0.04;
    g.viewport(0, 0, this.c.width, this.c.height);
    g.uniform2f(this.u.R, this.c.width, this.c.height); g.uniform1f(this.u.T, t); g.uniform1f(this.u.K, this.k); g.uniform2f(this.u.P, pp.x, pp.y);
    g.drawArrays(g.TRIANGLES, 0, 3);
  }
}
