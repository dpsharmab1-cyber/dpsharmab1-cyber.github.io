// Portfolio 2027 · Red Planet (v11). A fluid page built from the asset pack
// (assets/theme). GSAP drives the motion, Lenis the scroll. Every reveal
// plays once, so nothing disappears while you read it.
import Lenis from '../vendor/lenis.mjs';
import { Cards, Grid, TAGS, FILTERS } from './projects.js?v=128';
import { Skills } from './skills.js?v=127';
import { BlackHole } from './blackhole.js?v=127';
import { BlackHoleGL } from './blackhole-gl.js?v=127';
import { Cursor } from './cursor.js?v=127';
import { liquidName } from './liquid-name.js?v=127';
import { Aurora } from './aurora.js?v=127';
import { PlanetGL } from './planet-gl.js?v=127';
import { NegSky } from './neg-sky.js?v=127';
import { FooterSky } from './footer-sky.js?v=127';

const { gsap, ScrollTrigger, SplitText } = window;
gsap.registerPlugin(ScrollTrigger, SplitText);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(pointer: fine)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const app = (window.__v8 = {});
const root = document.documentElement;
const V = root.dataset.v || '1';
app.small = () => innerWidth < 960;

// ---------------------------------------------------------------- scroll
const lenis = (app.lenis = new Lenis({ lerp: 0.085, smoothWheel: true, syncTouch: false, anchors: false }));
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((t) => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);
lenis.stop();
const docY = (el) => el.getBoundingClientRect().top + (lenis.animatedScroll || scrollY);
app.docY = docY;

// ---------------------------------------------------------------- the sky
// sparse stars that breathe and drift with the scroll; now and then a slow
// shooting star. One small canvas behind everything; paper covers it.
class Sky {
  constructor(c) {
    this.c = c; this.g = c.getContext('2d'); this.alpha = 0; this.shoot = null; this.next = 4;
    this.mx = 0; this.my = 0; this.ox = 0; this.oy = 0;
    if (fine && !reduced) addEventListener('pointermove', (e) => { this.mx = e.clientX / innerWidth - 0.5; this.my = e.clientY / innerHeight - 0.5; }, { passive: true });
    this.resize(); addEventListener('resize', () => this.resize());
  }
  resize() {
    const dpr = Math.min(1.5, devicePixelRatio || 1);
    this.w = innerWidth; this.h = innerHeight;
    this.c.width = this.w * dpr; this.c.height = this.h * dpr;
    this.g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round((this.w * this.h) / 9000);
    this.s = Array.from({ length: n }, () => ({ x: Math.random() * this.w, y: Math.random() * this.h, r: Math.random() * 0.9 + 0.3, z: Math.random(), p: Math.random() * 6.3, sp: 0.4 + Math.random() * 1.2, warm: Math.random() < 0.18 }));
  }
  frame(t, dt, scroll) {
    const g = this.g, W = this.w, H = this.h;
    const ds = this.last == null ? 0 : scroll - this.last; this.last = scroll;
    g.clearRect(0, 0, W, H);
    if (this.alpha < 0.01) return;
    this.ox += (this.mx * -24 - this.ox) * 0.04; this.oy += (this.my * -16 - this.oy) * 0.04;
    for (const s of this.s) {
      s.y -= ds * (0.04 + s.z * 0.12); s.x += dt * (1 + s.z * 3);
      if (s.y < -4) s.y += H + 8; else if (s.y > H + 4) s.y -= H + 8;
      if (s.x > W + 4) s.x -= W + 8;
      const tw = 0.45 + 0.55 * Math.sin(t * s.sp + s.p) ** 2;
      g.globalAlpha = this.alpha * tw * (0.35 + s.z * 0.65);
      g.fillStyle = s.warm ? '#ff8a80' : '#fff';
      g.beginPath(); g.arc(s.x + this.ox * s.z, s.y + this.oy * s.z, s.r, 0, 6.283); g.fill();
    }
    this.next -= dt;
    if (!this.shoot && this.next <= 0 && !reduced) this.shoot = { x: Math.random() * W * 0.6, y: H * 0.25 + Math.random() * H * 0.4, life: 0, len: 120 + Math.random() * 120 };
    if (this.shoot) {
      const sh = this.shoot; sh.life += dt;
      const k = sh.life / 1.3, x = sh.x + k * 380, y = sh.y - k * 160;
      const tx = x - sh.len, ty = y + sh.len * 0.42;
      const grad = g.createLinearGradient(x, y, tx, ty);
      grad.addColorStop(0, 'rgba(255, 255, 255,.95)'); grad.addColorStop(1, 'rgba(255, 255, 255,0)');
      g.globalAlpha = this.alpha * Math.sin(Math.min(1, k) * Math.PI);
      g.strokeStyle = grad; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y); g.lineTo(tx, ty); g.stroke();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 1.6, 0, 6.283); g.fill();
      if (k >= 1) { this.shoot = null; this.next = 6 + Math.random() * 8; }
    }
    g.globalAlpha = 1;
  }
}
const sky = new Sky($('#sky'));
gsap.ticker.add((t, dt) => sky.frame(t, Math.min(0.05, dt / 1000), lenis.animatedScroll || scrollY));

