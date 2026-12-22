// The Glass Pack on this site: the pointer (js/glass/cursors.js) and the objects
// that open as you reach them (js/glass/objects.js, art in assets/glass).
import { GlassCursor } from './glass/cursors.js?v=142';
import { glassObjects } from './glass/objects.js?v=142';

export const objects = (root) => glassObjects('assets/glass/', root);

export function cursor() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return { state() {} };
  const cur = new GlassCursor({
    style: 'glass', colour: 'red', drag: '#dvC, .wl-rail',
    rules: [['.lb-bg, .lb-x, .pj-close, .wl-x', 'close'], ['.wl-try', 'play', 'Try it'], ['.pj-grid figure, .pj-collage figure, .pj-set figure, .wl-i', 'zoom'], ['.pcard', 'view'], ['.fd-s', 'view']],
  });
  // what the disc cases have under the pointer (js/projects.js passes it on)
  const cv = document.getElementById('dvC'); if (cv) cv.dataset.cursor = '';
  cur.state = (kind, label = '') => {
    if (!cv) return;
    const turn = label === 'TURN'; cv.dataset.cursor = !label ? '' : turn ? 'drag' : label.toLowerCase();
    if (turn) cv.dataset.cursorLabel = 'Turn'; else delete cv.dataset.cursorLabel;
    if (cur.ok) cur.refresh();
  };
  window.glassCursor = cur;
  return cur;
}

// the resume's roles fold (native details); one button opens or closes them all
export function folds(app) {
  const all = document.querySelector('.rs-all'), ds = [...document.querySelectorAll('.rs-roles details')];
  if (!all) return;
  const sync = () => { const on = ds.every((d) => d.open); all.setAttribute('aria-pressed', on); all.textContent = on ? 'Close all' : 'Open all'; clearTimeout(sync.t); sync.t = setTimeout(() => { app.lenis?.resize?.(); window.ScrollTrigger?.refresh(); }, 500); };
  all.addEventListener('click', () => { const on = !ds.every((d) => d.open); ds.forEach((d) => { d.open = on; }); });
  ds.forEach((d) => d.addEventListener('toggle', sync));
}
