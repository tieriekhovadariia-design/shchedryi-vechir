// Офлайн: усі файли зберігаються під час першого відвідування. Після змін підніми номер версії.
const V = 'vechir-12', FILES = ['./', 'index.html', 'site.css', 'sprites.js', 'fx.js', 'content.js', 'content-games.js', 'content-all.js', 'levels.js', 'sets.js', 'games.js', 'tools.js', 'tutor.js', 'app.js', 'site.js', 'manifest.webmanifest', 'bg.webp', 'bg-wide.webp', 'h-company.webp', 'h-all.webp', 'h-kids.webp', 'h-self.webp', 'snowman.webp', 'kurale.woff2', 'c5.woff2', 'c6.woff2', 'l6.woff2', 'icon-192.png', 'icon-512.png', 'icon-180.png'];
// no-cache: питаємо сервер про кожен файл, інакше браузер може покласти в нову версію старі файли зі свого кешу
self.addEventListener('install', (e) => e.waitUntil(caches.open(V).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'no-cache' })))).then(() => self.skipWaiting())));
// Видаляємо лише свої старі версії: на цьому ж домені живуть інші сайти зі своїми кешами
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith('vechir-') && x !== V).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => { if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return; e.respondWith(caches.open(V).then((c) => c.match(e.request, { ignoreSearch: true })).then((r) => r || fetch(e.request))); });
