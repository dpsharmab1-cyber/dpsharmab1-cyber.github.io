// What plays inside each disc case. The five cases ARE the five collections in
// js/categories.js (same order, names and counts); this file only adds the
// plastic's colour and the slides.
// Slide: [project, section of the collection it opens (0 = first), line under it,
//         image in assets/works/, optional {fit:'contain', mat:'#colour'}]
import { CATS } from '../categories.js?v=150';

const whole = (mat) => ({ fit: 'contain', mat });
const LOOK = {
  'logo-folio': { dot: ['#ff6b5e', '#d00a04'],
    glass: { tint: '#ff7468', body: '#e3221a', edge: '#6e0603', haze: .42, ink: '#ffffff' }, card: { paper: '#FAFAF8', ink: '#0D0B0C' },
    slides: [
      ['Say Again', 0, 'Spoken language class · Symbol', 'brand/logo-grid/06', whole('#f0dfc0')],
      ['Minding Mog', 0, 'Cat minder · Symbol', 'brand/logo-grid/07', whole('#d98b2b')],
      ['Ek Chai Thi', 0, 'Tea seller · Symbol', 'brand/logo-grid/08', whole('#efe0c4')],
      ['P7 Architecture', 4, 'Logo & colourways', 'art/p7/00'],
      ['Ergon Xlu', 1, 'Seal, mark & brand sheet', 'brand/ergon/03', whole('#E6F0F1')],
      ['Grandpa Organic', 2, 'Organic foods · Emblem', 'brand/grandpa/00', whole('#F3E6CF')],
      ['Fibril', 5, 'Flour mills · Logo', 'art/fibril/00', whole('#ffffff')],
      ['S.I.R Infra Projects', 3, 'Infrastructure · Logo exploration', 'art/sir-infra/00', whole('#ffffff')],
      ['Gaurav', 0, 'Dairy brand mark', 'brand/gaurav/00', whole('#ffffff')],
      ['Cake Studio', 0, 'Bakery emblem', 'art/cake-studio/00', whole('#FBEBDD')],
      ['Riot', 0, 'Bar & kitchen logo', 'art/riot/00', whole('#130C0C')],
      ['Fortunevybx', 0, 'Wordmark', 'art/riot/02', whole('#ffffff')],
    ] },
  'social-posters': { dot: ['#b08cff', '#6a35dc'],
    glass: { tint: '#ab88ff', body: '#7c48e8', edge: '#35138a', haze: .44, ink: '#ffffff' }, card: { paper: '#17102A', ink: '#FFFFFF' },
    slides: [
      ['Ergon Xlu', 0, 'Signature grid · 9 posts', 'social/ergon/44'],
      ['Ergon Xlu', 2, 'Product launches · 23 posts', 'social/ergon/02'],
      ['Festive greetings', 5, 'Assorted brands · 7 posts', 'social/festive/01'],
      ['Edify', 6, 'School franchise · 12 posts', 'social/edify/00'],
      ['Qubits', 7, 'Computer-science curriculum', 'brand/qubits/02'],
      ['Morismedia', 8, 'Healthcare marketing posts', 'social/moris/00'],
      ['Mock & Proper', 8, 'Brand posts', 'social/mock/00'],
      ['Riot', 10, 'Event posters', 'art/riot/03'],
      ['Own brands', 11, 'Self-initiated posts · 20', 'social/own/00'],
    ] },
  'prints-labels': { dot: ['#fbdf7c', '#e3ae27'],
    glass: { tint: '#ffd75a', body: '#efc044', edge: '#a8720c', haze: .38, ink: '#2a1c04' }, card: { paper: '#FDFAF0', ink: '#1D1608' },
    slides: [
      ['Gaurav Dairy', 0, 'Packs & labels · 16 pieces', 'brand/gaurav/06'],
      ['Momma Probiotics', 1, 'Supplement labels', 'brand/momma/00', whole('#D6EEF0')],
      ['Tuber', 2, 'Lighting packs', 'brand/tuber/00'],
      ['Fibril', 3, 'Machine wraps', 'art/fibril/02', whole('#F3E3C4')],
      ['P7 Architecture', 4, 'Stationery & company profile', 'art/p7/10'],
      ['S.I.R Infra Projects', 5, 'Stationery', 'art/sir-infra/08', whole('#DDE8E8')],
      ['Cake Studio', 6, 'Menu & stationery', 'art/cake-studio/01'],
      ['Edify content books', 8, 'Grade 2 mathematics', 'print/edify-books/00'],
      ['Own brands', 9, 'Self-initiated packaging', 'print/own-packs/00'],
    ] },
  'user-interface': { dot: ['#5b8bff', '#0a45cf'],
    glass: { tint: '#5e8dff', body: '#1f5bea', edge: '#0a2f94', haze: .42, ink: '#ffffff' }, card: { paper: '#0D1330', ink: '#FFFFFF' },
    slides: [
      ['Oaks Dashboard', 0, 'Learning analytics · 7 screens', 'ui/oaks-dashboard/00'],
      ['Teacher’s app', 1, 'Mobile app · 8 screens', 'ui/teacher-app/00'],
      ['ColdTrace', 2, 'Cold-chain tracking · 12 screens', 'ui/coldtrace/01'],
      ['Health Tracking', 3, 'Dashboard', 'ui/health/01'],
      ['Carbon Footprint', 3, 'Dashboard', 'ui/carbon/00'],
      ['Ergon Xlu', 4, 'Website design', 'ui/ergonxlu/00'],
      ['Web concepts', 5, 'Self-initiated homepage studies', 'ui/concepts/00'],
    ] },
  'screens-assets': { dot: ['#515a6b', '#171b25'],
    glass: { tint: '#5a6478', body: '#2c3342', edge: '#0b0e15', haze: .52, ink: '#ffffff' }, card: { paper: '#14171F', ink: '#F6F8FC' },
    slides: [
      ['Elements Defense', 0, 'Mobile game · 20 pieces', 'game/elixir/00'],
      ['Oaks Kidz', 1, 'Maths games · 14 screens', 'game/oaks-kidz/00'],
      ['Oaks AR', 2, 'Learning game', 'game/oaks-ar/00'],
      ['Oaks Cook', 2, 'Learning game', 'game/oaks-cook/00'],
    ] },
};
export default CATS.map((c) => ({ id: c.id, name: c.title, short: c.title, note: `${c.count} works`, brief: c.desc, ...LOOK[c.id] }));
