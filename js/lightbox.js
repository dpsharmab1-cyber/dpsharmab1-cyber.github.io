// One picture large, the rest of its set in a strip below (Dec 2026).
// Arrows, arrow keys, a swipe or the strip move through the set. Very tall
// pages open at a readable width and scroll.
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const IC = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
export const DARK = /art\/(p7\/03|riot\/01)\./;       // white marks on nothing: they need a dark plate

export class Lightbox {
  constructor({ lock, unlock }) {
    this.lock = lock; this.unlock = unlock; this.isOpen = false; this.list = []; this.i = 0;
    const el = this.el = document.createElement('div');
    el.className = 'lb'; el.inert = true; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Image viewer'); el.dataset.lenisPrevent = '';
    el.innerHTML = `<div class="lb-bg"></div><div class="lb-bar"><p><b></b><span></span></p><button type="button" class="lb-b lb-x" aria-label="Close">${IC('M6 6l12 12M18 6 6 18')}</button></div>
      <div class="lb-main"><img alt="" draggable="false"></div>
      <button type="button" class="lb-b lb-prev" aria-label="Previous image">${IC('M15 5l-7 7 7 7')}</button><button type="button" class="lb-b lb-next" aria-label="Next image">${IC('M9 5l7 7-7 7')}</button>
      <div class="lb-strip"></div>`;
    document.body.append(el);
    const $ = (s) => el.querySelector(s);
    this.main = $('.lb-main'); this.img = $('.lb-main img'); this.strip = $('.lb-strip'); this.name = $('.lb-bar b'); this.count = $('.lb-bar span'); this.x = $('.lb-x');
    $('.lb-bg').onclick = this.x.onclick = () => this.close();
    $('.lb-prev').onclick = () => this.go(this.i - 1); $('.lb-next').onclick = () => this.go(this.i + 1);
    this.strip.onclick = (e) => { const b = e.target.closest('button'); if (b) this.go(+b.dataset.k); };
    addEventListener('keydown', (e) => {
      if (!this.isOpen) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); this.go(this.i + (e.key === 'ArrowRight' ? 1 : -1)); }
      if (/^(Page|Home|End|ArrowUp|ArrowDown)/.test(e.key) && !this.main.classList.contains('is-tall')) e.preventDefault();   // the page behind stays put
      if (e.key === 'Tab') {                                // keep the keyboard inside
        const f = [...el.querySelectorAll('button')], a = f[0], z = f.at(-1);
        if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
      }
    });
    el.addEventListener('wheel', (e) => {
      if (e.target.closest('.is-tall')) return;
      e.preventDefault(); if (e.target.closest('.lb-strip')) this.strip.scrollLeft += e.deltaX || e.deltaY;
    }, { passive: false });
    let d = null;
    this.main.addEventListener('pointerdown', (e) => { d = { x: e.clientX, y: e.clientY }; });
    this.main.addEventListener('pointerup', (e) => { const dx = d ? e.clientX - d.x : 0, dy = d ? e.clientY - d.y : 0; d = null; if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) this.go(this.i - Math.sign(dx)); });
    this.main.addEventListener('pointercancel', () => { d = null; });
  }
  open(list, i) {
    this.back = document.activeElement;
    if (list !== this.list) {
      this.list = list;
      this.strip.innerHTML = list.map((im, k) => `<button type="button" data-k="${k}" class="${DARK.test(im.src) ? 'is-dark' : ''}" style="--a:${Math.min(2.2, Math.max(.6, im.w / im.h)).toFixed(3)}" aria-label="Image ${k + 1}, ${im.cap || ''}"><img src="${im.thumb || im.src}" alt="" loading="lazy" decoding="async" draggable="false"></button>`).join('');
    }
    this.el.classList.toggle('is-one', list.length < 2);
    this.isOpen = true; this.el.inert = false; this.el.classList.add('is-open'); document.documentElement.classList.add('lb-on'); this.lock();
    this.go(i, true); this.x.focus({ preventScroll: true });
  }
  go(i, first) {
    const n = this.list.length; i = (i % n + n) % n; const im = this.list[i], dir = i - this.i; this.i = i;
    const tall = im.h / im.w > 2.2;
    this.main.classList.toggle('is-tall', tall); this.main.scrollTop = 0;
    const g = this.img; g.classList.toggle('is-dark', DARK.test(im.src)); g.alt = `${im.cap || ''}, image ${i + 1}`;
    g.width = im.w; g.height = im.h; g.style.setProperty('--a', im.w / im.h); g.style.maxWidth = im.w * 2 + 'px';
    // the small copy shows at once, the full one replaces it when it is ready
    g.src = im.thumb || im.src; const full = new Image(); full.src = im.src; full.decode().catch(() => {}).then(() => { if (this.list[this.i] === im) g.src = im.src; });
    if (!calm) g.animate([{ opacity: 0, transform: first ? 'scale(.96)' : `translateX(${Math.sign(dir) * 40}px)` }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)' });
    this.name.textContent = im.cap || ''; this.count.textContent = `${i + 1} / ${n}`;
    const bs = this.strip.children; for (const b of bs) b.removeAttribute('aria-current');
    const b = bs[i]; b.setAttribute('aria-current', 'true');
    this.strip.scrollTo({ left: b.offsetLeft - (this.strip.clientWidth - b.offsetWidth) / 2, behavior: first || calm ? 'auto' : 'smooth' });
    for (const k of [i + 1, i - 1]) { const o = this.list[(k + n) % n]; if (o) new Image().src = o.src; }
  }
  close() {
    if (!this.isOpen) return;
    this.isOpen = false; this.el.classList.remove('is-open'); this.el.inert = true; document.documentElement.classList.remove('lb-on'); this.unlock(); this.back?.focus?.({ preventScroll: true });
  }
}
