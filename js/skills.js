// "What I do": seven disciplines as tabs, each with what I deliver, the tools
// behind it and the projects that show it; under them the toolbox, where a
// tool lights up the disciplines that use it. Every line comes from the
// resume, nothing invented.
import { PROJECTS } from './data.js?v=119';
import { SkMorph } from './sk-morph.js?v=122';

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

// a small drawing per tool, showing what it is used for (no vendor logos)
const ART = {
  figma: '<rect class="w" x="6" y="8" width="40" height="32" rx="3"/><g class="tbf-frame"><rect class="r" x="13" y="15" width="16" height="12" rx="1.5"/><circle class="fr" cx="13" cy="15" r="1.6"/><circle class="fr" cx="29" cy="27" r="1.6"/></g><path class="tbf-cur fw" d="M30 28l9 3.5-3.8 1.3-1.3 3.8z"/>',
  photoshop: '<rect class="w tbl l3" x="12" y="10" width="30" height="22" rx="2"/><rect class="w tbl l2" x="9" y="14" width="30" height="22" rx="2"/><rect class="fg tbl" x="6" y="18" width="30" height="22" rx="2"/><path class="r tbd" pathLength="1" d="M10 33c5-7 9 2 14-5s8 0 10-4"/>',
  illustrator: '<path class="r tbd" pathLength="1" d="M8 38C14 10 38 42 44 14"/><path class="w" d="M8 38l8-16M44 14l-9 14"/><rect class="fw tbp" x="6" y="36" width="4" height="4"/><rect class="fw tbp p2" x="42" y="12" width="4" height="4"/><circle class="fr tbp p3" cx="16" cy="22" r="2"/><circle class="fr tbp p4" cx="35" cy="28" r="2"/>',
  indesign: '<rect class="w" x="7" y="8" width="38" height="36" rx="2"/><path class="w" d="M26 12v28"/><g class="r"><path class="tbt" d="M11 14h11"/><path class="tbt" style="animation-delay:.15s" d="M11 19h11"/><path class="tbt" style="animation-delay:.3s" d="M11 24h8"/><path class="tbt" style="animation-delay:.45s" d="M30 14h11"/><path class="tbt" style="animation-delay:.6s" d="M30 19h11"/><path class="tbt" style="animation-delay:.75s" d="M30 24h11"/></g><rect class="fg" x="11" y="29" width="11" height="10" rx="1"/>',
  blender: '<g class="tbs"><path class="w" d="M26 8l15 8v18l-15 8-15-8V16z"/><path class="w" d="M11 16l15 8 15-8M26 24v18"/><path class="r" d="M26 8v16M11 34l15-10 15 10" stroke-dasharray="2 3"/></g>',
  spine: '<circle class="w" cx="20" cy="12" r="5"/><path class="w" d="M20 17v14M20 31l-6 12M20 31l6 12"/><g class="tbb1"><path class="r" d="M20 21l14 1"/><circle class="fr" cx="20" cy="21" r="2"/><g class="tbb2"><path class="r" d="M34 22l9-6"/><circle class="fr" cx="34" cy="22" r="2"/></g></g>',
  canva: '<rect class="fg" x="8" y="12" width="22" height="28" rx="3"/><g class="tbc"><rect class="fw" x="16" y="9" width="22" height="28" rx="3"/><rect class="fr" x="19" y="13" width="16" height="9" rx="1.5"/><path class="r" d="M20 27h14M20 31h9" stroke="#0d0b0c"/></g>',
  corel: '<path class="w" d="M10 36c2-14 10-24 22-26 6 8 10 16 10 26z"/><circle class="fr tbp" cx="10" cy="36" r="2.2"/><circle class="fr tbp p2" cx="32" cy="10" r="2.2"/><circle class="fr tbp p3" cx="42" cy="36" r="2.2"/><path class="r" d="M18 42h16" stroke-dasharray="2 3"/>',
  wordpress: '<rect class="w" x="8" y="6" width="36" height="40" rx="3"/><rect class="fr tbk" x="12" y="11" width="28" height="7" rx="1.5"/><rect class="fw tbk k2" x="12" y="21" width="13" height="10" rx="1.5"/><rect class="fw tbk k2" x="27" y="21" width="13" height="10" rx="1.5"/><rect class="fg tbk k3" x="12" y="34" width="28" height="7" rx="1.5"/>',
  woocommerce: '<path class="w" d="M6 12h6l5 20h22l4-14H14"/><circle class="w" cx="20" cy="39" r="3"/><circle class="w" cx="36" cy="39" r="3"/><rect class="fr tbk" x="21" y="18" width="7" height="8" rx="1"/><rect class="fw tbk k2" x="30" y="19" width="6" height="7" rx="1"/>',
  ai: '<path class="fr tbp" d="M18 10l3 9 9 3-9 3-3 9-3-9-9-3 9-3z"/><path class="fw tbp p2" d="M37 26l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/><path class="fw tbp p3" d="M38 8l1.4 3.6L43 13l-3.6 1.4L38 18l-1.4-3.6L33 13l3.6-1.4z"/>',
};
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

