// The landing's black hole, ray-traced (Dec 2026). Light is bent round the core
// for real, so the far side of the disk shows over the top, the photon ring
// sits on the shadow's edge and one side of the disk burns brighter.
// Built and tuned in lab/blackhole; the settings below are the ones picked there.
//
// Same contract as the old flat js/blackhole.js, so main.js drives it the same way:
//   grow 0..1   the disk igniting (after the loader)
//   zoom 1..5   the scroll dive into the hole (5 = through the horizon, black)
//   px, py      pointer offset -1..1, a little parallax
//   R, cy, D    the shadow's radius and centre offset in CSS px, for the loader
// plus mass 0..1 (the hole forming: stars bend, the core opens) and a dust layer.
const FS = `
precision highp float;
uniform vec2 uRes, uOff;
uniform float uTime, uTanF, uMass, uGrow, uRin, uRout, uDetail, uSpin, uDopp, uExpo, uFade, uHaze, uRing;
uniform vec3 uCam, uF, uR, uU, uC0, uC1, uC2;
const int STEPS = 170;

float hash(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise(vec3 x){
  vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
}
vec3 ramp(float x){
  vec3 c = mix(uC0, uC1, smoothstep(0.0, 0.4, x));
  c = mix(c, uC2, smoothstep(0.35, 0.95, x));
  return mix(c, vec3(1.0), smoothstep(1.0, 2.2, x));
}
// fine orbiting strands: high frequency across the radius, slow along the orbit
float streaks(float r, float a){
  vec2 c = vec2(cos(a), sin(a));
  float n1 = noise(vec3(r * uDetail, c * 1.5));
  float n2 = noise(vec3(r * uDetail * 2.7 + 3.1, c * 3.0 + 5.0));
  float n3 = noise(vec3(r * 1.6, c * 2.2 + 9.0));
  float s = pow(n1 * 0.6 + n2 * 0.4, 2.6) * 3.2;
  return s * (0.2 + 1.6 * n3 * n3);
}
vec4 disk(vec3 p, vec3 rd){
  float r = length(p.xz);
  if (r < uRin || r > uRout) return vec4(0.0);
  float x = (r - uRin) / (uRout - uRin);
  float prof = smoothstep(0.0, 0.05, x) * pow(1.0 - x, 1.8) * pow(uRin / r, 0.7);
  float phi = atan(p.z, p.x), om = uSpin * pow(r, -1.5);
  // two phases cross-faded, so the shear never winds up into noise
  float T = 10.0, t1 = mod(uTime, T), t2 = mod(uTime + 0.5 * T, T), w = 1.0 - abs(2.0 * t1 / T - 1.0);
  float s = mix(streaks(r, phi - t2 * om), streaks(r, phi - t1 * om), w);
  vec3 v = normalize(vec3(-p.z, 0.0, p.x)) * sqrt(0.5 / r);
  float D = max(0.05, 1.0 + uDopp * 2.4 * dot(v, -normalize(rd)));
  float I = prof * s * D * D * D * sqrt(max(1.0 - 1.0 / r, 0.0)) * 2.2 * uGrow;
  return vec4(ramp(I) * I, clamp(prof * (0.25 + s * 0.8) * uGrow, 0.0, 1.0));
}
vec3 stars(vec3 d){
  vec3 q = d * 210.0, i = floor(q), f = fract(q) - 0.5;
  float h = hash(i), s = step(0.988, h) * smoothstep(0.42, 0.0, length(f)) * (h - 0.988) * 90.0;
  vec3 q2 = d * 520.0; float h2 = hash(floor(q2) + 7.0);
  s += step(0.994, h2) * smoothstep(0.5, 0.0, length(fract(q2) - 0.5)) * 0.5;
  float neb = noise(d * 2.5 + 3.0) * noise(d * 6.0);
  return vec3(s) * vec3(0.92, 0.95, 1.0) + uC1 * neb * neb * 0.06;
}
void main(){
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes - uOff) / (0.5 * uRes.y) * uTanF;
  vec3 dir = normalize(uF + uR * uv.x + uU * uv.y), pos = uCam, col = vec3(0.0);
  vec3 hc = cross(pos, dir); float h2 = dot(hc, hc);
  float alpha = 0.0, minR = 1e3, haze = 0.0; bool hole = false;
  for (int i = 0; i < STEPS; i++){
    float r = length(pos);
    minR = min(minR, r);
    float dt = uMass < 0.01 ? 2.0 : clamp(0.085 * (r - 0.5 * uMass), 0.025, 1.6);
    vec3 npos = pos + dir * dt;
    dir += -1.5 * uMass * h2 * pos / pow(r, 5.0) * dt;
    if (pos.y * npos.y < 0.0 && uGrow > 0.001 && alpha < 0.99){
      vec4 d = disk(mix(pos, npos, pos.y / (pos.y - npos.y)), dir);
      col += (1.0 - alpha) * d.rgb; alpha += (1.0 - alpha) * d.a;
    }
    float rr = length(npos.xz);
    haze += exp(-abs(npos.y) * 2.6) * smoothstep(uRin * 0.85, uRin * 1.4, rr) * (1.0 - smoothstep(uRin, uRout * 1.05, rr)) * dt * (1.0 - alpha);
    pos = npos;
    float nr = length(pos);
    if (nr < uMass){ hole = true; break; }
    if (nr > 60.0 && dot(pos, dir) > 0.0) break;
  }
  if (!hole) col += (1.0 - alpha) * stars(normalize(dir));
  col += ramp(0.55) * haze * uHaze * uGrow * 0.05;
  col += uC2 * exp(-pow((minR - 1.5 * uMass) * 34.0, 2.0)) * uMass * uRing * 0.28;
  col = 1.0 - exp(-col * uExpo);
  gl_FragColor = vec4(pow(col, vec3(0.94)) * (1.0 - uFade), 1.0);
}`;
const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';


