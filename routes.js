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
  useful: 'korysne', dark: 'vechir-bez-svitla', lamp: 'lampa-z-telefona', sounds: 'tykhi-zvuky', lots: 'zhereb-onlain', apart: 'razom-na-vidstani', thanks: 'podiaka-zakhysnyku', funds: 'blahodiini-fondy',
  take: 'zavantazhyty-sait'
};
// На сайті кожна сторінка має справжню адресу. У файлі для Telegram і в попередньому перегляді (сайт у рамці) лишаються адреси через #.
const Route = typeof document === 'undefined' ? null : (() => {
  const base = document.querySelector('base'), hash = !base || !/^https?:$/.test(location.protocol) || top !== self, ID = Object.fromEntries(Object.entries(SLUG).map(([k, v]) => [v, k])), has = (k) => Object.prototype.hasOwnProperty.call(SLUG, k);
  if (hash) base?.remove(); else base.href = document.baseURI; // повна адреса кореня: малюнки знаходяться з будь-якої сторінки
  const root = hash ? '' : new URL(document.baseURI).pathname, link = (k) => hash ? '#' + k : SLUG[k] ? SLUG[k] + '/' : './'; let fn = () => {};
  const at = () => { const h = location.hash.slice(1); if (hash || has(h) || h === 'pivnich') return h; const s = location.pathname.slice(root.length).replace(/index\.html$/, '').replace(/\/$/, ''); return ID[s] || 'home'; };
  // старі посилання на зразок #toasts переходять на нову адресу
  const fix = () => { const h = location.hash.slice(1); if (!hash && has(h)) history.replaceState(null, '', root + (h === 'home' ? '' : link(h))); };
  addEventListener(hash ? 'hashchange' : 'popstate', () => { fix(); fn(); }); fix();
  return { at, link, to: (k) => `href="${link(k)}" data-r="${k}"`, url: (k) => new URL(link(k), document.baseURI).href, on: (f) => { fn = f; }, go(k) { if (hash) { location.hash = k; return; } if (k === at()) return; history.pushState(null, '', root + (k === 'home' ? '' : link(k))); fn(); } };
})();
if (typeof module !== 'undefined') module.exports = { SLUG };
