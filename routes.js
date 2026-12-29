// Адреси сторінок. Ліворуч внутрішня назва, праворуч те, що видно в адресі. Після публікації адреси краще не міняти: старі посилання перестануть працювати.
// «Привіт, Україно!»: адреса й публічний ключ бази Supabase. Порожньо означає, що сторінки на сайті немає. Як увімкнути: resursy/pryvit/YAK-UVIMKNUTY.md
const HELLO = { url: 'https://sklgydlzavwdlqdrcfto.supabase.co', key: 'sb_publishable__AfCFk4aKQXkEsqc4o5o7A_yfuPyd2I', demo: false };
if (!HELLO.url && typeof location !== 'undefined' && /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) HELLO.demo = true; // на своєму комп'ютері видно з вигаданими прикладами
const SLUG = {
  home: '',
  games: 'novorichni-ihry', company: 'ihry-dlia-kompanii', all: 'rozvahy-dlia-vsikh', kids: 'ihry-dlia-ditei', self: 'ihry-dlia-odnoho',
  spy: 'hra-shpyhun', alias: 'poiasny-slovo', talk: 'pytannia-dlia-kompanii', quiz: 'viktoryna',
  predict: 'novorichni-peredbachennia', malanka: 'malanka-i-vasyl', music: 'novorichna-muzyka',
  tree: 'prykras-yalynku', pairs: 'znaidy-paru', breathe: 'dykhalna-vprava-dlia-ditei', nophone: 'ihry-bez-telefonu',
  levels: 'ti-sami-ihry', owls: 'sovy-na-horyshchi', garland: 'zasvity-hirliandu', trail: 'stezhka-v-snihu', word: 'vhadai-slovo',
  party: 'novorichne-sviato', toasts: 'tosty-na-novyi-rik', cards: 'novorichni-lystivky', carols: 'shchedrivky', bingo: 'novorichne-binho', films: 'ukrainske-kino', dishes: 'novorichni-stravy',
  ...(HELLO.url || HELLO.demo ? { hello: 'pryvit-ukraino' } : {}),
  useful: 'korysne', dark: 'vechir-bez-svitla', lamp: 'lampa-z-telefona', sounds: 'tykhi-zvuky', lots: 'zhereb-onlain', apart: 'razom-na-vidstani', date: 'pobachennia-na-vidstani', half: 'dvi-polovynky', thanks: 'podiaka-zakhysnyku', funds: 'blahodiini-fondy',
  take: 'zavantazhyty-sait', privacy: 'pryvatnist-i-pravyla'
};
// На сайті кожна сторінка має справжню адресу. У файлі для Telegram і в попередньому перегляді (сайт у рамці) лишаються адреси через #.
const Route = typeof document === 'undefined' ? null : (() => {
  const base = document.querySelector('base'), hash = !base || !/^https?:$/.test(location.protocol) || top !== self, ID = Object.fromEntries(Object.entries(SLUG).map(([k, v]) => [v, k])), has = (k) => Object.prototype.hasOwnProperty.call(SLUG, k);
  if (hash) base?.remove(); else base.href = document.baseURI; // повна адреса кореня: малюнки знаходяться з будь-якої сторінки
  const root = hash ? '' : new URL(document.baseURI).pathname, link = (k) => hash ? '#' + k : SLUG[k] ? SLUG[k] + '/' : './'; let fn = () => {}, play = () => {}, here = '', gift = '';
  const at = () => { const h = location.hash.slice(1); if (hash || has(h) || h === 'pivnich') return h; const s = location.pathname.slice(root.length).replace(/index\.html$/, '').replace(/\/$/, ''); return ID[s] || 'home'; };
  // старі посилання на зразок #toasts переходять на нову адресу
  // Запрошення на побачення їде після #z=. Забираємо його з адреси одразу, щоб вписані слова не потрапили в статистику
  const fix = () => { if (location.hash.startsWith('#z=')) { gift = location.hash.slice(3); history.replaceState(null, '', location.pathname + location.search); } const h = location.hash.slice(1); if (!hash && has(h)) history.replaceState(null, '', root + (h === 'home' ? '' : link(h))); };
  // Відкритий рівень має свій крок в історії з тією самою адресою: «назад» у браузері закриває його й показує перелік рівнів. from: звідки прийшли на сторінку
  const run = () => { fix(); here = location.href; fn(); }, state = () => { try { return history.state || {}; } catch { return {}; } }, mark = (s, add) => { try { history[add ? 'pushState' : 'replaceState'](s, ''); } catch {} };
  addEventListener('popstate', () => { if (location.href === here) play(state().lv); else if (!hash) run(); }); if (hash) addEventListener('hashchange', run); fix(); here = location.href;
  return { at, link, to: (k) => `href="${link(k)}" data-r="${k}"`, url: (k) => new URL(link(k), document.baseURI).href, on: (f, g) => { fn = f; play = g; }, get from() { return state().from; }, get lv() { return state().lv; }, level: (lv) => mark({ ...state(), lv }, !state().lv), back: () => history.back(), gift: () => { const g = gift; gift = ''; return g; },
    go(k) { const from = at(); if (hash) { if (k === from) return; location.hash = k; mark({ from }); return; } if (k === from) return; history.pushState({ from }, '', root + (k === 'home' ? '' : link(k))); here = location.href; fn(); },
    // стрілка на сторінці: якщо саме звідти й прийшли, це той самий крок назад, а не новий запис в історії
    up(k) { if (state().from === k) history.back(); else this.go(k); } };
})();
if (typeof module !== 'undefined') module.exports = { SLUG };