// ---------------------------------------------------------------- reveals (once)
// every reveal is also swept by a timer: if its trigger is on screen and it has
// not played (fast scroll, hidden tab), it plays, so no text stays half hidden
const pending = new Set();
const once = (trigger, start, play) => {
  const item = { trigger: typeof trigger === 'string' ? $(trigger) : trigger, play };
  const go = () => { if (!pending.has(item)) return; pending.delete(item); play(); };
  pending.add(item);
  ScrollTrigger.create({ trigger, start, once: true, onEnter: go });
  item.go = go;
};
setInterval(() => { for (const it of [...pending]) { const r = it.trigger?.getBoundingClientRect(); if (!it.trigger?.isConnected || (r && r.top < innerHeight * 0.98 && r.bottom > -innerHeight)) it.go(); } }, 700);
function rise(targets, trigger, { stagger = 0.03, duration = 1.25, start = 'top 85%', from = 110 } = {}) {
  if (!targets?.length) return;
  if (reduced) return;
  gsap.set(targets, { yPercent: from, opacity: 0 });
  once(trigger, start, () => gsap.to(targets, { yPercent: 0, opacity: 1, duration, ease: 'expo.out', stagger }));
}
function pops(targets, trigger, { start = 'top 88%', stagger = 0.06 } = {}) {
  if (!targets?.length || reduced) return;
  gsap.set(targets, { y: 34, opacity: 0 });
  once(trigger, start, () => gsap.to(targets, { y: 0, opacity: 1, duration: 1.1, ease: 'expo.out', stagger }));
}
const split = (el, type) => {
  const s = SplitText.create(el, type === 'chars' ? { type: 'chars,lines', mask: 'lines', linesClass: 'split-line', charsClass: 'split-char' }
    : type === 'lines' ? { type: 'lines', mask: 'lines', linesClass: 'split-line' } : { type: 'words', mask: 'words', wordsClass: 'split-word' });
  return type === 'chars' ? s.chars : type === 'lines' ? s.lines : s.words;
};

// ---------------------------------------------------------------- nav
const nav = $('#nav'), mark = $('.nav-mark'), links = $$('[data-nav]', nav);
const secs = ['landing', 'about', 'services', 'work', 'projects', 'resume', 'connect', 'contact', 'footer'].map((id) => document.getElementById(id));
const navMap = { landing: 'landing', about: 'about', services: 'services', work: 'work', projects: 'work', resume: 'resume', connect: 'contact', contact: 'contact', footer: 'contact' };
let secTops = [], paper = [];
const measure = () => {
  secTops = secs.map((el) => ({ el, top: docY(el) }));
  paper = $$('[data-surface="paper"]').map((el) => { const y = docY(el); return [y - 30, y + el.offsetHeight + 20]; });
};
const moveMark = (a) => {
  if (!a || !a.closest('.nav-pill')) { mark.style.opacity = 0; return; }
  mark.style.opacity = 1; mark.style.left = a.offsetLeft + 'px'; mark.style.width = a.offsetWidth + 'px';
};
gsap.ticker.add(() => {
  if (!secTops.length) return;
  const sy = lenis.animatedScroll || scrollY;
  const y = sy + innerHeight * 0.4;
  let cur = secTops[0].el;
  for (const s of secTops) if (y >= s.top) cur = s.el;
  if (cur !== app.navSec) {
    app.navSec = cur;
    const key = navMap[cur.id];
    links.forEach((a) => { const on = a.dataset.nav === key; a.classList.toggle('is-on', on); if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    moveMark(links.find((a) => a.dataset.nav === key));
  }
  const ny = sy + 40;
  const on = paper.some(([a, b]) => ny >= a && ny <= b);
  if (on !== app.onPaper) { app.onPaper = on; nav.classList.toggle('on-paper', on); }
});
let lastY = 0;
// at the top of the page the nav is only the name; Contact and Resume wait for a scroll
root.classList.toggle('at-top', scrollY < 60);
lenis.on('scroll', (l) => {
  const y = l.animatedScroll, d = y - lastY;
  root.classList.toggle('at-top', y < 60);
  if (Math.abs(d) > 8) { nav.classList.toggle('is-tucked', d > 0 && y > innerHeight * 0.8); lastY = y; }
});
const burger = $('.nav-burger'), menu = $('#menu');
const closeMenu = () => { root.classList.remove('menu-open'); burger.setAttribute('aria-expanded', 'false'); menu.setAttribute('aria-hidden', 'true'); lenis.start(); };
burger.addEventListener('click', () => {
  const open = !root.classList.contains('menu-open');
  root.classList.toggle('menu-open', open);
  burger.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-hidden', String(!open));
  if (open) { lenis.stop(); gsap.fromTo('.menu a', { yPercent: 120, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1, ease: 'expo.out', stagger: 0.06, delay: 0.15 }); } else lenis.start();
});
addEventListener('keydown', (e) => { if (e.key === 'Escape' && root.classList.contains('menu-open')) closeMenu(); });
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a || a.matches('.pj-next')) return;
  const t = document.getElementById(a.getAttribute('href').slice(1));
  if (!t) return;
  e.preventDefault();
  if (root.classList.contains('menu-open')) closeMenu();
  lenis.scrollTo(t.id === 'landing' ? 0 : docY(t) - 20, { duration: 1.6, easing: (x) => 1 - Math.pow(1 - x, 4) });
});

