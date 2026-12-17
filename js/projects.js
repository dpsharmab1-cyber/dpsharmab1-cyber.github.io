// The ten works as space cards in a corridor, like books on a shelf: the
// middle card faces you, the cards beside it stand nearly edge-on with a red
// spine, opening up toward the ends. Their spacing is
// worked out from the 3D projection, so no two cards ever cover each other
// at rest. Drag, swipe, use the arrows or the arrow keys; click a side card
// to bring it to the middle, click the middle card to open the project.
import Lenis from '../vendor/lenis.mjs';
import { PROJECTS } from './data.js?v=119';
import { CATS } from './categories.js?v=132';

const { gsap, ScrollTrigger, SplitText } = window;
const fine = matchMedia('(pointer: fine)').matches;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
// each category's card art (assets/posters-2028, 800 x 1200): colourful, glossy icon-style illustrations
const POSTER = ['c1-logo-folio', 'c2-social-posters', 'c3-prints-labels', 'c4-user-interface', 'c5-screens-assets'];
// cards drawn with live text are put inline so they use the page's fonts
const INLINE = new Set();
// how far a card turns for an offset a from the middle, like books on a
// shelf: square-on in the middle, 72 degrees just beside it, opening to 22
// degrees at the ends (the old corridor's curve)
const turn = (a) => (a < 0.5 ? 144 * a : Math.max(22, 78 - 11.5 * a));
const pad = (n) => String(n).padStart(2, '0');
const TILT = 4; // the doors lean back a little, as seen from below

