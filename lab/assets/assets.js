// The asset library. Each asset is one live canvas drawing in the Ember palette.
//   make(w, h)              -> its particles and anything else it keeps
//   draw(g, s, w, h, t, k, p)
//     g: 2D context, s: what make() returned, t: seconds,
//     k: presence 0..1 (0 = gone, 1 = fully in; the In/Out buttons move it),
//     p: pointer {x, y, on} in canvas px
// `ref` names the pin each one comes from; `io` says how it appears and leaves.
window.ASSETS = (() => {
  const { C, clamp, mix, E, stag, rng, noise2, noise3, fbm2, glow, TAU } = L;
  const clear = (g, w, h, a = 1) => { g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.fillStyle = a >= 1 ? '#000' : `rgba(0,0,0,${a})`; g.fillRect(0, 0, w, h); };
  const add = (g) => { g.globalCompositeOperation = 'lighter'; };

  return [
  // ======================================================== cosmos
  {
    id: 'blackhole', name: 'Black hole', group: 'Cosmos', dur: 3.6,
    ref: 'Your two stills, pin 1 (white lensed disk)',
    io: 'In: dust gathers, the core forms, the disk ignites. Out: the disk pulls back and bursts.',
    embed: '../blackhole/index.html?embed',
  },
  {
    id: 'galaxy', name: 'Spiral galaxy', group: 'Cosmos', dur: 2.2,
    ref: 'Board: white spiral galaxy, the tiny galaxy in the eye video',
    io: 'In: stars unwind out of the core. Out: the arms wind back into it.',
    make(w, h) {
      const r = rng(3);
      return { st: Array.from({ length: 2400 }, (_, i) => {
        const arm = i % 2, rr = 0.04 + Math.pow(r(), 0.9) * 0.96, sp = (r() + r() + r() - 1.5) * 0.55;
        return { r: rr, a: arm * Math.PI + Math.log(rr * 12 + 1) * 3.2 + sp, d: r() * 0.35, s: r() < 0.08 ? 1.8 : 1, hot: r() < 0.25 };
      }) };
    },
    draw(g, s, w, h, t, k, p) {
      clear(g, w, h); add(g);
      const cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.7, tilt = 0.55, rot = -0.45 + (p.on ? (p.x / w - 0.5) * 0.4 : 0);
      glow(g, cx, cy, R * 0.18 * E.out3(k), 0.45); glow(g, cx, cy, R * 0.06 * E.out3(k), 0.9, '255,220,210');
      const cr = Math.cos(rot), sr = Math.sin(rot);
      for (const q of s.st) {
        const e = E.out3(stag(k, q.d, 0.35));
        if (e <= 0) continue;
        const r = q.r * R * e, a = q.a + t * 0.12 / (0.15 + q.r) + (1 - e) * 4;
        const x = Math.cos(a) * r, y = Math.sin(a) * r * tilt;
        g.globalAlpha = (0.3 + 0.6 * (1 - q.r)) * e;
        g.fillStyle = q.r < 0.12 ? C.white : q.hot ? C.hot : q.r > 0.6 ? C.deep : C.white;
        g.fillRect(cx + x * cr - y * sr, cy + x * sr + y * cr, q.s, q.s);
      }
    },
  },
  {
    id: 'accretion', name: 'Accretion swirl', group: 'Cosmos', dur: 2.4,
    ref: 'Pin 4 (white dust spiralling into a black sphere)',
    io: 'In: streaks thicken from a few to a storm. Out: they thin out to nothing and the hole stays.',
    make(w, h) {
      const r = rng(9);
      return { p: Array.from({ length: 1500 }, () => ({ s: r(), v: 0.4 + r() * 0.8, a: r() * TAU, d: r() * 0.5, hot: r() < 0.2 })) };
    },
    draw(g, s, w, h, t, k, p) {
      clear(g, w, h); add(g);
      const cx = w / 2, cy = h / 2, R0 = Math.min(w, h) * 0.13, R1 = Math.hypot(w, h) * 0.6;
      g.save(); g.translate(cx, cy); g.scale(1, 0.82);
      g.lineWidth = 1; g.lineCap = 'round';
      for (const hot of [false, true]) {
        g.beginPath();
        for (const q of s.p) {
          if (q.hot !== hot) continue;
          const e = stag(k, q.d, 0.5); if (e <= 0) continue;
          const f = ((q.s - t * 0.035 * q.v) % 1 + 1) % 1, r = R0 + Math.pow(f, 1.6) * (R1 - R0);
          const om = 0.9 * Math.pow(R0 / r, 1.5), a = q.a + t * om * 1.6, da = Math.min(1.4, om * (0.2 + 0.6 * e));
          g.moveTo(Math.cos(a - da) * r, Math.sin(a - da) * r); g.arc(0, 0, r, a - da, a);
        }
        g.strokeStyle = hot ? C.red : C.white; g.globalAlpha = (hot ? 0.7 : 0.45) * E.out2(k); g.stroke();
      }
      g.restore();
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
      g.fillStyle = '#000'; g.beginPath(); g.ellipse(cx, cy, R0, R0 * 0.98, 0, 0, TAU); g.fill();
      g.strokeStyle = `rgba(255,107,74,${0.5 * k})`; g.lineWidth = 1.2; g.stroke();
    },
  },
  {
    id: 'streaks', name: 'Light-streak bands', group: 'Cosmos', dur: 2,
    ref: 'Board: the red and blue long-exposure orbit streaks, the figure on the light road',
    io: 'In: every band draws its arc across the frame. Out: the bands slide on and off the far edge.',
    make(w, h) {
      const r = rng(21);
      return { b: Array.from({ length: 150 }, () => ({ r: r(), w: 0.4 + r() * 1.3, a: 0.1 + r() * 0.7, d: r() * 0.4, c: r() })) };
    },
    draw(g, s, w, h, t, k, p) {
      clear(g, w, h); add(g);
      const cx = w * 0.62, cy = h * 2.3, R0 = h * 1.45, R1 = h * 2.0;
      for (const q of s.b) {
        const e = E.io3(stag(k, q.d, 0.4)); if (e <= 0) continue;
        const r = R0 + Math.pow(q.r, 1.3) * (R1 - R0), a0 = Math.PI * 1.05 + Math.sin(t * 0.25 + q.r * 9) * 0.012;
        g.beginPath(); g.arc(cx, cy, r, a0, a0 + Math.PI * 0.9 * e);
        g.lineWidth = q.w; g.globalAlpha = q.a * (0.35 + 0.65 * (1 - q.r));
        g.strokeStyle = q.c < 0.12 ? C.white : q.c < 0.55 ? C.red : q.c < 0.8 ? C.deep : C.hot; g.stroke();
      }
      // dust on the road
      g.fillStyle = C.white;
      for (let i = 0; i < 160; i++) { const x = (noise2(i * 3.1, 1) * 1.6 - 0.3) * w, y = h * (0.15 + noise2(i * 1.7, 4) * 0.5); g.globalAlpha = 0.5 * k; g.fillRect(x, y, 1, 1); }
    },
  },
  // ======================================================== particles
  {
    id: 'sphere', name: 'Particle shell', group: 'Particles', dur: 2.2,
    ref: 'Board: the white particle sphere video and the wire-sphere stills',
    io: 'In: a loose cloud pulls itself into a breathing shell. Out: it blows apart.',
    make(w, h) {
      const r = rng(5), N = 2000, ga = Math.PI * (3 - Math.sqrt(5));
      return { p: Array.from({ length: N }, (_, i) => {
        const y = 1 - (i / (N - 1)) * 2, rr = Math.sqrt(1 - y * y), a = ga * i;
        return { x: Math.cos(a) * rr, y, z: Math.sin(a) * rr, sx: (r() - 0.5) * 5, sy: (r() - 0.5) * 5, sz: (r() - 0.5) * 5, d: r() * 0.4 };
      }), ry: 0, rx: 0.3 };
    },
    draw(g, s, w, h, t, k, p) {
      clear(g, w, h); add(g);
      const cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.32;
      s.ry += 0.004 + (p.on ? (p.x / w - 0.5) * 0.02 : 0); s.rx = mix(s.rx, p.on ? (p.y / h - 0.5) * 1.2 : 0.3, 0.04);
      const cy_ = Math.cos(s.ry), sy_ = Math.sin(s.ry), cx_ = Math.cos(s.rx), sx_ = Math.sin(s.rx);
      for (const q of s.p) {
        const e = E.io3(stag(k, q.d, 0.4));
        const n = 1 + 0.22 * (noise3(q.x * 1.6 + t * 0.35, q.y * 1.6, q.z * 1.6) - 0.5) * 2;
        let x = mix(q.sx, q.x * n, e), y = mix(q.sy, q.y * n, e), z = mix(q.sz, q.z * n, e);
        let X = x * cy_ + z * sy_, Z = -x * sy_ + z * cy_, Y = y * cx_ - Z * sx_; Z = y * sx_ + Z * cx_;
        const pr = 3 / (3 + Z);
        g.globalAlpha = clamp((0.3 + 0.7 * (1 - Z) / 2) * (0.3 + 0.7 * e));
        g.fillStyle = Z < -0.6 ? C.white : n > 1.12 ? C.red : '#d9d4d0';
        g.fillRect(cx + X * R * pr, cy + Y * R * pr, 1.4 * pr, 1.4 * pr);
      }
    },
  },
  {
    id: 'morph', name: 'Particle morph', group: 'Particles', dur: 2.4,
    ref: 'Board: the particle story that goes cloud, sphere, yin-yang, five spheres, ring',
    io: 'In: scattered dust assembles, then cycles cloud, sphere, ring, yin-yang. Out: it falls back to dust.',
    make(w, h) {
      const r = rng(11), N = 1800, g = () => { let u = 0; for (let i = 0; i < 6; i++) u += r(); return u / 6 - 0.5; };
      const shapes = [
        () => [g() * 1.6, g() * 1.6],                                                       // cloud
        () => { const a = r() * TAU, rr = Math.sqrt(r()); return [Math.cos(a) * rr, Math.sin(a) * rr]; }, // sphere
        () => { const a = r() * TAU, rr = 0.75 + r() * 0.25; return [Math.cos(a) * rr * 1.25, Math.sin(a) * rr * 0.35]; }, // ring
        () => { // yin-yang
          for (;;) { const x = r() * 2 - 1, y = r() * 2 - 1; if (x * x + y * y > 1) continue;
            const up = Math.hypot(x, y - 0.5), dn = Math.hypot(x, y + 0.5);
            const dark = up < 0.5 ? up < 0.14 : dn < 0.5 ? dn > 0.14 : x > 0;
            if (dark && r() < 0.85) continue; return [x, y]; } },
      ];
      const T = shapes.map((f) => Array.from({ length: N }, f));
      return { T, p: Array.from({ length: N }, () => ({ sx: (r() - 0.5) * 4, sy: (r() - 0.5) * 3, d: r() * 0.4, s: r() < 0.1 ? 1.8 : 1.1 })), tin: 0 };
    },
    draw(g, s, w, h, t, k, p) {
      clear(g, w, h); add(g);
      const cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.36;
      if (k >= 1) s.tin += 1 / 60; else s.tin = 0;
      const per = 3.2, ph = s.tin / per, i0 = Math.floor(ph) % 4, i1 = (i0 + 1) % 4, m = E.io3(clamp((ph % 1) * 1.8 - 0.8));
      const A = s.T[i0], B = s.T[i1];
      g.fillStyle = C.white;
      s.p.forEach((q, i) => {
        const e = E.io3(stag(k, q.d, 0.4));
        const tx = mix(A[i][0], B[i][0], m), ty = mix(A[i][1], B[i][1], m);
        const wob = 0.012 * Math.sin(t * 2 + i);
        g.globalAlpha = 0.25 + 0.6 * e;
        g.fillRect(cx + mix(q.sx, tx + wob, e) * R, cy + mix(q.sy, ty + wob, e) * R, q.s, q.s);
      });
      g.globalAlpha = 0.9 * k; g.fillStyle = C.red; g.globalCompositeOperation = 'source-over';
      g.font = '600 11px Montserrat, sans-serif'; g.fillText(['CLOUD', 'SPHERE', 'RING', 'BALANCE'][m > 0.5 ? i1 : i0], 14, h - 14);
    },
  },
  {
    id: 'filaments', name: 'Filament burst', group: 'Particles', dur: 1.8,
    ref: 'Board: the radial white burst video and the neuron-star still',
    io: 'In: filaments shoot out of the centre and wave. Out: they pull back in.',
    make(w, h) {
      const r = rng(17);
      return { f: Array.from({ length: 240 }, () => ({ a: r() * TAU, L: 0.55 + r() * 0.45, sd: r() * 100, d: r() * 0.35, red: r() < 0.15 })) };
    },
    draw(g, s, w, h, t, k, p) {
      clear(g, w, h); add(g);
      const cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.46;
      glow(g, cx, cy, R * 0.25, 0.6 * k, '255,255,255');
      g.lineWidth = 0.7;
      for (const q of s.f) {
        const e = E.out3(stag(k, q.d, 0.35)); if (e <= 0) continue;
        const L = q.L * R * e; let x, y;
        g.beginPath(); g.moveTo(cx, cy);
        for (let j = 1; j <= 14; j++) {
          const u = j / 14, a = q.a + (noise2(q.sd, u * 2 + t * 0.35) - 0.5) * 0.9 * u;
          x = cx + Math.cos(a) * L * u; y = cy + Math.sin(a) * L * u; g.lineTo(x, y);
        }
        g.strokeStyle = q.red ? C.red : C.white; g.globalAlpha = 0.35; g.stroke();
        g.globalAlpha = 0.9; g.fillStyle = q.red ? C.hot : C.white; g.fillRect(x - 1.2, y - 1.2, 2.4, 2.4);
      }
    },
  },
  {
    id: 'terrain', name: 'Point terrain', group: 'Particles', dur: 1.8,
    ref: 'Board: the dotted mountain landscape',
    io: 'In: a flat dot field rises into hills. Out: the hills sink back flat.',
    make() { return {}; },
    draw(g, s, w, h, t, k, p) {
      clear(g, w, h); add(g);
      const e = E.io3(k), NX = 90, NZ = 46;
      for (let j = NZ - 1; j >= 0; j--) {
        const z = 0.25 + (j / NZ) * 2.2;
        for (let i = 0; i < NX; i++) {
          const x = (i / (NX - 1) - 0.5) * 3.2;
          let y = fbm2(x * 1.3 + 4, z * 1.3 - t * 0.12, 3);
          y = Math.pow(y, 1.6) * 1.3 * e;
          if (p.on) { const px = (p.x / w - 0.5) * 3, d = Math.hypot(x - px * z, z - 1.2); y += 0.35 * Math.exp(-d * d * 3) * e; }
          const sc = 1 / (z + 0.35), X = w / 2 + x * sc * w * 0.42, Y = h * 0.42 + (0.7 - y) * sc * h * 0.34;
          g.globalAlpha = clamp((1.3 - z / 2.5) * (0.25 + y)) * (0.4 + 0.6 * k);
          g.fillStyle = y > 0.75 ? C.red : C.white;
          const sz = Math.max(0.7, 1.8 * sc);
          g.fillRect(X, Y, sz, sz);
        }
      }
    },
  },
  // ======================================================== fields
  {
    id: 'well', name: 'Gravity well', group: 'Fields', dur: 1.8,
    ref: 'Spacetime pull under the black hole; the base for the gravity type later',
    io: 'In: the grid draws itself, then sags into the well. Out: the whole grid is swallowed by it. Move the pointer to drag the mass.',
    make() { return { mx: 0.5, my: 0.5 }; },
    draw(g, s, w, h, t, k, p) {
      clear(g, w, h);
      const tx = p.on ? p.x / w : 0.5 + Math.sin(t * 0.4) * 0.12, ty = p.on ? p.y / h : 0.5 + Math.cos(t * 0.33) * 0.08;
      s.mx = mix(s.mx, tx, 0.06); s.my = mix(s.my, ty, 0.06);
      const mx = s.mx * w, my = s.my * h, S = Math.min(w, h) * 0.16;
      const draw = k > 0.5 ? 1 : E.out3(k * 2), pull = k > 0.5 ? 1 : 0, swallow = 0;
      const str = S * 1.6 * (k <= 0.5 ? 0 : E.io3((k - 0.5) * 2));
      const warp = (x, y) => { const dx = x - mx, dy = y - my, r = Math.hypot(dx, dy) + 1e-3, f = str * S / (r + S * 0.6); const m = Math.min(f, r * 0.96); return [x - dx / r * m, y - dy / r * m, f / (S * 1.6)]; };
      const N = 26, gap = Math.max(w, h) / N;
      g.lineWidth = 1;
      for (const dir of [0, 1]) for (let i = -2; i <= N + 2; i++) {
        g.beginPath(); let depth = 0;
        const len = (dir ? h : w) * draw;
        for (let u = 0; u <= len; u += 6) {
          const [X, Y, d] = dir ? warp(i * gap, u) : warp(u, i * gap); depth = Math.max(depth, d);
          u === 0 ? g.moveTo(X, Y) : g.lineTo(X, Y);
        }
        g.strokeStyle = depth > 0.5 ? C.red : '#5a5552'; g.globalAlpha = 0.35 + 0.5 * Math.min(1, depth); g.stroke();
      }
      g.globalAlpha = 1; g.fillStyle = '#000'; g.beginPath(); g.arc(mx, my, S * 0.35 * clamp(k * 2 - 1), 0, TAU); g.fill();
      g.strokeStyle = C.hot; g.globalAlpha = 0.7 * clamp(k * 2 - 1); g.stroke();
    },
  },
  {
    id: 'filings', name: 'Magnetic filings', group: 'Fields', dur: 1.6,
    ref: 'Pin 6 (iron dust bending round a magnet), pin 5 (ink pulled to a pole)',
    io: 'In: loose filings snap into the field lines. Out: they spin loose and scatter. The pointer is the second pole.',
    make(w, h) {
      const r = rng(13);
      return { f: Array.from({ length: 2400 }, () => ({ x: r(), y: r(), a: r() * TAU, l: 5 + r() * 9, d: r() * 0.4, red: r() < 0.1 })), px: 0.68, py: 0.5 };
    },
    draw(g, s, w, h, t, k, p) {
      clear(g, w, h);
      s.px = mix(s.px, p.on ? p.x / w : 0.68 + Math.sin(t * 0.5) * 0.05, 0.08); s.py = mix(s.py, p.on ? p.y / h : 0.5 + Math.cos(t * 0.4) * 0.06, 0.08);
      const P = [[w * 0.32, h * 0.5, 1], [s.px * w, s.py * h, -1]];
      g.lineWidth = 1.1; g.lineCap = 'round';
      for (const red of [false, true]) {
        g.beginPath();
        for (const q of s.f) {
          if (q.red !== red) continue;
          const x = q.x * w, y = q.y * h; let bx = 0, by = 0, mag = 0;
          for (const [px, py, c] of P) { const dx = x - px, dy = y - py, r2 = dx * dx + dy * dy + 40, r3 = r2 * Math.sqrt(r2); bx += c * dx / r3; by += c * dy / r3; mag += 1 / r2; }
          const fa = Math.atan2(by, bx), e = E.out3(stag(k, q.d, 0.4));
          const a = mix(q.a + t * 0.3 * (1 - e), fa, e), l = q.l * (0.5 + 0.5 * e) * clamp(0.5 + mag * 9000, 0.5, 1.6);
          g.moveTo(x - Math.cos(a) * l / 2, y - Math.sin(a) * l / 2); g.lineTo(x + Math.cos(a) * l / 2, y + Math.sin(a) * l / 2);
        }
        g.strokeStyle = red ? C.red : '#e8e3df'; g.globalAlpha = red ? 0.85 : 0.55; g.stroke();
      }
      g.globalAlpha = 1;
      for (const [px, py] of P) { glow(g, px, py, 26, 0.5 * k); }
    },
  },
  {
    id: 'flow', name: 'Flow round a sphere', group: 'Fields', dur: 1.8,
    ref: 'Pin 3 (fluid lines bending round a lensed sphere)',
    io: 'In: the current starts and lights the sphere’s edge. Out: the current stops and fades. The pointer stirs the wake.',
    make(w, h) {
      const r = rng(7);
      return { p: Array.from({ length: 1100 }, () => ({ x: r() * w, y: r() * h, l: r() * 200 })), first: true };
    },
    draw(g, s, w, h, t, k, p) {
      if (s.first) { clear(g, w, h); s.first = false; }
      clear(g, w, h, 0.09); add(g);
      const cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.24, U = 2.2 * E.io3(k);
      g.lineWidth = 1;
      g.beginPath();
      for (const q of s.p) {
        const x = q.x - cx, y = q.y - cy, r2 = x * x + y * y, r4 = r2 * r2 + 1e-3, R2 = R * R;
        let u = U * (1 - R2 * (x * x - y * y) / r4), v = -U * 2 * R2 * x * y / r4;
        if (x > 0 && Math.abs(y) < R * 1.4) { const n = noise3(q.x * 0.02, q.y * 0.02, t * 0.6) - 0.5; v += n * U * 2.2 * clamp(x / (R * 3)); }
        if (p.on) { const dx = q.x - p.x, dy = q.y - p.y, d2 = dx * dx + dy * dy + 300; u += -dy / d2 * 120 * k; v += dx / d2 * 120 * k; }
        const nx = q.x + u, ny = q.y + v;
        if (r2 > R2 * 1.02) { g.moveTo(q.x, q.y); g.lineTo(nx, ny); }
        q.x = nx; q.y = ny; q.l--;
        if (q.x > w + 5 || q.l < 0 || r2 < R2 * 0.9 || q.y < -5 || q.y > h + 5) { q.x = -Math.random() * 30; q.y = Math.random() * h; q.l = 150 + Math.random() * 200; }
      }
      g.strokeStyle = C.white; g.globalAlpha = 0.5; g.stroke();
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
      g.fillStyle = '#000'; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.fill();
      g.strokeStyle = `rgba(255,107,74,${0.8 * k})`; g.lineWidth = 1.5; g.beginPath(); g.arc(cx, cy, R, -2.4, -0.7); g.stroke();
      g.strokeStyle = `rgba(255,42,31,${0.5 * k})`; g.beginPath(); g.arc(cx, cy, R, 0.7, 2.4); g.stroke();
    },
  },
  {
    id: 'smoke', name: 'Grain smoke', group: 'Fields', dur: 1.6,
    ref: 'Board: the grainy white smoke video with coordinate tags',
    io: 'In: the grain thickens into smoke ridges and the tags lock on. Out: the ridges thin to static.',
    make(w, h) {
      const bw = Math.max(80, Math.round(w / 2)), bh = Math.max(60, Math.round(h / 2)), c = document.createElement('canvas');
      c.width = bw; c.height = bh;
      return { c, cg: c.getContext('2d'), img: c.getContext('2d').createImageData(bw, bh), bw, bh };
    },
    draw(g, s, w, h, t, k, p) {
      const { bw, bh, img } = s, d = img.data, e = E.io3(k);
      const ox = p.on ? p.x / w * 0.6 : 0, oy = p.on ? p.y / h * 0.6 : 0;
      for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) {
        const u = x / bw * 3 + ox, v = y / bh * 3.4 + oy;
        const n = fbm2(u + t * 0.07 + fbm2(u * 0.7, v * 0.7 - t * 0.05, 2) * 1.4, v - t * 0.04, 3);
        const ridge = Math.pow(1 - Math.abs(n * 2 - 1), 16 - 8 * e);
        const grain = Math.random();
        const val = clamp(ridge * (0.3 + 0.9 * e) * (0.35 + 0.9 * grain) + grain * grain * 0.05) * 255, hot = ridge > 0.7 ? (ridge - 0.7) * 2.2 * e : 0;
        const i = (y * bw + x) * 4; d[i] = val; d[i + 1] = val * (1 - hot); d[i + 2] = val * (1 - hot * 1.1); d[i + 3] = 255;
      }
      s.cg.putImageData(img, 0, 0);
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.imageSmoothingEnabled = true;
      g.drawImage(s.c, 0, 0, w, h);
      // coordinate tags
      g.strokeStyle = 'rgba(255,255,255,.45)'; g.fillStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 0.7; g.font = '500 9px Montserrat, sans-serif';
      for (let i = 0; i < 4; i++) {
        const x = w * (0.2 + 0.6 * noise2(i * 5, t * 0.15)), y = h * (0.2 + 0.6 * noise2(i * 5 + 50, t * 0.15));
        g.globalAlpha = clamp(k * 3 - i * 0.4);
        g.beginPath(); g.moveTo(i % 2 ? 0 : w, y * 0.7); g.lineTo(x, y); g.stroke();
        g.fillText(`(X ${Math.round(x * 2.7)} Y ${Math.round(y * 2.7)})`, x + 6, y - 6);
      }
    },
  },
  {
    id: 'iris', name: 'Ember iris', group: 'Fields', dur: 2,
    ref: 'Board: the iris stills and the eye video; pin 5 (ink pupil)',
    io: 'In: fibres grow out of the pupil. Out: the pupil dilates and swallows them. The pupil follows the pointer.',
    make(w, h) {
      const r = rng(19);
      return { f: Array.from({ length: 900 }, () => ({ a: r() * TAU, l: r(), d: r() * 0.3, c: r() })), ox: 0, oy: 0 };
    },
    draw(g, s, w, h, t, k, p) {
      clear(g, w, h); add(g);
      const R = Math.min(w, h) * 0.42;
      s.ox = mix(s.ox, p.on ? (p.x / w - 0.5) * R * 0.18 : 0, 0.08); s.oy = mix(s.oy, p.on ? (p.y / h - 0.5) * R * 0.18 : 0, 0.08);
      const cx = w / 2 + s.ox, cy = h / 2 + s.oy;
      const rp = R * mix(0.95, 0.3 + 0.03 * Math.sin(t * 1.3), E.out3(k));
      glow(g, cx, cy, R * 1.05, 0.25 * k);
      g.lineWidth = 1.1;
      for (const q of s.f) {
        const e = E.out3(stag(k, q.d, 0.3)); if (e <= 0) continue;
        const len = (R - rp) * (0.35 + 0.65 * noise2(q.a * 4, t * 0.25 + q.l * 3)) * e;
        const a = q.a + (noise2(q.a * 9, t * 0.2) - 0.5) * 0.06;
        g.strokeStyle = q.c < 0.55 ? C.red : q.c < 0.8 ? C.hot : q.c < 0.93 ? C.deep : '#ffd2c4';
        g.globalAlpha = 0.45;
        g.beginPath(); g.moveTo(cx + Math.cos(a) * rp, cy + Math.sin(a) * rp); g.lineTo(cx + Math.cos(a) * (rp + len), cy + Math.sin(a) * (rp + len)); g.stroke();
      }
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
      g.fillStyle = '#000'; g.beginPath(); g.arc(cx, cy, rp, 0, TAU); g.fill();
      g.strokeStyle = 'rgba(255,107,74,.6)'; g.lineWidth = 1; g.stroke();
      g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.arc(cx - rp * 0.35, cy - rp * 0.4, rp * 0.07, 0, TAU); g.fill();
    },
  },
  // ======================================================== HUD
  {
    id: 'orbits', name: 'Orbit diagram', group: 'HUD', dur: 2,
    ref: 'Board: the sacred-geometry atom with formulas, the red-and-white orbital data ring',
    io: 'In: each ring draws itself round, then its nodes light. Out: the rings un-draw in reverse.',
    make(w, h) {
      const r = rng(23);
      return { rings: Array.from({ length: 7 }, (_, i) => ({ r: 0.16 + i * 0.12, sp: (r() - 0.5) * 0.4, dash: r() < 0.4, n: Array.from({ length: 2 + Math.floor(r() * 5) }, () => ({ a: r() * TAU, f: r() < 0.4 })) })) };
    },
    draw(g, s, w, h, t, k, p) {
      clear(g, w, h);
      const cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.5;
      g.lineWidth = 1;
      s.rings.forEach((q, i) => {
        const e = E.io3(stag(k, i * 0.06, 0.4)); if (e <= 0) return;
        const r = q.r * R, a0 = -Math.PI / 2 + t * q.sp * 0.3;
        g.setLineDash(q.dash ? [2, 5] : []); g.strokeStyle = i === 2 ? C.white : 'rgba(255,255,255,.35)'; g.globalAlpha = 1;
        g.lineWidth = i === 2 ? 2 : 1;
        g.beginPath(); g.arc(cx, cy, r, a0, a0 + TAU * e); g.stroke();
        g.setLineDash([]);
        const ne = clamp(e * 2 - 1);
        for (const n of q.n) {
          const a = n.a + t * q.sp, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
          g.globalAlpha = ne;
          g.beginPath(); g.arc(x, y, n.f ? 5 : 3.5, 0, TAU);
          if (n.f) { g.fillStyle = C.red; g.fill(); glow(g, x, y, 14, 0.5 * ne); } else { g.strokeStyle = C.white; g.stroke(); }
        }
      });
      // ticks round the outside
      g.strokeStyle = 'rgba(255,255,255,.5)'; g.globalAlpha = E.out3(k);
      g.beginPath();
      for (let i = 0; i < 120; i++) { const a = i / 120 * TAU - t * 0.02, r0 = R * 0.98, r1 = r0 - (i % 10 ? 4 : 10); g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); g.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); }
      g.stroke();
      g.fillStyle = C.white; g.font = '500 9px Montserrat, sans-serif';
      ['Ω(t) = C(m)', 'Fc = (n − r)/αd', 'r = 1.5 rs', '∫ f(x) dx'].forEach((l, i) => { g.globalAlpha = clamp(k * 3 - 1 - i * 0.3) * 0.8; g.fillText(l, i % 2 ? w - 92 : 12, i < 2 ? 20 : h - 12); });
      g.globalAlpha = 1;
    },
  },
  {
    id: 'tracking', name: 'Tracking boxes', group: 'HUD', dur: 1.6,
    ref: 'Board: the flowers with tracking boxes and numbers, the tagged smoke',
    io: 'In: boxes snap onto the moving points one by one and the path links them. Out: boxes shrink to their points.',
    make(w, h) {
      const r = rng(29);
      return { dust: Array.from({ length: 900 }, () => ({ a: r() * TAU, r: Math.pow(r(), 0.7), s: r() })), T: Array.from({ length: 6 }, (_, i) => ({ sd: i * 13.7, sz: 0.12 + r() * 0.16 })) };
    },
    draw(g, s, w, h, t, k, p) {
      clear(g, w, h); add(g);
      const cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.36;
      // the subject: a soft cloud of ember dust
      for (const q of s.dust) {
        const rr = q.r * R * (1 + 0.08 * Math.sin(t + q.s * 6)), a = q.a + t * 0.05;
        g.globalAlpha = 0.5 * (1 - q.r * 0.6); g.fillStyle = q.s < 0.3 ? C.hot : q.s < 0.8 ? C.deep : C.white;
        g.fillRect(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.9, 1.3, 1.3);
      }
      g.globalCompositeOperation = 'source-over';
      const pts = s.T.map((q) => [cx + (noise2(q.sd, t * 0.18) - 0.5) * R * 2.1, cy + (noise2(q.sd + 40, t * 0.18) - 0.5) * R * 2.1]);
      g.strokeStyle = C.white; g.lineWidth = 1; g.globalAlpha = 0.7 * clamp(k * 2 - 0.6);
      g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
      g.font = '500 9px Montserrat, sans-serif';
      s.T.forEach((q, i) => {
        const e = E.out3(stag(k, i * 0.07, 0.45)), [x, y] = pts[i], bw = q.sz * w * e * (1 + 0.1 * Math.sin(t + i)), bh = bw * 1.2, c = 7;
        g.globalAlpha = Math.min(1, e * 1.5); g.strokeStyle = C.white; g.lineWidth = 1;
        g.beginPath();
        for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const X = x + sx * bw / 2, Y = y + sy * bh / 2; g.moveTo(X - sx * c, Y); g.lineTo(X, Y); g.lineTo(X, Y - sy * c); }
        g.stroke();
        g.globalAlpha = 0.35 * e; g.strokeRect(x - bw / 2, y - bh / 2, bw, bh);
        g.globalAlpha = e; g.fillStyle = i === 2 ? C.red : C.white; g.fillRect(x - 2, y - 2, 4, 4);
        g.fillText((1.5 + noise2(q.sd, t * 0.5)).toFixed(7), x - bw / 2, y - bh / 2 - 4);
        g.fillStyle = C.white; g.fillRect(x + bw / 2 - 16, y + bh / 2 + 4, 16, 3);
      });
      g.globalAlpha = 1;
    },
  },
  {
    id: 'rings', name: 'Ripple rings', group: 'HUD', dur: 1.8,
    ref: 'Board: the spinning chrome ring video and the white wave-ring still',
    io: 'In: rings ripple outward from the centre. Out: they fold back in.',
    make() { return {}; },
    draw(g, s, w, h, t, k, p) {
      clear(g, w, h); add(g);
      const cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.47, N = 44;
      const la = p.on ? Math.atan2(p.y - cy, p.x - cx) : t * 0.6;
      g.lineWidth = 1;
      for (let i = 0; i < N; i++) {
        const e = E.out3(stag(k, (i / N) * 0.4, 0.4)); if (e <= 0) continue;
        const r0 = (0.12 + 0.88 * i / N) * R * e;
        g.beginPath();
        for (let j = 0; j <= 96; j++) {
          const a = j / 96 * TAU, n = noise3(Math.cos(a) * 1.2, Math.sin(a) * 1.2, t * 0.25 + i * 0.035) - 0.5;
          const r = r0 + n * R * 0.22 * (i / N);
          j ? g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r) : g.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
        }
        const lit = 0.5 + 0.5 * Math.cos(i * 0.35 - t * 1.4);
        g.strokeStyle = i % 7 === 3 ? C.red : C.white; g.globalAlpha = (0.08 + 0.35 * lit) * e; g.stroke();
      }
      // one light sweep across the rings
      const gr = g.createLinearGradient(cx + Math.cos(la) * R, cy + Math.sin(la) * R, cx - Math.cos(la) * R, cy - Math.sin(la) * R);
      gr.addColorStop(0, 'rgba(255,255,255,.1)'); gr.addColorStop(0.5, 'rgba(0,0,0,0)');
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = k; g.fillStyle = gr; g.fillRect(0, 0, w, h);
    },
  },
  ];
})();
