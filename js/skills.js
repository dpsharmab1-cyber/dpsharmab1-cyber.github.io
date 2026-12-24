// "What I do": seven folders, one open at a time, each with what I deliver, the tools
// behind it and the projects that show it; under them the toolbox, where a
// tool lights up the disciplines that use it. Every line comes from the
// resume, nothing invented.
import { PROJECTS } from './data.js?v=141';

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
  ai: ['AI design tools', 'Faster concepts, variations and clean-ups in the workflow.'],
};

// colourful app-style icon per tool (assets/icons3d)
const tic = (k, cls = '') => `<img class="${cls}" src="assets/icons3d/t-${k}.svg?v=132" alt="" width="64" height="64" loading="lazy" decoding="async">`;
const SKILLS = [
  { k: 'ui', name: 'UI / UX Design', line: 'Dashboards · Apps · Prototypes',
    desc: 'User-centred web and app interfaces, built around clear flows and high engagement.',
    does: ['Dashboards and admin panels', 'Mobile app screens', 'Wireframes and clickable prototypes', 'Responsive websites'],
    tools: ['figma', 'photoshop', 'wordpress'], work: ['oaks-dashboard', 'teacher-app', 'coldtrace', 'ergonxlu', 'web-concepts'] },
  { k: 'brand', name: 'Branding & Packaging', line: 'Identity · Logos · Packs',
    desc: 'Memorable identities and packaging that stay consistent from a business card to the shelf.',
    does: ['Logo and identity systems', 'Packaging and labels', 'Brand kits that teams can follow', 'Promotional kits'],
    tools: ['illustrator', 'photoshop', 'corel', 'indesign'], work: ['gaurav', 'momma', 'p7', 'ergonxlu'] },
  { k: 'print', name: 'Print & Publishing', line: 'Books · Catalogues · Diagrams',
    desc: 'Textbooks, workbooks, catalogues and learning aids, laid out clean and ready for the press.',
    does: ['Textbooks and workbooks', 'Catalogues and brochures', 'Educational diagrams', 'Print-ready files'],
    tools: ['indesign', 'illustrator', 'photoshop', 'corel'], work: ['edify-books', 'fibril', 'p7'] },
  { k: 'game', name: 'Game Design & 2D Art', line: 'Game UI · Characters · Motion',
    desc: 'Game screens, asset pipelines, characters and motion for interactive learning games.',
    does: ['Game UI and screens', 'Characters and props', 'Spine 2D animation', 'Asset pipelines'],
    tools: ['spine', 'photoshop', 'illustrator'], work: ['elixir'] },
  { k: '3d', name: '3D Modeling', line: 'Models · Textures · Renders',
    desc: 'Detailed 3D environments, textured models and renders for games and digital media.',
    does: ['Textured 3D models', 'Game environments', 'Asset renders', 'Rigging-ready models'],
    tools: ['blender', 'photoshop'], work: [] },
  { k: 'social', name: 'Social & Campaigns', line: 'Posts · Ads · Launches',
    desc: 'High-volume post and ad creative, planned as a set so every piece still reads at a glance.',
    does: ['Campaign systems', 'Festive and launch posts', 'Social ad creative', 'Event creative'],
    tools: ['photoshop', 'illustrator', 'canva', 'ai'], work: ['social'] },
  { k: 'web', name: 'Web, AI & Teams', line: 'WordPress · AI · Leadership',
    desc: 'Websites that ship and stay looked after, AI where it saves real time, and teams that deliver.',
    does: ['WordPress sites', 'WooCommerce stores', 'AI-assisted design workflows', 'Cross-functional leadership'],
    tools: ['wordpress', 'woocommerce', 'ai', 'figma'], work: ['ergonxlu', 'web-concepts'] },
];

