// Робить окрему сторінку для кожної адреси з routes.js, а також sitemap.xml і 404.html: node build-pages.js
// Запускати після змін у routes.js, seo.js або index.html. Папки сторінок руками не правити: їх буде перезаписано.
const fs = require('fs'), path = require('path'), at = (...f) => path.join(__dirname, ...f);
const { SLUG } = require('./routes.js'), { SEO, fullTitle, aboutHTML } = require('./seo.js'), { privacyHTML } = require('./privacy.js');
const ROOT = 'https://tieriekhovadariia-design.github.io/shchedryi-vechir/', NAME = 'Щедрий вечір';
const esc = (t) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'), dir = (k) => SLUG[k] ? SLUG[k] + '/' : './', url = (k) => ROOT + (SLUG[k] ? SLUG[k] + '/' : ''), to = (k) => `href="${dir(k)}" data-r="${k}"`;
const ids = Object.keys(SLUG), fail = (t) => { throw new Error(t); };

// Перевірки: краще зупинитися, ніж опублікувати порожню чи подвійну сторінку
if (new Set(Object.values(SLUG)).size !== ids.length) fail('Дві сторінки мають однакову адресу');
for (const f of ['title', 'desc']) { const a = ids.map((k) => SEO[k]?.[f] || fail(`Немає ${f} для ${k}`)); if (new Set(a).size !== a.length) fail(`Повторюється ${f}`); }
for (const k of ids) for (const [, , l] of (SEO[k].text || []).join(' ').matchAll(/\[([^\]]+)\]\((\w+)\)/g)) if (!(l in SLUG)) fail(`У тексті ${k} посилання на невідому сторінку ${l}`);

const trail = (k) => k ? [...trail(SEO[k].up), k] : [];
const ld = (k) => k === 'home' ? { '@context': 'https://schema.org', '@type': 'WebSite', name: NAME, url: ROOT, inLanguage: 'uk', description: SEO.home.desc, author: { '@type': 'Person', name: 'Dariia Tieriekhova' } }
  : { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: ['home', ...trail(k)].map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: SEO[x].h1, item: url(x) })) };
const head = (k) => { const s = SEO[k], t = esc(fullTitle(s)), d = esc(s.desc); return `<!--seo-->
<base href="${k === 'home' ? './' : '../'}">
<title>${t}</title>
<meta name="description" content="${d}">
<link rel="canonical" href="${url(k)}">
<meta property="og:type" content="website"><meta property="og:locale" content="uk_UA"><meta property="og:site_name" content="${NAME}">
<meta property="og:title" content="${t}"><meta property="og:description" content="${d}">
<meta property="og:url" content="${url(k)}"><meta property="og:image" content="${ROOT}og.jpg">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Казкове зимове містечко з чотирьох будинків">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify(ld(k)).replace(/</g, '\\u003c')}</script>
${k === 'home' ? '<meta name="claude:search" content="Новорічний сайт українською: казкове зимове містечко з чотирьох будинків, ігри на 200 рівнів, тости, щедрівки, листівки, бінго, українське кіно, тихі звуки, жереб і лампа. Працює на телефоні й комп\'ютері, без реклами й реєстрації.">\n' : ''}<!--/seo-->`; };
// Поки скрипти завантажуються, видно заголовок і текст. Далі сторінку перемальовує site.js
const NAV = [['home', 'Головна'], ['games', 'Дім ігор'], ['party', 'Свято'], ['useful', 'Корисне'], ['take', 'З собою']];
const kids = (k) => ids.filter((x) => SEO[x].up === k);
const body = (k) => { const s = SEO[k]; if (k === 'home') return `<div id="home"><nav class="signs" aria-label="Розділи">${NAV.slice(1).map(([x, n]) => `<a ${to(x)}>${n}</a>`).join('')}</nav><header><h1>${s.h1}</h1></header><div id="town"><div class="row4">${kids('games').map((x) => `<div class="hs"><a ${to(x)} aria-label="${SEO[x].h1}"><img alt="" src="h-${x}.webp"></a></div>`).join('')}</div></div></div>`;
  return `<div class="page"><div class="top"><h1>${s.h1}</h1></div>${kids(k).length ? `<ul class="list">${kids(k).map((x) => `<li><a ${to(x)}>${SEO[x].h1}</a></li>`).join('')}</ul>` : ''}${k === 'privacy' ? privacyHTML() : ''}</div>${s.text ? `<section class="about">${aboutHTML(s, to)}</section>` : ''}`; };

const swap = (s, re, v) => re.test(s) ? s.replace(re, () => v) : fail('В index.html не знайдено ' + re);
const src = fs.readFileSync(at('index.html'), 'utf8'), make = (k) => { let h = swap(src, /<!--seo-->[\s\S]*?<!--\/seo-->/, head(k)); h = swap(h, /<nav id="nav"[^>]*>[\s\S]*?<\/nav>/, `<nav id="nav" aria-label="Розділи"><a class="logo" ${to('home')} aria-label="Щедрий вечір, на головну"><img alt="" src="h-kids.webp"><span>Щедрий вечір</span></a>${NAV.slice(1).map(([x, n]) => `<a ${to(x)}>${n}</a>`).join('')}</nav>`); return swap(h, /<main id="view">[\s\S]*?<\/main>/, `<main id="view">${body(k)}</main>`); };
for (const k of ids) { const h = make(k); if (k === 'home') fs.writeFileSync(at('index.html'), h); else { fs.mkdirSync(at(SLUG[k]), { recursive: true }); fs.writeFileSync(at(SLUG[k], 'index.html'), h); } }

fs.writeFileSync(at('sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${ids.map((k) => `<url><loc>${url(k)}</loc></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(at('404.html'), `<!DOCTYPE html>
<html lang="uk"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><base href="${new URL(ROOT).pathname}"><title>Сторінку замело снігом | ${NAME}</title><meta name="robots" content="noindex"><meta name="theme-color" content="#0f1f4d"><link rel="icon" href="icon-192.png"><link rel="stylesheet" href="site.css"></head>
<body><main id="view"><div class="lost"><img alt="" src="snowman.webp"><h1>Цю сторінку замело снігом</h1><p class="lead">Такої адреси немає, але містечко на місці.</p><a class="big" href="./">Повернутися в містечко</a><p><a href="${dir('games')}">Дім ігор</a> · <a href="${dir('party')}">Свято</a> · <a href="${dir('useful')}">Корисне</a></p></div></main></body></html>
`);
// Список сторінок для роботи без інтернету
const sw = fs.readFileSync(at('sw.js'), 'utf8'); fs.writeFileSync(at('sw.js'), swap(sw, /PAGES = \[[^\]]*\]/, `PAGES = [${ids.filter((k) => SLUG[k]).map((k) => `'${SLUG[k]}/'`).join(', ')}]`));
console.log(`Готово: ${ids.length} сторінок, sitemap.xml, 404.html. Не забудь новий номер версії в sw.js`);
