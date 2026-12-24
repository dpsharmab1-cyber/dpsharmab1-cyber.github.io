// "What I do": one section, three clean parts. Left, the services (words only).
// Right, the folder of the open service with real work in it, and under it the
// skill set, which stands on its own. Every line comes from the resume.
import { PROJECTS } from './data.js?v=150';

const TOOLS = {
  figma: ['Figma', 'UI screens, wireframes, responsive layouts and clickable prototypes.'],
  photoshop: ['Photoshop', 'Retouching, compositing, social creatives and game art.'],
  illustrator: ['Illustrator', 'Logos, icons, illustration and packaging artwork.'],
  indesign: ['InDesign', 'Textbooks, workbooks, catalogues and multi-page print.'],
  blender: ['Blender 3D', 'Textured 3D models, environments and asset renders.'],
  spine: ['Spine 2D', 'Animated characters and UI elements for learning games.'],
  canva: ['Canva', 'Quick, on-brand templates for social and campaigns.'],
  corel: ['Corel Draw', 'Vector artwork and print-ready files.'],
  wordpress: ['WordPress', 'Sites designed, built and maintained end to end.'],
  woocommerce: ['WooCommerce', 'Product catalogues and online stores on WordPress.'],
  ai: ['AI tools', 'Faster concepts, variations and clean-ups in the workflow.'],
};

// colourful app-style icon per tool (assets/icons3d)
const tic = (k, cls = '') => `<img class="${cls}" src="assets/icons3d/t-${k}.svg?v=132" alt="" width="64" height="64" loading="lazy" decoding="async">`;
const SKILLS = [
  { k: 'ui', name: 'UI / UX Design', line: 'Dashboards · Apps · Prototypes',
    desc: 'User-centred web and app interfaces, built around clear flows and high engagement.',
    does: ['Dashboards and admin panels', 'Mobile app screens', 'Wireframes and clickable prototypes', 'Responsive websites'],
    work: ['oaks-dashboard', 'teacher-app', 'coldtrace', 'ergonxlu', 'web-concepts'] },
  { k: 'brand', name: 'Branding & Packaging', line: 'Identity · Logos · Packs',
    desc: 'Memorable identities and packaging that stay consistent from a business card to the shelf.',
    does: ['Logo and identity systems', 'Packaging and labels', 'Brand kits that teams can follow', 'Promotional kits'],
    work: ['gaurav', 'momma', 'p7', 'ergonxlu'] },
  { k: 'print', name: 'Print & Publishing', line: 'Books · Catalogues · Diagrams',
    desc: 'Textbooks, workbooks, catalogues and learning aids, laid out clean and ready for the press.',
    does: ['Textbooks and workbooks', 'Catalogues and brochures', 'Educational diagrams', 'Print-ready files'],
    work: ['edify-books', 'fibril', 'p7'] },
  { k: 'game', name: 'Game Design & 2D Art', line: 'Game UI · Characters · Motion',
    desc: 'Game screens, asset pipelines, characters and motion for interactive learning games.',
    does: ['Game UI and screens', 'Characters and props', 'Spine 2D animation', 'Asset pipelines'],
    work: ['elixir'] },
  { k: '3d', name: '3D Modeling', line: 'Models · Textures · Renders',
    desc: 'Detailed 3D environments, textured models and renders for games and digital media.',
    does: ['Textured 3D models', 'Game environments', 'Asset renders', 'Rigging-ready models'],
    work: [] },
  { k: 'social', name: 'Social & Campaigns', line: 'Posts · Ads · Launches',
    desc: 'High-volume post and ad creative, planned as a set so every piece still reads at a glance.',
    does: ['Campaign systems', 'Festive and launch posts', 'Social ad creative', 'Event creative'],
    work: ['social'] },
  { k: 'web', name: 'Web, AI & Teams', line: 'WordPress · AI · Leadership',
    desc: 'Websites that ship and stay looked after, AI where it saves real time, and teams that deliver.',
    does: ['WordPress sites', 'WooCommerce stores', 'AI-assisted design workflows', 'Cross-functional leadership'],
    work: ['ergonxlu', 'web-concepts'] },
];

// what sits in each folder: [project, image number], real work only. 3D has no
// project on the site yet, so it holds the glass case instead.
const IN = { ui: [['teacher-app', 0], ['oaks-dashboard', 0], ['coldtrace', 1]], brand: [['momma', 1], ['gaurav', 6], ['momma', 0]], print: [['p7', 4], ['edify-books', 0], ['fibril', 0]],
  game: [['elixir', 1], ['elixir', 10], ['elixir', 6]], '3d': [], social: [['social', 0], ['social', 40], ['social', 80]], web: [['web-concepts', 1], ['ergonxlu', 5], ['web-concepts', 5]] };