const EMBER = [[.12, .0, .0], [.85, .03, .0], [1, .42, .22]];
const LOOK = { tilt: 2, roll: -45, size: 12, outer: 15, spin: 4, detail: 4, dopp: .55, expo: 3, haze: 1.24 };
const CORE_B = 2.598;   // the shadow's edge, in horizon radii (sqrt 27 / 2)

export class BlackHoleGL {
  constructor(canvas, dustCanvas) {
    this.c = canvas;
    const gl = (this.gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' }));
    if (!gl) throw new Error('no webgl');
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error('link');
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    this.u = {};
    for (const n of 'uRes uOff uTime uTanF uMass uGrow uRin uRout uDetail uSpin uDopp uExpo uFade uHaze uRing uCam uF uR uU uC0 uC1 uC2'.split(' ')) this.u[n] = gl.getUniformLocation(pr, n);
    this.grow = 0; this.mass = 0; this.ring = 0; this.dive = 0; this.far = 0; this.whirl = 0; this.px = 0; this.py = 0; this.tx = 0; this.ty = 0; this.core = false;
    this.qual = 1; this.on = true; this.ft = []; this.drawn = false;
    this.dust = new Dust(dustCanvas, this);
    this.resize(); addEventListener('resize', () => this.resize());
    new IntersectionObserver(([e]) => { this.on = e.isIntersecting; }).observe(canvas);
  }
  set zoom(z) { this.dive = Math.min(1, Math.max(0, (z - 1) / 4)); }
  get zoom() { return 1 + this.dive * 4; }
  get fade() { const x = Math.min(1, Math.max(0, (this.dive - 0.86) / 0.14)); return x * x * (3 - 2 * x); }
  resize() {
    const r = this.c.getBoundingClientRect();
    this.W = r.width || innerWidth; this.H = r.height || innerHeight;
    const dpr = Math.min(this.W < 700 ? 1.5 : 2, devicePixelRatio || 1) * this.qual;
    this.c.width = Math.round(this.W * dpr); this.c.height = Math.round(this.H * dpr);
    this.gl.viewport(0, 0, this.c.width, this.c.height);
    // the hole sits a little above the middle, clear of the big word below (as before)
    this.offY = this.W >= 700 ? -0.075 : -0.05;
    this.cy = this.H * this.offY;
    this.R = this.shadow(1, 0);
    this.D = this.R * 5 / 1.35;   // main.js zooms to D / R * 1.35, which lands on 5: through the horizon
    this.dust.resize();
  }
  dist(dive = this.dive) { const d0 = 30 - LOOK.size, d1 = 1.06; return d0 * Math.pow(d1 / d0, Math.pow(dive, 1.15)); }
  fov(dive = this.dive) { return (38 + dive * 26) * Math.PI / 180; }
  shadow(mass = this.mass, dive = this.dive) {
    const d = this.dist(dive), b = CORE_B * Math.max(mass, 0.001);
    return d <= b ? this.H * 4 : (b / Math.sqrt(d * d - b * b)) / Math.tan(this.fov(dive) / 2) * this.H / 2;
  }
  center() { return [this.W / 2, this.H / 2 + this.cy * (1 - this.dive)]; }
  // drop the sharpness a step if the device can't keep up
  pace() {
    const n = performance.now(), f = this.ft; f.push(n); while (f.length && n - f[0] > 1000) f.shift();
    if (f.length > 5 && n - (this.qt || 0) > 1500 && f.length < 38 && this.qual > 0.4) { this.qual = Math.max(0.4, this.qual - 0.15); this.qt = n; this.resize(); }
  }
  frame(t) {
    if (!this.on) return;
    const fade = this.fade;
    this.dust.frame(t);
    if (fade >= 0.999) { if (!this.drawn) return; this.drawn = false; const gl = this.gl; gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); return; }
    this.drawn = true; this.pace();
    const gl = this.gl, u = this.u, o = LOOK, P = EMBER;
    this.tx += (this.px - this.tx) * 0.05; this.ty += (this.py - this.ty) * 0.05;
    // far 0..1 pushes the camera back (the hole small and distant, for the
    // entrance); whirl 0..1 spins the disk faster while it forms
    const d = this.dist() * (1 + this.far * 7), el = (o.tilt + this.ty * 4) * Math.PI / 180, az = this.tx * 0.12;
    const cam = [d * Math.cos(el) * Math.sin(az), d * Math.sin(el), d * Math.cos(el) * Math.cos(az)];
    const n = Math.hypot(...cam), F = cam.map((v) => -v / n);
    let R = [F[2], 0, -F[0]]; const rl = Math.hypot(...R); R = R.map((v) => v / rl);
    const U = [R[1] * F[2] - R[2] * F[1], R[2] * F[0] - R[0] * F[2], R[0] * F[1] - R[1] * F[0]];
    const ro = o.roll * Math.PI / 180, cr = Math.cos(ro), sr = Math.sin(ro);
    const R2 = R.map((v, i) => v * cr + U[i] * sr), U2 = R.map((v, i) => -v * sr + U[i] * cr);
    gl.uniform2f(u.uRes, this.c.width, this.c.height);
    gl.uniform2f(u.uOff, 0, -this.offY * this.c.height * (1 - this.dive));
    // the disk's own clock runs faster while it whirls (a faster spin without a jump)
    this.clk = (this.clk ?? t) + Math.min(0.1, Math.max(0, t - (this.lt ?? t))) * (1 + this.whirl * 3); this.lt = t;
    gl.uniform1f(u.uTime, this.clk);
    gl.uniform1f(u.uTanF, Math.tan(this.fov() / 2));
    gl.uniform1f(u.uMass, this.mass);
    gl.uniform1f(u.uGrow, this.grow);
    gl.uniform1f(u.uRin, 2.6);
    gl.uniform1f(u.uRout, 2.7 + (o.outer - 2.7) * Math.min(1, this.grow * 1.15));
    gl.uniform1f(u.uDetail, o.detail);
    gl.uniform1f(u.uSpin, o.spin * (1 + this.dive * 1.5));
    gl.uniform1f(u.uDopp, o.dopp);
    gl.uniform1f(u.uExpo, o.expo * (1 + (1 - this.grow) * 0.4));
    gl.uniform1f(u.uFade, fade);
    gl.uniform1f(u.uHaze, o.haze);
    gl.uniform1f(u.uRing, this.ring);
    gl.uniform3fv(u.uCam, cam); gl.uniform3fv(u.uF, F); gl.uniform3fv(u.uR, R2); gl.uniform3fv(u.uU, U2);
    gl.uniform3fv(u.uC0, P[0]); gl.uniform3fv(u.uC1, P[1]); gl.uniform3fv(u.uC2, P[2]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}

// The dust layer, drawn in 2D over the hole:
//   gather 0..1  dust spirals in from the dark and settles on the shadow's edge
//   land 0..1    that ring of dust fading into the real photon ring
//   burst 0..1   the ring throwing its dust out in filaments (for a later exit)
//   dive         streaks whipping outward as the camera falls in (follows bh.dive)
class Dust {
  constructor(canvas, bh) {
    this.c = canvas; this.g = canvas.getContext('2d'); this.bh = bh;
    this.gather = 0; this.land = 0; this.burst = 0; this.col = 0;
    const N = innerWidth < 760 ? 1300 : 2400;
    this.p = Array.from({ length: N }, () => ({
      // u: where it starts, as a share of the screen's half-diagonal; most start past the edges
      u: Math.random() < 0.78 ? 1.02 + Math.random() * 0.6 : 0.3 + Math.random() * 0.7, a0: Math.random() * 6.283, sw: 2.6 + Math.random() * 2.8,
      dl: Math.random() * 0.45, j: (Math.random() - 0.5) * 0.08, sp: 0.4 + Math.pow(Math.random(), 2) * 1.6,
      cu: (Math.random() - 0.5) * 1.1, hot: Math.random() < 0.3, sz: 0.5 + Math.pow(Math.random(), 3) * 1.6, tw: Math.random() * 6.283,
    }));
    this.st = Array.from({ length: 380 }, () => ({ a: Math.random() * 6.283, k: Math.random(), v: 0.5 + Math.random() }));
  }
  resize() {
    const d = Math.min(2, devicePixelRatio || 1), r = this.c.getBoundingClientRect();
    this.W = r.width || innerWidth; this.H = r.height || innerHeight;
    this.c.width = this.W * d; this.c.height = this.H * d; this.g.setTransform(d, 0, 0, d, 0, 0);
  }
  frame(t) {
    const g = this.g, bh = this.bh, busy = (this.gather > 0 && this.land < 1) || (this.burst > 0 && this.burst < 1) || bh.dive > 0.02;
    if (!busy) { if (this.dirty) { g.clearRect(0, 0, this.W, this.H); this.dirty = false; } return; }
    this.dirty = true;
    g.clearRect(0, 0, this.W, this.H);
    const [cx, cy] = bh.center(), Rs = bh.R, col = '#ff6b38';
    g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    if (this.gather > 0 && this.land < 1) {
      // stars, not streaks: each one a point with a short tail, streaming in
      // from past the screen edges and spiralling in to the centre, smaller
      // and fainter as it goes, swallowed by a hole you cannot see yet; a
      // small hot point brightens where they all fall in
      const rm = Math.hypot(this.W, this.H) * 0.5 / Rs, G = this.gather;
      const A = Math.min(1, G * 6) * (1 - this.land);
      for (const pass of [0, 1]) {
        g.beginPath();
        for (const p of this.p) {
          if (p.hot !== !!pass) continue;
          const k = Math.min(1, Math.max(0, (G - p.dl) / 0.55));
          if (k <= 0 || k >= 1) continue;
          const e = k * k * (3 - 2 * k), r0 = Math.max(1.6, p.u * rm);
          const at = (q) => { const r = r0 * Rs * Math.pow(1 - q, 1.35), a = p.a0 + p.sw * 1.6 * Math.pow(q, 1.8); return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; };
          const [x1, y1] = at(e), [xa, ya] = at(Math.max(0, e - 0.012 - 0.02 * e));
          // a short tail, never longer than a few pixels: stars, not streaks
          const dx = xa - x1, dy = ya - y1, dl = Math.hypot(dx, dy) || 1, tl = Math.min(dl, 7), x0 = x1 + dx / dl * tl, y0 = y1 + dy / dl * tl;
          const fade = Math.min(1, (1 - e) * 5);
          const sz = p.sz * (0.75 + 0.25 * Math.sin(t * 3 + p.tw)) * (0.25 + 0.75 * (1 - e)) * fade;
          if (sz < 0.05) continue;
          g.moveTo(x0, y0); g.lineTo(x1, y1);
          g.moveTo(x1 + sz, y1); g.arc(x1, y1, sz, 0, 6.283);
        }
        g.strokeStyle = g.fillStyle = pass ? col : '#fff';
        g.globalAlpha = A * (pass ? 0.75 : 0.9);
        g.lineWidth = 0.6; g.stroke(); g.fill();
      }
      // the point they fall into
      const hot = Math.max(0, (G - 0.35) / 0.65);
      if (hot > 0) {
        const gr = Rs * (0.06 + 0.22 * hot) + 3, gg = g.createRadialGradient(cx, cy, 0, cx, cy, gr * 2.4);
        gg.addColorStop(0, 'rgba(255,255,255,1)'); gg.addColorStop(0.2, 'rgba(255,190,150,.8)'); gg.addColorStop(0.55, 'rgba(255,60,20,.22)'); gg.addColorStop(1, 'rgba(255,0,0,0)');
        g.globalAlpha = Math.min(1, hot * 1.3) * A; g.fillStyle = gg; g.beginPath(); g.arc(cx, cy, gr * 2.4, 0, 6.283); g.fill();
      }
    }
    if (this.burst > 0 && this.burst < 1) {
      const b = this.burst;
      for (const pass of [0, 1]) {
        g.beginPath();
        for (const p of this.p) {
          if (p.hot !== !!pass) continue;
          const at = (q) => { const r = Rs * (1 + Math.pow(q, 1.3) * p.sp * 7), a = p.a0 + q * p.cu; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; };
          const [x1, y1] = at(b), [x0, y0] = at(Math.max(0, b - 0.09));
          g.moveTo(x0, y0); g.lineTo(x1, y1);
        }
        g.strokeStyle = pass ? '#fff' : col; g.globalAlpha = Math.pow(1 - b, 1.4) * (pass ? 0.8 : 0.6); g.lineWidth = pass ? 1.2 : 0.9; g.stroke();
      }
    }
    const dv = bh.dive;
    if (dv > 0.02 && bh.fade < 1) {
      g.beginPath();
      const M = Math.hypot(this.W, this.H) * 0.6;
      for (const s of this.st) {
        const k = (s.k + t * s.v * (0.15 + dv * 1.4)) % 1, r = Math.pow(k, 2.2) * M + Rs * 0.4, L = r * (0.04 + dv * 0.22);
        g.moveTo(cx + Math.cos(s.a) * r, cy + Math.sin(s.a) * r); g.lineTo(cx + Math.cos(s.a) * (r + L), cy + Math.sin(s.a) * (r + L));
      }
      g.strokeStyle = '#fff'; g.globalAlpha = Math.min(0.55, dv * 0.9) * (1 - bh.fade); g.lineWidth = 0.8; g.stroke();
    }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
}
