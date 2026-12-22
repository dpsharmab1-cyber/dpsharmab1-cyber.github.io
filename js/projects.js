// The work: the corridor of disc cases (js/disc-case.js, loaded when it is
// near), the grid of all projects, and the page a project or collection opens.
import Lenis from '../vendor/lenis.mjs';
import { PROJECTS } from './data.js?v=119';
import { CATS } from './categories.js?v=132';
import { CaseWall } from './case-wall.js?v=137';
import { Lightbox } from './lightbox.js?v=137';

const { gsap, ScrollTrigger, SplitText } = window;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
// The five collections as glass disc cases. They stay shut until clicked; the
// button under them opens the collection, at the project that is showing.
export class Cards {
  constructor(app) {
    this.page = new ProjectPage(app, this);
    const dv = document.getElementById('dv');
    this.wall = new CaseWall(app, this.page);
    dv.addEventListener('dv:open', (e) => this.page.open(e.detail.i, null, CATS, e.detail.sec));
    dv.addEventListener('dv:hover', (e) => app.cursor?.state(e.detail ? 'big' : '', e.detail));
    new IntersectionObserver((es, io) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); import('./disc-case.js?v=137'); } }, { rootMargin: '900px' }).observe(dv);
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
    const fig = (im, alt) => { shots.push({ ...im, cap: alt }); return `<figure style="--a:${(im.w / im.h).toFixed(4)}"><img src="${im.thumb || im.src}" data-full="${im.src}" width="${im.w}" height="${im.h}" alt="${alt}, image ${++k}" loading="lazy" decoding="async"></figure>`; };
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
    this.inner.querySelectorAll('.pj-set figure').forEach((f, n) => f.addEventListener('click', () => this.lb.open(shots, n)));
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
