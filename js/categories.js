// The five category cards in the corridor. Each opens a clean page: a small
// heading with its icon, a short line about it, then the work in sections.
// A section holds one or more sets; a set is shown as one piece:
//   - posts of one size sit edge to edge in columns, like one Instagram grid
//   - anything else is laid in justified rows, every image whole, never cropped
import { WORKS } from './data/works.js?v=151';
import { EXTRA } from './data/extra-works.js?v=151';
import { SCREENS } from './data/screens.js?v=151';

const W = (cat, id) => WORKS[cat].find((x) => x.id === id);
const file = (im) => +im.src.split('/').pop().split('.')[0];
// images of a work by their file numbers (00.webp = 0), in the order given;
// no list means all of them
const pick = (cat, id, nums) => {
  const all = W(cat, id).images;
  if (!nums) return all.map((im) => ({ ...im }));
  return nums.map((n) => all.find((im) => file(im) === n)).filter(Boolean).map((im) => ({ ...im }));
};
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, k) => a + k);
// a set: images plus how to lay them out (cols for an edge-to-edge grid,
// row for the justified row height, small for tiny assets kept at size)
const set = (images, o = {}) => ({ images, ...o });
const screens = (id) => set(SCREENS[id].map((im) => ({ ...im })), SCREENS[id][0].dev === 'phone' ? { cols: SCREENS[id].length, dev: 1 } : { cols: 2, dev: 1 });
// several groups shuffled into one another, each spread evenly from start to end
const mix = (...groups) => groups.flatMap((g, k) => g.map((im, n) => [(n + (k * 0.618) % 1) / g.length, im])).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
// logos: older client marks and newer own ones side by side, an older one first
const LOGOS = [24, 0, 32, 35, 26, 8, 5, 31, 37, 28, 1, 50, 13, 25, 39, 6, 44, 30, 9, 43, 2, 27, 40, 15, 55, 11, 33, 45, 7, 36, 29, 12, 48, 17, 42, 34, 3, 52, 18, 47, 23, 51, 10, 41, 4, 49, 14, 53, 16, 38, 20, 46, 19, 54, 21, 22].map((n) => EXTRA.logoGrid[n]);
// prints: die cuts first, then packs, then flat labels
const DIES = mix(pick('brand', 'tuber', [1, 2]), EXTRA.ownLayouts), PACKS = mix(pick('brand', 'gaurav', [6, 7, 8, 9, 10, 11, 13, 14]), EXTRA.ownPacks, pick('brand', 'momma', [0, 1, 2]), pick('brand', 'tuber', [0]), pick('art', 'fibril', range(1, 8)));