// ---------------------------------------------------------------- cursor
// a pocket black hole that pulls in its own dust (js/cursor.js)
app.cursor = new Cursor();

// ---------------------------------------------------------------- the solar system round Saturn
// thin tilted orbits round the ringed world, small planets gliding along
// them; the far half of each orbit passes behind Saturn, the near half in front
class Orbits {
  constructor(svg) {
    this.svg = svg; this.box = svg.parentElement;
    const NS = 'http://www.w3.org/2000/svg';
    const el = (n, a, p = this.svg) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p.append(e); return e; };
    const defs = el('defs', {});
    const grads = { red: ['#ff6a5c', '#e01a00', '#4a0000'], cream: ['#ffffff', '#d6d6d6', '#4a4a4a'], teal: ['#f2f2f2', '#9a9a9a', '#2a2a2a'], slate: ['#d9d9d9', '#777777', '#222222'], ember: ['#ff8a80', '#b00000', '#2a0000'] };
    for (const [k, [a, b, c]] of Object.entries(grads)) {
      const g = el('radialGradient', { id: `orb-${k}`, cx: '35%', cy: '30%', r: '75%' }, defs);
      el('stop', { offset: '0', 'stop-color': a }, g); el('stop', { offset: '.6', 'stop-color': b }, g); el('stop', { offset: '1', 'stop-color': c }, g);
    }
    // the moon's shadow: lit on the side facing Saturn, dark on the far side
    const sh = el('radialGradient', { id: 'orb-shade', cx: '18%', cy: '50%', r: '95%' }, defs);
    el('stop', { offset: '.35', 'stop-color': '#000', 'stop-opacity': '0' }, sh); el('stop', { offset: '1', 'stop-color': '#000', 'stop-opacity': '.85' }, sh);
    this.back = el('g', {}); this.lines = el('g', { class: 'orb-lines' }, this.back);
    this.front = document.createElementNS(NS, 'svg'); this.front.setAttribute('class', 'orbits orbits-front'); this.front.setAttribute('aria-hidden', 'true');
    this.box.append(this.front);
    // rx and ry as shares of the box width; speed in turns per minute
    this.orbits = [
      { r: 0.33, k: 0.26, sp: 1.7, size: 0.011, c: 'teal', a: 0.4 },
      { r: 0.41, k: 0.27, sp: 1.15, size: 0.016, c: 'cream', a: 2.2, ring: true },
      { r: 0.5, k: 0.28, sp: 0.8, size: 0.009, c: 'ember', a: 4.1 },
      { r: 0.6, k: 0.29, sp: 0.55, size: 0.019, c: 'red', a: 1.2 },
      { r: 0.72, k: 0.3, sp: 0.38, size: 0.008, c: 'slate', a: 5.3 },
    ];
    this.tilt = -9;
    for (const o of this.orbits) {
      o.line = el('ellipse', { class: 'orb-line' }, this.lines);
      o.g = el('g', { class: 'orb-planet' });
      if (o.ring) o.ringEl = el('ellipse', { fill: 'none', stroke: 'rgba(255, 255, 255,.55)', 'stroke-width': 1.2 }, o.g);
      o.body = el('circle', { fill: `url(#orb-${o.c})` }, o.g);
      o.shade = el('circle', { fill: 'url(#orb-shade)' }, o.g);
    }
    // the Tracking boxes asset: three moons carry a bracket and a label, a
    // kind of work and how many projects of it there are
    const tagged = Object.values(TAGS).flat(), count = (k) => tagged.filter((t) => t === k).length;
    const name = (k) => FILTERS.find(([f]) => f === k)?.[1] || k;
    this.hud = el('g', { class: 'orb-hud' }, this.front);
    this.head = document.querySelector('.work-head');
    this.hk = reduced ? 1 : 0;
    [[0, 'ui'], [1, 'brand'], [2, 'print']].forEach(([oi, k], j) => {
      const o = this.orbits[oi];
      o.tag = { g: el('g', { class: 'oh' }, this.hud), d: j * 0.18 };
      o.tag.box = el('path', { class: 'oh-box' }, o.tag.g);
      o.tag.lead = el('path', { class: 'oh-lead' }, o.tag.g);
      o.tag.t1 = el('text', { class: 'oh-t1' }, o.tag.g); o.tag.t1.textContent = `${name(k)} · ${String(count(k)).padStart(2, '0')}`;
      o.tag.t2 = el('text', { class: 'oh-t2' }, o.tag.g);
    });
    this.size(); addEventListener('resize', () => this.size());
    new IntersectionObserver(([e]) => { this.on = e.isIntersecting; }, { rootMargin: '10% 0px' }).observe(this.box);
    if (!reduced) ScrollTrigger.create({ trigger: '#work', start: 'top 55%', end: 'bottom 35%', onToggle: (st) => gsap.to(this, { hk: st.isActive ? 1 : 0, duration: st.isActive ? 1.6 : 0.6, ease: st.isActive ? 'power2.out' : 'power2.in', overwrite: true }) });
    if (reduced) this.frame(0); else gsap.ticker.add((t) => this.on && this.frame(t));
  }
  // brackets snap in from wide to tight round the moon; the label sits off to the side
  tag(o, x, y, r, a, near) {
    const T = o.tag, k = Math.min(1, Math.max(0, (this.hk - T.d) / 0.64));
    const e = 1 - (1 - k) ** 3;
    const cl = (v) => Math.min(1, Math.max(0, v)), sx = this.sb.left + x, sy = this.sb.top + y;
    const seen = cl((sx - 60) / 80) * cl((innerWidth - 220 - sx) / 80) * cl((sy - 80) / 60) * (this.hb ? cl((this.hb.top + 30 - sy) / 50) : 1);
    T.g.style.opacity = (e * seen * (near ? 1 : 0.55)).toFixed(3);
    if (e <= 0.001) return;
    const h = r + 7 + (1 - e) * 30, c = Math.min(7, h * 0.5);
    let d = '';
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const X = x + sx * h, Y = y + sy * h; d += `M${(X - sx * c).toFixed(1)} ${Y.toFixed(1)}H${X.toFixed(1)}V${(Y - sy * c).toFixed(1)}`; }
    T.box.setAttribute('d', d);
    // label to the outside of the orbit, so it never crosses Saturn
    const side = x >= this.cx ? 1 : -1, lx = x + side * (h + 26), ly = y - h - 6;
    T.lead.setAttribute('d', `M${(x + side * h).toFixed(1)} ${(y - h).toFixed(1)}L${(lx - side * 4).toFixed(1)} ${ly.toFixed(1)}`);
    for (const t of [T.t1, T.t2]) { t.setAttribute('x', lx.toFixed(1)); t.setAttribute('text-anchor', side > 0 ? 'start' : 'end'); }
    T.t1.setAttribute('y', (ly + 3).toFixed(1)); T.t2.setAttribute('y', (ly + 16).toFixed(1));
    T.t2.textContent = `θ ${(((a * 180) / Math.PI) % 360 + 360) % 360 | 0}°`.padEnd(6) + `  r ${(o.r).toFixed(2)}`;
  }
  size() {
    const W = this.svg.clientWidth || this.box.clientWidth, H = this.svg.clientHeight || this.box.clientHeight;
    this.W = W; this.H = H; this.cx = W / 2; this.cy = H * 0.49;
    for (const s of [this.svg, this.front]) s.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const R = Math.max(W, 520);
    for (const o of this.orbits) {
      o.rx = R * o.r; o.ry = o.rx * o.k; o.pr = Math.max(3, R * o.size);
      Object.entries({ cx: this.cx, cy: this.cy, rx: o.rx, ry: o.ry, transform: `rotate(${this.tilt} ${this.cx} ${this.cy})` }).forEach(([k, v]) => o.line.setAttribute(k, v));
      o.body.setAttribute('r', o.pr); o.shade.setAttribute('r', o.pr);
      if (o.ringEl) { o.ringEl.setAttribute('rx', o.pr * 2.1); o.ringEl.setAttribute('ry', o.pr * 0.55); o.ringEl.setAttribute('transform', 'rotate(-18)'); }
    }
    this.frame(this.t || 0);
  }
  frame(t) {
    this.t = t;
    // where the svg and the title are on screen, so a label hides when its moon is
    // off screen or passing behind the title
    this.sb = this.front.getBoundingClientRect(); this.hb = this.head?.getBoundingClientRect();
    const tr = (this.tilt * Math.PI) / 180, c = Math.cos(tr), s = Math.sin(tr);
    for (const o of this.orbits) {
      const a = o.a + (t / 60) * o.sp * 0.45 * Math.PI * 2;
      const x = Math.cos(a) * o.rx, y = Math.sin(a) * o.ry;
      const px = this.cx + x * c - y * s, py = this.cy + x * s + y * c;
      // nearer = a little bigger and brighter, like a moon swinging round
      const d = (Math.sin(a) + 1) / 2, sc = 0.72 + d * 0.42;
      o.g.setAttribute('transform', `translate(${px.toFixed(1)} ${py.toFixed(1)}) scale(${sc.toFixed(3)})`);
      o.g.style.opacity = (0.55 + d * 0.45).toFixed(2);
      const face = (Math.atan2(py - this.cy, px - this.cx) * 180) / Math.PI;
      o.shade.setAttribute('transform', `rotate(${(face + 180).toFixed(1)})`);
      // near half (sin > 0) in front of Saturn, far half behind it
      const near = Math.sin(a) > 0;
      if (o.near !== near) { (near ? this.front : this.back).append(o.g); o.near = near; if (this.hud) this.front.append(this.hud); }
      if (o.tag) this.tag(o, px, py, o.pr * sc, a, near);
    }
  }
}

