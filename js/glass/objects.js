// Glass Pack objects on a page: a strip of 20 frames per object, so no 3D code has to load.
//   <i class="gx" data-gx="folder" aria-hidden="true"></i>   opens when it comes into view, plays again on hover or tap
const N = 20, COLS = 5, FPS = 26, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const css = `.gx{display:block;aspect-ratio:1;background-repeat:no-repeat;background-size:${COLS * 100}% ${N / COLS * 100}%;pointer-events:auto}`;
export function glassObjects(base, root = document) {
  if (!document.getElementById('gx-css')) { const s = document.createElement('style'); s.id = 'gx-css'; s.textContent = css; document.head.append(s); }
  const show = (el, n) => { el.gxAt = n; el.style.backgroundPosition = `${n % COLS / (COLS - 1) * 100}% ${Math.floor(n / COLS) / (N / COLS - 1) * 100}%`; };
  const run = (el, to) => { clearInterval(el.gxT); el.gxT = setInterval(() => { const n = el.gxAt, d = Math.sign(to - n); if (!d) { clearInterval(el.gxT); el.gxNext?.(); el.gxNext = null; return; } show(el, n + d); }, 1000 / FPS); };
  const again = el => { if (calm || el.gxAt < N - 1) return; el.gxNext = () => run(el, N - 1); run(el, 0); };
  const load = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; load.unobserve(e.target); const el = e.target, im = new Image(); im.onload = () => { el.style.backgroundImage = `url("${im.src}")`; show(el, calm ? N - 1 : 0); el.gxReady = true; open.observe(el); }; im.src = base + el.dataset.gx + '.webp'; }), { rootMargin: '500px' });
  const open = new IntersectionObserver(es => es.forEach(e => { const el = e.target; if (calm) return; if (e.isIntersecting) run(el, N - 1); else if (!e.boundingClientRect.width || e.intersectionRatio === 0) { clearInterval(el.gxT); show(el, 0); } }), { threshold: [0, .45] });
  root.querySelectorAll('.gx:not([data-on])').forEach(el => { el.dataset.on = ''; load.observe(el); const host = el.closest('[data-gx-host]') || el; host.addEventListener('pointerenter', () => el.gxReady && again(el)); });
}