export class Cards {
  constructor(app) {
    this.app = app;
    this.sec = document.getElementById('projects');
    this.box = this.sec.querySelector('.cards');
    this.page = new ProjectPage(app, this);
    this.n = CATS.length;
    this.c = this.goal = 0;
    this.vel = 0; this.rise = { v: 0 }; this.hover = -1;
    this.items = CATS.map((p, i) => this.build(p, i));
    // the Tracking boxes asset: four corner brackets lock onto the card in the
    // middle, let go while the corridor moves and snap back when it settles
    this.lock = document.createElement('div'); this.lock.className = 'cards-lock'; this.lock.setAttribute('aria-hidden', 'true');
    this.lock.innerHTML = '<i></i><i></i><i></i><i></i><b class="cl-tag">In focus <span></span></b><b class="cl-go">Click to open</b>';
    this.lockNo = this.lock.querySelector('.cl-tag span'); this.lk = 0;
    this.box.append(this.lock);
    this.count = this.sec.querySelector('.cn-count b');
    const total = this.sec.querySelector('.cn-count i'); if (total) total.textContent = pad(this.n);
    this.sec.querySelectorAll('.cn-arrow').forEach((b) => b.addEventListener('click', () => { this.goal = Math.round(this.goal) + +b.dataset.step; }));
    this.sec.querySelector('.cn-open')?.addEventListener('click', () => this.page.open(this.at(), null, CATS));
    this.size();
    addEventListener('resize', () => this.size());
    this.bind();
    new IntersectionObserver(([e]) => { this.away = !e.isIntersecting; }, { rootMargin: '15% 0px' }).observe(this.box);
    // the cards rise when the corridor comes on screen and drop only once it
    // is fully off screen, so they never vanish while you look at them
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { if (this.rise.v < 1) gsap.to(this.rise, { v: 1, duration: this.rise.v > 0 ? 1.4 : 2.2, ease: 'expo.out', overwrite: true }); }
      else gsap.to(this.rise, { v: 0, duration: 0.3, overwrite: true });
    }, { rootMargin: '0px 0px -10% 0px' }).observe(this.box);
    if (reduced) this.rise.v = 1;
    gsap.ticker.add((t, dt) => this.update(Math.min(0.05, dt / 1000), t));
  }

  build(p, i) {
    const el = document.createElement('div');
    el.className = 'card';
    el.setAttribute('role', 'listitem');
    el.tabIndex = 0;
    el.setAttribute('aria-label', `${p.title}, ${p.kind}. Press Enter to open`);
    const src = `assets/posters-2028/${POSTER[i]}.svg?v=132`;
    // a tall door: the illustration from the card art in a window, the words
    // set as real text so every door lines up the same way
    const tags = [`${p.count} works`, p.meta[0]].map((m) => `<li>${m}</li>`).join('');
    el.innerHTML = `<div class="card-in">
        <div class="door-top"><b>${p.no}</b><span>${p.kind}</span></div>
        <div class="door-art">${INLINE.has(POSTER[i]) ? '' : `<img class="poster" src="${src}" alt="" loading="lazy" decoding="async">`}</div>
        <div class="door-foot"><h4>${p.title}</h4><i class="door-rule"></i><ul>${tags}</ul><span class="door-go" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12h13M12.5 6.5 18 12l-5.5 5.5"/></svg></span></div>
        <i class="card-spine"></i></div>`;
    if (INLINE.has(POSTER[i])) fetch(src).then((r) => r.text()).then((t) => { const a = el.querySelector('.door-art'); a.innerHTML = t; a.querySelector('svg').classList.add('poster'); }).catch(() => {});
    this.box.append(el);
    const it = { p, i, el, last: {} };
    const open = () => { if (!this.dragged) this.page.open(i, null, CATS); };
    el.addEventListener('click', () => {
      if (this.dragged) return;
      const d = this.rel(i);
      if (Math.abs(d) > 0.25) { this.goal = Math.round(this.c + d); return; }
      open();
    });
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
    el.addEventListener('focus', () => { if (Math.abs(this.rel(i)) > 0.25) this.goal = Math.round(this.c + this.rel(i)); });
    el.addEventListener('pointerenter', () => { this.hover = i; if (fine) this.app.cursor?.state('big', Math.abs(this.rel(i)) < 0.25 ? 'OPEN' : 'TURN'); });
    el.addEventListener('pointerleave', () => { this.hover = -1; this.app.cursor?.state(); });
    return it;
  }

  rel(i) { const n = this.n; return ((((i - this.c + n / 2) % n) + n) % n) - n / 2; }
  at() { return ((Math.round(this.goal) % this.n) + this.n) % this.n; }

  // card size from the box, then each side card's distance from the middle,
  // solved from the perspective projection so its near edge never reaches
  // the card before it (plus a gap)
  size() {
    const W = this.box.clientWidth;
    this.W = W;
    this.flow = W < 760;
    this.bw = this.flow ? Math.min(W * 0.66, 262) : Math.max(230, Math.min(W * 0.235, 350));
    this.bh = this.bw * 1.75;
    this.top = Math.round(this.bw * (this.flow ? 0.28 : 0.26));
    const P = (this.P = this.bw * 4.2), h = this.bw / 2, gap = this.bw * (this.flow ? 0.16 : 0.2);
    const pos = [0];
    let edge = h; // right edge of the middle card on screen
    for (let k = 1; k <= 6; k++) {
      const th = (turn(k) * Math.PI) / 180, c = Math.cos(th), s = Math.sin(th);
      const dx = ((edge + gap) * (P + h * s)) / P + h * c;
      pos.push(dx);
      edge = ((dx + h * c) * P) / (P - h * s);
    }
    this.pos = pos;
    this.box.style.setProperty('--box-h', `${Math.round(this.top + this.bh + 110)}px`);
    this.box.style.setProperty('--cw', this.bw + 'px'); this.box.style.setProperty('--ch', this.bh + 'px');
    this.box.style.perspective = P + 'px';
    // the eye sits low, near the foot of the doors, so they rise above you
    this.box.style.perspectiveOrigin = `${W / 2}px ${this.top + this.bh * 0.96}px`;
    for (const it of this.items || []) it.last = {};
  }

  // where a card sits for an offset o from the middle (continuous)
  place(o) {
    const a = Math.abs(o), sg = Math.sign(o) || 0, k = Math.min(5, Math.floor(a)), f = Math.min(a, 6) - k;
    const x = this.pos[k] + (this.pos[k + 1] - this.pos[k]) * f;
    return { x: this.W / 2 + sg * x, ry: -sg * turn(Math.min(a, 6)), z: 0, edge: x };
  }

  bind() {
    let sx = 0, sc = 0, down = false, lx = 0, lt = 0;
    const px = () => this.pos[2] - this.pos[1];
    this.box.addEventListener('pointerdown', (e) => { down = true; this.dragged = false; sx = lx = e.clientX; lt = performance.now(); sc = this.c; this.vel = 0; });
    addEventListener('pointermove', (e) => {
      if (!down) return;
      const dx = e.clientX - sx;
      if (Math.abs(dx) > 6) this.dragged = true;
      if (!this.dragged) return;
      const now = performance.now();
      this.vel = (-(e.clientX - lx) / px()) / Math.max(0.008, (now - lt) / 1000);
      lx = e.clientX; lt = now;
      this.goal = this.c = sc - dx / px();
    });
    addEventListener('pointerup', () => {
      if (!down) return;
      down = false;
      if (this.dragged) this.goal = Math.round(this.c + gsap.utils.clamp(-4, 4, this.vel * 0.2));
      setTimeout(() => { this.dragged = false; }, 0);
    });
    this.sec.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); this.goal = Math.round(this.goal) + 1; }
      if (e.key === 'ArrowLeft') { e.preventDefault(); this.goal = Math.round(this.goal) - 1; }
    });
  }

  update(dt, t) {
    if (this.away) return;
    this.c += (this.goal - this.c) * (1 - Math.exp(-dt * 5.5));
    const rise = this.rise.v;
    const now = this.at();
    if (now !== this.shown && this.count) { this.shown = now; this.count.textContent = pad(now + 1); }
    for (const it of this.items) {
      const o = this.rel(it.i), a = Math.abs(o);
      const g = this.place(o);
      const r = Math.min(1, Math.max(0, rise * 1.5 - a * 0.1));
      const drop = (1 - r) * (1 - r) * 260;
      // a side card you point at turns a little toward you; the middle one lifts
      // eased, so pointing at a card glides instead of snapping
      it.h = (it.h || 0) + ((it.i === this.hover ? 1 : 0) - (it.h || 0)) * (1 - Math.exp(-dt * 7));
      const side = Math.min(1, a * 4);
      const open = 1 - 0.12 * it.h * side;
      const lift = -10 * it.h * (1 - side);
      const ry = g.ry * open + (1 - r) * 24 * (Math.sign(o) || 1);
      // fade out as a card nears the edge of the box
      const room = this.W / 2 + this.bw * 0.85 - g.edge;
      const fade = Math.max(0, Math.min(1, room / (this.bw * 0.5)));
      const L = it.last;
      it.el.style.transform = `translate3d(${(g.x - this.bw / 2).toFixed(1)}px,${(this.top + drop + lift).toFixed(1)}px,${g.z.toFixed(1)}px) rotateX(${TILT}deg) rotateY(${ry.toFixed(2)}deg)`;
      it.el.style.opacity = (r * fade).toFixed(3);
      it.el.style.visibility = r * fade < 0.01 ? 'hidden' : '';
      const z = String(200 - Math.round(a * 10));
      if (L.z !== z) { it.el.style.zIndex = z; L.z = z; }
      const right = o > 0;
      if (L.r !== right) { it.el.classList.toggle('is-right', right); L.r = right; }
      const centre = a < 0.25;
      if (L.c !== centre) { it.el.classList.toggle('is-centre', centre); L.c = centre; }
    }
    this.lockOn(now, dt);
  }

  lockOn(now, dt) {
    const el = this.items[now]?.el; if (!el) return;
    const settled = Math.max(0, 1 - Math.abs(this.goal - this.c) * 6) * (this.rise.v > 0.9 ? 1 : 0);
    this.lk += (settled - this.lk) * (1 - Math.exp(-dt * (settled > this.lk ? 9 : 16)));
    if (reduced) this.lk = settled;
    const b = this.box.getBoundingClientRect(), r = el.getBoundingClientRect(), k = this.lk;
    if (this.lockNo.textContent !== this.items[now].p.no) this.lockNo.textContent = this.items[now].p.no;
    const pad = 14 + (1 - k) * 36, st = this.lock.style;
    st.setProperty('--lx', (r.left - b.left - pad).toFixed(1) + 'px'); st.setProperty('--ly', (r.top - b.top - pad).toFixed(1) + 'px');
    st.setProperty('--lw', (r.width + pad * 2).toFixed(1) + 'px'); st.setProperty('--lh', (r.height + pad * 2).toFixed(1) + 'px');
    st.setProperty('--lk', k.toFixed(3));
  }
}

