// Shared bits for every asset: the Ember colours, easing, seeded random, value noise.
// Plain script (no modules) so the library also opens straight from the file system.
window.L = (() => {
  const C = {
    black: '#000', ink: '#0d0b0c', white: '#ffffff',
    red: '#ff2a1f',      // ember: the accent
    hot: '#ff6b4a',      // ember: the hot edge
    deep: '#b30000',     // ember: shading
    ember: '#7a0000',    // ember: far edge
    glow: 'rgba(255,42,31,',
  };
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const mix = (a, b, t) => a + (b - a) * t;
  const E = {
    lin: (x) => x,
    in2: (x) => x * x,
    in3: (x) => x * x * x,
    out2: (x) => 1 - (1 - x) ** 2,
    out3: (x) => 1 - (1 - x) ** 3,
    io3: (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2),
    expo: (x) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x)),
  };
  // per-item stagger: k is the whole asset's presence, d the item's delay (0..span)
  const stag = (k, d, span = 0.4) => clamp((k - d) / (1 - span));
  const rng = (seed = 1) => () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const P = new Uint8Array(512);
  { const r = rng(1337), p = [...Array(256).keys()]; for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; } for (let i = 0; i < 512; i++) P[i] = p[i & 255]; }
  const f = (t) => t * t * (3 - 2 * t);
  const h2 = (x, y) => P[(P[x & 255] + y) & 255] / 255;
  const h3 = (x, y, z) => P[(P[(P[x & 255] + y) & 255] + z) & 255] / 255;
  const noise2 = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), u = f(x - xi), v = f(y - yi);
    return mix(mix(h2(xi, yi), h2(xi + 1, yi), u), mix(h2(xi, yi + 1), h2(xi + 1, yi + 1), u), v);
  };
  const noise3 = (x, y, z) => {
    const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), u = f(x - xi), v = f(y - yi), w = f(z - zi);
    const a = mix(mix(h3(xi, yi, zi), h3(xi + 1, yi, zi), u), mix(h3(xi, yi + 1, zi), h3(xi + 1, yi + 1, zi), u), v);
    const b = mix(mix(h3(xi, yi, zi + 1), h3(xi + 1, yi, zi + 1), u), mix(h3(xi, yi + 1, zi + 1), h3(xi + 1, yi + 1, zi + 1), u), v);
    return mix(a, b, w);
  };
  const fbm2 = (x, y, o = 3) => { let s = 0, a = 0.5, n = 0; for (let i = 0; i < o; i++) { s += a * noise2(x, y); n += a; x *= 2.03; y *= 2.03; a *= 0.5; } return s / n; };
  // a soft round glow, the one gradient most assets share
  const glow = (g, x, y, r, a = 0.5, col = '255,42,31') => {
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, `rgba(${col},${a})`); gr.addColorStop(1, `rgba(${col},0)`);
    g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
  };
  return { C, clamp, mix, E, stag, rng, noise2, noise3, fbm2, glow, TAU: Math.PI * 2 };
})();