// ---------------------------------------------------------------- landing word
// PORTFOLIO set edge to edge: the size is worked out from the real width, and
// near the pointer the letters lift a little, like a slow wave
function fitWord() {
  const w = $('.pf-word');
  if (!w) return;
  // the letters at about half the size that would fill the width, spread out to
  // nearly the full width, so each one stands well apart from the next
  const fit = () => {
    w.style.fontSize = '100px';
    const room = w.parentElement.clientWidth;
    const natural = $$('.pf-c', w).reduce((a, el) => a + el.getBoundingClientRect().width, 0);
    const f = Math.floor((100 * room / natural) * 0.48);
    w.style.fontSize = f + 'px';
    w.style.setProperty('--pfw', Math.round(room * (innerWidth < 700 ? 0.96 : 0.92)) + 'px');
  };
  fit(); addEventListener('resize', fit);
  if (!fine || reduced) return;
  const cs = $$('.pf-c', w).map((el) => ({ el, y: 0 }));
  let px = -1e4, py = -1e4;
  addEventListener('pointermove', (e) => { px = e.clientX; py = e.clientY; }, { passive: true });
  gsap.ticker.add(() => {
    if (scrollY > innerHeight) return;
    for (const c of cs) {
      const r = c.el.getBoundingClientRect(), cx = r.left + r.width / 2;
      const near = Math.abs(py - (r.top + r.height / 2)) < r.height * 1.6 ? Math.exp(-((px - cx) ** 2) / (2 * (r.width * 1.1) ** 2)) : 0;
      c.y += (-near * r.height * 0.07 - c.y) * 0.09;
      c.el.style.translate = `0 ${c.y.toFixed(2)}px`;
    }
  });
}

