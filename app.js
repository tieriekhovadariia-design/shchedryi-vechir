// Оболонка: меню, перемикання рівнів, збереження прогресу
// Без 'use strict' функція open() звідси затирає браузерний window.open, і YouTube у файлі для Telegram не відкривається.
'use strict';
{
const $ = (i) => document.getElementById(i), IDS = LEVELS.map((l) => l.id), cv = $('c'), c = cv.getContext('2d'), W = 390, H = 620;
let cur = -1, set = 'levels', L = null, game = null, scale = 1, last = 0, over = false, joked = false; const D = {};
try { joked = !!JSON.parse(localStorage.getItem('ti-sami') || '{}').joked; } catch {}
const done = (k) => D[k] ??= (() => { try { return new Set((JSON.parse(localStorage.getItem(SETS[k].key || 'set-' + k) || '{}').done || []).map((x) => typeof x === 'string' ? IDS.indexOf(x) : x)); } catch { return new Set(); } })();
const save = (k) => { try { localStorage.setItem(SETS[k].key || 'set-' + k, JSON.stringify({ done: [...done(k)], joked })); } catch {} };
const uri = (n) => SPRITES[n].startsWith('data:') ? SPRITES[n] : 'data:image/svg+xml,' + encodeURIComponent(SPRITES[n]);
// Детальні SVG один раз перетворюємо на готові картинки: так ігри малюють їх швидко
for (const n in SPRITES) { const i = new Image(); i.onload = () => { const h = 380, v = document.createElement('canvas'); v.height = h; v.width = Math.round(h * i.naturalWidth / i.naturalHeight); v.getContext('2d').drawImage(i, 0, 0, v.width, h); v.complete = true; v.naturalWidth = v.width; v.naturalHeight = h; IMG[n] = v; }; i.src = uri(n); }
let spot = null; // ставить підказку «далі» під поле
const clear = () => { spot = null; cv.style.transform = cv.style.transition = ''; $('box').querySelectorAll('.fin').forEach((e) => e.remove()); };

// Події для статистики (stats.js), якщо людина її дозволила
const stat = (name) => window.Stat?.ev(name, { game: set, level: cur + 1, level_name: L.name });
// Поки гра відкрита, сторінка під нею недоступна для клавіатури й читача екрана
const cover = (on) => { $('view').inert = $('nav').inert = on; };
function menu() { if (cur < 0) return; if (!over) stat('level_quit'); const at = cur; cur = -1; leaving = false; Tut.stop(); cover(false); $('end').hidden = true; window.showLevels?.(set, at); Fx.a($('game'), [{ opacity: 1 }, { opacity: 0 }], 220).then(() => { if (cur < 0) { game = null; clear(); $('game').hidden = true; } }); }
// Кнопки «до рівнів» роблять те саме, що «назад» у браузері: інакше в історії лишався б зайвий крок
let leaving = false; function quit() { if (cur < 0 || leaving) return; if (!Route.lv) return menu(); leaving = true; Route.back(); }
// Новий рівень заходить під сніговою завісою, повтор просто проявляється. Якщо поки падав сніг, людина пішла назад, рівень не відкриваємо
function open(i, k = set) { const from = cur; Fx.curtain(() => { if (cur === from && Route.at() === k) start(i, k); }); }
function retry() { start(cur); $('name').focus({ preventScroll: true }); Fx.a(cv, [{ opacity: 0, transform: 'scale(.97)' }, { opacity: 1, transform: 'none' }], 240); }
function start(i, k = set) {
  clear(); Tut.stop(); leaving = false; Route.level([k, i]);
  set = k; cur = i; over = false; const l = L = SETS[k].get(i); if (l.seed) seedRNG(l.seed);
  const was = $('game').hidden; $('end').hidden = true; $('game').hidden = false; cover(true); if (was) $('name').focus({ preventScroll: true });
  $('name').textContent = `${i + 1}. ${l.name}`; $('goal').textContent = l.goal;
  game = l.make({ win: (w) => finish(true, null, w), lose: (t, w) => finish(false, t, w), goal: (t) => { if (!over && $('goal').textContent !== t) $('goal').textContent = t; } });
  stat('level_start'); fit(); if (!i && !Tut.seen(k)) { const g = game; setTimeout(() => { if (game === g && !over) Tut.level(k); }, Fx.still ? 60 : 480); }
}
function finish(ok, text, wait) {
  if (over) return; over = true; held = false; const mine = game; stat(ok ? 'level_win' : 'level_fail'); if (ok) { done(set).add(cur); save(set); }
  setTimeout(() => { if (game === mine && cur >= 0) ok ? won() : lost(text || 'Спробуй ще раз, поспішати нікуди.'); }, (wait ?? .5) * 1000);
}
const add = (h) => { const e = document.createElement('template'); e.innerHTML = h.trim(); const x = e.content.firstChild; $('box').append(x); return x; };
// Де закінчується намальоване поле: у кожної гри воно своєї висоти, тож дивимось на саму картинку
function bottom() {
  try { const v = document.createElement('canvas'); v.width = 78; v.height = 124; const x = v.getContext('2d'); x.drawImage(cv, 0, 0, 78, 124); const d = x.getImageData(0, 0, 78, 124).data; for (let y = 123; y > 0; y--) { let n = 0; for (let i = 0; i < 78; i++) if (d[(y * 78 + i) * 4 + 3] > 40) n++; if (n > 3) return (y + 1) * 5; } } catch {}
  return H;
}
// Підказка стає одразу під полем; якщо місця мало, поле трохи піднімається або меншає
function under(hint) {
  const end = bottom();
  spot = () => {
    const h = $('box').clientHeight, free = h - hint.offsetHeight - 22, top = (h - H * scale) / 2, k = Math.min(1, free / (end * scale)), y = Math.max(0, Math.min(top, free - end * scale * k));
    cv.style.transformOrigin = '50% 0'; cv.style.transition = 'transform .3s'; cv.style.transform = `translateY(${y - top}px) scale(${k})`; hint.style.top = y + end * scale * k + 12 + 'px';
  };
  spot();
}
// Перемога: поле лишається відкритим, песик радіє, далі йдемо лише за дотиком
function won() {
  const last = cur === SETS[set].n - 1, all = done(set).size === SETS[set].n, mine = game; $('goal').textContent = L.yes;
  const b = add(`<button id="win" class="fin" aria-label="Вийшло! ${last ? 'До рівнів' : 'Далі'}"><b>${last && all ? 'Усі рівні!' : 'Вийшло!'}</b><img alt="" src="${uri(L.name === 'Врятуй песика' ? 'cat' : 'dog')}"><span>${last ? 'Торкнися, щоб вийти' : 'Торкнися, щоб іти далі'}</span></button>`), dog = b.querySelector('img'), hint = b.querySelector('span'); let ready = false; Live.lace(b);
  Fx.a(b.querySelector('b'), [{ transform: 'scale(1.9)', opacity: 0 }, { transform: 'none', opacity: 1, offset: .16 }, { transform: 'none', opacity: 1, offset: .78 }, { transform: 'translateY(-30px)', opacity: 0 }], 1900, { fill: 'forwards' });
  Fx.a(dog, [{ transform: 'translateX(130%)' }, { transform: 'translate(60%,-22%) rotate(-7deg)', offset: .45 }, { transform: 'translateX(0) scale(1.06,.94)', offset: .85 }, { transform: 'none' }], 620).then(() => Fx.a(dog, [{ transform: 'none' }, { transform: 'translateY(-16%) rotate(5deg)' }, { transform: 'scale(1.05,.95)' }, { transform: 'translateY(-16%) rotate(-5deg)' }, { transform: 'none' }], 1000, { iterations: 2, easing: 'ease-in-out' }));
  setTimeout(() => { if (!b.isConnected) return; ready = true; under(hint); hint.classList.add('on'); b.focus({ preventScroll: true }); }, 1200);
  b.onclick = () => { if (!ready || game !== mine) return; ready = false; last ? quit() : next(); };
}
// Поразка: сова визирає збоку й пояснює, поле видно
function lost(text) {
  const b = add(`<div id="lose" class="fin" role="status"><img alt="" src="${uri('owl')}"><div><p></p><div class="row"><button class="big" disabled>Ще раз</button><button disabled>До рівнів</button></div></div></div>`), [x, y] = b.querySelectorAll('button'); b.querySelector('p').textContent = text;
  Fx.a(b.querySelector('img'), [{ transform: 'translateX(-130%) rotate(-14deg)' }, { transform: 'translateX(6%) rotate(5deg)', offset: .7 }, { transform: 'none' }], 520); Fx.a(b.querySelector('div'), [{ transform: 'scale(.5)', opacity: 0 }, { transform: 'scale(1.04)', opacity: 1, offset: .75 }, { transform: 'none' }], 320, { delay: 320, fill: 'backwards' });
  setTimeout(() => { if (!b.isConnected) return; x.disabled = y.disabled = false; x.focus({ preventScroll: true }); }, 800); x.onclick = retry; y.onclick = quit;
}
function next() {
  const n = cur + 1;
  if (set === 'levels' && n === 4 && !joked) { joked = true; save(set); return show('fox', 'Рекламна пауза', 'Тут мало бути 30 секунд реклами. Ми подумали й вирішили, що не треба.', 'Дякую, далі', () => open(n), 'До рівнів', quit); }
  open(n);
}
function show(img, t, p, a, fa, b, fb) {
  $('endI').src = uri(img); $('endT').textContent = t; $('endP').textContent = p; $('endA').textContent = a; $('endB').textContent = b;
  $('endA').onclick = fa; $('endB').onclick = fb; $('end').hidden = false; $('endA').focus({ preventScroll: true });
}
function fit() {
  const b = $('box').getBoundingClientRect(); if (!b.width || !b.height) return;
  scale = Math.min(b.width / W, b.height / H); const d = Math.min(3, devicePixelRatio || 1);
  cv.style.width = W * scale + 'px'; cv.style.height = H * scale + 'px'; cv.width = W * scale * d; cv.height = H * scale * d;
  c.setTransform(scale * d, 0, 0, scale * d, 0, 0); spot?.();
}
const pt = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / scale, (e.clientY - r.top) / scale]; };
let held = false;
cv.addEventListener('pointerdown', (e) => { if (!game || over) return; held = true; cv.setPointerCapture(e.pointerId); game.down?.(...pt(e)); });
cv.addEventListener('pointermove', (e) => { if (game && !over && (held || game.hover)) game.move?.(...pt(e)); });
const up = (e) => { if (held && game && !over) game.up?.(...pt(e)); held = false; };
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
$('back').onclick = quit; $('again').onclick = retry;
addEventListener('resize', fit);
addEventListener('keydown', (e) => { if (game?.type && !over && $('end').hidden && !e.ctrlKey && !e.metaKey && !(e.key === 'Enter' && e.target.closest?.('button'))) { if (e.key === 'Enter' || e.key === 'Backspace') e.preventDefault(); game.type(e.key); } });
function loop(t) {
  const dt = Math.min(.033, (t - last) / 1000 || 0); last = t;
  if (game) { if ($('end').hidden) game.tick?.(dt); c.clearRect(0, 0, W, H); c.save(); game.draw(c); c.restore(); }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
window.APP = { rect(x, y, w, h) { const r = cv.getBoundingClientRect(), l = r.left + x * scale, t = r.top + y * scale; return { left: l, top: t, width: w * scale, height: h * scale, right: l + w * scale, bottom: t + h * scale }; }, start, open, uri, done, close() { if (cur >= 0) menu(); }, get game() { return game; }, get over() { return over; } };
}