const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M12.5 6.5 18 12l-5.5 5.5"/></svg>';
const pad = (n) => String(n).padStart(2, '0');

export function Skills(app) {
  const box = document.getElementById('skills'), fo = document.getElementById('folder'), tb = document.getElementById('toolbox');
  if (!box || !fo || !tb) return;
  const title = (id) => PROJECTS.find((p) => p.id === id)?.title || id;

  const sheet = ([id, n], i) => {
    const im = PROJECTS.find((p) => p.id === id)?.images[n]; if (!im) return '';
    const r = Math.min(1.35, Math.max(0.74, im.w / im.h)), w = r > 0.95 ? 50 : 38;   // wide sheets are wider, all stay inside the folder
    return `<button type="button" class="fd-s" tabindex="-1" data-open="${id}" style="--i:${i};--r:${r.toFixed(2)};--w:${w}%;--x:${(i - 1) * (84 - w) / 2}%"><img src="${im.thumb || im.src}" alt="" loading="lazy" decoding="async"></button>`;
  };
  box.innerHTML = SKILLS.map((s, i) => `
    <article class="wd-row${i ? '' : ' is-open'}" data-k="${s.k}">
      <h3><button class="wd-bar" type="button" id="wd-t-${s.k}" aria-controls="wd-p-${s.k}" aria-expanded="${!i}"><span class="wd-n">${pad(i + 1)}</span><b>${s.name}</b><i class="fold" aria-hidden="true"></i></button></h3>
      <div class="wd-body" role="region" id="wd-p-${s.k}" aria-labelledby="wd-t-${s.k}"${i ? ' inert' : ''}><div class="wd-clip"><div class="wd-in">
        <p class="wd-desc">${s.desc}</p>
        <ul class="wd-does">${s.does.map((d) => `<li>${d}</li>`).join('')}</ul>
        ${s.work.length ? `<div class="wd-work"><span>In the work</span><p>${s.work.map((id) => `<button type="button" data-open="${id}">${title(id)}</button>`).join('')}</p></div>` : ''}
      </div></div></div>
    </article>`).join('');
  fo.innerHTML = SKILLS.map((s, i) => `<div class="wf-i${i ? '' : ' is-open'}" data-k="${s.k}" aria-hidden="true">${IN[s.k].length ? `<div class="fd"><i class="fd-b"></i>${IN[s.k].map(sheet).join('')}<i class="fd-f"><b>${s.name}</b></i></div>` : '<i class="gx fd-case" data-gx="case"></i>'}</div>`).join('');
  tb.innerHTML = `<h3 class="tb-t">Skill <em>set</em></h3><ul class="tb-list">${Object.entries(TOOLS).map(([k, [n, d]]) => `<li title="${d}">${tic(k)}<b>${n}</b></li>`).join('')}</ul>`;

  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rows = [...box.querySelectorAll('.wd-row')], folders = [...fo.children];
  // one service is always open; the sections below are measured again once it has settled
  let settle;
  const show = (k) => {
    rows.forEach((r) => { const on = r.dataset.k === k; r.classList.toggle('is-open', on); r.querySelector('.wd-bar').setAttribute('aria-expanded', on); r.querySelector('.wd-body').inert = !on; });
    folders.forEach((f) => f.classList.toggle('is-open', f.dataset.k === k));
    clearTimeout(settle);
    settle = setTimeout(() => {
      app.lenis?.resize?.(); window.ScrollTrigger?.refresh();
      const y = rows.find((r) => r.dataset.k === k).getBoundingClientRect().top;
      if (y < 90) (app.lenis ? app.lenis.scrollTo(scrollY + y - 110, { duration: 0.9 }) : scrollBy({ top: y - 110 }));
    }, still ? 0 : 720);
  };
  rows.forEach((r) => r.querySelector('.wd-bar').addEventListener('click', () => show(r.dataset.k)));
  // pointing at a project's name lifts its sheet out of the folder
  box.querySelectorAll('.wd-work button').forEach((b) => ['pointerenter', 'pointerleave', 'focus', 'blur'].forEach((ev) => b.addEventListener(ev, () => {
    fo.querySelectorAll('.wf-i.is-open .fd-s').forEach((s) => s.classList.toggle('is-up', s.dataset.open === b.dataset.open && (ev === 'pointerenter' || ev === 'focus')));
  })));
  const open = (e) => {
    const link = e.target.closest('[data-open]');
    if (link) { const i = PROJECTS.findIndex((p) => p.id === link.dataset.open); if (i >= 0) app.cards?.page.open(i, null); }
  };
  box.addEventListener('click', open); fo.addEventListener('click', open);
}
