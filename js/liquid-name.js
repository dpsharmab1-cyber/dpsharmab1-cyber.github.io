// About name hover (Dec 2026): red liquid pours into the letters under the
// pointer. A trail of metaballs follows the pointer and melts together. Their
// edges wobble, drops fall off when it moves fast, and inside the liquid the
// letters turn red and go a little squiggly (an SVG turbulence filter whose
// strength follows the pointer's speed). The white letters underneath stay as
// they are, so it reads as red ink running through the name.

const N = 12;          // trail length
const Q = 3;           // the field is worked out at 1/Q resolution, then scaled up

export function liquidName(h) {
  const pad = 40;
  const cv = document.createElement('canvas');
  cv.className = 'an-liquid'; cv.setAttribute('aria-hidden', 'true');
  h.append(cv);
  const g = cv.getContext('2d'), m = document.createElement('canvas'), mg = m.getContext('2d');

  // the squiggle: turbulence displacing the red layer only
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('width', '0'); svg.setAttribute('height', '0'); svg.setAttribute('aria-hidden', 'true');
  svg.style.position = 'absolute';
  svg.innerHTML = '<filter id="an-squig" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.02 0.05" numOctaves="2" seed="2"/><feDisplacementMap in="SourceGraphic" scale="6" xChannelSelector="R" yChannelSelector="G"/></filter>';
  document.body.append(svg);
  const turb = svg.querySelector('feTurbulence'), disp = svg.querySelector('feDisplacementMap');

  let W = 0, H = 0, words = [], img = null;
  const measure = () => {
    const hr = h.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
    W = Math.ceil(hr.width + pad * 2); H = Math.ceil(hr.height + pad * 2);
    cv.style.cssText = `left:${-pad}px;top:${-pad}px;width:${W}px;height:${H}px`;
    cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0);
    m.width = Math.ceil(W / Q); m.height = Math.ceil(H / Q); img = mg.createImageData(m.width, m.height);
    // each word: its text, font, and where its baseline starts (a zero-size probe sits on it)
    words = [...h.querySelectorAll('.an-l > span')].map((sp) => {
      const cs = getComputedStyle(sp), probe = document.createElement('i');
      probe.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
      sp.prepend(probe);
      const r = probe.getBoundingClientRect(); probe.remove();
      const txt = [...sp.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('');
      return {
        t: cs.textTransform === 'uppercase' ? txt.toUpperCase() : txt,
        font: `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`,
        ls: cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing,
        x: r.left - hr.left + pad, y: r.top - hr.top + pad,
      };
    });
  };

  const tr = Array.from({ length: N }, () => ({ x: 0, y: 0 }));
  const drops = [];
  let px = 0, py = 0, on = false, life = 0, speed = 0, lx = 0, ly = 0, running = false, last = 0, tick = 0;
  const R = () => Math.min(62, Math.max(32, H * 0.12));

  h.addEventListener('pointerenter', (e) => {
    measure();
    const r = h.getBoundingClientRect();
    px = e.clientX - r.left + pad; py = e.clientY - r.top + pad;
    if (life < 0.05) for (const p of tr) { p.x = px; p.y = py; }
    lx = px; ly = py; on = true; start();
  });
  h.addEventListener('pointermove', (e) => { const r = h.getBoundingClientRect(); px = e.clientX - r.left + pad; py = e.clientY - r.top + pad; });
  h.addEventListener('pointerleave', () => { on = false; });
  addEventListener('resize', () => { if (running) measure(); });

  const start = () => { if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); } };
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000), t = now / 1000; last = now;
    life += ((on ? 1 : 0) - life) * (on ? 0.12 : 0.06);
    // the trail: the head chases the pointer, each blob chases the one before
    tr[0].x += (px - tr[0].x) * 0.35; tr[0].y += (py - tr[0].y) * 0.35;
    for (let i = 1; i < N; i++) { tr[i].x += (tr[i - 1].x - tr[i].x) * 0.38; tr[i].y += (tr[i - 1].y - tr[i].y) * 0.38; }
    const v = Math.hypot(tr[0].x - lx, tr[0].y - ly) / Math.max(dt, 0.001); lx = tr[0].x; ly = tr[0].y;
    speed += (v - speed) * 0.15;
    // fast moves shake drops off the trail; they run down and shrink
    if (on && speed > 380 && drops.length < 24 && Math.random() < 0.35) {
      const s = tr[2 + ((Math.random() * (N - 4)) | 0)];
      drops.push({ x: s.x + (Math.random() - 0.5) * 30, y: s.y + (Math.random() - 0.5) * 20, vy: 20 + Math.random() * 40, r: R() * (0.18 + Math.random() * 0.16) });
    }
    for (let i = drops.length - 1; i >= 0; i--) { const d = drops[i]; d.vy += 260 * dt; d.y += d.vy * dt; d.r *= 0.965; if (d.r < 2 || d.y > H) drops.splice(i, 1); }

    // the field, at low resolution: sum of r^2/d^2, with a slow wobble on the edge
    const mw = m.width, mh = m.height, data = img.data, Rr = R() * life;
    const balls = [];
    if (Rr > 1) for (let i = 0; i < N; i++) { const r = Rr * (1 - (i / N) * 0.7); balls.push(tr[i].x / Q, tr[i].y / Q, (r / Q) ** 2); }
    for (const d of drops) balls.push(d.x / Q, d.y / Q, (d.r / Q) ** 2);
    const nb = balls.length / 3;
    for (let y = 0; y < mh; y++) {
      for (let x = 0; x < mw; x++) {
        let f = 0;
        for (let k = 0; k < nb; k++) { const dx = x - balls[k * 3], dy = y - balls[k * 3 + 1]; f += balls[k * 3 + 2] / (dx * dx + dy * dy + 0.5); }
        f *= 1 + 0.16 * Math.sin(x * 0.21 + t * 2.6) * Math.sin(y * 0.27 - t * 2.1);
        const a = f <= 0.93 ? 0 : f >= 1.07 ? 1 : (f - 0.93) / 0.14;
        const o = (y * mw + x) * 4; data[o] = data[o + 1] = data[o + 2] = 255; data[o + 3] = a * a * (3 - 2 * a) * 255;
      }
    }
    mg.putImageData(img, 0, 0);

    // red letters, cut to the liquid
    g.clearRect(0, 0, W, H);
    g.globalCompositeOperation = 'source-over';
    const grd = g.createLinearGradient(0, 0, 0, H); grd.addColorStop(0, '#ff2a1a'); grd.addColorStop(1, '#d40000');
    g.fillStyle = grd;
    for (const w of words) { g.font = w.font; if ('letterSpacing' in g) g.letterSpacing = w.ls; g.textBaseline = 'alphabetic'; g.fillText(w.t, w.x, w.y); }
    g.globalCompositeOperation = 'destination-in'; g.imageSmoothingEnabled = true;
    g.drawImage(m, 0, 0, mw * Q, mh * Q);
    g.globalCompositeOperation = 'source-over';

    // the squiggle follows the speed; the noise boils a few times a second
    if (++tick % 5 === 0) turb.setAttribute('seed', String((tick / 5) % 97));
    disp.setAttribute('scale', (2.5 + Math.min(6, speed * 0.01)).toFixed(1));

    if (!on && life < 0.01 && !drops.length) { g.clearRect(0, 0, W, H); running = false; return; }
    requestAnimationFrame(frame);
  };
}
