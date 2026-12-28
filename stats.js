// Статистика відвідин через Google Analytics 4. До згоди з Google нічого не завантажується й не надсилається.
// На дитячих сторінках, у файлі для Telegram і на копіях сайту статистики немає.
// Не надсилати сюди імена гравців, тексти листівок і будь-що, що ввела людина.
'use strict';
{
const ID = 'G-V9HLSZRMKY', HOST = 'tieriekhovadariia-design.github.io', PATH = '/shchedryi-vechir/', KIDS = ['kids', 'tree', 'pairs', 'breathe', 'nophone'], OFF = 'ga-disable-' + ID;
let route = '', loaded = false, used = false, bar = null, draw = () => {};
const gtag = function () { dataLayer.push(arguments); }, yes = () => store.get('stats', null) === 1, kid = () => KIDS.includes(route);
const load = () => {
  if (loaded) return; loaded = true; window.dataLayer = window.dataLayer || [];
  gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
  gtag('js', new Date()); gtag('config', ID, { allow_google_signals: false, allow_ad_personalization_signals: false, cookie_path: PATH, cookie_expires: 31536000 });
  const s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID; s.onerror = () => { s.remove(); }; document.head.append(s);
};
const ev = (name, data = {}) => { if (!yes() || kid() || !loaded) return; gtag('event', name, data); };
// Перегляди сторінок рахує сам Google: перший і далі за історією браузера. У GA4 має бути ввімкнено «Зміни сторінки за подіями історії браузера»
const view = () => { window[OFF] = !yes() || kid(); if (!yes() || kid()) return; load(); };
// Відмовитися має бути так само легко, як погодитися: після «Вимкнути» прибираємо cookie й перезавантажуємо сторінку вже без Google
const wipe = () => document.cookie.split('; ').map((x) => x.split('=')[0]).filter((x) => x.startsWith('_ga')).forEach((x) => { for (const p of [PATH, '/']) for (const d of ['', '; domain=' + location.hostname]) document.cookie = `${x}=; path=${p}${d}; max-age=0`; });
const set = (on) => { store.set('stats', on ? 1 : 0); bar?.remove(); bar = null; draw(); if (on) return view(); window[OFF] = true; wipe(); if (loaded) location.reload(); };
const ask = () => {
  if (kid() || store.get('stats', null) !== null) { bar?.remove(); bar = null; return; } if (bar) return;
  bar = document.createElement('section'); bar.id = 'ask'; bar.setAttribute('aria-label', 'Згода на статистику');
  bar.innerHTML = `<p>Можна рахувати відвідини, щоб покращувати сайт? Через Google Analytics і cookie, без імен і реклами. Передумати можна в розділі «З собою». <a ${Route.to('privacy')}>Докладніше</a></p><div class="row"><button type="button">Ні</button><button type="button">Так</button></div>`;
  const [no, ok] = bar.querySelectorAll('button'); no.onclick = () => set(false); ok.onclick = () => set(true); document.getElementById('nav').after(bar);
};
// Перемикач у розділі «З собою» і на сторінці «Приватність і правила»
const toggle = () => { const p = document.querySelector('#view .page'); if (!p) return; const b = document.createElement('div'); b.className = 'paper'; b.id = 'stat'; b.innerHTML = '<p></p><button type="button"></button>'; const s = p.querySelector('[data-stat]'), f = p.querySelector('footer'); s ? s.replaceWith(b) : f ? f.before(b) : p.append(b); draw = () => { const on = yes(); b.children[0].textContent = on ? 'Статистику відвідин увімкнено. Імен, текстів листівок і відповідей вона не бачить.' : 'Статистику відвідин вимкнено.'; b.children[1].textContent = on ? 'Вимкнути статистику' : 'Дозволити статистику'; }; b.children[1].onclick = () => set(!yes()); draw(); };
const live = !window.SINGLE && location.hostname === HOST && top === self;
if (live) {
  if (!yes()) wipe();
  window.Stat = { ev, take: toggle, page(k) { route = k; used = false; view(); ask(); if (k === 'take' || k === 'privacy') toggle(); } };
  // Чим у розділі справді скористалися: одна подія за відвідини сторінки
  document.getElementById('view').addEventListener('click', (e) => {
    const a = e.target.closest('a[target=_blank]'); if (a && route === 'funds') return ev('fund_click', { fund: new URL(a.href).host.replace('www.', '') });
    const b = e.target.closest('button'); if (!b || used || SETS[route] || ['home', 'games', 'company', 'all', 'self', 'party', 'useful', 'take', 'privacy'].includes(route) || b.matches('.help')) return; used = true; ev('section_use', { section: route });
  }, true);
  addEventListener('appinstalled', () => ev('app_install'));
}
}
