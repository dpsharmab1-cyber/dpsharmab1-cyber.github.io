// The wall of work above the disc cases (Dec 2026). Opening a case grows this
// white space between the heading and the row, edge to edge: the heading leaves
// at the top, the case slides down, and its collection rises out of it.
// Shutting the case puts everything back exactly where it was.
//
// What a case shows:
//   logos            even tiles in three lines
//   posts, prints    every piece whole, in lines that swipe sideways
//   game screens     the same, with a card about each game
//   interfaces       the working prototypes, one at a time
//
// The height and the page's scroll move in one tween, so nothing jumps: every
// frame sets the height, then scrolls so the row sits on its own eased path.
import { CATS } from './categories.js?v=150';
import { DARK } from './lightbox.js?v=150';

const { gsap } = window;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const TOP = 72, GAP = 10;                    // the wall starts under the nav pills
const phone = () => innerWidth < 700;
const IC = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
// [name on the disc case, images it owns, about it, prototype]
const ABOUT = {
  'screens-assets': [
    ['Elements Defense', /game\/elixir/, 'A tower-defence game with five elemental heroes. Characters, battle UI, store banners and icons that stay readable at 32px.'],
    ['Oaks Kidz', /game\/oaks-kidz/, 'Maths mini-games in a sunny desert, for ages 4 to 8: count cacti, coins and sunflowers with a friendly monkey guide.'],
    ['Oaks AR', /game\/oaks-ar/, 'Children place animals and birds on their desk in AR, watch them walk, eat and call, and learn a fact about each one.'],
    ['Oaks Cook', /game\/oaks-cook/, 'A cosy kitchen time-management game: take orders, cook on the stove and serve before the timer runs out.'],
  ],
  'user-interface': [
    ['Oaks Dashboard', /ui\/oaks-dashboard/, 'Turns game play from thousands of students into clear signals for teachers. Click around, it works.', 'live/oaks-dashboard.html'],
    ['Teacher’s app', /ui\/teacher-app/, 'Teachers upload worksheets, follow evaluation and review each student’s score. Click around, it works.', 'live/teacher-app.html'],
    ['ColdTrace', /ui\/coldtrace/, 'Live protection for refrigerated fleets: equipment health, diagnostics and spoilage prevention. Click around, it works.', 'live/coldtrace.html'],
    ['Health Tracking', /ui\/health/, 'Steps, sleep and heart rate from a smart watch, as soft cards you read at a glance. Click around, it works.', 'live/health.html'],
    ['Carbon Footprint', /ui\/carbon/, 'A calm daily tracker for transport, food and energy, with budgets and goals. Click around, it works.', 'live/carbon.html'],
    ['Ergon Xlu', /ui\/ergonxlu/, 'Website design for a premium seating brand: dark editorial pages, products by category and a journal.'],
    ['Web concepts', /ui\/concepts|concepts/, 'Self-initiated homepage studies for brands I admire. Not commissioned, and not their official pages.'],
  ],
};
// every image of a collection, each with the name of the project it belongs to
const listOf = (c) => {
  const about = ABOUT[c.id], out = c.sections.flatMap((s) => s.sets.flatMap((t) => t.images.map((im) => ({ ...im, small: t.small, grid: t.cols === 3 && t.images.length === 9 ? t : null, cap: im.cap || about?.find((a) => a[1].test(im.src))?.[0] || [s.title, s.sub].filter(Boolean).join(' · ') }))));
  return c.id === 'logo-folio' ? out.map((im) => ({ ...im, mark: im.src.includes('logo-grid') ? 'fill' : 'sheet' })) : out;   // the small logos first, then the identity sheets
};

