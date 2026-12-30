// Розділ «Для двох»: «Побачення» і «Дві половинки». Тексти в content-para.js, вигляд у site.css (блок «Для двох»).
// Сервера немає: програма побачення їде в самому посиланні після #z=, а загадки складаються з коду гри, тож обидва телефони бачать те саме.
'use strict';
const PARA = (() => {
const { SLOT, DATE, ASK, CODE, PHRASE } = PAIR;
const uri = (n) => typeof APP === 'undefined' ? '' : APP.uri(n);
const WHO = { mouse: 'Мишка', cat: 'Кіт', fox: 'Лисичка', bear: 'Ведмідь', hare: 'Зайчик', owl: 'Сова', dog: 'Песик', hog: 'Їжачок', goat: 'Коза', goose: 'Гусак' }, NM = { ...WHO, star: 'Зірка', tree: 'Ялинка', flower: 'Квітка', gift: 'Подарунок', mit: 'Рукавичка', pie: 'Печиво', note: 'Нота' };
const pic = (n) => `<img alt="${NM[n]}" src="${uri(n)}">`, esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const hash = (t) => { let h = 7; for (const c of t) h = Math.imul(h, 31) + c.codePointAt(0) | 0; return h; };
const rng = (a) => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const pick = (a, r = Math.random) => a[Math.floor(r() * a.length)], shuf = (a, r = Math.random) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// ---------- Малюнок: дві хатки й гірлянда між ними ----------
const WALL = { Вишнева: ['#84304a', '#6b2239'], Смарагдова: ['#23766b', '#175a52'], Медова: ['#cf9443', '#b0762c'], Волошкова: ['#4568b4', '#335096'], Біла: ['#f3ead8', '#dccfb4'], Бузкова: ['#77609f', '#5d4884'] };
const ROOF = {
  гострий: ['M150 26L284 160H16z', 'M150 20L292 162l-14 10L150 46 22 172 8 162z', 96],
  солома: ['M88 48H212Q256 78 288 164H12Q44 78 88 48z', 'M84 42H216Q262 72 296 166q-12 12-22 2-10 10-20 0-6 6-14-2-22-58-40-82H100q-18 24-40 82-8 8-14 2-10 10-20 0-10 10-22-2Q38 72 84 42z', 112],
  східці: ['M36 164V132H68V102H100V72H128V44h44v28h28v30h32v30h32v32z', 'M32 136V122h36v-30h32V62h28V34h44v28h28v30h32v30h36v14h-36v-30h-32V76h-28V48h-44v28h-28v30H68v30z', 104],
  мансарда: ['M20 164L50 96 104 44H196L250 96 280 164z', 'M12 166L44 92 100 38H200L256 92 288 166l-14 6L242 102 194 56H106L58 102 26 172z', 104]
};
const HEART = 'M0 10C-16-1-10-11-4-10q3 0 4 4 1-4 4-4 6-1 4 9Q6 5 0 10z', WINS = [[111, 173, 78, 84], [55, 281.5, 78, 84], [167, 281.5, 78, 84]];
const house = ({ wall, roof, who }, id) => {
  const [a, b] = WALL[wall], [rp, sp, ay] = ROOF[roof], light = wall === 'Біла', trim = '#fff3d9', red = '#c9303a';
  const orn = (y) => [70, 110, 150, 190, 230].map((x, i) => `<path d="M${x - 6} ${y}l6-5 6 5-6 5z" fill="${i % 2 ? '#e9b75a' : red}"/>${i < 4 ? [11, 20, 29].map((d) => `<circle cx="${x + d}" cy="${y}" r="1.7" fill="${light ? red : trim}"/>`).join('') : ''}`).join('');
  return `<defs><linearGradient id="${id}w" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient><radialGradient id="${id}l" cy=".7" r=".9"><stop stop-color="#fff0b8"/><stop offset=".6" stop-color="#ffcf6e"/><stop offset="1" stop-color="#ee9f45"/></radialGradient><linearGradient id="${id}r" x2="0" y2="1"><stop stop-color="${light ? '#9c6a43' : a}"/><stop offset="1" stop-color="${light ? '#7b4e30' : b}"/></linearGradient><clipPath id="${id}c"><circle cx="150" cy="${ay}" r="20"/></clipPath></defs>
  <path d="M214 40h28v62h-28z" fill="${red}"/><path d="M210 34h36v10q-9 6-18 0t-18 0z" fill="#f4f8ff"/>
  <path d="${rp}" fill="url(#${id}r)"/><path d="M38 160H262V400H38z" fill="url(#${id}w)"/><path d="M38 160h9v240h-9zM253 160h9v240h-9z" fill="${light ? '#c9b48c' : trim}" opacity=".85"/>
  <circle cx="150" cy="${ay}" r="25" fill="${trim}"/><circle cx="150" cy="${ay}" r="20" fill="url(#${id}l)"/><path d="M116 ${ay + 8}q-12-2-18 8 14 2 18-8zM184 ${ay + 8}q12-2 18 8-14 2-18-8z" fill="#e9b75a"/><circle cx="118" cy="${ay + 5}" r="3.6" fill="${red}"/><circle cx="182" cy="${ay + 5}" r="3.6" fill="${red}"/>
  <image href="${uri(who)}" x="124" y="${ay - 17}" width="52" height="66" preserveAspectRatio="xMidYMin meet" clip-path="url(#${id}c)"/>
  <path d="${sp}" fill="#f4f8ff"/><path d="M38 161.500h224v3H38z" fill="#cfdaf3"/>
  ${WINS.map(([x, y, w, h]) => { const fr = (d) => `M${x - d} ${y + h + d}V${y + 20}Q${x - d} ${y - d} ${x + w / 2} ${y - d}T${x + w + d} ${y + 20}V${y + h + d}z`, cx = x + w / 2; return `<path d="${fr(5)}" fill="${trim}"/><path d="${fr(0)}" fill="url(#${id}l)"/><path d="M${cx - 1.7} ${y}h3.4v${h}h-3.4zM${x} ${y + h / 2 - 5.700}h${w}v3.4h-${w}z" fill="${trim}"/><path d="M${x - 9} ${y + h + 4}h${w + 18}q3 7-5 7-6 5-13 0t-15 1-14-1-14 1-12-1q-8 1-5-7z" fill="#f4f8ff"/>`; }).join('')}
  ${orn(271)}<path d="M14 410q30-20 70-14 60-12 120 0 50-8 82 14z" fill="#f4f8ff"/>`;
};
// Лампочки загоряються з обох боків назустріч: lit з total
const BUL = ['#ffcb57', '#e8504f', '#6fc7a6', '#8fb4ff', '#f3a0b8'];
const street = (A, B, lit, total) => {
  const n = 14, k = Math.round(n / 2 * lit / total), x0 = 158, x1 = 362, full = lit >= total; let b = '';
  for (let i = 0; i < n; i++) { const t = (i + .5) / n, x = x0 + (x1 - x0) * t, y = 86 + 296 * t * (1 - t), q = Math.min(i, n - 1 - i), on = q < k, c = BUL[i % 5]; b += `<g transform="translate(${x} ${y})"${on ? ` class="p-bl" style="animation-delay:${q * .12}s"` : ''}>${on ? `<circle cy="9" r="17" fill="${c}" opacity=".24"/>` : ''}<path d="M-2.400 0h4.800v4h-4.800z" fill="#2d3a6e"/><path d="M0 3q7 5 5 10-2 5-5 6-3-1-5-6-2-5 5-10z" fill="${on ? c : '#5a689c'}"/></g>`; }
  const pal = (w, x) => `<image href="${uri(w)}" x="${x}" y="${full ? 160 : 170}" width="${full ? 86 : 62}" height="${full ? 92 : 76}" preserveAspectRatio="xMidYMax meet"/>`;
  return `<svg class="p-street" viewBox="0 0 520 262" role="img" aria-label="Гірлянда між двома хатками, засвічено ${lit} з ${total}"><defs><linearGradient id="p-sn" x2="0" y2="1"><stop stop-color="#eef3ff"/><stop offset=".45" stop-color="#dbe5fb"/><stop offset="1" stop-color="#dbe5fb" stop-opacity="0"/></linearGradient></defs><path d="M-500 275V240Q0 206 150 226T450 222 1000 240V275z" fill="url(#p-sn)"/>
  <path d="M${x0} 86Q260 234 ${x1} 86" fill="none" stroke="#26315f" stroke-width="3"/>${b}${full ? `<g transform="translate(260 122) scale(1.7)"><circle r="24" fill="#ffcb57" opacity=".25"/><path d="${HEART}" fill="#e8504f"/></g>` : ''}
  <g transform="translate(6 18) scale(.547)">${house(A, 'p-a')}</g><g transform="translate(350 18) scale(.547)">${house(B, 'p-b')}</g>${pal(A.who, full ? 168 : 158)}${pal(B.who, full ? 266 : 300)}</svg>`;
};
// Хатки складаються з обраних звірят, тому в різних пар вулиця різна
const scene = (a, b, lit, total) => { const [A, B] = [a, b].map((w, i) => ({ who: w, wall: Object.keys(WALL)[(Object.keys(WHO).indexOf(w) + i * 3) % 6], roof: pick(Object.keys(ROOF), rng(hash(w + a + b + i))) })); if (A.wall === B.wall) B.wall = A.wall === 'Вишнева' ? 'Медова' : 'Вишнева'; return street(A, B, lit, total); };
// Малюнки для карток розділу
const svgUri = (s) => 'data:image/svg+xml,' + encodeURIComponent(s), ART = {
  bach: () => svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 92"><g transform="rotate(-6 60 46)"><path d="M10 14a10 10 0 0 0 10-6h80a10 10 0 0 0 10 6v64a10 10 0 0 0-10 6H20a10 10 0 0 0-10-6z" fill="#fff6e4"/><path d="M24 20h72v52H24z" fill="none" stroke="#e9b75a" stroke-width="2.500" stroke-dasharray="5 4"/><path d="${HEART}" fill="#c9303a" transform="translate(60 47) scale(2)"/></g></svg>`),
  polo: () => svgUri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 110 90"><path d="M50 8H18Q8 8 8 18v54q0 10 10 10h32V58q-16 6-16-10t16-10z" fill="#e8504f"/><path d="M60 8h32q10 0 10 10v54q0 10-10 10H60V58q-16 6-16-10t16-10z" fill="#6fc7a6"/></svg>')
};

// Сніжинка з шести однакових променів. sig: чим її можна описати словами
const flake = (seed) => {
  const r = rng(seed), L = 40, n = 1 + Math.floor(r() * 3), q = Math.floor(r() * 3), c = ['#fff', '#ffe2a0', '#bcd3ff'][q]; let d = `M0 0V-${L}`;
  for (let i = 0; i < n; i++) { const y = 11 + (i + r() * .6) * 26 / n, l = 6 + r() * 11, s = r() < .3 ? 1 : -1; d += `M0-${y}l${l} ${s * l * .7}M0-${y}l${-l} ${s * l * .7}`; }
  const tip = Math.floor(r() * 4), t = ['', `<circle cy="-${L}" r="4.5" fill="${c}"/>`, `<path d="M0-${L + 6}l5 6-5 6-5-6z" fill="${c}"/>`, `<path d="M-7-${L}h14"/>`][tip], m = Math.floor(r() * 4), z = ['', '<circle r="9"/>', '<path d="M0-12L10.4-6V6L0 12-10.4 6V-6z"/>', `<circle r="6" fill="${c}"/>`][m];
  return { sig: [n, q, tip, m].join(), svg: `<svg viewBox="-52 -52 104 104" style="stroke:${c}" aria-hidden="true">${[0, 60, 120, 180, 240, 300].map((a) => `<g transform="rotate(${a})"><path d="${d}"/>${t}</g>`).join('')}${z}</svg>` };
};

// ---------- Дві половинки: загадки ----------
// hands робить, eyes підказує. make(r, lvl) повертає {name, tipH, tipE, hands(el, ok, no), eyes(el)}. Решта полів потрібна test-para.js
const orders = (A, n) => { const o = []; (function go(p) { if (p.length === n) return o.push(p); for (const s of A) if (!p.includes(s)) go([...p, s]); })([]); return o; }, clues = (L) => `<ul class="p-clue">${L.map(([a, b]) => `<li><span>${a}</span><p>${b}</p></li>`).join('')}</ul>`, focus = (el, i) => el.querySelector(`[data-i="${i}"]`)?.focus({ preventScroll: true });
const PZ = {
  lock(r, lvl) {
    const S = ['star', 'tree', 'flower', 'gift', 'mit', 'pie', 'note'], n = 4, ans = shuf(S, r).slice(0, n), perms = orders(S, n), C = [];
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) C.push(j === i + 1 ? [pic(ans[i]) + pic(ans[j]), 'стоять поруч, саме в такому порядку', (p) => p.indexOf(ans[i]) >= 0 && p[p.indexOf(ans[i]) + 1] === ans[j]] : [pic(ans[i]), `десь лівіше, ніж ${pic(ans[j])}`, (p) => p.indexOf(ans[i]) >= 0 && p.indexOf(ans[j]) > p.indexOf(ans[i])]);
    for (const s of S) if (!ans.includes(s)) C.push([pic(s), 'тут немає взагалі', (p) => !p.includes(s)]);
    C.push([pic(ans[0]), 'стоїть із краю', (p) => p[0] === ans[0] || p[3] === ans[0]], [pic(ans[2]), 'стоїть не з краю', (p) => p[1] === ans[2] || p[2] === ans[2]]);
    const at = Math.floor(r() * n), first = [pic(ans[at]), `стоїть на місці ${at + 1}`, (p) => p[at] === ans[at]];
    let L = perms, out = []; const add = (c) => { const m = L.filter(c[2]); if (m.length < L.length) { L = m; out.push(c); } }; if (lvl < 3) add(first); for (const c of shuf(C, r)) if (L.length > 1) add(c); if (L.length > 1) add(first); if (L.length > 1) ans.forEach((s, i) => add([pic(s), `стоїть на місці ${i + 1}`, (p) => p[i] === s]));
    for (const c of out.slice()) { const rest = out.filter((q) => q !== c); if (perms.filter((p) => rest.every((q) => q[2](p))).length === 1) out = rest; }
    out = shuf(out, r); const st = Array.from({ length: n }, () => Math.floor(r() * 7));
    return { name: 'Замок на скрині', tipH: 'Гортай значки, доки замок не відчиниться. Підказки бачить друга людина.', tipE: 'Поясни, у якому порядку стоять значки. Замок бачить друга людина.', ans, fits: () => perms.filter((p) => out.every((q) => q[2](p))),
      hands(el, ok, no) { const d = () => { el.innerHTML = `<div class="p-lock">${st.map((s, i) => `<button data-i="${i}" aria-label="Місце ${i + 1}: ${NM[S[s]]}">${pic(S[s])}<b>${i + 1}</b></button>`).join('')}</div><button class="big" data-t>Спробувати</button>`; el.querySelectorAll('[data-i]').forEach((b) => { b.onclick = () => { const i = b.dataset.i; st[i] = (st[i] + 1) % 7; d(); focus(el, i); }; }); el.querySelector('[data-t]').onclick = (e) => st.every((s, i) => S[s] === ans[i]) ? ok() : no(e.currentTarget, 'Ще не так. Перепитай підказки'); }; d(); },
      eyes(el) { el.innerHTML = clues(out); } };
  },
  light(r, lvl) {
    const n = lvl > 1 ? 4 : 3, k = n === 3 ? 4 : 7, want = new Set(shuf([...Array(n * n).keys()], r).slice(0, k)), mir = lvl > 2, on = new Set(), g = (f, tag) => `<div class="p-win" style="--n:${n}">${[...Array(n * n).keys()].map((i) => `<${tag} class="${f(i) ? 'on' : ''}" ${tag === 'button' ? `data-i="${i}" aria-label="Поверх ${n - Math.floor(i / n)}, вікно ${i % n + 1}" aria-pressed="${f(i)}"` : ''}></${tag}>`).join('')}</div>`;
    return { name: 'Де світиться', tipH: 'Увімкни світло в потрібних вікнах. Які саме, бачить друга людина.', tipE: mir ? 'Ти бачиш будинок із двору, а друга людина з вулиці. Ліворуч і праворуч поміняні!' : 'Поясни, у яких вікнах має бути світло.', want,
      hands(el, ok) { const d = () => { el.innerHTML = g((i) => on.has(i), 'button') + `<p class="p-cnt" role="status">Світиться ${on.size} з ${k}</p>`; el.querySelectorAll('[data-i]').forEach((b) => { b.onclick = () => { const i = +b.dataset.i; on.has(i) ? on.delete(i) : on.add(i); d(); focus(el, i); if (on.size === k && [...on].every((q) => want.has(q))) ok(); }; }); }; d(); },
      eyes(el) { el.innerHTML = g((i) => want.has(mir ? Math.floor(i / n) * n + n - 1 - i % n : i), 'i'); } };
  },
  home(r, lvl) {
    const n = 4, A = shuf(Object.keys(WHO), r).slice(0, n), pos = (p, a) => p.indexOf(a), perms = orders(A, n), C = [];
    for (let i = 0; i < n; i++) { for (let j = i + 1; j < n; j++) { C.push([pic(A[j]), `живе вище, ніж ${pic(A[i])}`, (p) => pos(p, A[j]) > pos(p, A[i])]); if (j === i + 1) C.push([pic(A[j]) + pic(A[i]), 'сусіди: між ними немає нікого', (p) => Math.abs(pos(p, A[j]) - pos(p, A[i])) === 1]); else C.push([pic(A[j]) + pic(A[i]), 'не сусіди, між ними ще хтось живе', (p) => Math.abs(pos(p, A[j]) - pos(p, A[i])) > 1]); } C.push([pic(A[i]), i % 3 === 0 ? 'живе або на першому, або на останньому поверсі' : 'живе не скраю', (p) => (pos(p, A[i]) % 3 === 0) === (i % 3 === 0)]); }
    if (lvl < 2) C.unshift([pic(A[1]), 'живе на другому поверсі', (p) => p[1] === A[1]]);
    let L = perms, out = []; for (const c of lvl < 2 ? [C[0], ...shuf(C.slice(1), r)] : shuf(C, r)) { const m = L.filter(c[2]); if (m.length < L.length) { L = m; out.push(c); } }
    for (const c of out.slice()) { const rest = out.filter((q) => q !== c); if (rest.length > 1 && perms.filter((p) => rest.every((q) => q[2](p))).length === 1) out = rest; }
    const h = Math.ceil(out.length / 2), e = out.slice(0, h), m = out.slice(h); let st = shuf(A, r), sel = -1; if (st.every((x, i) => x === A[i])) st.reverse();
    return { name: 'Хто де живе', tipH: 'Розсели звірят по поверхах. Торкнись двох, щоб поміняти місцями. Частина підказок у тебе, частина в другої людини.', tipE: 'Прочитай свої підказки вголос і подумайте разом. Будинок бачить друга людина.', ans: A, split: [e.length, m.length], fits: () => perms.filter((p) => out.every((q) => q[2](p))),
      hands(el, ok, no) { const d = () => { el.innerHTML = `<div class="p-fl">${[3, 2, 1, 0].map((i) => `<button data-i="${i}" aria-pressed="${sel === i}" aria-label="Поверх ${i + 1}: ${WHO[st[i]]}"><b>${i + 1}</b>${pic(st[i])}<span>${WHO[st[i]]}</span></button>`).join('')}</div>${clues(m)}<button class="big" data-t>Перевірити</button>`; el.querySelectorAll('[data-i]').forEach((b) => { b.onclick = () => { const i = +b.dataset.i; if (sel < 0) sel = i; else { [st[i], st[sel]] = [st[sel], st[i]]; sel = -1; } d(); focus(el, i); }; }); el.querySelector('[data-t]').onclick = (q) => st.every((x, i) => x === A[i]) ? ok() : no(q.currentTarget, 'Хтось не на своєму поверсі'); }; d(); },
      eyes(el) { el.innerHTML = clues(e); } };
  },
  trail(r, lvl) {
    const n = lvl > 1 ? 6 : 5, N = n * n, s = n * (n - 1) + Math.floor(r() * n), g = Math.floor(r() * n), nb = (i) => [i % n ? i - 1 : -1, i % n < n - 1 ? i + 1 : -1, i - n, i + n].filter((q) => q >= 0 && q < N); let path = null, tr = 0;
    while (!path || path.length < n + 3) { const seen = new Set([s]), p = [s]; while (p.at(-1) !== g) { const o = shuf(nb(p.at(-1)).filter((q) => !seen.has(q)), r); if (!o.length) { p.pop(); if (!p.length) break; continue; } seen.add(o[0]); p.push(o[0]); } if (p.length <= n * 2 + 4 || tr > 200) path = p; if (++tr > 400) break; }
    const bad = new Set([...Array(N).keys()].filter((i) => !path.includes(i) && r() < .72)); let at = s; const been = new Set([s]), grid = (f) => `<div class="p-trail" style="--n:${n}">${[...Array(N).keys()].map(f).join('')}</div>`;
    return { name: 'Стежка крізь сніг', tipH: 'Веди зайчика до подарунка по одній клітинці. Кучугур ти не бачиш, їх бачить друга людина.', tipE: 'Ти бачиш мапу з кучугурами, але не бачиш, де зараз зайчик. Питай і веди.', path, bad, nb,
      hands(el, ok) { const d = (hit) => { el.innerHTML = grid((i) => `<button data-i="${i}" class="${been.has(i) ? 'bn' : ''}${hit === i ? ' hit' : ''}" ${nb(at).includes(i) ? '' : 'tabindex="-1"'} aria-label="Ряд ${Math.floor(i / n) + 1}, клітинка ${i % n + 1}${i === at ? ', зайчик' : i === g ? ', подарунок' : ''}">${i === at ? pic('hare') : i === g ? pic('gift') : ''}</button>`) + `<p class="p-cnt" role="status">${hit != null ? 'Кучугура! Зайчик лишився на місці' : 'Торкнися сусідньої клітинки'}</p>`; el.querySelectorAll('[data-i]').forEach((b) => { b.onclick = () => { const i = +b.dataset.i; if (!nb(at).includes(i)) return; if (bad.has(i)) { d(i); return focus(el, i); } at = i; been.add(i); d(); focus(el, i); if (at === g) ok(); }; }); }; d(); },
      eyes(el) { el.innerHTML = grid((i) => `<i class="${bad.has(i) ? 'dr' : ''}">${i === g ? pic('gift') : i === s ? '<em>старт</em>' : ''}</i>`); } };
  },
  flake(r, lvl) {
    // У кожної сніжинки інший набір прикмет, тому дві різні не сплутати
    const k = [4, 6, 9][lvl - 1], seen = new Set(); let q = Math.floor(r() * 1e9); const next = () => { let f; do f = flake(q++); while (seen.has(f.sig)); seen.add(f.sig); return f; };
    const one = next(), side = () => shuf([one, ...Array.from({ length: k - 1 }, next)], r), a = side(), b = side(), G = (x, t) => `<div class="p-fk k${k}">${x.map((f, i) => `<${t} ${t === 'button' ? `data-i="${i}" aria-label="Сніжинка ${i + 1}"` : ''}>${f.svg}</${t}>`).join('')}</div>`;
    return { name: 'Спільна сніжинка', tipH: `У вас по ${k === 4 ? 'чотири сніжинки' : k === 6 ? 'шість сніжинок' : 'дев’ять сніжинок'}, але однакова лише одна. Описуйте їх і торкнися спільної.`, tipE: 'Описуй свої сніжинки: на що вони схожі? Однакова у вас лише одна.', a, b, one,
      hands(el, ok, no) { el.innerHTML = G(a, 'button'); el.querySelectorAll('[data-i]').forEach((x) => { x.onclick = () => a[x.dataset.i] === one ? ok() : no(x, 'Такої в другої людини немає'); }); }, eyes(el) { el.innerHTML = G(b, 'i'); } };
  }
};
// Код із трьох слів. Рівень складності захований у коді, тож домовлятися про нього окремо не треба
const lvlOf = (c) => (hash(c) % 3 + 3) % 3 + 1, newCode = (lvl, r = Math.random) => { let c; do c = shuf(CODE, r).slice(0, 3).join(' '); while (lvlOf(c) !== lvl); return c; };
const gameOf = (code) => { const lvl = lvlOf(code), r = rng(hash(code)), kinds = shuf(Object.keys(PZ), r).slice(0, 3); return { lvl, P: kinds.map((k) => ({ kind: k, ...PZ[k](r, lvl) })), phrase: pick(PHRASE, r) }; };
const readCode = (t) => { const c = t.trim().toLowerCase().split(/[\s,.-]+/); return c.length === 3 && c.every((w) => CODE.includes(w)) ? c.join(' ') : null; };

// ---------- Побачення: програма вечора ----------
// Вечір: st кроки, c зв’язок, m настрій, h що є під рукою, a і b звірята (a складає програму), k який крок зараз
const ACT = DATE.map(([n, d, t]) => ({ n, d, L: t.trim().split('\n').map((x) => { const [a, b, c, h, m, min, w] = x.split('|'); return { a, b, c, h: +h, m, min: +min, w }; }) }));
const FAZ = { 3: [[0, 2, 5], [0, 3, 5]], 5: [[0, 1, 2, 3, 5]], 6: [[0, 1, 2, 3, 4, 5]] };
const pool = (p, E) => { const f = ACT[p].L.map((x, i) => [x, i]).filter(([x]) => x.c.includes(E.c) && x.h <= E.h), m = f.filter(([x]) => x.m.includes(E.m)); return (m.length >= 3 ? m : f).map(([, i]) => i); };
const count = (len, E) => FAZ[len].reduce((s, f) => s + f.reduce((a, p) => a * pool(p, E).length, 1), 0);
// Заміна кроку. Випадковість береться з самого кроку, тому «Щось інше» на обох телефонах дає те саме
const swap = (x, E) => { const r = rng(x.s + 1 | 0), a = pool(x.p, E).filter((i) => i !== x.i); return { p: x.p, i: pick(a, r), s: Math.floor(r() * 1e9) }; };
// guest: у завданнях, де вгадують, підказку бачить лише та людина, що складала вечір
const text = (x, guest) => { if (x.own) return { a: 'Наш задум', b: x.own, min: 10 }; const A = ACT[x.p].L[x.i], r = rng(x.s); return { ...A, b: A.b.replace(/{(.+?)}/g, (_, k) => { const v = pick(SLOT[k], r); return guest && (k === 'sound' || (k === 'thing' && x.p === 2)) ? 'секрет, його бачить друга людина' : v; }), q: A.w?.startsWith('q:') ? shuf(ASK[A.w.slice(2)], r).slice(0, 3) : null }; };
const pack = (E) => { const b = new TextEncoder().encode(JSON.stringify([1, E.c, E.m, E.h, E.a, E.b, E.st.map((x) => x.own ? [x.p, x.i, x.s, x.own] : [x.p, x.i, x.s])])); let s = ''; for (const x of b) s += String.fromCharCode(x); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
// Посилання могли обрізати або переписати, тому перевіряємо кожне значення
const unpack = (t) => { try {
  const [v, c, m, h, a, b, L] = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), (x) => x.charCodeAt(0)))), int = (x, n) => Number.isInteger(x) && x >= 0 && x < n, has = (x) => typeof x === 'string' && Object.keys(WHO).includes(x);
  if (v !== 1 || !['v', 'g', 't', 'a'].includes(c) || !['n', 'j', 'p', 's'].includes(m) || !int(h, 3) || !has(a) || !has(b) || !Array.isArray(L) || L.length < 1 || L.length > 6) return null;
  const st = L.map(([p, i, s, own]) => int(p, ACT.length) && int(i, ACT[p].L.length) && int(s, 1e9) && (own === undefined || (typeof own === 'string' && own.trim() && own.length <= 200)) ? { p, i, s, ...(own ? { own } : {}) } : null);
  return st.every(Boolean) ? { st, c, m, h, a, b, k: 0 } : null; } catch { return null; } };

