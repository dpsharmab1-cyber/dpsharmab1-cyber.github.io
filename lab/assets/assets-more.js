// More of the library (Dec 2026), from three more references:
//   - live GLSL shaders (ferrofluid, aurora, ocean, soap film): Shaders group.
//     These carry `frag`, a fragment shader the page runs on the GPU with
//     R (size in px), T (seconds), K (presence 0..1), P (pointer: xy 0..1, z = over it)
//   - AI-built 3D models: a mesh that builds itself, points to wire to solid
//   - footers worth scrolling for (long exposure, pen and ink): Footer group
// All drawn here, in the Ember palette.

// shared by every shader: hashing, value noise, fbm and the Ember colours
window.GLSL_HEAD = `
precision highp float;
uniform vec2 R; uniform float T, K; uniform vec3 P;
const vec3 RED = vec3(1., .165, .12), HOT = vec3(1., .42, .29), DEEP = vec3(.7, 0., 0.), EMB = vec3(.48, 0., 0.);
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float h31(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 5; i++) { s += a * n2(p); p = p * 2.03 + 17.1; a *= .5; } return s; }
vec3 tone(vec3 c){ return 1. - exp(-c * 1.6); }
float stars(vec2 uv, float d){ vec2 g = floor(uv * d), f = fract(uv * d) - .5; float h = h21(g); vec2 o = vec2(h21(g + 3.1), h21(g + 7.7)) - .5;
  return step(.93, h) * smoothstep(.06, 0., length(f - o * .7)) * (.4 + .6 * h21(g + 1.3)); }
`;

