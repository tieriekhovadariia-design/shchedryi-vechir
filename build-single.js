// Збирає весь сайт в один файл для пересилання в Telegram: node build-single.js
const fs = require('fs'), path = require('path'), at = (f) => path.join(__dirname, f), read = (f) => fs.readFileSync(at(f), 'utf8');
const TYPE = { webp: 'image/webp', woff2: 'font/woff2', png: 'image/png' }, b64 = (f) => `data:${TYPE[f.split('.').pop()]};base64,${fs.readFileSync(at(f)).toString('base64')}`;
const css = read('site.css').replace(/url\(([\w-]+\.(?:webp|woff2))\)/g, (_, f) => `url(${b64(f)})`);
const pics = ['h-company.webp', 'h-all.webp', 'h-kids.webp', 'h-self.webp', 'snowman.webp', 'bg-wide.webp', 'yalynka.webp', 'kit.webp', 'uzvar.webp'], ASSET = '{' + pics.map((f) => `'${f}': '${b64(f)}'`).join(', ') + '}';
// Заміна, яка нічого не знайшла, означає, що код сайту змінився: краще зупинитися, ніж зібрати зламаний файл
const swap = (s, a, b) => { if (!s.includes(a)) throw new Error('Не знайдено для заміни: ' + a); return s.split(a).join(b); };
const js = (_, f) => {
  let s = read(f);
  if (f === 'site.js') { s = swap(s, 'src="h-${id}.webp"', 'src="${ASSET[`h-${id}.webp`]}"'); s = swap(s, 'src="snowman.webp"', 'src="${ASSET[`snowman.webp`]}"'); }
  if (f === 'skin.js') s = swap(s, 'im.src = src;', 'im.src = ASSET[src] || src;');
  if (f === 'games.js') s = swap(s, 'src="yalynka.webp"', 'src="${ASSET[`yalynka.webp`]}"');
  if (f === 'tools.js') s = swap(s, 'i.src = src;', 'i.src = ASSET[src] || src;');
  return '<script>' + s.split('</script').join('<\\/script') + '</script>';
};
// Один файл не має окремих адрес і не повинен потрапляти в пошук як копія сайту
const plain = (s, re, v) => { if (!re.test(s)) throw new Error('Не знайдено для заміни: ' + re); return s.replace(re, v); };
let h = plain(read('index.html'), /<!--seo-->[\s\S]*?<!--\/seo-->/, '<title>Щедрий вечір</title>\n<meta name="robots" content="noindex">');
h = plain(h, /(<nav id="nav"[^>]*>)[\s\S]*?<\/nav>/, '$1</nav>'); h = plain(h, /(<main id="view">)[\s\S]*?<\/main>/, '$1</main>'); h = swap(h, '<script src="seo.js"></script>\n', ''); h = swap(h, '<script src="stats.js"></script>\n', '');
h = h.replace(/<link rel="(manifest|icon|apple-touch-icon)"[^>]*>/g, '');
h = swap(h, '<link rel="stylesheet" href="site.css">', '<style>' + css + '</style>');
h = h.replace(/<script src="([\w.-]+)"><\/script>/g, js);
h = swap(h, '<div id="bub"', '<script>window.SINGLE=true;const ASSET=' + ASSET + '</script>\n<div id="bub"');
fs.writeFileSync(at('shchedryi-vechir.html'), h); console.log(Math.floor(h.length / 1024), 'KB');