// About: the name wipes in behind a red bar; under the pointer red liquid
// pours into the letters (see liquid-name.js)
function aboutName() {
  const h = $('#aboutName');
  if (!h) return;
  const ls = $$('.an-l', h);
  if (!reduced) {
    ls.forEach((l) => { const bar = document.createElement('b'); bar.className = 'an-bar'; l.append(bar); });
    gsap.set($$('.an-l > span', h), { opacity: 0 });
    once(h, 'top 85%', () => {
      const tl = gsap.timeline();
      ls.forEach((l, i) => {
        const bar = $('.an-bar', l), txt = $(':scope > span', l), at = i * 0.18;
        tl.fromTo(bar, { scaleX: 0, transformOrigin: '0% 50%' }, { scaleX: 1, duration: 0.55, ease: 'expo.inOut' }, at)
          .set(txt, { opacity: 1 }, at + 0.55)
          .to(bar, { scaleX: 0, transformOrigin: '100% 50%', duration: 0.6, ease: 'expo.inOut' }, at + 0.55);
      });
    });
  }
  if (fine && !reduced) liquidName(h);
}

// ---------------------------------------------------------------- splash
function splash(bh) {
  const el = $('#splash'), hole = $('.sp-hole', el);
  el.style.setProperty('--spR', `${Math.round(bh.R * 2)}px`);
  el.style.setProperty('--spY', `${Math.round(bh.cy)}px`);
  return new Promise((res) => {
    if (bh.gl) {
      // the entrance, like a film opening: stars stream in from past the
      // edges of the screen while space starts to bend, wind into a ring,
      // the ring pulls in to one burning point, a flash, a beat of
      // darkness, and out of it the black hole, far off and spinning fast,
      // comes up to full size
      if (reduced) { bh.dust.gather = 1; bh.mass = 1; bh.ring = 1; bh.dust.land = 1; el.remove(); res(); return; }
      const flash = document.createElement('i'); flash.className = 'sp-flash'; el.append(flash);
      gsap.timeline({ onComplete: () => el.remove() })
        .to(bh.dust, { gather: 1, duration: 2.6, ease: 'power1.inOut' }, 0)
        .to(bh, { mass: 0.16, duration: 2.6, ease: 'power1.in' }, 0)
        .to(bh.dust, { col: 1, duration: 0.95, ease: 'power3.in' }, 2.55)
        .fromTo(flash, { opacity: 0, scale: 0.15 }, { opacity: 1, scale: 1, duration: 0.18, ease: 'power2.out' }, 3.45)
        .to(el, { backgroundColor: '#000', duration: 0.1, ease: 'none' }, 3.52)
        .add(() => { bh.dust.land = 1; bh.mass = 1; bh.ring = 1; bh.far = 1; bh.whirl = 1; }, 3.6)
        .to(flash, { opacity: 0, scale: 2.4, duration: 0.5, ease: 'power2.out' }, 3.63)
        .to(el, { backgroundColor: 'rgba(0,0,0,0)', duration: 1.1, ease: 'power2.in' }, 3.95)
        .to(bh, { far: 0, duration: 3, ease: 'expo.out' }, 3.95)
        .to(bh, { whirl: 0, duration: 3.6, ease: 'power2.out' }, 3.95)
        .add(res, 4.2);
      return;
    }
    // no WebGL: the ring fills, then opens onto the page (no numbers)
    const p = { v: 0 };
    gsap.timeline({ onComplete: () => el.remove() })
      .to(p, { v: 100, duration: 1.5, ease: 'power1.inOut', onUpdate: () => el.style.setProperty('--p', p.v.toFixed(1)) }, 0)
      .to('.sp-hole .sp-ring', { scale: 1.25, opacity: 0, duration: 0.7, ease: 'power3.in' }, 1.65)
      .add(() => { bh.core = true; }, 2.0)
      .to(el, { backgroundColor: 'rgba(0,0,0,0)', duration: 0.5, ease: 'power1.out' }, 2.05)
      .set(hole, { opacity: 0 }, 2.5)
      .add(res, 2.1);
  });
}