(() => {
  const { C, clamp, mix, E, stag, rng, noise2, fbm2, glow, TAU } = L;
  const clear = (g, w, h, col = '#000') => { g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.fillStyle = col; g.fillRect(0, 0, w, h); };

  window.ASSETS.push(
  // ======================================================== shaders
  {
    id: 'ferro', name: 'Ferrofluid', group: 'Shaders', dur: 2.2, scale: 0.8,
    ref: 'Shader reel ("None of these are videos"): the ferrofluid',
    io: 'In: a calm black drop, then the magnet comes on and the spikes stand up. Out: they sink back and the drop settles. The pointer is the magnet.',
    make() { return 1; }, draw() {},
    frag: `
    float cell(vec3 q){ vec3 i = floor(q), f = fract(q); float d = 9.;
      for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) {
        vec3 g = vec3(x, y, z), o = vec3(h31(i + g), h31(i + g + 7.1), h31(i + g + 13.7)) * .7 + .15, r = g + o - f; d = min(d, dot(r, r)); }
      return sqrt(d); }
    vec3 MAG;
    float map(vec3 p){
      float r = length(p); vec3 n = p / r;
      float face = smoothstep(-.35, 1., dot(n, MAG));
      float s = cell(n * 4. + vec3(0., T * .05, 0.));
      float spike = pow(max(0., 1. - s * 2.1), 3.2);
      float base = .5 + .05 * K + .02 * sin(T * 1.7 + p.y * 3.);
      return (r - base - spike * .42 * K * (.15 + .85 * face)) * .38;
    }
    vec3 nor(vec3 p){ vec2 e = vec2(.002, -.002);
      return normalize(e.xyy * map(p + e.xyy) + e.yyx * map(p + e.yyx) + e.yxy * map(p + e.yxy) + e.xxx * map(p + e.xxx)); }
    vec3 env(vec3 d){ float y = d.y; vec3 c = mix(vec3(0.), EMB * .5, smoothstep(-.6, .2, y)); c += HOT * .9 * smoothstep(.55, .9, y) * smoothstep(.2, .0, abs(d.x + .3));
      c += vec3(1.) * smoothstep(.985, 1., dot(d, normalize(vec3(-.5, .7, .5)))) * 2.; return c; }
    void main(){
      vec2 uv = (gl_FragCoord.xy - .5 * R) / R.y;
      MAG = normalize(vec3((P.x - .5) * 3., (P.y - .5) * 3., 1.));
      vec3 ro = vec3(0., .05, 3.), rd = normalize(vec3(uv, -1.6));
      vec3 col = mix(vec3(0.), EMB * .25, smoothstep(.9, 0., length(uv))) + RED * .08 * smoothstep(.6, 0., length(uv - vec2(.0, -.05)));
      col += stars(uv + T * .002, 60.) * .5;
      float t = 1.8; bool hit = false;
      for (int i = 0; i < 110; i++) { float d = map(ro + rd * t); if (d < .0015) { hit = true; break; } t += d; if (t > 4.6) break; }
      if (hit) {
        vec3 p = ro + rd * t, n = nor(p), rf = reflect(rd, n);
        float fr = pow(1. - max(0., dot(n, -rd)), 4.);
        col = vec3(.01) + env(rf) * (.12 + 1.5 * fr);
        col += RED * pow(max(0., dot(n, normalize(vec3(.6, -.3, .4)))), 6.) * .35;
      }
      // a shadow pool under the drop
      col *= 1. - .6 * smoothstep(.5, .0, length((uv - vec2(0., -.42)) * vec2(1., 5.)));
      gl_FragColor = vec4(tone(col), 1.);
    }`,
  },
  {
    id: 'aurora', name: 'Ember aurora', group: 'Shaders', dur: 2.4,
    ref: 'Shader reel: the northern lights, re-lit in Ember',
    io: 'In: the curtains light from the horizon up and start to ripple. Out: they fade to a faint glow.',
    make() { return 1; }, draw() {},
    frag: `
    void main(){
      vec2 uv = gl_FragCoord.xy / R, q = (gl_FragCoord.xy - .5 * R) / R.y;
      vec3 col = mix(vec3(.004, 0., 0.), vec3(.03, .004, .004), uv.y) + stars(q + vec2(T * .003, 0.), 90.) * .7;
      for (int i = 0; i < 6; i++) {
        float fi = float(i), z = 1. + fi * .35;
        float x = q.x * 1.2 / z + fi * 3.7;
        float base = -.12 + .42 * fbm(vec2(x * 1.4 + T * (.04 + fi * .01), fi * 2.3)) + fi * .03 - (1. - K) * .35;
        float c = q.y - base;
        float rays = .45 + .55 * n2(vec2(x * 36. + fi * 11., T * .6 + fi));
        float glow = smoothstep(-.015, .0, c) * exp(-max(c, 0.) * (4.5 - fi * .3)) * rays;
        vec3 tint = mix(mix(vec3(1., .85, .75), HOT, smoothstep(.0, .06, c)), DEEP, smoothstep(.06, .35, c));
        col += tint * glow * (.55 - fi * .06) * K;
      }
      // the ridge, black, with the lit sky reflected in a lake below it
      float ridge = -.33 + .06 * fbm(vec2(q.x * 3., 1.)) + .03 * n2(vec2(q.x * 14., 4.));
      if (q.y < ridge) {
        col = vec3(0.);
        if (q.y < -.42) { float w = .5 + .5 * sin(q.y * 160. + T * 1.5 + n2(q * vec2(4., 40.)) * 4.);
          col = (HOT * .1 + DEEP * .14) * K * smoothstep(-.6, -.42, q.y) * (.4 + .6 * w) * (.5 + .5 * fbm(vec2(q.x * 3., 2.))); }
      }
      gl_FragColor = vec4(tone(col), 1.);
    }`,
  },
  {
    id: 'sea', name: 'Ember sea', group: 'Shaders', dur: 2.4,
    ref: 'Shader reel: the ocean waves, with the black hole rising for a sun',
    io: 'In: the black hole rises out of the sea and lights a road across the waves. Out: it sinks again.',
    make() { return 1; }, draw() {},
    frag: `
    float H(vec2 p){ float h = 0.; vec2 d = vec2(1., .3); float a = .5, f = .55;
      for (int i = 0; i < 5; i++) { h += a * sin(dot(p, normalize(d)) * f + T * (.9 + float(i) * .35)); d = vec2(d.x * .8 - d.y * .6, d.x * .6 + d.y * .8); a *= .55; f *= 1.8; }
      return h * .25 + .05 * fbm(p * 1.3 + T * .2); }
    vec3 sky(vec3 d, vec2 sun){
      vec3 c = mix(EMB * .35, vec3(0.), smoothstep(-.02, .35, d.y));
      vec2 s = d.xy - sun; float r = length(s * vec2(1., 1.)), R0 = .055;
      float ring = exp(-pow((r - R0 * 1.25) / .006, 2.)) * 1.8 + exp(-pow((r - R0 * 1.25) / .03, 2.)) * .4;
      float disk = exp(-pow(s.y / (.004 + .02 * smoothstep(.3, 0., abs(s.x))), 2.)) * smoothstep(.26, .0, abs(s.x));
      c += HOT * (ring + disk * 1.2) * (1. - step(r, R0)) + RED * .4 * exp(-r * 9.);
      c *= 1. - step(r, R0);
      return c; }
    void main(){
      vec2 q = (gl_FragCoord.xy - .5 * R) / R.y;
      vec2 sun = vec2(.12 * (P.x - .5), mix(-.12, .09, K));
      vec3 rd = normalize(vec3(q, -1.)), col;
      if (rd.y > 0.) col = sky(rd, sun) + stars(q, 80.) * .6 * smoothstep(.05, .2, q.y);
      else {
        float t = -1.2 / rd.y; vec2 p = vec2(rd.x, rd.z) * t;
        vec2 e = vec2(.02, 0.); vec3 n = normalize(vec3(H(p - e.xy) - H(p + e.xy), .04 + t * .002, H(p - e.yx) - H(p + e.yx)));
        vec3 rf = reflect(rd, n); rf.y = abs(rf.y);
        float fr = .03 + .97 * pow(1. - max(0., dot(n, -rd)), 5.);
        col = vec3(.003, 0., 0.) + sky(rf, sun) * fr * 1.3;
        col = mix(col, EMB * .35, smoothstep(6., 60., t));
      }
      if (sun.y < 0.) col *= 1.;
      gl_FragColor = vec4(tone(col), 1.);
    }`,
  },
  {
    id: 'bubble', name: 'Thin-film bubble', group: 'Shaders', dur: 1.6,
    ref: 'Shader reel: the soap bubble, its film banded in Ember',
    io: 'In: the bubble blows up from a point, its film swirling. Out: it pops into a ring of droplets.',
    make() { return 1; }, draw() {},
    frag: `
    void main(){
      vec2 q = (gl_FragCoord.xy - .5 * R) / R.y;
      vec3 col = vec3(.006, 0., 0.) + RED * .05 * smoothstep(.8, 0., length(q)) + stars(q, 70.) * .4;
      float r0 = .34 * (1. - pow(1. - K, 3.));
      float r = length(q);
      if (r < r0) {
        vec3 n = vec3(q / r0, sqrt(max(0., 1. - dot(q, q) / (r0 * r0))));
        vec2 sw = n.xy * 1.6; float a = T * .15;
        sw = mat2(cos(a), -sin(a), sin(a), cos(a)) * sw;
        float th = .35 + .5 * fbm(sw * 1.4 + vec2(0., T * .12)) + .35 * (1. - n.y) * .5;
        th /= max(n.z, .25);
        vec3 film = .5 + .5 * cos(6.2832 * (th * 2.2 + vec3(0., .33, .67)));
        vec3 emb = mix(DEEP, mix(HOT, vec3(1., .9, .85), film.b), film.g) * film.r;
        float fr = pow(1. - n.z, 2.2);
        col = col * (1. - .25 * fr) + emb * (.12 + 1.1 * fr);
        // two window highlights
        col += vec3(1.) * smoothstep(.06, .0, length(n.xy - vec2(-.42, .48))) * .9;
        col += vec3(1.) * smoothstep(.03, .0, length(n.xy - vec2(.5, -.35))) * .5;
      }
      col += HOT * smoothstep(.006, .0, abs(r - r0)) * .5 * K;
      gl_FragColor = vec4(tone(col), 1.);
    }`,
  },

  // ======================================================== 3D
  {
    id: 'mesh', name: 'Mesh build', group: '3D', dur: 2.6,
    ref: '"The End of Blender": a model that builds itself, points, then wire, then solid',
    io: 'In: points scatter into place, edges draw between them, then faces fill and light up. Out: the faces drop away, then the wire, then the points.',
    make() {
      // a (2,3) torus knot, as a tube of quads
      const U = 140, V = 9, P = [], F = [];
      const knot = (u) => { const a = u * TAU, r = 0.62 + 0.22 * Math.cos(3 * a); return [r * Math.cos(2 * a), r * Math.sin(2 * a), 0.3 * Math.sin(3 * a)]; };
      for (let i = 0; i < U; i++) {
        const u = i / U, p = knot(u), q = knot(u + 1e-3), t = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], tl = Math.hypot(...t);
        t[0] /= tl; t[1] /= tl; t[2] /= tl;
        let n = [t[1], -t[0], 0]; const nl = Math.hypot(...n) || 1; n = n.map((x) => x / nl);
        const b = [t[1] * n[2] - t[2] * n[1], t[2] * n[0] - t[0] * n[2], t[0] * n[1] - t[1] * n[0]];
        for (let j = 0; j < V; j++) { const a = (j / V) * TAU, c = Math.cos(a) * 0.11, s = Math.sin(a) * 0.11; P.push({ x: p[0] + n[0] * c + b[0] * s, y: p[1] + n[1] * c + b[1] * s, z: p[2] + n[2] * c + b[2] * s, u }); }
      }
      for (let i = 0; i < U; i++) for (let j = 0; j < V; j++) F.push({ v: [i * V + j, ((i + 1) % U) * V + j, ((i + 1) % U) * V + ((j + 1) % V), i * V + ((j + 1) % V)], u: i / U });
      const r = rng(61);
      return { P, F, d: P.map(() => r() * 0.25), ry: 0, rx: 0.5 };
    },
    draw(g, s, w, h, t, k, p) {
      clear(g, w, h);
      const cx = w / 2, cy = h / 2, S = Math.min(w, h) * 0.4;
      s.ry += 0.006; s.rx = mix(s.rx, p.on ? (p.y / h - 0.5) * 1.4 : 0.5 + Math.sin(t * 0.3) * 0.15, 0.05);
      const ry = s.ry + (p.on ? (p.x / w - 0.5) * 1.2 : 0), cy_ = Math.cos(ry), sy_ = Math.sin(ry), cx_ = Math.cos(s.rx), sx_ = Math.sin(s.rx);
      const pts = s.P.map((q) => { const X = q.x * cy_ + q.z * sy_, Z0 = -q.x * sy_ + q.z * cy_, Y = q.y * cx_ - Z0 * sx_, Z = q.y * sx_ + Z0 * cx_, pr = 3 / (3 + Z); return [cx + X * S * pr, cy + Y * S * pr, Z, X, Y]; });
      // three phases on one presence: points, wire, faces
      const kp = clamp(k / 0.4), kw = clamp((k - 0.25) / 0.4), kf = clamp((k - 0.55) / 0.45);
      // faces, back to front, lit from the upper left with an Ember rim
      if (kf > 0) {
        const L0 = [-0.5, -0.6, -0.62];
        const fs = s.F.filter((f) => f.u <= kf * 1.02).map((f) => { const [a, b, c] = f.v.map((i) => s.P[i]); return { f, z: (pts[f.v[0]][2] + pts[f.v[2]][2]) / 2, a, b, c }; }).sort((A, B) => B.z - A.z);
        for (const { f } of fs) {
          const [A, B, Cc] = f.v.map((i) => pts[i]);
          const ux = B[3] - A[3], uy = B[4] - A[4], uz = B[2] - A[2], vx = Cc[3] - A[3], vy = Cc[4] - A[4], vz = Cc[2] - A[2];
          let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
          const lit = Math.max(0, nx * L0[0] + ny * L0[1] + nz * L0[2]), rim = Math.pow(1 - Math.abs(nz), 3);
          const v = 18 + lit * 150;
          g.fillStyle = `rgb(${Math.min(255, v + rim * 220) | 0},${(v * 0.92) | 0},${(v * 0.9) | 0})`;
          g.globalAlpha = 1; g.beginPath(); f.v.forEach((i, n) => (n ? g.lineTo(pts[i][0], pts[i][1]) : g.moveTo(pts[i][0], pts[i][1]))); g.closePath(); g.fill();
          g.strokeStyle = g.fillStyle; g.lineWidth = 0.6; g.stroke();
        }
      }
      // wire, fading as the faces come
      if (kw > 0 && kf < 1) {
        g.strokeStyle = C.white; g.lineWidth = 0.6; g.globalAlpha = 0.28 * (1 - kf * 0.9);
        g.beginPath();
        for (const f of s.F) { if (f.u > kw * 1.02) continue; const [a, b, , d] = f.v.map((i) => pts[i]); g.moveTo(d[0], d[1]); g.lineTo(a[0], a[1]); g.lineTo(b[0], b[1]); }
        g.stroke();
      }
      // points, with the build's leading edge in red
      if (kp > 0) {
        for (let i = 0; i < pts.length; i++) {
          const e = E.out3(stag(kp, s.d[i] + s.P[i].u * 0.15, 0.4)); if (e <= 0) continue;
          const lead = kw > 0 && kw < 1 && Math.abs(s.P[i].u - kw) < 0.03;
          g.globalAlpha = e * (lead ? 1 : 0.65 * (1 - kf * 0.8)); g.fillStyle = lead ? C.red : C.white;
          const z = pts[i][2], sz = (lead ? 2.4 : 1.4) * (3 / (3 + z));
          g.fillRect(pts[i][0] - sz / 2, pts[i][1] - sz / 2 + (1 - e) * 30, sz, sz);
        }
      }
      // a small build readout
      g.globalAlpha = 0.7 * clamp(k * 3); g.fillStyle = C.white; g.font = '500 9px Montserrat, sans-serif';
      g.fillText(`VERTS ${Math.round(s.P.length * kp)}   FACES ${Math.round(s.F.length * kf)}`, 12, h - 12);
      g.globalAlpha = 1;
    },
  },

  // ======================================================== footer
  {
    id: 'trails', name: 'Long exposure', group: 'Footer', dur: 3,
    ref: '"8 footers worth scrolling for": long exposure and blue hour, made an ember hour',
    io: 'In: the shutter opens and the stars draw their arcs round the pole. Out: the trails shorten back to points.',
    make(w, h) {
      const r = rng(71);
      const px = w * 0.68, py = h * 0.16, far = Math.hypot(Math.max(px, w - px), h - py);
      return { px, py, s: Array.from({ length: 700 }, () => ({ r: Math.sqrt(r()) * far, a: r() * TAU, b: 0.25 + r() * 0.75, c: r() < 0.08 ? 2 : r() < 0.25 ? 1 : 0, w: r() < 0.06 ? 1.4 : 0.7 })) };
    },
    draw(g, s, w, h, t, k) {
      clear(g, w, h);
      // ember hour: a low glow over the ridge
      const sky = g.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#000'); sky.addColorStop(0.55, '#090202'); sky.addColorStop(0.8, '#3a0703'); sky.addColorStop(1, '#7a1408');
      g.fillStyle = sky; g.fillRect(0, 0, w, h);
      g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
      const ex = E.io3(k) * 1.5 + 0.02, rot = t * 0.02;
      for (const q of s.s) {
        const a0 = q.a + rot;
        g.strokeStyle = q.c === 2 ? C.hot : q.c === 1 ? '#ffd9cf' : '#cfcac6';
        g.globalAlpha = q.b * (0.35 + 0.4 * (q.r / (h * 1.2))); g.lineWidth = q.w;
        g.beginPath(); g.arc(s.px, s.py, q.r, a0, a0 + ex); g.stroke();
      }
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
      // the ridge and a lone mast with a red light
      g.fillStyle = '#000'; g.beginPath(); g.moveTo(0, h);
      for (let x = 0; x <= w; x += 4) g.lineTo(x, h * 0.8 - fbm2(x / w * 3, 2.7) * h * 0.22 + noise2(x / w * 30, 5) * h * 0.012);
      g.lineTo(w, h); g.fill();
      const mx = w * 0.22, my = h * 0.8 - fbm2(0.22 * 3, 2.7) * h * 0.22;
      g.strokeStyle = '#000'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(mx, my + 2); g.lineTo(mx, my - h * 0.09); g.stroke();
      const blink = 0.5 + 0.5 * Math.sin(t * 3);
      glow(g, mx, my - h * 0.09, 10, 0.6 * blink * k); g.fillStyle = C.red; g.globalAlpha = 0.5 + 0.5 * blink; g.fillRect(mx - 1.5, my - h * 0.09 - 1.5, 3, 3);
      g.globalAlpha = 1;
    },
  },
  {
    id: 'ink', name: 'Pen and ink', group: 'Footer', dur: 2.4,
    ref: '"8 footers worth scrolling for": line and wash, pen and ink',
    io: 'In: the ridgelines draw themselves front to back, then the sun is hatched in. Out: the lines lift off again.',
    make(w, h) { return { rows: 24 }; },
    draw(g, s, w, h, t, k) {
      clear(g, w, h, '#f3efe9');
      const N = s.rows, top = h * 0.3, bot = h * 0.98, sunX = w * 0.64, sunY = h * 0.27, sunR = Math.min(w, h) * 0.13;
      // the sun: hatched red, drawn in after the hills
      const ks = clamp((k - 0.55) / 0.45);
      if (ks > 0) {
        g.save(); g.beginPath(); g.arc(sunX, sunY, sunR, 0, TAU); g.clip();
        g.strokeStyle = '#e00000'; g.lineWidth = 1.1; g.globalAlpha = 0.9;
        const n = Math.ceil((sunR * 2 / 4) * ks);
        g.beginPath(); for (let i = 0; i < n; i++) { const y = sunY - sunR + i * 4; g.moveTo(sunX - sunR, y); g.lineTo(sunX + sunR, y + 6); } g.stroke();
        g.restore();
        g.strokeStyle = '#e00000'; g.lineWidth = 1.3; g.beginPath(); g.arc(sunX, sunY, sunR, -Math.PI / 2, -Math.PI / 2 + TAU * ks); g.stroke();
      }
      // ridgelines, far to near; each one paper-filled so it hides what is behind
      for (let i = 0; i < N; i++) {
        const u = i / (N - 1), y0 = mix(top, bot, Math.pow(u, 1.25)), amp = mix(h * 0.07, h * 0.2, u);
        const e = E.out3(stag(k, (1 - u) * 0.45, 0.45)); if (e <= 0) continue;
        const lift = (1 - e) * 26;
        const yy = (x) => y0 + lift - amp * Math.pow(fbm2(x / w * 2.6 + u * 0.6, u * 1.6 + t * 0.02), 1.8) * 1.9 + amp * 0.4;
        g.globalAlpha = 1; g.fillStyle = '#f3efe9'; g.beginPath(); g.moveTo(0, h);
        for (let x = 0; x <= w; x += 5) g.lineTo(x, yy(x));
        g.lineTo(w, h); g.closePath(); g.fill();
        g.strokeStyle = '#111'; g.lineWidth = mix(0.6, 1.4, u); g.globalAlpha = e;
        g.beginPath(); const end = w * Math.min(1, e * 1.2);
        for (let x = 0; x <= end; x += 5) (x ? g.lineTo(x, yy(x)) : g.moveTo(x, yy(x)));
        g.stroke();
      }
      g.globalAlpha = 1;
    },
  },
  );
})();