// ---------------------------------------------------------------------------
// All ten projects as a grid of cards, with filters by discipline. Each card
// opens the same project page as the corridor.
export const TAGS = { 'oaks-dashboard': ['ui'], gaurav: ['brand', 'packaging'], elixir: ['game'], coldtrace: ['ui'], p7: ['brand', 'print'],
  momma: ['packaging', 'brand'], social: ['social'], ergonxlu: ['ui', 'brand'], fibril: ['packaging', 'print'], 'teacher-app': ['ui'],
  'web-concepts': ['ui'], 'edify-books': ['print'] };
const ICON = { ui: 'd-ui', brand: 'd-brand', packaging: 'd-print', print: 'd-print', game: 'd-game', social: 'd-social', web: 'd-web' };
export const FILTERS = [['all', 'All'], ['ui', 'UI / UX'], ['brand', 'Branding'], ['packaging', 'Packaging'], ['print', 'Print'], ['game', 'Game art'], ['social', 'Social']];
const ARROW_R = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M12.5 6.5 18 12l-5.5 5.5"/></svg>';

export class Grid {
  constructor(app, page) {
    const box = document.getElementById('pgrid'), fbox = document.querySelector('.filters');
    if (!box) return;
    box.classList.add('is-all');
    // a gallery: even tiles, the whole cover shown (over a soft blur of
    // itself, so nothing is cropped), a small caption; the details come up
    // over the picture on hover or focus
    box.innerHTML = PROJECTS.map((p, i) => { const src = p.cover.thumb || p.cover.src; return `<article class="pcard" data-tags="${(TAGS[p.id] || []).join(' ')}">
        <div class="pcard-media"><img class="pcard-bg" src="${src}" alt="" loading="lazy" decoding="async" aria-hidden="true"><img class="shot" src="${src}" alt="${p.title}, cover image" loading="lazy" decoding="async"><b class="pcard-no">${p.no}</b>
          <div class="pcard-over"><p class="pcard-desc">${p.desc}</p><ul class="pcard-tags">${p.meta.slice(0, 3).map((m) => `<li>${m}</li>`).join('')}</ul>
          <button class="pcard-open" type="button" data-i="${i}">View project <i>${ARROW_R}</i></button></div></div>
        <div class="pcard-body"><h4 class="pcard-title">${p.title}</h4><p class="pcard-kind">${p.kind}</p></div></article>`; }).join('');
    box.querySelectorAll('.pcard-open').forEach((b) => b.addEventListener('click', () => page.open(+b.dataset.i, null)));
    box.querySelectorAll('.pcard').forEach((c) => {
      c.addEventListener('click', (e) => { if (!e.target.closest('.pcard-open')) c.querySelector('.pcard-open').click(); });
    });
    const count = (k) => PROJECTS.filter((p) => k === 'all' || (TAGS[p.id] || []).includes(k)).length;
    fbox.innerHTML = FILTERS.map(([k, n], i) => `<button class="filter${i ? '' : ' is-on'}" type="button" data-k="${k}" aria-pressed="${!i}">${n} <small>${count(k)}</small></button>`).join('');
    fbox.addEventListener('click', (e) => {
      const b = e.target.closest('.filter'); if (!b) return;
      fbox.querySelectorAll('.filter').forEach((f) => { const on = f === b; f.classList.toggle('is-on', on); f.setAttribute('aria-pressed', on); });
      const k = b.dataset.k, shown = [];
      box.classList.toggle('is-all', k === 'all');
      box.querySelectorAll('.pcard').forEach((c) => { const on = k === 'all' || c.dataset.tags.split(' ').includes(k); c.classList.toggle('is-hidden', !on); if (on) shown.push(c); });
      if (!reduced) gsap.fromTo(shown, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: 'expo.out', stagger: 0.05 });
      ScrollTrigger.refresh();
    });
    if (!reduced) {
      const cards = [...box.children];
      gsap.set(cards, { y: 40, opacity: 0 });
      ScrollTrigger.batch(cards, { start: 'top 90%', once: true, onEnter: (b) => gsap.to(b, { y: 0, opacity: 1, duration: 1.1, ease: 'expo.out', stagger: 0.08 }) });
    }
  }
}