// what sits in each folder: [project, image number], real work only. 3D has no
// project on the site yet, so it holds the glass case instead.
const IN = { ui: [['teacher-app', 0], ['oaks-dashboard', 0], ['coldtrace', 1]], brand: [['momma', 1], ['gaurav', 6], ['momma', 0]], print: [['p7', 4], ['edify-books', 0], ['fibril', 0]],
  game: [['elixir', 1], ['elixir', 10], ['elixir', 6]], '3d': [], social: [['social', 0], ['social', 40], ['social', 80]], web: [['web-concepts', 1], ['ergonxlu', 5], ['web-concepts', 5]] };
const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M12.5 6.5 18 12l-5.5 5.5"/></svg>';
const pad = (n) => String(n).padStart(2, '0');

export function Skills(app) {
  const box = document.getElementById('skills'), tb = document.getElementById('toolbox');
  if (!box || !tb) return;
  const title = (id) => PROJECTS.find((p) => p.id === id)?.title || id;

  const sheet = ([id, n], i) => {
    const im = PROJECTS.find((p) => p.id === id)?.images[n]; if (!im) return '';
    const r = Math.min(1.35, Math.max(0.74, im.w / im.h)), w = r > 0.95 ? 50 : 38;   // wide sheets are wider, all stay inside the folder
    return `<button type="button" class="fd-s" tabindex="-1" data-open="${id}" style="--i:${i};--r:${r.toFixed(2)};--w:${w}%;--x:${(i - 1) * (84 - w) / 2}%"><img src="${im.thumb || im.src}" alt="" loading="lazy" decoding="async"></button>`;
  };
  box.innerHTML = SKILLS.map((s, i) => `
    <article class="wd-row${i ? '' : ' is-open'}" data-k="${s.k}">
      <h3><button class="wd-bar" type="button" id="wd-t-${s.k}" aria-controls="wd-p-${s.k}" aria-expanded="${!i}"><span class="wd-n">${pad(i + 1)}</span><b>${s.name}</b><span class="wd-line">${s.line}</span><i class="fold" aria-hidden="true"></i></button></h3>
      <div class="wd-body" role="region" id="wd-p-${s.k}" aria-labelledby="wd-t-${s.k}"${i ? ' inert' : ''}><div class="wd-clip"><div class="wd-in">
        <div class="wd-text">
          <p class="wd-desc">${s.desc}</p>
          <ul class="wd-does">${s.does.map((d) => `<li>${d}</li>`).join('')}</ul>
          <div class="wd-tools"><span>Made with</span><p>${s.tools.map((t) => `<button type="button" data-tool="${t}">${TOOLS[t][0]}</button>`).join('')}</p></div>
          ${s.work.length ? `<div class="wd-work"><span>In the work</span><p>${s.work.map((id) => `<button type="button" data-open="${id}">${title(id)}</button>`).join('')}</p></div>` : ''}
        </div>
        ${IN[s.k].length ? `<div class="fd" aria-hidden="true"><i class="fd-b"></i>${IN[s.k].map(sheet).join('')}<i class="fd-f"><b>${s.name}</b></i></div>` : '<i class="gx fd-case" data-gx="case" aria-hidden="true"></i>'}
      </div></div></div>
    </article>`).join('');

  tb.innerHTML = `
    <div class="tb-head"><h3 class="t-anton">Skill <em>set</em></h3><p class="tb-note" aria-live="polite">Pick a tool to see where I use it.</p><p class="tb-swipe" aria-hidden="true">Swipe <i></i></p></div>
    <ul class="tb-grid">${Object.entries(TOOLS).map(([k, [n, d]]) => `
      <li><button class="tb-tool" type="button" data-tool="${k}" aria-pressed="false"><i class="tb-art" aria-hidden="true">${tic(k)}</i><b>${n}</b><span>${d}</span></button></li>`).join('')}
    </ul>`;

  new IntersectionObserver(([e]) => tb.classList.toggle('in-view', e.isIntersecting), { rootMargin: '0px 0px -10% 0px' }).observe(tb);
  // the cards flip up into place, one after another, the first time they show
  const { gsap } = window, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lis = [...tb.querySelectorAll('.tb-grid li')];
  if (!still && gsap) {
    gsap.set(lis, { rotateX: -75, y: 40, opacity: 0, transformOrigin: '50% 100%' });
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      gsap.to(lis, { rotateX: 0, y: 0, opacity: 1, duration: 1.1, ease: 'expo.out', stagger: { each: 0.06, grid: 'auto', from: 'start' }, clearProps: 'transform' });
    }, { rootMargin: '0px 0px -12% 0px' });
    io.observe(tb.querySelector('.tb-grid'));
    setTimeout(() => { if (lis[0] && +getComputedStyle(lis[0]).opacity === 0 && tb.getBoundingClientRect().top < innerHeight) gsap.set(lis, { clearProps: 'all' }); }, 6000);
  }
  // a card you point at gets a soft red light under the pointer (no tilt: it
  // kept the card's box moving, so it was hard to land on)
  if (!still && matchMedia('(pointer: fine)').matches) {
    tb.querySelectorAll('.tb-tool').forEach((b) => {
      b.addEventListener('pointermove', (e) => {
        const r = b.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        b.style.setProperty('--lx', `${(x * 100).toFixed(1)}%`); b.style.setProperty('--ly', `${(y * 100).toFixed(1)}%`);
      });
    });
  }
  const rows = [...box.querySelectorAll('.wd-row')];
  const note = tb.querySelector('.tb-note'), tiles = [...tb.querySelectorAll('.tb-tool')];
  // one folder is always open; the sections below are measured again once it has settled
  let settle;
  const show = (k, follow) => {
    rows.forEach((r) => { const on = r.dataset.k === k; r.classList.toggle('is-open', on); r.querySelector('.wd-bar').setAttribute('aria-expanded', on); r.querySelector('.wd-body').inert = !on; });
    clearTimeout(settle);
    settle = setTimeout(() => {
      app.lenis?.resize?.(); window.ScrollTrigger?.refresh();
      const y = rows.find((r) => r.dataset.k === k).getBoundingClientRect().top;
      if (follow && y < 90) (app.lenis ? app.lenis.scrollTo(scrollY + y - 110, { duration: 0.9 }) : scrollBy({ top: y - 110 }));
    }, still ? 0 : 720);
  };
  rows.forEach((r) => r.querySelector('.wd-bar').addEventListener('click', () => show(r.dataset.k, true)));
  // pointing at a project's name lifts its sheet out of the folder
  box.querySelectorAll('.wd-work button').forEach((b) => ['pointerenter', 'pointerleave', 'focus', 'blur'].forEach((ev) => b.addEventListener(ev, () => {
    b.closest('.wd-in').querySelectorAll('.fd-s').forEach((s) => s.classList.toggle('is-up', s.dataset.open === b.dataset.open && (ev === 'pointerenter' || ev === 'focus')));
  })));

  // a tool lights up every discipline that uses it
  let picked = null;
  const pick = (k) => {
    picked = picked === k ? null : k;
    tiles.forEach((b) => { const on = b.dataset.tool === picked; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); });
    const uses = picked ? SKILLS.filter((s) => s.tools.includes(picked)) : [];
    rows.forEach((r) => r.classList.toggle('is-uses', uses.some((s) => s.k === r.dataset.k)));
    box.querySelectorAll('.wd-tools button').forEach((b) => b.classList.toggle('is-on', b.dataset.tool === picked));
    note.textContent = picked ? `${TOOLS[picked][0]} · used in ${uses.map((s) => s.name).join(', ')}` : 'Pick a tool to see where I use it.';
    if (uses.length && !uses.some((s) => rows.find((r) => r.dataset.k === s.k).classList.contains('is-open'))) show(uses[0].k);
  };
  tiles.forEach((b) => b.addEventListener('click', () => pick(b.dataset.tool)));
  box.addEventListener('click', (e) => {
    const tool = e.target.closest('.wd-tools button');
    if (tool) { pick(tool.dataset.tool); return; }
    const link = e.target.closest('[data-open]');
    if (link) { const i = PROJECTS.findIndex((p) => p.id === link.dataset.open); if (i >= 0) app.cards?.page.open(i, null); }
  });
}