export class CaseWall {
  constructor(app, page) {
    this.app = app; this.page = page;
    this.el = document.getElementById('dvWall'); this.dv = document.getElementById('dv');
    this.s = { h: 0, top: 0 }; this.i = -1; this.near = 0; this.open = false; this.home = null; this.tween = null; this.panes = []; this.lists = [];
    this.dv.addEventListener('dv:toggle', (e) => this.set(e.detail));
    this.dv.addEventListener('dv:rest', () => this.ready());
    this.el.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.matches('.wl-x')) this.dv.dispatchEvent(new Event('dv:shut'));
      else if (b.matches('.wl-go')) this.slide(+b.dataset.d);
      else if (b.matches('.wl-t')) this.pick(+b.dataset.k);
      else if (b.matches('.wl-try')) this.run();
      else if (b.matches('.wl-i')) page.lb.open(this.lists[this.i], +b.dataset.n);
    });
    this.drag();
    let w = innerWidth, t;
    addEventListener('resize', () => {
      if (innerWidth === w) return; w = innerWidth; clearTimeout(t);
      t = setTimeout(() => {
        this.panes = [];
        if (!this.open) { this.i = -1; this.ready(); return; }
        if (this.busy) this.tween.progress(1);
        this.build(this.i); this.s.h = this.full; this.el.style.height = this.full + 'px'; this.settle();
      }, 200);
    });
  }
  get busy() { return !!this.tween; }
  get rail() { return this.el.querySelector('.wl-rail'); }

  set({ i, open }) {
    this.near = i;
    if (open === this.open && (!open || i === this.i)) return;
    if (open) this.build(i);
    this.open = open; this.el.inert = !open; this.el.classList.remove('is-warm');
    if (open) this.show(); else this.hide();
  }
  // Build the wall of the case that is resting in the middle and draw its first
  // pictures once, unseen and one at a time, so the click has nothing to load.
  ready() {
    clearTimeout(this.soon);
    this.soon = setTimeout(async () => {
      if (this.open || this.busy || this.panes[this.near]?.warm) return;
      const i = this.near, still = () => !this.open && !this.busy && this.i === i; this.build(i);
      const pane = this.panes[i], imgs = this.seen().map((b) => b.querySelector('img')).filter(Boolean);
      imgs.forEach((im) => { im.style.visibility = 'hidden'; }); this.el.classList.add('is-warm');
      for (const im of imgs) {
        await im.decode().catch(() => {}); if (!still()) break;
        im.style.visibility = ''; await new Promise((r) => setTimeout(r, 45)); if (!still()) break;
      }
      imgs.forEach((im) => { im.style.visibility = ''; });
      if (still()) { pane.warm = true; this.el.classList.remove('is-warm'); }
    }, 250);
  }

  // ------------------------------------------------------------ the content
  build(i) {
    this.i = i; this.full = Math.round(phone() ? clamp(innerHeight - TOP - 190, 400, 600) : clamp(innerHeight - TOP - 170, 430, 980));
    if (this.panes[i]) { if (this.panes[i].parentNode !== this.el) this.el.replaceChildren(this.panes[i]); this.panes[i].querySelectorAll('img').forEach((im) => { im.style.visibility = ''; }); return; }
    const c = CATS[i], about = ABOUT[c.id], ui = c.id === 'user-interface', pane = this.panes[i] = document.createElement('div');
    this.lists[i] ||= listOf(c);
    pane.className = 'wl wl-' + c.id; pane.style.height = this.full + 'px';
    pane.innerHTML = `<div class="wl-h"><h3>${c.title}</h3><p>${ui ? about[0][2] : c.desc}</p><div class="wl-nav"><button type="button" class="wl-go" data-d="-1" aria-label="Back">${IC('M15 5l-7 7 7 7')}</button><button type="button" class="wl-go" data-d="1" aria-label="More work">${IC('M9 5l7 7-7 7')}</button></div><button type="button" class="wl-x">Close case</button></div>
      ${about ? `<div class="wl-tabs">${about.map((a, k) => `<button type="button" class="wl-t" data-k="${k}" aria-pressed="${!k}"><b>${a[0]}</b>${ui ? '' : `<span>${a[2]}</span>`}</button>`).join('')}</div>` : ''}<div class="wl-body"></div>`;
    this.el.replaceChildren(pane); pane.k = 0;
    if (ui) this.stage(0); else this.lay(this.lists[i], c.id === 'logo-folio' ? 'logos' : '');
  }
  // the pieces in lines that swipe sideways
  lay(items, kind) {
    const body = this.el.querySelector('.wl-body'), all = this.lists[this.i], H = body.clientHeight, W = body.clientWidth;
    const rows = kind === 'pages' ? 1 : kind === 'concepts' ? 2 : kind === 'logos' ? clamp(Math.round(H / 98), 4, 7) : H < 300 ? 2 : 3;
    let rh = (H - GAP * (rows - 1)) / rows, lw = 0;
    if (kind === 'logos') lw = rh * 1.5;                    // small tiles, many at once
    const lines = Array.from({ length: rows }, () => ({ w: 0, h: '' })), put = (l, im) => {
      const a = kind === 'pages' ? .78 : kind === 'logos' ? lw / rh : im.w / im.h; l.w += rh * a + GAP;
      l.h += `<button type="button" class="wl-i${im.mark ? ` is-${im.mark}` : ''}${im.small ? ' is-small' : ''}${DARK.test(im.src) ? ' is-dark' : ''}" style="width:${(rh * a).toFixed(2)}px" data-n="${all.indexOf(im)}"${im.vid ? ` data-v="${im.vid}"` : ''} aria-label="See ${im.cap}, image ${all.indexOf(im) + 1}"><img data-src="${kind === 'pages' ? im.src : im.thumb || im.src}" alt="" decoding="async" draggable="false"></button>`;
    };
    for (let k = 0; k < items.length; k++) {
      const im = items[k];
      if (rows === 3 && im.grid && items[k + 8]?.grid === im.grid) { for (let n = 0; n < 9; n++) put(lines[Math.floor(n / 3)], items[k + n]); k += 8; continue; }   // nine posts planned as one grid stay that grid
      put(lines.reduce((a, b) => (b.w < a.w - 1 ? b : a)), im);
    }
    body.innerHTML = `<div class="wl-rail is-${kind || 'flow'}" style="--rh:${rh.toFixed(2)}px">${lines.map((l) => `<div class="wl-r">${l.h}</div>`).join('')}</div>`;
    this.rail.addEventListener('scroll', () => { this.fill(1.5); this.where(); }, { passive: true });
    this.fill(0); this.where();
  }
  // give the pictures up to `ahead` screens to the right their source
  fill(ahead) {
    const r = this.rail; if (!r) return; const to = r.scrollLeft + r.clientWidth * (1 + ahead) + 40;
    r.querySelectorAll('img[data-src]').forEach((im) => { if (im.parentNode.offsetLeft < to) { im.src = im.dataset.src; im.removeAttribute('data-src'); } });
  }
  seen() { const r = this.rail; return r ? [...r.querySelectorAll('.wl-i')].filter((b) => b.offsetLeft + b.offsetWidth > r.scrollLeft && b.offsetLeft < r.scrollLeft + r.clientWidth) : [...this.el.querySelectorAll('.wl-stage')]; }
  // arrows on or off, and which project's card is lit
  where() {
    const r = this.rail, nav = this.el.querySelector('.wl-nav'); if (!nav) return;
    nav.hidden = !r || r.scrollWidth <= r.clientWidth + 4; if (!r) return;
    nav.children[0].disabled = r.scrollLeft < 4; nav.children[1].disabled = r.scrollLeft + r.clientWidth > r.scrollWidth - 4;
    const c = CATS[this.i]; if (c.id !== 'screens-assets' || this.jump) return;
    const end = nav.children[1].disabled && r.scrollLeft > 4, x = r.scrollLeft + r.clientWidth * .3, about = ABOUT[c.id], list = this.lists[this.i];
    let k = 0; r.firstElementChild.querySelectorAll('.wl-i').forEach((b) => { if (b.offsetLeft <= x) k = about.findIndex((a) => a[1].test(list[+b.dataset.n].src)); });
    this.lit(end ? about.length - 1 : k);
  }
  lit(k) { this.panes[this.i].k = k; this.el.querySelectorAll('.wl-t').forEach((b, n) => b.setAttribute('aria-pressed', n === k)); }
  slide(d) { const r = this.rail; this.spin = 0; r?.scrollBy({ left: d * r.clientWidth * .8, behavior: reduced ? 'auto' : 'smooth' }); }
  // a project's card: its prototype, or its first picture
  pick(k) {
    const a = ABOUT[CATS[this.i].id][k]; this.lit(k); this.dv.dispatchEvent(new CustomEvent('dv:show', { detail: a[0] }));
    if (CATS[this.i].id === 'user-interface') { this.el.querySelector('.wl-h p').textContent = a[2]; this.stage(k); this.settle(); if (!reduced) gsap.fromTo(this.el.querySelector('.wl-body'), { opacity: 0 }, { opacity: 1, duration: .5, clearProps: 'opacity' }); return; }
    const r = this.rail, list = this.lists[this.i], b = Math.min(...[...r.querySelectorAll('.wl-i')].filter((x) => a[1].test(list[+x.dataset.n].src)).map((x) => x.offsetLeft));
    this.spin = 0; clearTimeout(this.jump); this.jump = setTimeout(() => { this.jump = 0; }, 900); r.scrollTo({ left: b - 20, behavior: reduced ? 'auto' : 'smooth' });
  }

  // ------------------------------------------------------------ interfaces
  stage(k) {
    const a = ABOUT['user-interface'][k], mine = this.lists[this.i].filter((im) => im.cap === a[0]), body = this.el.querySelector('.wl-body');
    this.panes[this.i].k = k;
    if (!a[3]) { this.lay(mine, k === 5 ? 'pages' : 'concepts'); return; }
    body.innerHTML = `<div class="wl-stage"><img src="${mine[0].thumb || mine[0].src}" alt="">${phone() ? `<button type="button" class="wl-try">Try the live ${a[0]}</button>` : ''}</div>`; this.where();
  }
  // the prototype itself, once nothing is moving
  run() {
    const box = this.el.querySelector('.wl-stage'), a = ABOUT['user-interface'][this.panes[this.i].k]; if (!box || box.querySelector('iframe')) return;
    const f = document.createElement('iframe'); f.title = a[0] + ', live prototype'; f.src = a[3];
    const need = 480; if (a[3].includes('coldtrace') && box.clientWidth < need) { const z = box.clientWidth / need; f.style.cssText = `width:${need}px;height:${box.clientHeight / z}px;transform:scale(${z})`; }
    f.onload = () => box.classList.add('is-live'); box.querySelector('.wl-try')?.remove(); box.append(f);
  }
  // after the motion: load what comes next
  settle() { this.fill(1.5); this.where(); this.play(); if (this.el.querySelector('.wl-stage') && !phone()) this.run(); }

  // the logos that move: one after another once the case is open, again when pointed at
  play() {
    if (reduced) return;
    const go = (b) => { const v = b.querySelector('video'); v.currentTime = 0; v.play().then(() => v.classList.add('is-on')).catch(() => {}); };
    this.el.querySelectorAll('.wl-i[data-v]').forEach((b, n) => {
      if (!b.querySelector('video')) {
        const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'none'; v.src = b.dataset.v; b.append(v);
        b.addEventListener('pointerenter', () => { if (v.ended) go(b); });
      }
      setTimeout(() => { if (this.open) go(b); }, 200 + n * 110);
    });
  }

  // ------------------------------------------------------------ hold and drag
  drag() {
    let d = null, last = 0, v = 0;
    const roll = (t) => {
      const r = this.rail; if (!this.spin || !r) return; const dt = Math.min(40, t - last); last = t;
      r.scrollLeft -= this.spin * dt; this.spin *= Math.exp(-dt / 380); if (Math.abs(this.spin) > .02) requestAnimationFrame(roll); else this.spin = 0;
    };
    this.el.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse' || e.button || !e.target.closest('.wl-rail')) return; this.spin = 0; d = { x: e.clientX, left: this.rail.scrollLeft, on: false }; v = 0; last = e.timeStamp; });
    addEventListener('pointermove', (e) => {
      if (!d) return; const dx = e.clientX - d.x; if (!d.on && Math.abs(dx) < 6) return;
      if (!d.on) { d.on = true; this.rail.classList.add('is-drag'); d.px = e.clientX; }
      const dt = Math.max(1, e.timeStamp - last); v = v * .6 + (e.clientX - d.px) / dt * .4; last = e.timeStamp; d.px = e.clientX; this.rail.scrollLeft = d.left - dx;
    });
    const up = (e) => {
      if (!d) return; const on = d.on; d = null; this.rail?.classList.remove('is-drag'); if (!on) return;
      this.dragged = performance.now(); if (e.timeStamp - last < 90 && !reduced) { this.spin = clamp(v, -4, 4); last = performance.now(); requestAnimationFrame(roll); }
    };
    addEventListener('pointerup', up); addEventListener('pointercancel', up);
    this.el.addEventListener('click', (e) => { if (performance.now() - (this.dragged || -1e3) < 80) { e.stopPropagation(); e.preventDefault(); } }, true);
  }

  // ------------------------------------------------------------ the motion
  // height and the row's place on screen, together
  move(h, top, time, done) {
    const root = document.documentElement, lenis = this.app.lenis, now = reduced || !time;
    this.tween?.kill(); this.s.top = this.dv.getBoundingClientRect().top;
    root.classList.add('wall-moves'); lenis.stop();
    const put = () => {
      this.el.style.height = Math.round(this.s.h) + 'px';
      const off = this.dv.getBoundingClientRect().top - this.s.top;
      if (Math.abs(off) > .1) lenis.scrollTo(scrollY + off, { immediate: true, force: true });
    };
    const end = () => {
      this.tween = null; root.classList.remove('wall-moves'); lenis.resize();
      if (!this.page.open_ && !this.page.lb.isOpen && !root.classList.contains('menu-open')) lenis.start();
      done?.();
    };
    if (now) { this.s.h = h; this.s.top = top; put(); end(); return; }
    this.tween = gsap.to(this.s, { h, top, duration: time, ease: 'power3.inOut', onUpdate: put, onComplete: () => { put(); end(); } });
  }
  show() {
    if (this.home === null) this.home = this.dv.getBoundingClientRect().top;
    const lap = parseFloat(getComputedStyle(this.dv).marginTop) || 0, head = this.el.querySelectorAll('.wl-h > *, .wl-t'), tiles = this.seen();
    gsap.killTweensOf([...head, ...this.el.querySelectorAll('.wl-i, .wl-stage')]);
    this.move(this.full, TOP + this.full + lap, 1.35, () => this.settle());
    if (reduced) return;
    gsap.fromTo(head, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: .8, delay: .5, ease: 'expo.out', stagger: .04, clearProps: 'transform,opacity' });
    // the pieces on screen start from the case below and fan out to their places
    const mid = innerWidth / 2, at = tiles.map((t) => (mid - t.getBoundingClientRect().left - t.offsetWidth / 2) * .45);
    gsap.fromTo(tiles, { x: (n) => at[n], y: 170, scale: .5, opacity: 0 }, { x: 0, y: 0, scale: 1, opacity: 1, duration: 1.1, delay: .4, ease: 'expo.out', stagger: { amount: .4, from: 'center' }, clearProps: 'transform,opacity' });
  }
  hide() {
    const home = this.home ?? this.dv.getBoundingClientRect().top;
    const items = [...this.el.querySelectorAll('.wl-h > *, .wl-t'), ...this.seen()]; this.spin = 0;
    gsap.killTweensOf([...items, ...this.el.querySelectorAll('.wl-i')]);
    if (!reduced) gsap.to(items, { opacity: 0, y: 60, scale: .9, duration: .5, ease: 'power2.in' });
    this.move(0, home, this.page.open_ ? 0 : 1.1, () => {
      this.home = null; gsap.killTweensOf(items); gsap.set([...items, ...this.el.querySelectorAll('.wl-i')], { clearProps: 'transform,opacity' });
      this.el.querySelector('iframe')?.remove(); this.el.querySelector('.wl-stage')?.classList.remove('is-live');
      if (this.rail) this.rail.scrollLeft = 0;
      if (CATS[this.i]?.id === 'user-interface' && this.panes[this.i]?.k) { this.panes[this.i] = null; }      // starts on the first one again
      this.ready();
    });
  }
}