// a line icon per discipline (24 x 24, drawn here, no vendor marks)
const ICON = {
  ui: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4M7 8h6M7 11h4"/>',
  brand: '<path d="M3 7.5 12 3l9 4.5-9 4.5z"/><path d="M3 7.5v9L12 21l9-4.5v-9M12 12v9"/>',
  print: '<path d="M2.5 5.5c3-1.2 6.6-1 9.5.8 2.9-1.8 6.5-2 9.5-.8v13c-3-1.2-6.6-1-9.5.8-2.9-1.8-6.5-2-9.5-.8z"/><path d="M12 6.3v13"/>',
  game: '<rect x="2" y="7" width="20" height="11" rx="5.5"/><path d="M7.5 10.5v4M5.5 12.5h4"/><circle cx="15.5" cy="11.5" r=".9"/><circle cx="17.8" cy="13.8" r=".9"/>',
  '3d': '<path d="M12 2.5 20.5 7v10L12 21.5 3.5 17V7z"/><path d="M3.5 7 12 11.5 20.5 7M12 11.5v10"/>',
  social: '<path d="M4 4.5h16v11.5H9.5L4 20z"/><path d="M12 13s-3-1.8-3-3.7a1.6 1.6 0 0 1 3-.8 1.6 1.6 0 0 1 3 .8c0 1.9-3 3.7-3 3.7z"/>',
  web: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3.2 3.4 3.2 14.6 0 18M12 3c-3.2 3.4-3.2 14.6 0 18"/>',
};
const ic = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>`;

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
        <i class="sk-orbit" aria-hidden="true"><b></b></i>
        <p class="sk-kicker"><i class="sk-big">${ic(s.k)}</i>${pad(i + 1)} / ${pad(SKILLS.length)}</p>
        <h3>${s.name}</h3>
        <p class="sk-desc">${s.desc}</p>
        <div class="sk-cols">
          <div><p class="sk-h">What I deliver</p><ul class="sk-does">${s.does.map((d) => `<li>${d}</li>`).join('')}</ul></div>
          <div><p class="sk-h">Tools</p><ul class="sk-tools">${s.tools.map((t) => `<li><button type="button" data-tool="${t}">${TOOLS[t][0]}</button></li>`).join('')}</ul></div>
        </div>
        ${s.work.length ? `<div class="sk-work"><p class="sk-h">See it in the work</p><div class="sk-links">${s.work.map((id) => `<button type="button" class="sk-link" data-open="${id}">${title(id)} <i>${ARROW}</i></button>`).join('')}</div></div>` : ''}
      </article>`).join('')}
    </div>`;

  tb.innerHTML = `
    <div class="tb-head"><h3 class="t-anton">Skill <em>set</em></h3><p class="tb-note" aria-live="polite">Pick a tool to see where I use it.</p><p class="tb-swipe" aria-hidden="true">Swipe <i></i></p></div>
    <ul class="tb-grid">${Object.entries(TOOLS).map(([k, [n, d]]) => `
      <li><button class="tb-tool" type="button" data-tool="${k}" aria-pressed="false"><i class="tb-art" aria-hidden="true"><svg viewBox="0 0 52 52">${ART[k] || ''}</svg></i><b>${n}</b><span>${d}</span></button></li>`).join('')}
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
  // a card you point at tilts toward the pointer, with a soft red light under it
  if (!still && matchMedia('(pointer: fine)').matches) {
    tb.querySelectorAll('.tb-tool').forEach((b) => {
      b.addEventListener('pointermove', (e) => {
        const r = b.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        b.style.setProperty('--tx', `${((0.5 - y) * 10).toFixed(2)}deg`); b.style.setProperty('--ty', `${((x - 0.5) * 12).toFixed(2)}deg`);
        b.style.setProperty('--lx', `${(x * 100).toFixed(1)}%`); b.style.setProperty('--ly', `${(y * 100).toFixed(1)}%`);
      });
      b.addEventListener('pointerleave', () => { b.style.setProperty('--tx', '0deg'); b.style.setProperty('--ty', '0deg'); });
    });
  }
  const tabs = [...box.querySelectorAll('.sk-tab')], panels = [...box.querySelectorAll('.sk-panel')];
  const note = tb.querySelector('.tb-note'), tiles = [...tb.querySelectorAll('.tb-tool')];
  let morph = null;
  try { morph = new SkMorph(box.querySelector('.sk-stage'), SKILLS[0].k); box.classList.add('has-morph'); } catch (e) { console.warn('sk morph', e); }
  const show = (k, focus) => {
    morph?.show(k);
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