// PORTFOLIO comes up like a film title: a thin anamorphic flare opens
// across the word, and the letters resolve out of a blur, tracking in a
// little from wider apart, from the middle outward
function lettersIn() {
  const w = $('.pf-word'), cs = $$('.pf-c'), mid = (cs.length - 1) / 2, W = innerWidth;
  const fl = document.createElement('i'); fl.className = 'pf-flare'; w.append(fl);
  const tl = gsap.timeline({ onComplete: () => fl.remove() });
  tl.fromTo(fl, { scaleX: 0, opacity: 0 }, { scaleX: 1, opacity: 1, duration: 0.9, ease: 'expo.out' }, 0)
    .to(fl, { opacity: 0, duration: 1.4, ease: 'power2.in' }, 0.9);
  cs.forEach((el, i) => {
    const d = i - mid;
    tl.fromTo(el, { x: d * W * 0.035, opacity: 0, scale: 1.25, filter: 'blur(14px)' },
      { x: 0, opacity: 1, scale: 1, filter: 'blur(0px)', duration: 2.6, ease: 'power3.out', clearProps: 'filter,scale' },
      0.25 + Math.abs(d) * 0.09);
  });
  return tl;
}

// ---------------------------------------------------------------- build
async function boot() {
  try { await Promise.all([document.fonts.load('400 100px Anton'), document.fonts.load('600 20px Montserrat'), document.fonts.ready]); } catch (e) {}
  let saturn = $('.saturn');
  // the ray-traced hole; the flat one if this browser can't run WebGL
  let bh;
  try { bh = new BlackHoleGL($('#bh'), $('#bh-dust')); root.classList.add('gl'); }
  catch (e) { root.classList.add('nogl'); const c = $('#bh').cloneNode(); $('#bh').replaceWith(c); $('#bh-dust')?.remove(); bh = new BlackHole(c); }
  app.bh = bh;
  gsap.ticker.add((t) => bh.frame(t));
  if (fine && !reduced) addEventListener('pointermove', (e) => { bh.px = e.clientX / innerWidth - 0.5; bh.py = e.clientY / innerHeight - 0.5; }, { passive: true });
  if (!reduced) {
    gsap.set('.pf-c', { opacity: 0 });
    gsap.set('#landing .h-rest, #nav', { y: 22, opacity: 0 });
  }
  fitWord();
  await splash(bh);

  // the footer emblem: two mantra rings turning against each other round the star
  try {
    $('.mantra').innerHTML = await (await fetch(`assets/v10/mantra.svg?v=${V}`)).text();
    const st = new Image(); st.src = `assets/theme/elements/mantra-star.svg?v=${V}`; st.alt = ''; st.className = 'mantra-star'; $('.mantra').append(st);
    if (!reduced) {
      gsap.to(st, { rotation: -360, duration: 160, ease: 'none', repeat: -1 });
      gsap.to('.mantra .ring-outer', { rotation: 360, svgOrigin: '756 2236', duration: 120, ease: 'none', repeat: -1 });
      gsap.to('.mantra .ring-inner', { rotation: -360, svgOrigin: '756 2236', duration: 90, ease: 'none', repeat: -1 });
    }
  } catch (e) {}
  // the footer sky: long-exposure star trails round the mantra
  try { app.footSky = new FooterSky($('#footer'), { gsap, reduced }); } catch (e) { console.warn('footer sky', e); }

  // The record: the Ember aurora in the black behind the Resume head
  try { if ($('#resume')) app.aurora = new Aurora($('#resume'), { gsap, reduced }); } catch (e) { console.warn('aurora', e); }

  // Contact: space in negative, black stars on the white paper
  try { if ($('#contact')) app.neg = new NegSky($('#contact'), { gsap, reduced }); } catch (e) { console.warn('neg sky', e); }

  // projects: the corridor and the grid
  app.cards = new Cards(app);
  app.grid = new Grid(app, app.cards.page);
  Skills(app);
  if ($('.orbits')) app.orbits = new Orbits($('.orbits'));
  // Selected works: the particle planet (the old picture stays as the backup)
  try { if ($('.system')) { app.planet = new PlanetGL($('.system'), { gsap, reduced }); saturn = [saturn, app.planet.c]; } } catch (e) { console.warn('planet', e); }

  // splits (after layout is final)
  const chars = (sel) => $(sel) && split($(sel), 'chars');
  const words = $$('[data-reveal="words"]').map((el) => [el, split(el, 'words')]);
  const lines = $$('[data-reveal="lines"]').map((el) => [el, split(el, 'lines')]);
  const heads = $$('[data-split]').map((el) => [el, split(el, 'chars')]);

  // the landing, in order: the black hole stretches corner to corner, then the
  // title, the role line, the buttons, then everything else
  const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
  tl.to(sky, { alpha: 1, duration: 2.4, ease: 'power1.out' }, 0);
  if (reduced) { bh.core = true; bh.grow = 1; bh.mass = 1; bh.ring = 1; }
  else {
    tl.to(bh, { grow: 1, duration: 1.9, ease: 'expo.out' }, 0.05)
      .add(lettersIn(), 0.6)
      .to('#landing .h-rest, #nav', { y: 0, opacity: 1, duration: 1.2, stagger: 0.1, clearProps: 'transform' }, 2.6);
    gsap.fromTo(saturn, { y: -6 }, { y: 6, duration: 7, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    gsap.fromTo(saturn, { yPercent: 10, scale: 0.94 }, { yPercent: -6, scale: 1, ease: 'none', scrollTrigger: { trigger: '#work', start: 'top bottom', end: 'bottom top', scrub: true } });
    // scroll: fly into the black hole; About comes out of it
    const zin = gsap.timeline({ scrollTrigger: { trigger: '#landing', start: 'top top', end: '+=90%', pin: true, scrub: 0.6, anticipatePin: 1, onRefresh: () => measure() } });
    zin.to(bh, { zoom: () => (bh.D / bh.R) * 1.35, ease: 'power2.in', duration: 1 }, 0)
      .to('#landing .pf', { scale: 1.25, opacity: 0, filter: 'blur(8px)', ease: 'power2.in', duration: 0.45 }, 0);
    gsap.fromTo('#about .about-grid', { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, ease: 'power2.out', scrollTrigger: { trigger: '#about', start: 'top 95%', end: 'top 35%', scrub: 0.6 } });
  }
  tl.add(() => { root.classList.remove('is-loading'); lenis.start(); measure(); app.afterIntro?.(); }, 0.6);

  aboutName();
  // About: the words light up one by one as you read down
  $$('[data-scrub]').forEach((el) => {
    const w = split(el, 'words');
    if (reduced) return;
    gsap.fromTo(w, { opacity: 0.16 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 45%', scrub: 0.4 } });
  });
  // type, section by section
  heads.forEach(([el, c]) => rise(c, el, { stagger: el.classList.contains('work-title') ? 0.08 : 0.035, duration: 1.3 }));
  words.forEach(([el, w]) => rise(w, el, { stagger: 0.05, from: 100 }));
  lines.forEach(([el, l]) => rise(l, el, { stagger: 0.08, from: 100 }));
  pops($$('.facts li'), '.facts');
  pops($$('.xp-list li'), '.xp-list', { stagger: 0.07 });
  pops($$('.sk-tab'), '.sk-tabs', { stagger: 0.05 });
  pops($$('.sk-stage, .tb-head'), '.sk-stage', { stagger: 0.04 });
  pops($$('.rs-actions, .rs-doc'), '.rs-head', { stagger: 0.12 });
  pops($$('.cn-btn'), '.cn-btn', { start: 'top 95%' });
  pops($$('.contact-card, .contact-form'), '.contact-grid', { start: 'top 75%', stagger: 0.12 });
  pops($$('.foot-grid > *'), '.foot-grid', { start: 'top 95%' });
  if (!reduced) gsap.from('.mantra', { scale: 0.85, opacity: 0, rotation: -20, duration: 2.2, ease: 'expo.out', scrollTrigger: { trigger: '.mantra', start: 'top 85%', once: true } });
  $$('[data-count]').forEach((el) => {
    const end = +el.dataset.count, suf = el.dataset.suffix || '', o = { v: 0 };
    if (reduced) return;
    ScrollTrigger.create({ trigger: el, start: 'top 95%', once: true, onEnter: () => gsap.fromTo(o, { v: 0 }, { v: end, duration: 1.8, delay: 0.9, ease: 'expo.out', onUpdate: () => { el.textContent = Math.round(o.v) + suf; } }) });
  });

  // marquee: an endless, unhurried run that leans on the scroll speed
  const track = $('.mq-track');
  const unit = track.innerHTML, unitW = track.scrollWidth;
  while (track.scrollWidth < track.parentElement.offsetWidth + unitW * 2) track.insertAdjacentHTML('beforeend', unit);
  let mx = -unitW * 0.4, boost = 0;
  lenis.on('scroll', (l) => { boost = Math.min(5, Math.abs(l.velocity) * 0.2); });
  gsap.ticker.add((t, dt) => { if (reduced) return; boost *= 0.94; mx -= (0.7 + boost) * (dt / 16.7); if (mx < -unitW) mx += unitW; track.style.transform = `translate3d(${mx.toFixed(2)}px,0,0)`; });

  measure();
  let rt;
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { ScrollTrigger.refresh(); measure(); }, 120); });
  new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(() => { ScrollTrigger.refresh(); measure(); }, 120); }).observe($('main'));
}