// ---------- Сторінки ----------
const MOOD = [['n', 'Ніжно'], ['j', 'Жартома'], ['p', 'Грайливо'], ['s', 'Спокійно']], CONN = [['v', 'Відеодзвінок'], ['g', 'Лише голос'], ['t', 'Листування'], ['a', 'Коли в кого виходить']], HAVE = [[0, 'Нічого особливого'], [1, 'Чай або перекус'], [2, 'Кухня']], LEN = [[3, 'Короткий'], [5, 'Звичайний'], [6, 'Довгий']], LVL = [[1, 'Легко'], [2, 'Середньо'], [3, 'Хитро']];
const HOW = { v: 'Бачите й чуєте одне одного.', g: 'Нічого не треба показувати, досить голосу.', t: 'Нічого не треба казати вголос.', a: 'Побачення на цілий день: кожен відповідає, коли має хвилину.' };
const UP = { plan: 'date', invite: 'plan', go: 'invite', end: 'date', play: 'half' }, SITE = 'https://tieriekhovadariia-design.github.io/shchedryi-vechir/';
let S = null, X = null, V, $, $$, root = '', shown = '', off = () => {};
const save = () => store.set('pair', S), load = () => { S ??= { me: 'fox', you: 'bear', m: 'n', c: 'v', h: 0, len: 5, lvl: 1, E: null, G: null, g: 0, code: '', gi: 0, side: 0, from: 0, ...store.get('pair', {}) }; }, E = () => S.g ? S.G : S.E, view = (lit, total) => { const e = root === 'date' && E(); return e ? scene(e.a, e.b, lit, total) : scene(S.me, S.you, lit, total); };
const chips = (k, o, on, cls = '') => `<div class="chips ${cls}">${o.map(([v, t]) => `<button type="button" data-${k}="${v}" aria-pressed="${v === on}">${t}</button>`).join('')}</div>`;
const zoo = (k, on) => `<div class="p-zoo">${Object.keys(WHO).map((w) => `<button type="button" data-${k}="${w}" aria-label="${WHO[w]}" aria-pressed="${w === on}"><img alt="" src="${uri(w)}"></button>`).join('')}</div>`;
const set = (t, h) => `<div class="paper p-set" role="group" aria-label="${t}"><h2>${t}</h2>${h}</div>`, icon = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
let tm = 0; const say = (t) => { let e = document.getElementById('p-say'); if (!e) { e = document.createElement('p'); e.id = 'p-say'; e.setAttribute('role', 'status'); document.body.append(e); } e.textContent = t; e.classList.add('on'); clearTimeout(tm); tm = setTimeout(() => e.classList.remove('on'), 2400); };
const no = (b, t) => { Fx.a(b, [{ transform: 'none' }, { transform: 'translateX(-7px)' }, { transform: 'translateX(7px)' }, { transform: 'none' }], 240); say(t); };
// Кроки всередині сторінки мають один спільний крок в історії: «назад» у браузері повертає на початок сторінки
const paint = (v, dir) => { off(); off = () => {}; shown = v; const f = () => { VIEW[v](); V.scrollTop = 0; if (v === root) return X.about(); $('.page').classList.add('p-in'); $('.top a').onclick = (e) => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); e.stopPropagation(); up(v); }; }; dir ? Fx.slide(V, f, dir) : f(); if (dir) { const h = $('h1'); h.tabIndex = -1; h.focus({ preventScroll: true }); } };
const to = (v, dir = 1) => { save(); if (v === root && Route.lv) return Route.back(); if (v !== root) Route.level([root, v]); paint(v, dir); };
const up = (v) => { if (v === 'play') { if (!S.from) return to('half', -1); S.from = 0; return to('go', -1); } if (v === 'invite' && S.g) return to('date', -1); to(UP[v], -1); };
const mine = (f) => X.sure('Замінити свій крок?', 'Його вписано вашими словами. Повернути їх потім не вийде.', 'Замінити', f);

