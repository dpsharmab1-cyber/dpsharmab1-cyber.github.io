// "What I do": seven disciplines as tabs, each with what I deliver, the tools
// behind it and the projects that show it; under them the toolbox, where a
// tool lights up the disciplines that use it. Every line comes from the
// resume, nothing invented.
import { PROJECTS } from './data.js?v=139';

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

// a colourful, glossy icon per discipline (the Glass Pack icons)
const GI = { ui: 'desktop-blue', brand: 'palette-red', print: 'book-amber', game: 'gamepad-violet', '3d': 'cube-blue', social: 'heart-red', web: 'globe-violet' };
// the glass object that opens beside each discipline (assets/glass)
const GX = { ui: 'phone', brand: 'fan', print: 'print', game: 'cartridge', '3d': 'case', social: 'vinyl', web: 'holder' };
const ic = (k) => `<img src="assets/glass/icons/${GI[k]}.svg?v=141" alt="" width="64" height="64" decoding="async">`;

const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M12.5 6.5 18 12l-5.5 5.5"/></svg>';
const pad = (n) => String(n).padStart(2, '0');

export function Skills(app) {
  const box = document.getElementById('skills'), tb = document.getElementById('toolbox');
  if (!box || !tb) return;
  const title = (id) => PROJECTS.find((p) => p.id === id)?.title || id;

  box.innerHTML = `
    <div class="sk-tabs" role="tablist" aria-label="Disciplines">${SKILLS.map((s, i) => `
      <button class="sk-tab${i ? '' : ' is-on'}" type="button" role="tab" id="sk-t-${s.k}" aria-controls="sk-p-${s.k}" aria-selected="${!i}" tabindex="${i ? -1 : 0}" data-k="${s.k}">
        <i class="sk-ic">${ic(s.k)}</i><b>${s.name}</b><span>${s.line}</span><i class="sk-dot" aria-hidden="true"></i>
      </button>`).join('')}
    </div>
    <div class="sk-stage">${SKILLS.map((s, i) => `
      <article class="sk-panel${i ? '' : ' is-on'}" role="tabpanel" id="sk-p-${s.k}" aria-labelledby="sk-t-${s.k}"${i ? ' hidden' : ''}>
        <i class="sk-hero" aria-hidden="true"><i class="gx" data-gx="${GX[s.k]}"></i></i>
        <p class="sk-kicker">${pad(i + 1)} / ${pad(SKILLS.length)}</p>
        <h3>${s.name}</h3>
        <p class="sk-desc">${s.desc}</p>
        <div class="sk-cols">
          <div><p class="sk-h">What I deliver</p><ul class="sk-does">${s.does.map((d) => `<li>${d}</li>`).join('')}</ul></div>
          <div><p class="sk-h">Tools</p><ul class="sk-tools">${s.tools.map((t) => `<li><button type="button" data-tool="${t}">${tic(t, 'sk-tic')}${TOOLS[t][0]}</button></li>`).join('')}</ul></div>
        </div>
        ${s.work.length ? `<div class="sk-work"><p class="sk-h">See it in the work</p><div class="sk-links">${s.work.map((id) => `<button type="button" class="sk-link" data-open="${id}">${title(id)} <i>${ARROW}</i></button>`).join('')}</div></div>` : ''}
      </article>`).join('')}
    </div>`;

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
  const tabs = [...box.querySelectorAll('.sk-tab')], panels = [...box.querySelectorAll('.sk-panel')];
  const note = tb.querySelector('.tb-note'), tiles = [...tb.querySelectorAll('.tb-tool')];
  const show = (k, focus) => {
    tabs.forEach((t) => { const on = t.dataset.k === k; t.classList.toggle('is-on', on); t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; if (on && focus) t.focus(); });
    panels.forEach((p) => { const on = p.id === `sk-p-${k}`; p.classList.toggle('is-on', on); p.hidden = !on; });
  };
  tabs.forEach((t) => t.addEventListener('click', () => show(t.dataset.k)));
  box.querySelector('.sk-tabs').addEventListener('keydown', (e) => {
    const i = tabs.findIndex((t) => t.classList.contains('is-on'));
    const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!d) return;
    e.preventDefault();
    show(tabs[(i + d + tabs.length) % tabs.length].dataset.k, true);
  });

  // a tool lights up every discipline that uses it
  let picked = null;
  const pick = (k) => {
    picked = picked === k ? null : k;
    tiles.forEach((b) => { const on = b.dataset.tool === picked; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); });
    const uses = picked ? SKILLS.filter((s) => s.tools.includes(picked)) : [];
    tabs.forEach((t) => t.classList.toggle('is-uses', uses.some((s) => s.k === t.dataset.k)));
    box.querySelectorAll('.sk-tools button').forEach((b) => b.classList.toggle('is-on', b.dataset.tool === picked));
    note.textContent = picked ? `${TOOLS[picked][0]} · used in ${uses.map((s) => s.name).join(', ')}` : 'Pick a tool to see where I use it.';
    if (uses.length && !uses.some((s) => tabs.find((t) => t.dataset.k === s.k).classList.contains('is-on'))) show(uses[0].k);
  };
  tiles.forEach((b) => b.addEventListener('click', () => pick(b.dataset.tool)));
  box.addEventListener('click', (e) => {
    const tool = e.target.closest('.sk-tools button');
    if (tool) { pick(tool.dataset.tool); return; }
    const link = e.target.closest('.sk-link');
    if (link) { const i = PROJECTS.findIndex((p) => p.id === link.dataset.open); if (i >= 0) app.cards?.page.open(i, null); }
  });
}