// ---------------------------------------------------------------- contact form (GitHub Pages: the mail app opens, filled in)
(() => {
  const form = $('.contact-form');
  const topics = $$('.topic', form);
  topics.forEach((b) => b.addEventListener('click', () => topics.forEach((t) => { t.classList.toggle('is-on', t === b); t.setAttribute('aria-checked', t === b); })));
  const status = $('.form-status', form);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(form));
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.email || '')) { status.textContent = 'Add your email so I can reply.'; form.email.focus(); return; }
    if (!d.message?.trim()) { status.textContent = 'Add a short message so I know how to help.'; form.message.focus(); return; }
    const topic = $('.topic.is-on', form)?.textContent || '';
    const body = [`Topic: ${topic}`, d.name && `Name: ${d.name}`, `Email: ${d.email}`, d.phone && `Phone: ${d.phone}`, d.company && `Company / link: ${d.company}`, '', d.message].filter(Boolean).join('\n');
    location.href = `mailto:dpsharmab1@gmail.com?subject=${encodeURIComponent(`${topic} — ${d.name || 'Portfolio enquiry'}`)}&body=${encodeURIComponent(body)}`;
    status.textContent = 'Opening your mail app… thank you!';
  });
  const tick = () => { const t = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date()); $$('[data-clock]').forEach((el) => { el.textContent = t; }); };
  tick(); setInterval(tick, 15000);
})();

boot();
