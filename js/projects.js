// The work: the corridor of disc cases (js/disc-case.js, loaded when it is
// near), and the page a project or collection opens.
import Lenis from '../vendor/lenis.mjs';
import { PROJECTS } from './data.js?v=151';
import { CATS } from './categories.js?v=151';
import { CaseWall } from './case-wall.js?v=151';
import { Lightbox } from './lightbox.js?v=151';

const { gsap } = window;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
// The five collections as glass disc cases. They stay shut until clicked; the
// button under them opens the collection, at the project that is showing.
export class Cards {
  constructor(app) {
    this.page = new ProjectPage(app, this);
    const dv = document.getElementById('dv');
    this.wall = new CaseWall(app, this.page);
    // clicked before the 3D cases have arrived: remember it, js/disc-case.js opens the case as soon as it is built
    const cv = document.getElementById('dvC'), wait = (e) => {
      if (dv.dataset.early === 'done') { cv.removeEventListener('click', wait); cv.removeEventListener('keydown', wait); return; }
      if (e.type === 'click' || e.key === 'Enter' || e.key === ' ') { dv.dataset.early = dv.dataset.early === '1' ? '' : '1'; if (e.key) e.preventDefault(); }
    };
    cv.addEventListener('click', wait); cv.addEventListener('keydown', wait);
    dv.addEventListener('dv:open', (e) => this.page.open(e.detail.i, null, CATS, e.detail.sec));
    dv.addEventListener('dv:hover', (e) => app.cursor?.state(e.detail ? 'big' : '', e.detail));
    new IntersectionObserver((es, io) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); import('./disc-case.js?v=151'); } }, { rootMargin: '1800px' }).observe(dv);
    const early = () => (window.requestIdleCallback || setTimeout)(() => ['vendor/three.module.min.js', 'js/disc-case.js?v=151'].forEach((href) => document.head.append(Object.assign(document.createElement('link'), { rel: 'modulepreload', href }))));
    if (!navigator.connection?.saveData) { if (document.readyState === 'complete') setTimeout(early, 1200); else addEventListener('load', () => setTimeout(early, 1200), { once: true }); }
  }
}

// ---------------------------------------------------------------------------
// What kind of work each project is.
export const TAGS = { 'oaks-dashboard': ['ui'], gaurav: ['brand', 'packaging'], elixir: ['game'], coldtrace: ['ui'], p7: ['brand', 'print'],
  momma: ['packaging', 'brand'], social: ['social'], ergonxlu: ['ui', 'brand'], fibril: ['packaging', 'print'], 'teacher-app': ['ui'],
  websites: ['ui'], 'edify-books': ['print'] };
const ICON = { ui: 'd-ui', brand: 'd-brand', packaging: 'd-print', print: 'd-print', game: 'd-game', social: 'd-social', web: 'd-web' };
export const FILTERS = [['all', 'All'], ['ui', 'UI / UX'], ['brand', 'Branding'], ['packaging', 'Packaging'], ['print', 'Print'], ['game', 'Game art'], ['social', 'Social']];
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
    addEventListener('keydown', (e) => { if (e.key !== 'Escape') return; if (this.lb.isOpen) this.lb.close(); else if (this.open_) this.close(); });
    addEventListener('popstate', () => { if (this.open_ && !location.hash.startsWith('#work/')) this.close(true); });
    // the viewer holds the page behind it still
    this.lb = new Lightbox({ lock: () => { app.lenis.stop(); this.lenis.stop(); }, unlock: () => { this.lenis.start(); if (!this.open_ && !app.cards?.wall.busy) app.lenis.start(); } });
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
    let k = 0; const shots = this.shots = [];
    // every image whole: its box takes the image's own shape
    const fig = (im, alt) => { const name = im.cap || `${alt}, image ${k + 1}`; k++; shots.push({ ...im, cap: im.cap || alt }); return `<figure style="--a:${(im.w / im.h).toFixed(4)}"><img src="${im.thumb || im.src}" data-full="${im.src}" width="${im.w}" height="${im.h}" alt="${name}" loading="lazy" decoding="async">${im.vid && !reduced && !(im.dev && innerWidth < 700) ? `<video data-src="${im.vid}" muted playsinline preload="none" aria-hidden="true"></video>` : ''}</figure>`; };
    const block = (t, alt) => {
      const kind = (t.dev ? 'is-dev ' : '') + (t.small ? 'is-small' : t.cols ? `is-cols c${t.cols}` : 'is-rows');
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
    const others = L.map((c, j) => (j === i ? '' : `<button type="button" class="pj-jump" data-i="${j}">${c.title}</button>`)).join('');
    this.inner.innerHTML = `
      <div class="pj-wrap">
        <header class="pj-head">
          <p class="pj-no">${p.no} / ${String(L.length).padStart(2, '0')} · ${p.kind}</p>
          <h2 class="pj-title" id="pj-title">${p.title}</h2>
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
    this.inner.querySelectorAll('.pj-set figure').forEach((f, n) => f.addEventListener('click', () => this.lb.open(shots, n)));
    this.reveals();
    this.motion();
  }

  // logos that move: each plays once when it comes into view, and again when pointed at
  motion() {
    this.mio?.disconnect();
    const vids = [...this.inner.querySelectorAll('.pj-set video')]; if (!vids.length) return;
    const play = (v) => { if (!v.src) v.src = v.dataset.src; v.currentTime = 0; v.play().then(() => v.classList.add('is-on')).catch(() => {}); };
    this.mio = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.target.loop) { if (!e.isIntersecting) e.target.pause(); else { if (!e.target.src) e.target.src = e.target.dataset.src; e.target.play().then(() => e.target.classList.add('is-on')).catch(() => {}); } return; }      // app and website screens: only while in view
      if (e.isIntersecting) { this.mio.unobserve(e.target); setTimeout(() => play(e.target), 500 + vids.indexOf(e.target) * 90); } }), { root: this.scroller, threshold: 0.4 });
    vids.forEach((v) => { v.loop = !!v.closest('.is-dev'); this.mio.observe(v); v.closest('figure').addEventListener('pointerenter', () => { if (v.ended) play(v); }); });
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

  open(i, face, list = PROJECTS, sec = 0) {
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
    // opened from a project in a disc case: glide down to its section
    if (sec) setTimeout(() => { const s = this.inner.querySelectorAll('.pj-sec')[sec]; if (s && this.open_ && this.i === i) this.lenis.scrollTo(s, { offset: -70, duration: 1.4, immediate: reduced }); }, 900);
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
