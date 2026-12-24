// What plays inside each disc case. The five cases ARE the five collections in
// js/categories.js (same order, names and counts); this file only adds the
// plastic's colour and the slides.
// Slide: [project, not used now (0), line under it,
//         image in assets/works/, optional {fit:'contain', mat:'#colour'}]
import { CATS } from '../categories.js?v=151';

const whole = (mat) => ({ fit: 'contain', mat });
const LOOK = {
  'logo-folio': { dot: ['#ff6b5e', '#d00a04'],
    glass: { tint: '#ff7468', body: '#e3221a', edge: '#6e0603', haze: .42, ink: '#ffffff' }, card: { paper: '#FAFAF8', ink: '#0D0B0C' },
    slides: [
      ['P7 Architecture', 0, 'Logo & colourways', 'art/p7/00'],
      ['Say Again', 0, 'Spoken language class · Symbol', 'brand/logo-grid/06', whole('#f0dfc0')],
      ['Gaurav', 0, 'Dairy brand mark', 'brand/gaurav/00', whole('#ffffff')],
      ['Minding Mog', 0, 'Cat minder · Symbol', 'brand/logo-grid/07', whole('#d98b2b')],
      ['Ergon Xlu', 0, 'Seal, mark & brand sheet', 'brand/ergon/03', whole('#E6F0F1')],
      ['Ek Chai Thi', 0, 'Tea seller · Symbol', 'brand/logo-grid/08', whole('#efe0c4')],
      ['Grandpa Organic', 0, 'Organic foods · Emblem', 'brand/grandpa/00', whole('#F3E6CF')],
      ['Cake Studio', 0, 'Bakery emblem', 'art/cake-studio/00', whole('#FBEBDD')],
      ['Fibril', 0, 'Flour mills · Logo', 'art/fibril/00', whole('#ffffff')],
      ['Riot', 0, 'Bar & kitchen logo', 'art/riot/00', whole('#130C0C')],
      ['S.I.R Infra Projects', 0, 'Infrastructure · Logo exploration', 'art/sir-infra/00', whole('#ffffff')],
      ['Fortunevybx', 0, 'Wordmark', 'art/riot/02', whole('#ffffff')],
    ] },
  'social-posters': { dot: ['#b08cff', '#6a35dc'],
    glass: { tint: '#ab88ff', body: '#7c48e8', edge: '#35138a', haze: .44, ink: '#ffffff' }, card: { paper: '#17102A', ink: '#FFFFFF' },
    slides: [
      ['Riot', 0, 'Event posters', 'art/riot/03'],
      ['Own brands', 0, 'Self-initiated posts · 20', 'social/own/00'],
      ['Ergon Xlu', 0, 'Signature grid · 9 posts', 'social/ergon/44'],
      ['Edify', 0, 'School franchise · 12 posts', 'social/edify/00'],
      ['Morismedia', 0, 'Healthcare marketing posts', 'social/moris/00'],
      ['Festive greetings', 0, 'Assorted brands · 7 posts', 'social/festive/01'],
      ['Qubits', 0, 'Computer-science curriculum', 'brand/qubits/02'],
      ['Mock & Proper', 0, 'Brand posts', 'social/mock/00'],
      ['Ergon Xlu', 0, 'Product launches · 23 posts', 'social/ergon/02'],
    ] },
  'prints-labels': { dot: ['#fbdf7c', '#e3ae27'],
    glass: { tint: '#ffd75a', body: '#efc044', edge: '#a8720c', haze: .38, ink: '#2a1c04' }, card: { paper: '#FDFAF0', ink: '#1D1608' },
    slides: [
      ['Tuber', 0, 'Die cuts', 'brand/tuber/01', whole('#ffffff')],
      ['Own brands', 0, 'Die cuts', 'print/own-layouts/02'],
      ['Gaurav Dairy', 0, 'Packs & labels · 16 pieces', 'brand/gaurav/06'],
      ['Own brands', 0, 'Self-initiated packaging', 'print/own-packs/00'],
      ['Momma Probiotics', 0, 'Supplement labels', 'brand/momma/00', whole('#D6EEF0')],
      ['Fibril', 0, 'Machine wraps', 'art/fibril/02', whole('#F3E3C4')],
      ['Tuber', 0, 'Lighting packs', 'brand/tuber/00'],
      ['P7 Architecture', 0, 'Stationery & company profile', 'art/p7/10'],
      ['S.I.R Infra Projects', 0, 'Stationery', 'art/sir-infra/08', whole('#DDE8E8')],
      ['Cake Studio', 0, 'Menu & stationery', 'art/cake-studio/01'],
      ['Edify content books', 0, 'Grade 2 mathematics', 'print/edify-books/00'],
    ] },
  'user-interface': { dot: ['#5b8bff', '#0a45cf'],
    glass: { tint: '#5e8dff', body: '#1f5bea', edge: '#0a2f94', haze: .42, ink: '#ffffff' }, card: { paper: '#0D1330', ink: '#FFFFFF' },
    slides: [
      ['Oaks Dashboard', 0, 'Learning analytics', 'ui/oaks-dashboard/s0', whole('#ffffff')],
      ['Medicover', 0, 'Hospital website, self-initiated', 'ui/medicover/s0', whole('#ffffff')],
      ['Teacher’s app', 0, 'Mobile app', 'ui/teacher-app/s1', whole('#ffffff')],
      ['Azure', 0, 'Restaurant group, self-initiated', 'ui/azure/s1', whole('#ffffff')],
      ['Health Tracking', 0, 'Mobile app', 'ui/health/s0', whole('#ffffff')],
      ['EIMOR Customs', 0, 'Motorcycle studio, self-initiated', 'ui/eimor/s0', whole('#ffffff')],
      ['ColdTrace', 0, 'Cold-chain tracking', 'ui/coldtrace/s1', whole('#ffffff')],
      ['Carbon Footprint', 0, 'Mobile app', 'ui/carbon/s0', whole('#ffffff')],
      ['Ergon Xlu', 0, 'Website design', 'ui/ergonxlu/00'],
    ] },
  'screens-assets': { dot: ['#515a6b', '#171b25'],
    glass: { tint: '#5a6478', body: '#2c3342', edge: '#0b0e15', haze: .52, ink: '#ffffff' }, card: { paper: '#14171F', ink: '#F6F8FC' },
    slides: [
      ['Elements Defense', 0, 'Mobile game · 20 pieces', 'game/elixir/00'],
      ['Oaks Kidz', 0, 'Maths games · 14 screens', 'game/oaks-kidz/00'],
      ['Oaks AR', 0, 'Learning game', 'game/oaks-ar/00'],
      ['Oaks Cook', 0, 'Learning game', 'game/oaks-cook/00'],
    ] },
};
export default CATS.map((c) => ({ id: c.id, name: c.title, short: c.title, note: `${c.count} works`, brief: c.desc, ...LOOK[c.id] }));