// ---------------------------------------------------------------------------
// The project page: the clicked panel's image flies out to fill the screen,
// the page wipes up under it, then the title rises letter by letter.
class ProjectPage {
  constructor(app, list) {
    this.app = app;
    this.list = list;
    this.el = document.getElementById('project');
    this.scroller = this.el.querySelector('.pj-scroll');
    this.inner = this.el.querySelector('.pj-inner');
    this.lenis = new Lenis({ wrapper: this.scroller, content: this.inner, lerp: 0.085, autoRaf: false });
    gsap.ticker.add((t) => { if (this.open_) this.lenis.raf(t * 1000); });
    this.el.querySelector('.pj-close').addEventListener('click', () => this.close());
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && this.open_) { if (this.zoom?.classList.contains('is-open')) this.zoom.classList.remove('is-open'); else this.close(); } });
    addEventListener('popstate', () => { if (this.open_ && !location.hash.startsWith('#work/')) this.close(true); });
    this.zoom = document.createElement('div');
    this.zoom.className = 'zoom';
    this.zoom.innerHTML = '<img alt="">';
    this.zoom.addEventListener('click', () => this.zoom.classList.remove('is-open'));
    document.body.append(this.zoom);
    const m = /^#work\/([\w-]+)$/.exec(location.hash);
    if (m) {
      const c = CATS.findIndex((p) => p.id === m[1]), i = PROJECTS.findIndex((p) => p.id === m[1]);
      if (c >= 0) app.afterIntro = () => this.open(c, null, CATS);
      else if (i >= 0) app.afterIntro = () => this.open(i, null);
    }
  }

  render(i) {
    const L = this.L, p = L[i], next = L[(i + 1) % L.length];
    const arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M12.5 6.5 18 12l-5.5 5.5"/></svg>';
    let k = 0;
    // every image whole: its box takes the image's own shape
    const fig = (im, alt) => `<figure style="--a:${(im.w / im.h).toFixed(4)}"><img src="${im.thumb || im.src}" data-full="${im.src}" width="${im.w}" height="${im.h}" alt="${alt}, image ${++k}" loading="lazy" decoding="async"></figure>`;
    const block = (t, alt) => {
      const kind = t.small ? 'is-small' : t.cols ? 'is-cols' : 'is-rows';
      const st = t.small ? `--h:${t.small}px` : t.cols ? `--cols:${t.cols}` : `--row:${t.row || 240}px`;
      return `<div class="pj-set ${kind}${t.top ? ' is-top' : ''}" style="${st}">${t.images.map((im) => fig(im, alt)).join('')}</div>`;
    };
    // the categories come in sections; a single project is one section
    const sections = p.sections
      || (p.groups ? p.groups.map((g) => ({ title: g.title, sets: [{ images: g.images, row: 240 }] }))
        : [{ title: '', sets: [{ images: p.liveKind ? p.images : (p.images.length > 1 ? p.images.slice(1) : p.images), row: 260 }] }]);
    const icon = p.icon || ICON[(TAGS[p.id] || ['web'])[0]] || 'd-web';
    const liveBox = p.liveKind === 'proto'
      ? `<section class="pj-live-frame"><div class="pj-device"><iframe src="${p.live}" title="${p.title}, live prototype" loading="lazy"></iframe></div>
         <a class="btn pj-live" href="${p.live}" target="_blank" rel="noopener"><span>OPEN FULL SCREEN</span><i class="go">${arrow}</i></a></section>`
      : p.liveKind === 'site'
        ? `<section class="pj-live-frame"><a class="btn pj-live" href="${p.live}" target="_blank" rel="noopener"><span>VISIT THE LIVE SITE</span><i class="go">${arrow}</i></a></section>`
        : '';
    const others = L.map((c, j) => (j === i ? '' : `<button type="button" class="pj-jump" data-i="${j}"><img src="assets/icons3d/${c.icon || ICON[(TAGS[c.id] || ['web'])[0]] || 'd-web'}.svg?v=132" alt="">${c.title}</button>`)).join('');
    this.inner.innerHTML = `
      <div class="pj-wrap">
        <header class="pj-head">
          <p class="pj-no">${p.no} / ${String(L.length).padStart(2, '0')} · ${p.kind}</p>
          <h2 class="pj-title" id="pj-title"><img class="pj-ic" src="assets/icons3d/${icon}.svg?v=132" alt="">${p.title}</h2>
          <p class="pj-desc">${p.desc}</p>
          <ul class="pj-meta">${p.meta.map((m) => `<li>${m}</li>`).join('')}</ul>
        </header>
        ${liveBox}
        ${sections.map((sec) => `<section class="pj-sec">${sec.title ? `<div class="pj-sec-h"><h3>${sec.title}</h3>${sec.sub ? `<small>${sec.sub}</small>` : ''}${sec.live ? `<a class="pj-sec-live" href="${sec.live}" target="_blank" rel="noopener">Open live ${arrow}</a>` : ''}</div>` : ''}
          ${sec.sets.map((t) => block(t, sec.title || p.title)).join('')}</section>`).join('')}
        <nav class="pj-end" aria-label="More work">
          <a class="pj-next" href="#work/${next.id}"><small>Next</small><b>${next.title}</b><i>${arrow}</i></a>
          <div class="pj-others">${others}</div>
        </nav>
      </div>`;
    this.inner.querySelector('.pj-next').addEventListener('click', (e) => { e.preventDefault(); this.swap((i + 1) % L.length); });
    this.inner.querySelectorAll('.pj-jump').forEach((b) => b.addEventListener('click', () => this.swap(+b.dataset.i)));
    this.inner.querySelectorAll('.pj-set figure').forEach((f) => f.addEventListener('click', () => {
      this.zoom.querySelector('img').src = f.querySelector('img').dataset.full;
      this.zoom.classList.add('is-open');
    }));
    this.reveals();
  }

  // each set fades up, whole, as it scrolls into view
  reveals() {
    this.io?.disconnect();
    if (reduced) return;
    this.io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      this.io.unobserve(e.target);
      gsap.fromTo(e.target, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: 'expo.out' });
    }), { root: this.scroller, threshold: 0.04 });
    this.inner.querySelectorAll('.pj-sec-h, .pj-set, .pj-live-frame, .pj-end').forEach((f) => { f.style.opacity = 0; this.io.observe(f); });
  }

  intro() {
    if (reduced) return gsap.timeline();
    return gsap.timeline().from(this.inner.querySelectorAll('.pj-head > *'), { y: 24, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.07 });
  }

  open(i, face, list = PROJECTS) {
    if (this.open_) { this.L = list; return this.swap(i); }
    this.L = list;
    this.i = i;
    this.open_ = true;
    this.render(i);
    this.lenis.scrollTo(0, { immediate: true });
    this.app.lenis.stop();
    this.el.classList.add('is-open');
    this.el.setAttribute('aria-hidden', 'false');
    try { history.pushState({ work: list[i].id }, '', '#work/' + list[i].id); } catch (e) {}
    const tl = gsap.timeline();
    if (face) {
      // the panel image flies flat and fills the screen
      const r = face.getBoundingClientRect();
      const fly = document.createElement('img');
      fly.className = 'fly';
      fly.src = list[i].cover.src;
      Object.assign(fly.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
      document.body.append(fly);
      tl.to(fly, { left: 0, top: 0, width: innerWidth, height: innerHeight, duration: 1.05, ease: 'expo.inOut' }, 0)
        .to(fly, { opacity: 0.55, duration: 0.5, ease: 'power2.out' }, 0.75)
        .add(() => fly.remove(), 1.35);
    }
    tl.fromTo(this.el, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1, ease: 'expo.inOut' }, face ? 0.25 : 0)
      .add(this.intro(), face ? 0.85 : 0.5);
    setTimeout(() => this.el.querySelector('.pj-close').focus({ preventScroll: true }), 900);
  }

  swap(i) {
    const tl = gsap.timeline();
    tl.to(this.inner, { opacity: 0, y: -40, duration: 0.5, ease: 'power2.in' })
      .add(() => {
        this.i = i;
        this.render(i);
        this.lenis.scrollTo(0, { immediate: true });
        try { history.replaceState({ work: this.L[i].id }, '', '#work/' + this.L[i].id); } catch (e) {}
      })
      .set(this.inner, { opacity: 1, y: 0 })
      .add(() => this.intro());
  }

  close(fromPop) {
    if (!this.open_) return;
    this.open_ = false;
    gsap.to(this.el, {
      clipPath: 'inset(0% 0% 100% 0%)', duration: 0.95, ease: 'expo.inOut',
      onComplete: () => { this.el.classList.remove('is-open'); this.el.setAttribute('aria-hidden', 'true'); this.inner.innerHTML = ''; },
    });
    this.app.lenis.start();
    if (!fromPop && location.hash.startsWith('#work/')) { try { history.pushState(null, '', location.pathname + location.search); } catch (e) {} }
  }
}