const VIEW = {
date() {
  const cur = () => ({ c: S.c, m: S.m, h: S.h });
  V.innerHTML = X.page('Побачення', `${S.G ? `<div class="paper p-got"><h2>Запрошення від пари</h2><button class="big" id="got">Відкрити</button></div>` : ''}${S.E ? '<button id="old">' + (S.E.k ? 'Продовжити побачення' : 'Повернутися до складеного вечора') + '</button>' : ''}<div class="p-two">${set('Хто ти', zoo('pme', S.me))}${set('Хто твоя пара', zoo('pyou', S.you))}${set('Який сьогодні настрій', chips('pm', MOOD, S.m, 'p-2'))}${set('Як зустрічаєтеся', chips('pc', CONN, S.c, 'p-2') + '<p id="how"></p>')}${set('Який завдовжки вечір', chips('plen', LEN, S.len))}${set('Що є під рукою', chips('ph', HAVE, S.h))}</div><p class="note" id="cnt2" role="status"></p><button class="big" id="mk">Скласти вечір</button>`, 'apart', 'Кілька відповідей, і програма збереться під вас. Кожен крок потім можна замінити або вписати свій.');
  const upd = () => { const n = count(S.len, cur()), y = n % 100, z = n % 10; $('#how').textContent = HOW[S.c]; $('#cnt2').innerHTML = `<b>${n.toLocaleString('uk-UA')}</b> ${z === 1 && y !== 11 ? 'різний вечір' : z > 1 && z < 5 && (y < 12 || y > 14) ? 'різні вечори' : 'різних вечорів'} для вас за цими відповідями`; save(); }; upd();
  for (const k of ['me', 'you', 'm', 'c']) X.press('p' + k, (x) => { S[k] = x; upd(); }); for (const k of ['len', 'h']) X.press('p' + k, (x) => { S[k] = +x; upd(); });
  if (S.G) $('#got').onclick = () => { S.g = 1; to(S.G.k ? 'go' : 'invite'); }; if (S.E) $('#old').onclick = () => { S.g = 0; to(S.E.k ? 'go' : 'plan'); };
  const make = () => { S.g = 0; S.E = { ...cur(), a: S.me, b: S.you, k: 0, st: [] }; S.E.st = X.pick(FAZ[S.len]).map((p) => fresh(p)); to('plan'); };
  $('#mk').onclick = () => S.E?.st.some((x) => x.own || x.dr) ? X.sure('Скласти новий вечір?', 'Кроки, які ти вписуєш у цей, зникнуть.', 'Скласти', make) : make();
},
plan() {
  const e = E(), d = (f) => { $('#pl').innerHTML = e.st.map((x, i) => { const t = text(x); return `<li><small>${ACT[x.p].n}</small><h2>${esc(t.a)}</h2><div class="p-ac"><button data-pq="${i}" aria-label="Замінити крок">${icon('<path d="M20 11a8 8 0 0 0-14-5L4 8M4 4v4h4M4 13a8 8 0 0 0 14 5l2-2M20 20v-4h-4"/>')}</button><button data-pz="${i}" aria-pressed="${!!x.lock}" aria-label="Залишити крок">${icon(`<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V${x.lock ? '8a4 4 0 0 1 8 0v3' : '7a4 4 0 0 1 7.500-2'}"/>`)}</button><button data-po="${i}" aria-expanded="${!!x.ed}" aria-label="Вписати своє">${icon('<path d="M4 20l1-4L16 5l3 3L8 19zM14 7l3 3"/>')}</button></div>${x.ed ? `<div class="p-own"><textarea id="own" rows="3" maxlength="200" aria-label="Свій крок" placeholder="Наприклад: разом дивимося перше фото з нашої поїздки">${esc(x.dr ?? x.own ?? '')}</textarea><button data-ps="${i}">Готово</button></div>` : `<p>${esc(t.b)}</p>`}</li>`; }).join('');
    $('.lead').textContent = `${e.c === 'a' ? 'Без годинника: проходьте кроки, коли зручно кожному.' : `Приблизно ${e.st.reduce((a, x) => a + text(x).min, 0)} хв, але хто рахує.`} Замок залишає крок, решту можна перемішати.`;
    if ($('#own')) $('#own').oninput = (q) => { const x = e.st.find((y) => y.ed); if (x) { x.dr = q.target.value; save(); } }; on('pq', (i) => { keep(); const f = () => { e.st[i] = fresh(e.st[i].p, e.st[i].i); d(`[data-pq="${i}"]`); }; if (!e.st[i].own) return f(); d(`[data-pq="${i}"]`); mine(f); }); on('pz', (i) => { keep(); e.st[i].lock = e.st[i].lock ? 0 : 1; d(`[data-pz="${i}"]`); }); on('po', (i) => { const was = e.st[i].ed; keep(); e.st[i].ed = was ? 0 : 1; d(was ? `[data-po="${i}"]` : '#own'); }); on('ps', (i) => { keep(); d(`[data-po="${i}"]`); }); if (f) $(f)?.focus(); save(); };
  const on = (k, f) => $$(`[data-${k}]`).forEach((b) => { b.onclick = () => f(+b.dataset[k]); });
  // Вписане не губиться, хоч би яку кнопку натиснули
  const keep = () => { const x = e.st.find((q) => q.ed), v = $('#own')?.value.trim(); if (!x) return; delete x.ed; delete x.dr; if (v) { x.own = v; x.lock = 1; } else if (x.own) { delete x.own; x.lock = 0; } save(); };
  V.innerHTML = X.page('Програма вечора', `<ul class="list p-prog" id="pl"></ul><div class="row"><button id="mix">Перемішати решту</button><button class="big" id="inv">Запросити на побачення</button></div>`, 'date', ' '); off = keep; d();
  $('#mix').onclick = () => { keep(); if (e.st.every((x) => x.lock)) { d(); return say('Усі кроки під замком'); } e.st = e.st.map((x) => x.lock ? x : fresh(x.p, x.i)); d(); }; $('#inv').onclick = () => { keep(); to('invite'); };
},
invite() {
  const e = E(), n = e.st.length, g = S.g, again = e.k ? `<button ${g ? 'class="big"' : ''} id="pgo">Продовжити з кроку ${Math.min(e.k, n - 1) + 1} з ${n}</button>` : ''; // «назад» посеред вечора місця не губить
  V.innerHTML = X.page('Запрошення', `${view(0, n)}<div class="paper p-tick"><h2>${g ? 'Тебе запрошують на побачення' : 'Запрошую на побачення'}</h2><p>${e.c === 'a' ? 'Сьогодні, коли матимеш хвилину' : 'Сьогодні ввечері, на цьому самому місці'}</p><ol>${e.st.map((x) => `<li>${ACT[x.p].n}: ${x.own ? 'наш задум' : '…'}</li>`).join('')}</ol><p class="p-sm">Програма лишається сюрпризом. Видно лише, що вона є.</p></div>${g ? '' + again + `<button ${e.k ? '' : 'class="big"'} id="st">${e.k ? 'Почати спочатку' : 'Почати побачення'}</button>` : `${navigator.share ? '<button class="big" id="shr">Надіслати запрошення</button>' : ''}<div class="row"><button ${navigator.share ? '' : 'class="big"'} id="pcp">Скопіювати посилання</button><button id="st">${e.k ? 'Почати спочатку' : 'Почати побачення'}</button></div>${again}`}${g ? '' : '<p class="note">Пара відкриє посилання й матиме на екрані ту саму програму. Усе написане зберігається в самому посиланні, ми його не бачимо. Прочитати зможе кожен, хто має посилання.</p>'}`, 'date');
  $('#st').onclick = () => { e.k = 0; to('go'); }; if ($('#pgo')) $('#pgo').onclick = () => to('go'); if (g) return;
  const own = !window.SINGLE && top === self && /^https?:$/.test(location.protocol), link = () => (own ? Route.url('date') : SITE + SLUG.date + '/') + '#z=' + pack(e), sent = () => { e.sent = 1; save(); };
  $('#pcp').onclick = (b) => { X.copy(link(), b.currentTarget); sent(); }; if ($('#shr')) $('#shr').onclick = () => { navigator.share({ title: 'Запрошую на побачення', url: link() }).then(sent, (x) => { if (x?.name !== 'AbortError') { X.copy(link(), $('#pcp')); sent(); } }); };
},
go() {
  const e = E(), n = e.st.length, x = e.st[e.k = Math.min(e.k, n - 1)], t = text(x, S.g), at = e.k /* подвійний дотик не перестрибує крок */, clk = (s) => `<div class="p-clk" role="timer">${s}</div>`, mm = (s) => s > 59 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : s;
  V.innerHTML = X.page('Побачення', `${view(e.k, n)}<div class="paper p-act"><small>${ACT[x.p].n}. ${ACT[x.p].d}</small><h2>${esc(t.a)}</h2><p class="p-tx">${esc(t.b)}</p>${t.q ? `<ol>${t.q.map((q) => `<li>${q}</li>`).join('')}</ol>` : ''}${t.w && !t.q ? '<div id="wd"></div>' : ''}</div><div class="row"><button id="sw">Щось інше</button><button class="big" id="nx">${e.k < n - 1 ? 'Далі' : 'Засвітити останню лампочку'}</button></div>${S.g || e.sent ? '<p class="note">Хочете «Щось інше»? Натисніть обоє, і новий крок теж буде однаковий.</p>' : ''}`, 'date');
  $('#nx').onclick = () => { if (!x.own) store.set('pairU', [x.p + '-' + x.i, ...store.get('pairU', [])].slice(0, 40)); if (at < n - 1) { e.k = at + 1; to('go'); } else to('end'); }; $('#sw').onclick = () => { const f = () => { e.st[at] = swap(x, e); to('go'); }; x.own ? mine(f) : f(); };
  const w = $('#wd'); let iv = 0; off = () => clearInterval(iv); if (!w) return; const btn = (s, f) => { w.innerHTML = `<button>${s}</button>`; w.firstChild.onclick = f; };
  if (t.w === 'half') return btn('Відкрити загадки', () => { S.from = 1; S.code = newCode(1, rng(x.s)); S.side = S.g ? 1 : 0; S.gi = S.g || e.sent ? 0 : -1; to('play'); });
  if (t.w === 'sync') return btn('Спільний відлік', () => { let a = 0; w.innerHTML = clk('') + '<p class="p-sm">Обидва телефони чекають на початок тієї самої хвилини, тож відлік збігається сам.</p>'; const f = () => { const s = 60 - new Date().getSeconds(), c = w.firstChild; if (a && s > a) { clearInterval(iv); c.textContent = 'Бажання загадано'; return; } a = s; c.textContent = s; }; f(); iv = setInterval(f, 250); });
  btn(`Запустити ${mm(+t.w)}`, () => { const z = Date.now() + t.w * 1000; w.innerHTML = clk(mm(+t.w)); iv = setInterval(() => { const q = Math.max(0, Math.ceil((z - Date.now()) / 1000)); w.firstChild.textContent = q ? mm(q) : 'Час!'; if (!q) clearInterval(iv); }, 250); });
},
end() {
  const e = E(); e.k = 0; save(); V.innerHTML = X.page('Побачення', `${view(1, 1)}<div class="paper p-act"><h2>Гірлянда засвітилася</h2><p class="p-tx">${e.st.map((x) => esc(text(x).a)).join(', ')}. Такого вечора більше ні в кого не було.</p><p class="p-sm">Пройдені завдання телефон запам’ятав, наступного разу випадуть інші.</p></div><button class="big" id="nw">Ще одне побачення</button>`, 'date');
  $('#nw').onclick = () => { if (S.g) { S.g = 0; S.G = null; } else S.E = null; to('date', -1); };
},
half() {
  V.innerHTML = X.page('Дві половинки', `${view(3, 6)}<div class="p-two">${set('Почати нову гру', chips('plvl', LVL, S.lvl) + '<p>Отримаєш код із трьох слів. Назви його парі, і гра почнеться в обох.</p><button class="big" id="nw">Отримати код</button>')}${set('Мені назвали код', '<label class="p-lb">Три слова<input type="text" id="cd" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="40" placeholder="кіт сніг мед"></label><button id="jn">Приєднатися</button>')}</div>`, 'apart', 'У кожного на екрані лише половина загадки. П’ять видів загадок, понад 29 тисяч різних ігор. Потрібен лише голос.');
  X.press('plvl', (x) => { S.lvl = +x; save(); }); $('#nw').onclick = () => { S.code = newCode(S.lvl); S.gi = -1; S.side = S.from = 0; to('play'); };
  const join = () => { const c = readCode($('#cd').value); if (!c) return no($('#jn'), 'Потрібні три слова з коду, у тому самому порядку'); S.code = c; S.gi = S.from = 0; S.side = 1; to('play'); }; $('#jn').onclick = join; $('#cd').onkeydown = (e) => { if (e.key === 'Enter') join(); };
},
play() {
  const G = gameOf(S.code), i = S.gi, back = root === 'date' ? 'date' : 'half';
  if (i < 0) { V.innerHTML = X.page('Дві половинки', `${view(2, 6)}<div class="paper p-act"><p>Назви парі ці три слова</p><p class="p-code">${S.code}</p><p class="p-sm">Їх треба вписати на сторінці «Дві половинки», у полі «Мені назвали код».</p></div><button class="big" id="ok">Почати</button>`, back); $('#ok').onclick = () => { S.gi = 0; to('play'); }; return; }
  const fin = i >= 3, p = G.P[i], W = G.phrase.split(' '), h = i % 2 === S.side;
  V.innerHTML = X.page('Дві половинки', `<div class="p-dots" role="img" aria-label="${fin ? 'Фінал' : `Загадка ${i + 1} з 3`}">${[0, 1, 2, 3].map((k) => `<i class="${k <= i ? 'on' : ''}"></i>`).join('')}</div><div class="paper p-ph"><h2>${fin ? 'Спільна фраза' : p.name}</h2><p>${fin ? 'У тебе половина слів. Читайте по черзі, слово за словом.' : h ? p.tipH : p.tipE}</p><div id="pz"></div></div><button id="nx" class="${fin ? 'big' : 'p-next'}">${fin ? (S.from ? 'Повернутися на побачення' : 'Нова гра') : 'Наступна загадка'}</button><p class="note">Код: ${S.code}</p>`, back);
  if (fin) { $('#pz').innerHTML = `<p class="p-half">${W.map((w, k) => k % 2 === S.side ? esc(w) : `<u style="width:${Math.max(1.6, w.length * .55)}em"></u>`).join(' ')}</p>`; $('#nx').onclick = () => up('play'); return; }
  let done = 0, t = 0; off = () => clearTimeout(t); $('#nx').onclick = () => { S.gi++; to('play'); };
  const ok = () => { if (done) return; done = 1; t = setTimeout(() => { $('#pz').innerHTML = '<p class="p-won" role="status">Вийшло!</p>'; const b = $('#nx'); b.className = 'big'; b.textContent = i < 2 ? 'Далі, міняємося ролями' : 'До спільної фрази'; b.focus({ preventScroll: true }); }, 350); };
  h ? p.hands($('#pz'), ok, no) : p.eyes($('#pz'));
}
};
// Новий крок: спершу те, чого ще не було на минулих побаченнях
const fresh = (p, not) => { const U = store.get('pairU', []), all = pool(p, S.E), a = all.filter((i) => i !== not), b = a.filter((i) => !U.includes(p + '-' + i)); return { p, i: X.pick(b.length ? b : a), s: Math.floor(Math.random() * 1e9), lock: 0 }; };
const start = (r) => (x) => { X = x; ({ V, $, $$ } = X); load(); root = r; X.live(() => { off(); off = () => {}; shown = ''; document.getElementById('p-say')?.remove(); });
  const z = r === 'date' && Route.gift(); if (!z) return paint(r, 0);
  const e = unpack(z); if (!e) { paint(r, 0); return say('Посилання неповне. Попроси надіслати його ще раз'); }
  if (!S.E) { S.me = e.b; S.you = e.a; } S.G = e; S.g = 1; save(); Route.level(['date', 'invite']); paint('invite', 0); };

return { WHO, ART, scene, gameOf, readCode, newCode, lvlOf, ACT, pool, count, swap, text, pack, unpack, flake, CODE,
  pages: { date: start('date'), half: start('half') }, home: () => { load(); return scene(S.me, S.you, 4, 6); },
  // «Назад» і «вперед» у браузері, а також перезавантаження посеред вечора
  step(lv) { const v = lv && lv[0] === root && VIEW[lv[1]] ? lv[1] : root; if (v === shown) return; if ((v !== root && v !== 'play' && !E()) || (v === 'play' && !readCode(S.code))) return; paint(v, v === root ? -1 : 1); } };
})();
if (typeof module !== 'undefined') module.exports = PARA;