const LIST = [
  {
    id: 'logo-folio',
    title: 'Logo folio',
    icon: 'd-brand',
    kind: 'Logos · Identity systems',
    desc: 'Marks and the identity systems around them: logos, colourways, brand sheets and the first pieces they were tried on.',
    meta: ['Logo design', 'Brand identity', '56 logos'],
    sections: [
      { title: 'Logos', sub: 'Own brands and client work', sets: [set(LOGOS.map((im) => ({ ...im })), { cols: 8 })] },
      { title: 'Ergon Xlu', sub: 'Premium seating', sets: [set(pick('brand', 'ergon', [2, 3, 1, 4]))] },
      { title: 'Grandpa Organic', sub: 'Organic foods', sets: [set(pick('brand', 'grandpa', [1, 2, 3]))] },
      { title: 'Sir Infra', sub: 'Infrastructure', sets: [set(pick('art', 'sir-infra', [1, 2, 3, 4, 5, 10, 11]))] },
      { title: 'P7', sub: 'Construction', sets: [set(pick('art', 'p7', [1, 2, 3, 8]))] },
      { title: 'Fibril', sub: 'Flour mills', sets: [set(pick('art', 'fibril', [9, 10]))] },
    ],
  },
  {
    id: 'social-posters',
    title: 'Social & posters',
    icon: 'd-social',
    kind: 'Instagram grids · Campaigns · Posters',
    desc: 'Feeds planned as a whole: posts that sit together as one grid, launch and festive campaigns, and posters for events and brands.',
    meta: ['Instagram & LinkedIn', 'Campaign grids', 'Posters'],
    wall: () => mix(EXTRA.ownPosts, [...pick('art', 'riot', [3, 4, 5]), ...pick('art', 'cake-studio', [4, 5, 6])], pick('social', 'ergon', [50, 47, 28, 9, 51, 44, 29, 74, 49, 2, 8, 75, 73, 45, 32, 54, 69, 10, 3, 61, 68, 30, 16, 25]), pick('social', 'edify', range(0, 11)), pick('social', 'moris'), [...pick('social', 'festive'), ...pick('social', 'ergon', [43])], [...pick('social', 'mock'), ...pick('art', 'fibril', [12, 13, 14])], [...pick('social', 'wellness'), ...pick('brand', 'qubits', [1, 2]), ...pick('social', 'tech')]),
    sections: [
      { title: 'Posters', sub: 'Events & brands', sets: [set([...pick('art', 'riot', [3, 4, 5]), ...pick('art', 'cake-studio', [4, 5, 6]), ...pick('art', 'fibril', [12, 13, 14])], { row: 300 })] },
      { title: 'Ergon Xlu', sub: 'Signature grid', sets: [set(pick('social', 'ergon', range(44, 52)), { cols: 3 })] },
      { title: 'Own brands', sub: 'Self-initiated posts', sets: [set(EXTRA.ownPosts.map((im) => ({ ...im })), { cols: 4 })] },
      { title: 'Edify', sub: 'School franchise', sets: [set(pick('social', 'edify', range(0, 11)), { row: 260 })] },
      { title: 'Festive greetings', sub: 'Assorted brands', sets: [set([...pick('social', 'festive'), ...pick('social', 'ergon', [43])], { row: 300 })] },
      { title: 'Ergon Xlu', sub: 'Product launches', sets: [set(pick('social', 'ergon', [...range(0, 11), 15, 16, 17, 18, 19, 21, 22, 23, 25]), { cols: 3 }), set(pick('social', 'ergon', [20, 24]), { row: 420 })] },
      { title: 'Morismedia · Mock & Proper · Wellness', sub: 'Brand posts', sets: [set([...pick('social', 'moris'), ...pick('social', 'mock'), ...pick('social', 'wellness')], { row: 240 })] },
      { title: 'Qubits', sub: 'Computer-science curriculum', sets: [set(pick('brand', 'qubits', [1, 2]), { cols: 2 })] },
      { title: 'Ergon Xlu', sub: 'Rooms', sets: [set(pick('social', 'ergon', [...range(56, 62), ...range(64, 67), ...range(69, 72)]), { cols: 3 })] },
      { title: 'Tech', sub: 'Posts', sets: [set(pick('social', 'tech'), { row: 240 })] },
      { title: 'Ergon Xlu', sub: 'Collections', sets: [set(pick('social', 'ergon', [12, 13, 14, 26, 27, 28, ...range(29, 42)]), { cols: 4 })] },
      { title: 'Ergon Xlu', sub: 'Festive', sets: [set(pick('social', 'ergon', [53, 54, 55, 63, 68, 73, 74, 75]), { cols: 4 })] },
    ],
  },
  {
    id: 'prints-labels',
    title: 'Prints & labels',
    icon: 'd-print',
    kind: 'Packaging · Labels · Stationery · Books',
    desc: 'Work that ends up in someone’s hand: packs and labels, stationery, brochures and books, set up to print right the first time.',
    meta: ['Packaging & labels', 'Stationery', 'Print-ready layout'],
    wall: () => [...DIES, ...PACKS, ...mix(pick('brand', 'gaurav', [1, 3, 5, 15, 2, 4, 16, 17]), pick('brand', 'momma', [3, 4, 5, 6, 7])), ...mix(pick('art', 'p7', [4, 5, 6, 7, ...range(9, 14)]), pick('art', 'sir-infra', [6, 7, 8, 9]), pick('art', 'cake-studio', [1, 2, 3]), [...pick('brand', 'qubits', [0, 3]), ...pick('social', 'edify', [12]), ...pick('art', 'fibril', [11])], EXTRA.edifyBooks)],
    sections: [
      { title: 'Die cuts', sub: 'Tuber & own brands', sets: [set(DIES.map((im) => ({ ...im })), { row: 260 })] },
      { title: 'Gaurav Dairy', sub: 'Packs & labels', sets: [set(pick('brand', 'gaurav', [6, 7, 8, 9, 10, 11, 13, 14]), { row: 230 }), set(pick('brand', 'gaurav', [1, 2, 16, 3, 17, 4, 5, 15]), { row: 230 })] },
      { title: 'Own brands', sub: 'Self-initiated packaging', sets: [set(EXTRA.ownPacks.map((im) => ({ ...im })), { cols: 2 })] },
      { title: 'Momma Probiotics', sub: 'Supplement labels', sets: [set(pick('brand', 'momma', [0, 1, 2]), { cols: 3 }), set(pick('brand', 'momma', [3, 4, 5, 6, 7]), { row: 150 })] },
      { title: 'Tuber', sub: 'Lighting pack', sets: [set(pick('brand', 'tuber', [0]), { row: 260 })] },
      { title: 'Fibril', sub: 'Machine wraps & invitation', sets: [set(pick('art', 'fibril', [...range(1, 8), 11]), { row: 300 })] },
      { title: 'P7', sub: 'Stationery & company profile', sets: [set(pick('art', 'p7', [4, 5, 6, 7]), { row: 260 }), set(pick('art', 'p7', range(9, 14)), { cols: 6 })] },
      { title: 'Sir Infra', sub: 'Stationery', sets: [set(pick('art', 'sir-infra', [6, 7, 8, 9]), { row: 230 })] },
      { title: 'Cake Studio', sub: 'Menu & stationery', sets: [set(pick('art', 'cake-studio', [1, 2, 3]), { row: 260 })] },
      { title: 'Qubits & Edify', sub: 'Flyer, brochure, ID card', sets: [set([...pick('brand', 'qubits', [0, 3]), ...pick('social', 'edify', [12])], { row: 320 })] },
      { title: 'Edify content books', sub: 'Grade 2 mathematics', sets: [set(EXTRA.edifyBooks.map((im) => ({ ...im })), { cols: 6 })] },
    ],
  },
  {
    id: 'user-interface',
    title: 'User interface',
    icon: 'd-ui',
    kind: 'Dashboards · Apps · Websites',
    desc: 'Product screens for schools, health and logistics, and whole websites, each one playing by itself.',
    meta: ['UI / UX', 'Web & mobile', 'Websites'],
    sections: [
      { title: 'Oaks Dashboard', sub: 'Learning analytics', sets: [screens('oaks-dashboard')] },
      { title: 'Medicover', sub: 'Hospital website, self-initiated', sets: [screens('medicover')] },
      { title: 'Teacher’s app', sub: 'Mobile app', sets: [screens('teacher-app')] },
      { title: 'Azure', sub: 'Restaurant group website, self-initiated', sets: [screens('azure')] },
      { title: 'Health Tracking', sub: 'Mobile app', sets: [screens('health')] },
      { title: 'EIMOR Customs', sub: 'Motorcycle studio website, self-initiated', sets: [screens('eimor')] },
      { title: 'ColdTrace', sub: 'Cold-chain tracking', sets: [screens('coldtrace')] },
      { title: 'Carbon Footprint', sub: 'Mobile app', sets: [screens('carbon')] },
      { title: 'Ergon Xlu', sub: 'Website', sets: [set(pick('ui', 'ergonxlu'), { cols: 4, top: true })] },
    ],
  },
  {
    id: 'screens-assets',
    title: 'Screens & assets',
    icon: 'd-game',
    kind: 'Game screens · Characters · Icons',
    desc: 'Game screens and the pieces inside them: characters, buttons, coins and badges, drawn to read at a glance on a small screen.',
    meta: ['Game UI', 'Characters', 'Game assets'],
    sections: [
      { title: 'Elements Defense', sub: 'Mobile game', sets: [set(pick('game', 'elixir', [0, 1, 4, 10, 11]), { row: 260 }), set(pick('game', 'elixir', [2, 3, 5, 6, 7, 8, 9]), { row: 220 }), set(pick('game', 'elixir', range(12, 19)), { small: 64 })] },
      { title: 'Oaks Kidz', sub: 'Maths games', sets: [set(pick('game', 'oaks-kidz', range(0, 9)), { row: 170 }), set(pick('game', 'oaks-kidz', range(10, 13)), { row: 170 })] },
      { title: 'Oaks AR & Oaks Cook', sub: 'Learning games', sets: [set([...pick('game', 'oaks-ar'), ...pick('game', 'oaks-cook')], { row: 200 })] },
    ],
  },
];

export const CATS = LIST.map((c, i) => {
  const images = c.sections.flatMap((s) => s.sets.flatMap((t) => t.images));
  return { ...c, no: String(i + 1).padStart(2, '0'), images, cover: images[0], count: images.length };
});
