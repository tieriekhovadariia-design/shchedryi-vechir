// Сімнадцять механік. Поле 390 x 620. make(G, n) -> { draw, tick, down, move, up }, де n = 0..13 це складність.
// Випадкове береться з генератора із зерном, тому рівень щоразу однаковий.
const IMG = {}, LEVELS = [];
let RNG = Math.random;
const seedRNG = (s) => { RNG = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const PI2 = Math.PI * 2, rnd = (a, b) => a + RNG() * (b - a), ri = (n) => Math.floor(RNG() * n), mix = (a, b, n) => a + (b - a) * Math.min(1, n / 13), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const INK = '#23264a', CREAM = '#fff6e4', GOLD = '#ffcb57', RED = '#c9303a', BLUE = '#2f6bb0', GREEN = '#1f7a5c', SNOW = '#eef3fb', PINK = '#ef8fa4', PLUM = '#7a4fc0';
const box = (c, x, y, w, h, r, f, s, lw = 2) => { c.beginPath(); c.roundRect(x, y, w, h, r); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = lw; c.stroke(); } };
const dot = (c, x, y, r, f, s, lw = 2) => { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, PI2); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = lw; c.stroke(); } };
const say = (c, t, x, y, size, col = CREAM, al = 'center') => { c.fillStyle = col; c.font = `400 ${size}px Kurale, serif`; c.textAlign = al; c.textBaseline = 'middle'; c.fillText(t, x, y); };
const pic = (c, n, x, y, h, flip) => { const i = IMG[n]; if (!i?.complete || !i.naturalWidth) return; const w = h * i.naturalWidth / i.naturalHeight; c.save(); c.translate(x, y); if (flip) c.scale(-1, 1); c.drawImage(i, -w / 2, -h, w, h); c.restore(); };
const ball = (c, x, y, r, col) => { dot(c, x, y, r, col); dot(c, x - r * .32, y - r * .36, r * .24, 'rgba(255,255,255,.75)'); };
// Рух: пружина, підскок, скалки. Випадкове тут не з RNG, щоб рівні лишалися однаковими.
const CALM = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion:reduce)').matches;
const spr = (o, k, to, d, s = 230, f = 15) => { if (CALM) { o[k] = to; return; } const v = o['_' + k] = (o['_' + k] || 0) + ((to - o[k]) * s - (o['_' + k] || 0) * f) * d; o[k] += v * d; };
const hop = (t, i = 0, h = 14, L = .42) => { const q = (t - i * .07) / L; return CALM || q <= 0 || q >= 1 ? 0 : Math.sin(q * Math.PI) * h; };
const pops = (q) => q <= 0 || CALM ? 1 : 1 + Math.sin(q * Math.PI * 2) * .22 * q; // q іде від 1 до 0
const bits = () => { const L = []; return { add(x, y, col, n = 9, v = 150) { if (!CALM) for (let i = 0; i < n; i++) { const a = Math.random() * PI2, s = v * (.4 + Math.random() * .6); L.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60, r: 2 + Math.random() * 4, t: 1, col }); } }, tick(d) { for (let i = L.length; i--;) { const b = L[i]; b.t -= d * 1.7; b.vy += 420 * d; b.x += b.vx * d; b.y += b.vy * d; if (b.t <= 0) L.splice(i, 1); } }, draw(c) { for (const b of L) { c.globalAlpha = Math.min(1, b.t * 1.6); dot(c, b.x, b.y, b.r, b.col); } c.globalAlpha = 1; } }; };
const spin = (c, x, y, a, f, sx = 1, sy = sx) => { c.save(); c.translate(x, y); c.rotate(a); c.scale(sx, sy); f(); c.restore(); };
const inside = (x, y, b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;
// те саме, але широкий малюнок зменшується, щоб не вилазити за фішку завширшки w
const fit = (c, n, x, y, h, w) => { const i = IMG[n], k = i?.naturalWidth ? Math.min(1, w * i.naturalHeight / i.naturalWidth / h) : 1; pic(c, n, x, y - h * (1 - k) / 2, h * k); };
const DATA = {}; // таблиці рівнів для gen-data.js і test-levels.js
const level = (id, name, goal, yes, make) => LEVELS.push({ id, name, goal, yes, make });

// 1. Шпильки. Вміст камер згори донизу: P коровай, W вода, F вогонь, I крига, . порожньо
// Крига на вогні чи у воді стає водою, тож одна крига гасить два вогні. Рядки добирає gen-data.js: чим далі, тим рідше щастить навмання.
const PINS = /*PINS*/["PWF",".PFW","PF.W","P.FWW",".PFIF","WWIPFW","PWFIWF","IPW.F.","PFWWIFF","PFFFWIW","PF.WWWI","PWIW.IFF","WPFW.IFF","IPWIW.FF"]/*END*/;
const pinStep = (st, pins) => { // один крок падіння; повертає 'win', текст поразки, true або false
  for (let i = st.length - 1; i >= 0; i--) {
    const a = st[i]; if (a === '.' || pins[i]) continue; st[i] = '.';
    if (i === st.length - 1) return a === 'P' ? 'win' : a === 'F' ? 'Гаряче! Спершу погаси вогонь.' : a === 'I' ? 'На ведмедя зʼїхала крига. Розтопи її вогнем.' : 'Ведмідь мокрий і без короваю.';
    const b = st[i + 1], two = a + b; if (b === '.' || b === a) st[i + 1] = a; else if (two.includes('P')) return two.includes('W') ? 'Коровай розмок у воді.' : two.includes('I') ? 'Коровай примерз до криги.' : 'Коровай згорів.'; else if (two.includes('I')) st[i + 1] = 'W', st.steam = i + 1; else st[i + 1] = '.', st.steam = i + 1;
    return true;
  }
  return false;
};
level('pin', 'Витягни шпильку', 'Дай ведмедеві коровай. Торкайся шпильок.', 'Ведмідь ситий, коровай цілий, нікого не обпекло.', (G, n) => {
  const st = PINS[Math.min(n, PINS.length - 1)].split(''), M = st.length, H = 372 / M, X = 125, w = 140, pins = st.map(() => 1), pull = st.map(() => 0), off = st.map(() => 0); if (st.includes('I')) G.goal('Дай ведмедеві коровай. Крига на вогні стає водою.'); let steam = 0, sy = 0, end = false, t = 0, wait = 0, fed = 0, yay = 0;
  return {
    st, pins, M, H, y: (i) => 58 + (i + 1) * H,
    down(x, y) { if (end || wait > 0) return; const i = Math.round((y - 58) / H) - 1; if (i >= 0 && i < M && pins[i] && Math.abs(y - 58 - (i + 1) * H) < Math.min(28, H / 2)) { pins[i] = 0; wait = .16; } },
    tick(d) { t += d; if (fed) yay += d; steam = Math.max(0, steam - d * .8); pins.forEach((p, i) => { if (!p) pull[i] = Math.min(1, pull[i] + d * 5); off[i] = Math.max(0, off[i] - d * 7); }); if (end || (wait -= d) > 0) return; const was = st.slice(), q = pinStep(st, pins); if (q === true) { wait = .15; st.forEach((k, i) => { if (k !== was[i] && k !== '.') off[i] = 1; }); if (st.steam) { steam = 1; sy = st.steam; st.steam = 0; } } else if (q === 'win') { end = true; fed = 1; G.win(1.1); } else if (q) { end = true; G.lose(q); } },
    draw(c) {
      SK.frame(c, X - 9, 49, w + 18, 390); SK.snow(c, X - 24, 40, w + 48, 15); pic(c, 'bear', 195, 618 - hop(yay - .45, 0, 26) - hop(yay - .95, 0, 14), 158); if (!fed) say(c, 'ням?', 290, 500, 24); else { const q = Math.min(1, yay / .4); pic(c, 'korovai', 195, 460 + q * q * 122, 50); }
      c.save(); c.beginPath(); c.roundRect(X - 4, 54, w + 8, 380, 10); c.clip();
      st.forEach((k, i) => { const y = 58 + (i - off[i]) * H + H - 8, h = Math.min(H - 14, 80), wave = () => { for (let q = 0; q <= w + 8; q += 4) c.lineTo(X - 4 + q, y - h + Math.sin(q / 16 + t * 2.6) * 3); };
        if (k === 'W') { c.fillStyle = SK.grad(c, y - h, h, '#7cc8f7', '#1f6fc4'); c.beginPath(); c.moveTo(X - 4, y + 2); wave(); c.lineTo(X + w + 4, y + 2); c.fill(); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2.5; c.beginPath(); wave(); c.stroke(); for (let b = 0; b < 6; b++) { const u = (t * .35 + b * .31) % 1; dot(c, X + 14 + b * 23 + Math.sin(t * 2 + b) * 3, y - 6 - u * (h - 14), 2 + b % 3, `rgba(255,255,255,${.5 * (1 - u)})`); } }
        if (k === 'F') for (let q = 0; q < 5; q++) SK.flame(c, X + 14 + q * 28, y, h * .82 + Math.sin(t * 6 + q * 2) * h * .12, t, q);
        if (k === 'I') for (let q = 0; q < 3; q++) SK.put(c, 'ice1', X + q * (w / 3) - 1, y - Math.min(h, 46) + 2, w / 3 + 2, Math.min(h, 46));
        if (k === 'P') { SK.sh(c, 6, 3); pic(c, 'korovai', 195, y, Math.min(72, H - 14)); SK.no(c); } }); c.restore();
      if (steam) for (let i = 0; i < 9; i++) dot(c, X + 8 + i * 16, 58 + (sy + .6) * H - (1 - steam) * 70 - (i % 3) * 14, 18, `rgba(255,255,255,${steam * .35})`);
      pins.forEach((p, i) => { if (pull[i] >= 1) return; const y = 58 + (i + 1) * H - 3, h = Math.min(36, H * .62); c.globalAlpha = 1 - pull[i]; SK.sh(c, 6, 4); SK.put(c, 'pin', X - 34 + pull[i] * 260, y - h / 2, 640 / 92 * 36, h); SK.no(c); c.globalAlpha = 1; });
    }
  };
});

// 2. Колір до кольору
const POUR = /*POUR*/[[[2,2,0,1],[0,1,0,2],[1,0,1,2],[],[]],[[2,2,0,2],[1,0,1,2],[1,0,0,1],[],[]],[[1,3,2,1],[1,0,2,3],[1,2,0,3],[3,0,0,2],[],[]],[[1,2,0,1],[2,0,3,1],[3,3,3,1],[0,2,0,2],[]],[[1,3,3,0],[1,4,3,0],[1,3,2,1],[0,4,0,2],[2,4,2,4],[],[]],[[2,2,2,1],[0,0,2,0],[4,4,1,0],[1,1,4,3],[3,3,4,3],[]],[[2,1,4,1],[0,4,2,0],[0,4,0,1],[3,3,3,1],[2,3,4,2],[]],[[0,4,3,5],[0,1,3,4],[1,5,1,4],[4,2,5,3],[0,2,5,2],[1,3,2,0],[],[]],[[4,0,3,5],[5,5,0,0],[4,1,2,2],[1,4,0,3],[3,2,5,1],[2,3,1,4],[]],[[1,5,0,0],[5,5,4,5],[1,4,4,3],[2,2,0,2],[3,4,3,1],[3,1,2,0],[]],[[3,5,4,0],[2,0,1,4],[2,0,6,5],[4,1,5,3],[6,3,6,2],[2,0,5,6],[4,1,3,1],[],[]],[[1,2,3,0],[2,0,0,4],[0,3,1,4],[5,4,5,2],[5,4,3,3],[1,5,2,1],[]],[[1,6,4,4],[1,1,1,4],[5,3,0,0],[2,6,2,5],[4,2,0,6],[5,3,5,2],[3,3,6,0],[]],[[1,5,3,1],[3,6,2,4],[0,6,3,2],[4,4,0,0],[1,0,6,3],[5,1,5,5],[4,2,6,2],[]]]/*END*/;
level('pour', 'Налий узвар', 'Збери кожен колір в одній карафці.', 'Усе по кольорах, жоден узвар не змішався.', (G, n) => {
  const g = POUR[Math.min(n, POUR.length - 1)].map((a) => a.slice()), cols = Math.ceil(g.length / 2), gw = cols > 4 ? 58 : cols > 3 ? 68 : 80, sx = 390 / cols, up = g.map(() => ({ y: 0 })); let sel = -1, no = 0, fx = null, yay = 0, won = false;
  const pos = (i) => ({ x: sx * (i % cols + .5) - gw / 2, y: 60 + Math.floor(i / cols) * 280, w: gw, h: 220 });
  const pour = (a, b) => { const A = g[a], B = g[b]; if (!A.length || B.length > 3 || (B.length && B.at(-1) !== A.at(-1))) return false; const k = A.at(-1); while (A.length && A.at(-1) === k && B.length < 4) B.push(A.pop()); return true; };
  return {
    g, pour, pos,
    down(x, y) { const i = g.findIndex((_, j) => { const p = pos(j); return inside(x, y, { x: p.x - 8, y: p.y - 30, w: p.w + 16, h: p.h + 50 }); }); if (i < 0) return (sel = -1); if (sel < 0) { if (g[i].length) sel = i; return; } const was = g[i].length; if (i !== sel) { if (pour(sel, i)) fx = { a: sel, b: i, k: g[i].at(-1), n: g[i].length - was, t: 0 }; else no = .3; } sel = -1; if (g.every((a) => !a.length || (a.length === 4 && a.every((k) => k === a[0])))) { won = true; G.win(1); } else if (!g.some((a, p) => g.some((b, q) => p !== q && a.length && b.length < 4 && (b.length ? b.at(-1) === a.at(-1) : a.some((k) => k !== a[0]))))) G.lose('Далі переливати нікуди. Бережи порожню карафку до останнього.', .9); },
    tick(d) { no = Math.max(0, no - d); if (fx && (fx.t += d / .62) >= 1) fx = null; if (won && !fx) yay += d; up.forEach((u, i) => spr(u, 'y', i === sel ? 24 : 0, d, 300, 15)); },
    draw(c) { UZ.draw(c, { g, pos, up, fx, no, yay, sel }); }
  };
});

const SLED = { [RED]: 0, [BLUE]: 1, [GREEN]: 2, '#c07a1c': 3, [PLUM]: 4 };
// 3. Стоянка. Санчата їдуть уперед, доки не впруться, і назад не вертаються. Тому, хто поїде зарано, той перекриє шлях іншим.
// Рухів рівно стільки, скільки треба, тож зайва зупинка чи дотик до затиснутих санчат теж коштує.
// [клітинок у ряду, скільки санчат, зерно, рухів]: добирає gen-data.js
const PARK = /*PARK*/[[5,6,20435987,0],[5,7,13564786,0],[5,7,65442669,9],[5,9,22235005,11],[6,9,22357566,11],[6,10,97470350,11],[6,12,61167100,13],[6,13,33785051,14],[7,13,7106259,14],[7,15,11300217,16],[7,16,73767426,17],[8,18,59353217,19],[8,20,63310182,21],[8,21,46198809,23]]/*END*/, WAY = [[1, 0], [0, 1], [-1, 0], [0, -1]];
// Складаємо від кінця: заводимо санчата з краю й відкочуємо назад тих, хто впирався. Тому рівень завжди прохідний.
const parkGen = ([N, C, z]) => { seedRNG(z); const L = [], at = (x, y) => x < 0 || y < 0 || x >= N || y >= N || L.some((k) => k.cells.some(([a, b]) => a === x && b === y));
  for (let t = 0; t < 900; t++) { if (L.length < C && RNG() < .35) { const d = ri(4), [dx, dy] = WAY[d], x = ri(N), y = ri(N), k = { d, cells: [[x, y], [x - dx, y - dy]] }; if (k.cells.some(([a, b]) => at(a, b)) || parkRun(L, k, N) !== Infinity) continue; L.push(k); }
    else if (L.length) { const k = L[ri(L.length)], [dx, dy] = WAY[k.d], [x, y] = k.cells[0]; if (!(x + dx >= 0 && y + dy >= 0 && x + dx < N && y + dy < N && at(x + dx, y + dy))) continue; let m = 0; while (m < N && !at(k.cells[1][0] - dx * (m + 1), k.cells[1][1] - dy * (m + 1))) m++; if (m) { const r = 1 + ri(m); k.cells = k.cells.map(([a, b]) => [a - dx * r, b - dy * r]); } } }
  return L; };
// скільки клітинок проїде до перешкоди; Infinity, якщо виїде зовсім
const parkRun = (L, k, N) => { const [dx, dy] = WAY[k.d]; let [x, y] = k.cells[0], n = 0; for (;;) { x += dx; y += dy; if (x < 0 || y < 0 || x >= N || y >= N) return Infinity; if (L.some((o) => o !== k && !o.go && o.cells.some(([a, b]) => a === x && b === y))) return n; n++; } };
level('park', 'Випусти санчата', 'Санчата їдуть уперед, доки не впруться. Випусти всіх.', 'Стоянка порожня, усі поїхали кататися.', (G, n) => {
  const P = PARK[Math.min(n, PARK.length - 1)], N = P[0], LIM = P[3] || 0, S = 360 / N, z = S / 60, ox = 15, oy = 110, D = WAY, cars = parkGen(P).map((k, i) => ({ ...k, m: 0, b: 0, o: 0, col: [RED, BLUE, GREEN, '#c07a1c', PLUM][i % 5] })); let end = false, used = 0; if (LIM) G.goal(`Санчата їдуть, доки не впруться. Випусти всіх за ${LIM} ${LIM % 100 > 10 && LIM % 100 < 15 ? 'рухів' : LIM % 10 === 1 ? 'рух' : LIM % 10 > 1 && LIM % 10 < 5 ? 'рухи' : 'рухів'}.`);
  const at = (x, y) => cars.find((k) => !k.go && k.cells.some(([a, b]) => a === x && b === y)), run = (k) => parkRun(cars, k, N), clear = (k) => run(k) === Infinity;
  return {
    cars, clear, S,
    down(x, y) { const k = at(Math.floor((x - ox) / S), Math.floor((y - oy) / S)); if (!k || end) return; used++; const r = run(k); if (r === Infinity) k.go = true; else if (r) { const [dx, dy] = D[k.d]; k.cells = k.cells.map(([a, b]) => [a + dx * r, b + dy * r]); k.o += r * S; } else k.b = .3; const L = cars.filter((q) => !q.go); if (L.length && L.every((q) => !run(q))) { end = true; G.lose('Затор! Хтось виїхав зарано й перекрив шлях. Почни з тих, хто нікому не заважає.', .9); } else if (LIM && L.length > LIM - used) { end = true; G.lose('Рухів уже замало. Шукай, хто може виїхати без зайвої зупинки.', .9); } },
    tick(d) { for (const k of cars) { if (k.go) k.m += d * 900; k.o = CALM ? 0 : Math.max(0, k.o - d * 700); k.b = Math.max(0, k.b - d); } if (cars.every((q) => q.go && q.m > 320)) G.win(); },
    draw(c) {
      SK.frame(c, ox - 6, oy - 6, N * S + 12, N * S + 12, .36); for (let i = 0; i < N * N; i++) box(c, ox + (i % N) * S + 2.5, oy + Math.floor(i / N) * S + 2.5, S - 5, S - 5, 8, 'rgba(150,180,255,.12)');
      say(c, LIM ? `Санчат: ${cars.filter((k) => !k.go).length}   Рухів: ${Math.max(0, LIM - used)}` : 'Лишилося: ' + cars.filter((k) => !k.go).length, 195, 60, 26);
      for (const k of cars) { if (k.m > 700) continue; const [dx, dy] = D[k.d], cx = ox + (k.cells[0][0] + k.cells[1][0] + 1) / 2 * S + dx * (k.m - k.o + Math.sin(k.b * 50) * k.b * 16), cy = oy + (k.cells[0][1] + k.cells[1][1] + 1) / 2 * S + dy * (k.m - k.o + Math.sin(k.b * 50) * k.b * 16); c.save(); c.translate(cx, cy); c.rotate(k.d * Math.PI / 2); c.scale(z, z); box(c, -50, -17, 88, 38, 12, 'rgba(6,14,46,.35)'); SK.put(c, 'sled' + SLED[k.col], -60, -26, 120, 52.5); c.restore(); }
    }
  };
});

// 4. Ворота множення. Перші два рівні: бери більше. Далі гусятник приймає лише певне число гусей, а всі ворота видно наперед:
// шлях треба порахувати до старту, і найбільше число майже завжди веде повз.
const goosePlan = (G, lv) => {
  const K = [0, 0, 3, 3, 4, 4, 5, 5, 5, 6, 6, 6, 7, 7][lv]; let GATES, lo, hi, st;
  for (;;) { st = 3 + ri(6); GATES = []; for (let i = 0; i < K; i++) { const op = () => { const o = '+×−+−'[ri(5)]; return o + (o === '×' ? 2 + (RNG() < .25) : 2 + ri(o === '−' ? 7 : 12)); }; let a = op(), b = op(); while (a[0] === b[0]) b = op(); GATES.push([a, b]); }
    const E = []; let bad = false; for (let m = 0; m < 1 << K; m++) { let v = st; for (let i = 0; i < K; i++) { v = +(GATES[i][m >> i & 1][0] === '×' ? v * GATES[i][m >> i & 1].slice(1) : v + (GATES[i][m >> i & 1][0] === '+' ? 1 : -1) * GATES[i][m >> i & 1].slice(1)); if (v < 1) bad = true; } E.push(v); } if (bad || Math.max(...E) > 160) continue;
    let g = st; for (const q of GATES) g = Math.max(calc(g, q[0]), calc(g, q[1])); const t = E[ri(E.length)], w = lv < 6 ? 2 : 1; lo = t - ri(w + 1); hi = lo + w; const ok = E.filter((v) => v >= lo && v <= hi).length; if (g <= hi * 1.1 || t < 12 || ok > (lv < 5 ? 2 : 1)) continue; break; }
  G.goal(`У гусятнику місця на ${lo}–${hi} гусей. Спершу порахуй шлях.`); return gooseRun(G, { K, GATES, sp: 190, need: lo, top: hi, n: st });
};
const calc = (n, g) => { const v = +g.slice(1); return Math.max(0, Math.floor(g[0] === '×' ? n * v : g[0] === '÷' ? n / v : g[0] === '+' ? n + v : n - v)); };
level('gates', 'Гусяча зграя', 'Веди гусей у вигідніші ворота.', 'Зграя така велика, що луна йде полем.', (G, lv) => {
  if (lv > 1) return goosePlan(G, lv);
  const K = 5 + lv, GATES = [], sp = 190 + lv * 25; let best = 5;
  while (GATES.length < K) { // пари воріт із близьким, але різним результатом
    const op = () => { const o = best > 220 ? '−÷+'[ri(3)] : best < 18 ? '+×+'[ri(3)] : '+×−+÷'[ri(5)]; return o + (o === '×' ? 2 + ri(best < 60 ? 2 : 1) : o === '÷' ? 2 : Math.max(2, Math.round(best * rnd(.15, .9)))); }, a = op(), b = op(), x = calc(best, a), y = calc(best, b), hi = Math.max(x, y), lo = Math.min(x, y);
    if (hi === lo || hi < 6 || hi > 420 || lo / hi > mix(.8, .93, lv) || lo / hi < mix(0, .45, lv) || hi < best * .55) continue; GATES.push([a, b]); best = hi;
  }
  const need = Math.max(5, Math.floor(best * mix(.62, .9, lv))); G.goal(`Веди гусей у вигідніші ворота. Потрібно ${need}.`);
  return gooseRun(G, { K, GATES, sp, need, n: 5 });
});
const gooseRun = (G, { K, GATES, sp, need, top, n }) => {
  const endY = K * 330 + 340, fits = () => n >= need && n <= (top ?? 1e9), goalT = top ? `${need}–${top}` : `${need}`; let x = 195, tx = 195, y = 0, i = 0, end = false, pop = 0, yay = 0, go = !top;
  return {
    get n() { return n; }, get i() { return i; }, GATES, need, top, hover: true,
    down(a) { if (!go) { go = true; tx = x = 195; return; } tx = a; }, move(a) { if (go) tx = a; },
    tick(d) { if (end) { yay += d; return; } if (!go) return; x += (clamp(tx, 40, 350) - x) * Math.min(1, d * 14); y += d * sp; pop = Math.max(0, pop - d * 3); if (i < K && y > (i + 1) * 330) { n = calc(n, GATES[i][x < 195 ? 0 : 1]); i++; pop = 1; if (!n) { end = true; G.lose('Гуси розлетілися. Обирай, де їх більшає.'); } } if (y > endY) { end = true; fits() ? G.win() : G.lose(top ? `Прилетіло ${n}, а місця на ${goalT}. Перерахуй шлях з кінця.` : `Прилетіло ${n}, а треба ${need}. Порахуй, які ворота вигідніші.`); } },
    draw(c) {
      box(c, 20, 0, 350, 620, 22, SK.grad(c, 0, 620, '#b9cdf2', '#f4f8ff')); for (let k = 0; k < 26; k++) { const q = (k * 97 + y) % 660 - 20; dot(c, 34 + (k * 131) % 322, q, 2 + k % 3, k % 2 ? 'rgba(255,255,255,.95)' : 'rgba(140,168,222,.35)'); } SK.dash(c, () => { c.lineDashOffset = -y; c.setLineDash([2, 16]); c.moveTo(195, 0); c.lineTo(195, 620); }, '#8fabdf', 6); c.lineDashOffset = 0;
      for (const X of [20, 370]) SK.rod(c, 9, (o) => { c.moveTo(X + o, 0); c.lineTo(X + o, 620); });
      GATES.forEach((g, k) => { const gy = 500 - ((k + 1) * 330 - y); if (gy < -80 || gy > 660 || k < i) return; g.forEach((t, s) => { const good = '+×'.includes(t[0]); SK.sh(c, 9, 5); SK.wide(c, good ? 'plate0' : 'plate1', 27 + s * 170, gy - 64, 166, 68); SK.no(c); say(c, t, 110 + s * 170, gy - 28, 36, '#fff'); }); });
      const fy = 500 - (endY - y); if (fy > -60) { SK.wide(c, 'plate2', 24, fy - 58, 342, 56); say(c, 'Потрібно ' + goalT, 195, fy - 29, 26, INK); }
      const m = Math.min(n, 70), F = []; for (let k = 0; k < m; k++) { const r = 5 * Math.sqrt(k) * 1.75, a = k * 2.4; F.push([clamp(x + Math.cos(a) * r, 34, 356), 530 + Math.sin(a) * r * .8 + Math.sin(y / 14 + k) * 2 - (fits() ? Math.max(0, Math.sin(yay * 9 - k * .5)) * 13 * (yay > 0) : 0), k]); } F.sort((a, b) => a[1] - b[1]).forEach(([a, b, k]) => pic(c, 'goose', a, b, 30, k % 2));
      SK.tag(c, n, x, 593, '#2f63c8', '#17357f', 26 + pop * 6, 76);
      if (top) { // план усіх воріт: до старту великий, у дорозі маленький
        const s = go ? 1 : 1.9, W = 118 * s, h = 22 * s, Y = go ? 8 : 40, X = 195 - W / 2; box(c, X, Y, W, h * (K + 1) + 8, 12, go ? 'rgba(9,20,62,.72)' : 'rgba(9,20,62,.93)', '#e0a93c', 2); say(c, 'Треба ' + goalT, 195, Y + 4 + h / 2, 13 * s, '#ffe2a0');
        GATES.forEach((g, k) => { const yy = Y + 4 + h * (k + 1); if (go && k === i) box(c, X + 4, yy + 1, W - 8, h - 2, 6, 'rgba(255,214,120,.28)'); g.forEach((q, j) => say(c, q, 195 + (j ? 1 : -1) * W / 4, yy + h / 2, 14 * s, k < i ? 'rgba(255,255,255,.35)' : '+×'.includes(q[0]) ? '#a6f0cf' : '#ffb9b9')); });
        if (!go) { box(c, 60, 408, 270, 44, 22, 'rgba(255,255,255,.94)', '#e0a93c', 2); say(c, 'Торкнися, щоб рушити', 195, 431, 22, INK); }
      }
    }
  };
};

// 5. Вежа чисел. Поверхи відкриваються знизу. Подарунок множить на два (чим пізніше, тим більше дає), коза забирає сніжинки (вигідно до подарунка).
// [веж, поверхів, подарунків, кіз, зерно]: добирає gen-data.js
const TOWER = /*TOWER*/[[2,2,0,0,689775],[2,3,0,0,134825],[2,3,1,0,406738],[2,4,1,0,688536],[3,3,1,0,291824],[3,3,1,1,320695],[3,4,1,1,980868],[3,4,2,1,454482],[3,4,2,1,668144],[3,5,1,2,585684],[3,5,2,2,295188],[3,5,2,2,800854],[3,5,2,3,620364],[3,5,3,3,271489]]/*END*/;
const towerGen = ([TW, FL, X2, GT, z]) => { // складаємо від розвʼязку: числа впритул до сили героя в найкращому порядку
  seedRNG(z); const me = 6 + ri(8), R = [], next = Array(TW).fill(FL - 1), all = TW * FL, sp = {}; while (Object.keys(sp).length < X2 + GT) { const i = 1 + ri(all - 2); sp[i] ??= Object.keys(sp).length < X2 ? 'x' : 'g'; } let m = me, i = 0;
  while (R.length < all) { const a = ri(TW); if (next[a] < 0) continue; const k = sp[i++]; let n; if (k === 'x') { n = 2; m *= 2; } else if (k === 'g') { n = Math.max(2, Math.round(m * rnd(.35, .7))); m -= n; } else { n = Math.max(1, Math.min(m - 1, Math.round(m * (RNG() < .35 ? rnd(.08, .3) : rnd(.55, .97))))); m += n; } R.push({ n, k, a, f: next[a]-- }); }
  return { me, R };
};
level('tower', 'Вежа завірюх', 'Долай тих, у кого число менше за твоє.', 'Їжачок розігнав усі завірюхи. Рахуєш ти чудово.', (G, lv) => {
  const T0 = TOWER[Math.min(lv, TOWER.length - 1)], [TW, FL] = T0, climb = lv > 1, rw = TW > 2 ? 82 : 104, rh = FL > 3 ? 84 : 112, step = rh + 8, x0 = TW > 2 ? 118 : 150, dx = rw + 12, y0 = 530 - FL * step;
  const tg = towerGen(T0); let me = tg.me, pos = null, t = 0, hit = 0, yay = 0, end = 0; const R = [], J = { x: 58, y: 530, fx: 58, fy: 530, tx: 58, ty: 530, t: 1 }, bt = bits();
  for (const q of tg.R) R.push({ ...q, x: x0 + q.a * dx, y: y0 + q.f * step, w: rw, h: rh });
  const locked = (r) => climb && R.some((q) => q.n && q.a === r.a && q.f > r.f); if (climb) G.goal(tg.R.some((q) => q.k === 'g') ? 'Обійди все. Коза забирає, подарунок множить на два.' : tg.R.some((q) => q.k) ? 'Обійди всі поверхи. Подарунок множить силу на два.' : 'Долай менші числа. Поверхи відкриваються знизу.');
  return {
    R, locked, get me() { return me; },
    down(x, y) { const r = R.find((q) => inside(x, y, q)); if (!r || locked(r)) return; pos = r; Object.assign(J, { fx: J.x, fy: J.y, tx: r.x + rw / 2, ty: r.y + rh - 4, t: 0 }); if (!r.n || end) return; if (me > r.n || r.k === 'x') { me += r.k === 'x' ? me : r.k === 'g' ? -r.n : r.n; r.was = r.n; r.die = 1; r.n = 0; hit = 1; if (R.every((q) => !q.n)) { end = 1; G.win(1); } } else end = -1, G.lose(r.k === 'g' ? `Коза просить ${r.n}, а в тебе ${me}. Прийди до неї сильнішим.` : `У завірюхи ${r.n}, а в тебе ${me}. ${tg.R.some((q) => q.k) ? 'Подумай, коли брати ×2.' : 'Почни з менших.'}`, .9); },
    tick(d) { t += d; hit = Math.max(0, hit - d * 3); const w = J.t; J.t = CALM ? 1 : Math.min(1, J.t + d / .36); J.x = J.fx + (J.tx - J.fx) * J.t; J.y = J.fy + (J.ty - J.fy) * J.t; bt.tick(d); if (J.t === 1) { if (end > 0) yay += d; for (const r of R) if (r.die) { if (r.die === 1) bt.add(r.x + rw / 2, r.y + rh * .6, '#dfe8ff', 12); r.die = Math.max(0, r.die - d * 3.2); } } },
    draw(c) {
      for (let a = 0; a < TW; a++) { const x = x0 + a * dx - 6, W = rw + 12, m = x + W / 2, [u, v] = [['#a83348', '#6b1f33'], ['#6a50a8', '#3d2d70'], ['#2a7f8f', '#154c5c']][a]; box(c, x, y0 - 8, W, 548 - y0, 0, SK.grad(c, y0, 530 - y0, u, v)); c.fillStyle = SK.grad(c, y0 - 62, 60, u, v); c.beginPath(); c.moveTo(x - 4, y0 - 4); c.lineTo(m, y0 - 62); c.lineTo(x + W + 4, y0 - 4); c.fill(); SK.bead(c, m, y0 - 26, 8, '#ffcb57', '#b8781a'); for (const s of [-1, 1]) { c.save(); c.translate(m, y0 - 66); c.rotate(s * Math.atan2(62, W / 2 + 6)); if (s < 0) c.scale(-1, 1); SK.snow(c, -3, 3, Math.hypot(62, W / 2 + 8), 9); c.restore(); } SK.bead(c, m, y0 - 74, 7, '#ffe08a', '#c98a1c'); }
      for (const r of R) { const lk = locked(r), n = r.n || (r.die ? r.was : 0); c.globalAlpha = lk ? .5 : 1; SK.frame(c, r.x + 4, r.y + 4, r.w - 8, r.h - 8, .2, n ? '#24407f' : '#ffd98a', n ? '#122556' : '#f0963c'); if (!n) { c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(r.x + rw / 2, r.y + rh * .5, rw * .28, rh * .28, 0, 0, PI2); c.fill(); }
        if (n) { c.save(); if (!r.n) { c.globalAlpha = r.die; const s = 1 + (1 - r.die) * .7; c.translate(r.x + rw / 2, r.y + rh * .62); c.scale(s, s); c.translate(-r.x - rw / 2, -r.y - rh * .62); } const x = r.x + rw / 2, y = r.y + rh * .64, z = rh > 100 ? 9 : 6; if (r.k) pic(c, r.k === 'x' ? 'gift' : 'goat', x, r.y + rh - 7, rh * .56); else for (let k = 0; k < 4; k++) { c.strokeStyle = ['#ffffff', '#dbe8ff', '#b4cdfb', '#88a9ea'][k]; c.lineWidth = 7 - k * 1.2; c.lineCap = 'round'; c.beginPath(); const a = t * (3 - k * .5) + k * 1.7; c.arc(x, y, 4 + k * z * .8, a, a + 4.2); c.stroke(); } if (!r.k) for (const s of [-5, 6]) { dot(c, x + s, y - 2, 3.4, '#fff'); dot(c, x + s, y - 1.500, 1.8, INK); } SK.tag(c, r.k === 'x' ? '×2' : r.k === 'g' ? '−' + n : n, x, r.y + (rh > 100 ? 24 : 20), r.k === 'x' ? '#e0a02c' : r.k === 'g' ? '#7a4fc0' : '#dc4452', r.k === 'x' ? '#8a5a12' : r.k === 'g' ? '#3d2d70' : '#971d2d', rh > 100 ? 21 : 18, 52); c.restore(); } } c.globalAlpha = 1;
      SK.ground(c, 532); bt.draw(c); const hx = J.x + (end < 0 && J.t === 1 ? Math.sin(t * 40) * 3 : 0), hy = J.y - (J.t < 1 ? Math.sin(J.t * Math.PI) * 58 : 0) - Math.abs(hop(yay, 0, 22) + hop(yay - .45, 0, 16)), sq = J.t < 1 ? 1.06 : 1; spin(c, hx, hy, J.t < 1 ? Math.sin(J.t * PI2) * -.18 : 0, () => pic(c, 'hog', 0, 0, rh > 100 ? 62 : 50), 1 / sq, sq); SK.tag(c, me, hx, hy - 68 - hit * 8, '#25a67e', '#116048', 23, 64);
    }
  };
});

// 6. Намалюй захист. Відпущена лінія падає, як справжня паличка, лягає на опори, землю чи героя й тільки тоді летять сніжки.
// Локація: dog/cat [x, рівень лап, розмір], w опори [x1, y1, x2, y2], no місця, де не малюється [x, y, ширина, висота],
// src звідки летить: [x, y, розкид, vx, vy, скільки за секунду], ink довжина лінії
const YARDS = [
  { dog: [195, 546, 1], ink: 620, src: [[195, -10, 110, 0, 180, 5]], hint: 1 },
  { dog: [195, 546, .85], w: [[8, 320, 120, 470], [382, 320, 270, 470]], ink: 300, src: [[195, -10, 185, 0, 160, 8]] },
  { dog: [195, 546, 1], w: [[95, 440, 95, 540], [295, 440, 295, 540]], ink: 250, src: [[195, -10, 90, 0, 180, 6]] },
  { dog: [232, 546, 1], w: [[330, 300, 330, 540]], ink: 330, src: [[60, -10, 130, 130, 180, 8]] },
  { dog: [215, 546, .9], w: [[135, 390, 375, 390], [375, 390, 375, 540]], ink: 200, src: [[-14, 492, 14, 400, -110, 5], [195, -10, 170, 0, 180, 4]] },
  { dog: [195, 330, .75], w: [[105, 330, 285, 330]], ink: 330, src: [[195, -10, 90, 0, 180, 5], [-14, 250, 10, 300, -60, 2]] },
  { dog: [195, 546, 1], w: [[8, 260, 150, 325], [382, 260, 240, 325]], ink: 120, src: [[195, -10, 180, 0, 160, 9]] },
  { dog: [195, 546, .85], w: [[8, 420, 80, 420], [382, 420, 310, 420]], no: [[8, 480, 100, 66], [282, 480, 100, 66], [140, 330, 110, 92]], ink: 360, src: [[195, -10, 130, 0, 180, 6], [404, 492, 14, -400, -110, 4]] },
  { dog: [195, 546, .85], w: [[195, 330, 195, 372], [140, 330, 250, 330]], ink: 430, src: [[-14, 490, 12, 380, -120, 3], [404, 490, 12, -380, -120, 3], [195, -10, 150, 0, 180, 5]] },
  { dog: [318, 546, .85], w: [[8, 230, 92, 230], [92, 230, 92, 316], [92, 316, 172, 316], [172, 316, 172, 402], [172, 402, 236, 402]], ink: 230, src: [[30, -10, 30, 95, 120, 6], [318, -10, 50, 0, 180, 3]] },
  { dog: [68, 546, .85], w: [[8, 170, 250, 236], [382, 292, 190, 340]], no: [[20, 380, 180, 60]], ink: 110, src: [[100, -10, 70, 0, 150, 6]] },
  { dog: [95, 546, .8], cat: [295, 546, .8], w: [[195, 420, 195, 540]], ink: 560, src: [[195, -10, 180, 0, 180, 10]] },
  { dog: [90, 300, .7], cat: [285, 546, .85], w: [[30, 300, 160, 300], [160, 300, 160, 400]], no: [[196, 330, 90, 70]], ink: 640, src: [[195, -10, 180, 0, 180, 9], [404, 470, 8, -330, -140, 2]] },
  { dog: [195, 546, .85], cat: [195, 300, .65], w: [[135, 300, 255, 300]], no: [[8, 400, 70, 146], [312, 400, 70, 146]], ink: 560, src: [[195, -10, 170, 0, 180, 9], [-14, 420, 8, 330, -150, 2], [404, 420, 8, -330, -150, 2]] },
];
const onSeg = (px, py, x1, y1, x2, y2) => { const dx = x2 - x1, dy = y2 - y1, u = clamp(((px - x1) * dx + (py - y1) * dy) / (dx * dx + dy * dy || 1), 0, 1); return [x1 + dx * u, y1 + dy * u]; };
level('draw', 'Врятуй песика', 'Намалюй захист одним рухом. Лінія впаде й ляже на опори.', 'Жодна сніжка не влучила. Песик махає хвостом.', (G, n) => {
  const Y0 = YARDS[n], INKM = Y0.ink, LONG = mix(5, 7, n), W = Y0.w || [], NO = Y0.no || [], GR = 541, who = [['dog', Y0.dog], ['cat', Y0.cat]].filter((q) => q[1]).map(([k, [x, y, s]]) => ({ k, x, s, foot: y, y: y - 56 * s, r: 46 * s })); if (who[1]) G.goal(NO.length ? 'Захисти обох однією лінією. На кризі не малюється.' : 'Захисти обох однією лінією.'); else if (NO.length) G.goal('Намалюй захист одним рухом. На кризі не малюється.');
  let line = [], ink = INKM, st = 0, t = 0, hurt = false, yay = 0, body = null, raw = null; const B = [], cnt = Y0.src.map(() => 0);
  const shut = (x, y) => x < 6 || x > 384 || y < 40 || NO.some(([a, b, w, h]) => x > a && x < a + w && y > b && y < b + h);
  // Олівець ковзає вздовж опор, землі й героїв, а не застрягає; почати можна просто від опори
  const out = (x, y) => { for (let k = 0; k < 4; k++) { for (const s of W) { const [a, b] = onSeg(x, y, ...s), l = Math.hypot(x - a, y - b); if (l < 14.5) { const nx = l > .01 ? (x - a) / l : 0, ny = l > .01 ? (y - b) / l : -1; x = a + nx * 14.6; y = b + ny * 14.6; } } for (const h of who) { const l = Math.hypot(x - h.x, y - h.y) || 1; if (l < h.r + 7) { x = h.x + (x - h.x) / l * (h.r + 7.1); y = h.y + (y - h.y) / l * (h.r + 7.1); } } y = Math.min(y, GR - 6); } return [x, y]; };
  // Падіння: лінія тверда, торкається опор своїми точками. Повертає true, коли вляглася
  const drop = () => { const m = line.length, cx = line.reduce((a, p) => a + p[0], 0) / m, cy = line.reduce((a, p) => a + p[1], 0) / m, L = line.map(([x, y]) => [x - cx, y - cy]); body = { x: cx, y: cy, a: 0, vx: 0, vy: 0, w: 0, L, m, I: L.reduce((a, [x, y]) => a + x * x + y * y, 0) + m * 12, t: 0, calm: 0, acc: 0 }; };
  const place = () => { const b = body, C = Math.cos(b.a), S = Math.sin(b.a); line = b.L.map(([x, y]) => [b.x + x * C - y * S, b.y + x * S + y * C]); };
  const touch = () => { const T = []; for (const [x, y] of line) { if (y > GR - 6) T.push([x, y, 0, -1, y - GR + 6]); for (const s of W) { const [a, e] = onSeg(x, y, ...s), l = Math.hypot(x - a, y - e) || .01; if (l < 14) T.push([x, y, (x - a) / l, (y - e) / l, 14 - l]); } for (const h of who) { const l = Math.hypot(x - h.x, y - h.y) || .01; if (l < h.r + 6) T.push([x, y, (x - h.x) / l, (y - h.y) / l, h.r + 6 - l]); } } return T; };
  const fallStep = (h) => { const b = body; b.t += h; b.vy += 900 * h; const T = touch();
    for (let k = 0; k < 8; k++) for (const [x, y, nx, ny] of T) { const rx = x - b.x, ry = y - b.y, vx = b.vx - b.w * ry, vy = b.vy + b.w * rx, vn = vx * nx + vy * ny; if (vn >= 0) continue; const rn = rx * ny - ry * nx, j = -vn / (1 / b.m + rn * rn / b.I), tx = -ny, ty = nx, rt = rx * ty - ry * tx, f = clamp(-(vx * tx + vy * ty) / (1 / b.m + rt * rt / b.I), -.6 * j, .6 * j); b.vx += (nx * j + tx * f) / b.m; b.vy += (ny * j + ty * f) / b.m; b.w += (rn * j + rt * f) / b.I; }
    b.vx *= .999; b.w *= .997; b.x += b.vx * h; b.y += b.vy * h; b.a += b.w * h; place();
    for (let k = 0; k < 4; k++) { const D = touch().sort((p, q) => q[4] - p[4])[0]; if (!D || D[4] < .3) break; const [x, y, nx, ny, d] = D, rx = x - b.x, ry = y - b.y, rn = rx * ny - ry * nx, q = d * .5 / (1 / b.m + rn * rn / b.I); b.x += nx * q / b.m; b.y += ny * q / b.m; b.a += rn * q / b.I; place(); }
    b.calm = T.length && Math.hypot(b.vx, b.vy) + Math.abs(b.w) * 60 < 26 ? b.calm + h : 0; return b.calm > .22 || b.t > 3.2 || b.y > 900; };
  return {
    who, W, get st() { return st; }, get line() { return line; }, shut,
    down(x, y) { if (st) return; const p = out(x, y); raw = Math.hypot(p[0] - x, p[1] - y) > 1 ? [x, y] : null; if (!shut(...p)) { line = [p]; st = 1; } },
    move(x, y) { if (st !== 1) return; if (raw) { const l = Math.hypot(x - raw[0], y - raw[1]); if (l < 8) return; const p = out(raw[0] + (x - raw[0]) / l * 13, raw[1] + (y - raw[1]) / l * 13); if (!shut(...p)) line = [p]; raw = null; } for (;;) { const p = line.at(-1), l = Math.hypot(x - p[0], y - p[1]); if (l < 7) return; if (ink <= 0) return G.goal('Лінія закінчилася. Відпускай.'); const q = out(p[0] + (x - p[0]) / l * 7, p[1] + (y - p[1]) / l * 7), s = Math.hypot(q[0] - p[0], q[1] - p[1]); if (shut(...q) || s < 2 || s > 12 || Math.hypot(x - q[0], y - q[1]) > l - .7) return; ink -= s; line.push(q); } },
    up() { if (st !== 1) return; if (line.length < 6) { st = 0; ink = INKM; line = []; return; } drop(); st = 3; G.goal('Лінія лягає на місце.'); },
    tick(d) {
      if (yay) yay += d; if (st === 3) { body.acc = Math.min(.1, body.acc + d); while (st === 3 && body.acc > 0) { body.acc -= 1 / 180; if (fallStep(1 / 180)) { st = 2; G.goal('Тримайся! Сніжки летять.'); } } return; } if (st !== 2) return; t += d;
      if (t < LONG) Y0.src.forEach(([x, y, sp, vx, vy, rate], i) => { while (cnt[i] < t * rate) { cnt[i]++; const side = x < 0 || x > 390; B.push({ x: x + (side ? 0 : rnd(-sp, sp)), y: y + (side ? rnd(-sp, sp) : 0), vx: vx + (side ? 0 : rnd(-22, 22)), vy, r: 10, a: 0 }); } });
      for (let k = 0; k < 3; k++) for (const b of B) {
        const h = d / 3; b.vy += 420 * h; b.x += b.vx * h; b.y += b.vy * h; b.a += h;
        const push = (x1, y1, x2, y2, R) => { const [a, e] = onSeg(b.x, b.y, x1, y1, x2, y2), X = b.x - a, Y = b.y - e, l = Math.hypot(X, Y) || 1; if (l < R) { const nx = X / l, ny = Y / l, v = b.vx * nx + b.vy * ny; b.x = a + nx * R; b.y = e + ny * R; if (v < 0) { b.vx -= 1.35 * v * nx; b.vy -= 1.35 * v * ny; } } };
        for (let i = 1; i < line.length; i++) push(...line[i - 1], ...line[i], b.r + 5); for (const s of W) push(...s, b.r + 8);
        if (b.y > GR - b.r) { b.y = GR - b.r; b.vy *= -.25; b.vx *= .96; } if (Math.hypot(b.vx, b.vy) < 26) b.rest = (b.rest || 0) + h; else if (b.rest) b.rest = Math.max(0, b.rest - h);
        for (const p of who) if (!hurt && Math.hypot(b.x - p.x, b.y - p.y) < p.r + b.r - 6) { if (b.y < p.foot - 26 * p.s && Math.hypot(b.vx, b.vy) > 60) { hurt = p; G.lose('Сніжка пролізла. Подивися, звідки вона прилетіла й куди скотилася.'); } else b.rest = 9; }
      }
      for (let i = B.length; i--;) if (B[i].rest > 1.2 || B[i].x < -40 || B[i].x > 430) B.splice(i, 1);
      if (t > LONG + 2 && !hurt) { yay ||= .001; G.win(); }
    },
    draw(c) {
      SK.ground(c, 546);
      for (const [x, y, w, h] of NO) { box(c, x, y, w, h, 14, 'rgba(150,205,255,.2)', 'rgba(190,225,255,.75)', 2); c.save(); c.beginPath(); c.roundRect(x, y, w, h, 14); c.clip(); c.strokeStyle = 'rgba(200,230,255,.38)'; c.lineWidth = 3; for (let k = -h; k < w; k += 16) { c.beginPath(); c.moveTo(x + k, y + h); c.lineTo(x + k + h, y); c.stroke(); } c.restore(); }
      for (const [x1, y1, x2, y2] of W) { SK.sh(c, 7, 4); SK.rod(c, 16, (o) => { c.moveTo(x1, y1 + o); c.lineTo(x2, y2 + o); }); SK.no(c); if (Math.abs(x2 - x1) > 30 && Math.abs(y2 - y1) < 3) SK.snow(c, Math.min(x1, x2) - 6, y1 - 5, Math.abs(x2 - x1) + 12, 9); else for (const [x, y] of [[x1, y1], [x2, y2]]) SK.bead(c, x, y, 9, '#ffd873', '#b8781a'); }
      who.forEach((p, i) => { spin(c, p.x, p.foot + 10 * p.s - hop(yay, i, 24) - hop(yay - .45, i, 24) - hop(yay - .9, i, 16), hurt === p ? .06 : Math.sin(yay * 14) * (yay ? .07 : 0), () => pic(c, p.k, 0, 0, 124 * p.s)); });
      if (line.length > 1) { c.save(); SK.sh(c, 7, 4); SK.rod(c, 13, (o) => line.forEach(([a, b]) => c.lineTo(a, b + o))); SK.no(c); for (const p of [line[0], line.at(-1)]) SK.bead(c, p[0], p[1], 9, '#e0404e', '#8c1626'); c.restore(); }
      for (const b of B) { c.globalAlpha = b.rest > .7 ? Math.max(.1, 1 - (b.rest - .7) * 2) : 1; SK.bead(c, b.x, b.y, b.r + 1, '#eef4ff', '#8fa9dc'); } c.globalAlpha = 1;
      if (st < 2) { SK.bar(c, Math.max(0, ink) / INKM, '#ffd873', '#d8921e'); if (Y0.hint && !line.length) SK.dash(c, () => { c.moveTo(82, 534); c.quadraticCurveTo(195, 240, 308, 534); }, 'rgba(255,226,150,.85)', 5);
        // стрілки показують, звідки й куди летітиме
        for (const [x, y, sp, vx, vy] of Y0.src) { const side = x < 0 || x > 390, a = Math.atan2(vy + (side ? 0 : 90), vx); for (const q of side || sp < 60 ? [0] : [-.7, 0, .7]) { const X = clamp(side ? x : x + q * sp, 26, 364), Y = side ? y : 62; spin(c, X, Y, a, () => { for (const [w, col] of [[9, 'rgba(9,20,62,.55)'], [5, '#eef4ff']]) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(-14, 0); c.lineTo(13, 0); c.moveTo(4, -8); c.lineTo(13, 0); c.lineTo(4, 8); c.stroke(); } }); } }
      } else if (st === 2) say(c, Math.max(0, Math.ceil(LONG + 2 - t)), 195, 40, 40);
    }
  };
});

// 7. Кинь і зліпи
// номери підібрано перебором: гірка на початку майже не злипається сама
const PILE = /*PILE*/[434,3969,3102,7939,9674,4684,7219,9606,9220,9002,4587,4829,2492,2454]/*END*/;
// Крижані кульки не зливаються, доки поруч не зіллється інша пара. З рівня 5 їх дедалі більше, а коробка вужча.
level('merge', 'Зліпи велику', 'Однакові кульки зливаються.', 'Оце кулька! Така й ялинку прикрасить, і сусідню.', (G, n) => {
  const TOP = n < 2 ? 6 : 7, ICE = [0, 0, 0, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12][n], KIN = n < 8 ? 4 : 5, WANT = n < 9 ? 1 : 2, LN = Math.round(mix(0, 80, n)); G.goal(ICE ? `${WANT > 1 ? 'Зроби дві кульки' : 'Зроби кульку'} ${TOP + 1}. Злиття поруч розбиває кригу.` : `Однакові зливаються. Зроби кульку ${TOP + 1}.`);
  const R = [14, 19, 26, 34, 44, 55, 67, 80], C = ['#8d6be0', '#4f9ed8', '#58b88f', '#ffcb57', '#d8434a', '#ef8fa4', '#ef7d22', '#22b5b0'], B = []; const bt = bits(); let x = 195, nxt = ri(2), wait = 0, end = false, hot = 0; const L = Math.round(mix(28, 62, n)), Rr = 390 - L, F = 590;
  // Коробка вже не порожня: на дні лежать шари різних кульок, сусідні завжди різні, тож одразу є що зліплювати
  seedRNG(PILE[n] ?? n + 1); DATA.PILE = PILE;
  for (let r = 0, y = F, was = -1, low = []; r < 4; r++) { const row = []; let w = 0; for (;;) { let k, q = 0; do k = ri(4); while (q++ < 20 && (k === was || low.some((b) => b.k === k && Math.abs(b.x - L - w - R[k]) < R[k] * 2.2))); if (w + 2 * R[k] > Rr - L) break; was = k; row.push(k); w += 2 * R[k]; } const gap = (Rr - L - w) / row.length, top = Math.max(...row.map((k) => 2 * R[k])); let a = L; for (const k of row) { B.push({ x: a + gap / 2 + R[k], y: y - R[k], vx: 0, vy: 0, k, a: 0 }); a += 2 * R[k] + gap; } low = B.slice(-row.length); y -= top; }
  for (let i = 0; i < ICE; i++) { const f = B.filter((b) => !b.ice && b.k < 4); f[ri(f.length)].ice = 1; }
  return {
    B, hover: true, get ready() { return wait <= 0; }, get nxt() { return nxt; },
    down(a) { x = a; }, move(a) { x = a; },
    up(a) { if (wait > 0 || end) return; x = clamp(a, L + R[nxt], Rr - R[nxt]); B.push({ x, y: 90, vx: rnd(-3, 3), vy: 0, k: nxt, a: 0 }); nxt = ri(KIN); wait = .4; },
    tick(d) {
      bt.tick(d); for (const b of B) if (b.p) b.p = Math.max(0, b.p - d * 2.4); wait -= d; const h = d / 4;
      for (let s = 0; s < 4; s++) {
        for (const b of B) { b.vy += 1300 * h; b.x += b.vx * h; b.y += b.vy * h; b.a += h / 1; const r = R[b.k]; if (b.x < L + r) { b.x = L + r; b.vx = Math.abs(b.vx) * .2; } if (b.x > Rr - r) { b.x = Rr - r; b.vx = -Math.abs(b.vx) * .2; } if (b.y > F - r) { b.y = F - r; b.vy *= -.1; b.vx *= .97; } }
        for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) {
          const p = B[i], q = B[j]; if (p.dead || q.dead) continue; const dx = q.x - p.x, dy = q.y - p.y, l = Math.hypot(dx, dy) || .01, o = R[p.k] + R[q.k] - l; if (o <= 0) continue;
          if (p.k === q.k && p.k < 7 && !p.ice && !q.ice) { for (const z of B) if (z.ice && !z.dead && Math.hypot(z.x - p.x, z.y - p.y) < R[z.k] + R[p.k] + 16) { z.ice = 0; z.p = 1; bt.add(z.x, z.y, '#d5efff', 12, 170); } q.dead = true; p.k++; p.x = (p.x + q.x) / 2; p.y = (p.y + q.y) / 2; p.vx = p.vy = 0; p.a = 0; p.p = 1; bt.add(p.x, p.y, C[p.k], p.k === TOP ? 26 : 10, 110 + Math.min(5, p.k) * 35); if (p.k === TOP && !end) { if (B.filter((z) => z.k === TOP && !z.dead).length >= WANT) { end = true; G.win(); } else G.goal('Є одна! Тепер ще одну таку саму.'); } continue; }
          const nx = dx / l, ny = dy / l, mp = R[p.k] ** 2, mq = R[q.k] ** 2, w = mq / (mp + mq); p.x -= nx * o * w; p.y -= ny * o * w; q.x += nx * o * (1 - w); q.y += ny * o * (1 - w);
          const v = (q.vx - p.vx) * nx + (q.vy - p.vy) * ny; if (v < 0) { const J = -1.1 * v; p.vx -= J * w * nx; p.vy -= J * w * ny; q.vx += J * (1 - w) * nx; q.vy += J * (1 - w) * ny; }
        }
        for (let i = B.length; i--;) if (B[i].dead) B.splice(i, 1);
      }
      hot = B.some((b) => b.a > 1.4 && b.y - R[b.k] < 135 + LN) ? hot + d : 0; if (hot > 1 && !end) { end = true; G.lose('Коробка повна. Складай однакові ближче одну до одної.'); }
    },
    draw(c) {
      SK.frame(c, L - 8, 138 + LN, Rr - L + 16, F - 130 - LN); SK.dash(c, () => { c.moveTo(L + 4, 160 + LN); c.lineTo(Rr - 4, 160 + LN); });
      const X = clamp(x, L + R[nxt], Rr - R[nxt]); if (wait <= 0) { SK.dash(c, () => { c.moveTo(X, 165 + LN); c.lineTo(X, F - 6); }, 'rgba(255,255,255,.28)', 2); SK.gem(c, X, 96, R[nxt], nxt); }
      for (const b of B) SK.gem(c, b.x, b.y, R[b.k] * pops(b.p || 0), b.k, (b.x - 195) / R[b.k] * .5 || .001); for (const b of B) if (b.ice) { const r = R[b.k]; dot(c, b.x, b.y, r + 1, 'rgba(196,232,255,.3)', '#e6f6ff', 3.5); c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 2; c.beginPath(); for (const [a, l] of [[.6, .8], [2.4, .7], [4, .85], [5.3, .6]]) { c.moveTo(b.x + Math.cos(a) * r * .15, b.y + Math.sin(a) * r * .15); c.lineTo(b.x + Math.cos(a + .3) * r * l * .55, b.y + Math.sin(a + .3) * r * l * .55); c.lineTo(b.x + Math.cos(a) * r * l, b.y + Math.sin(a) * r * l); } c.stroke(); } bt.draw(c);
      for (let i = 0; i <= TOP; i++) { const r = 9 + i * 1.7, st = Math.min(56, 372 / (TOP + 1)), a = 195 + (i - TOP / 2) * st; if (i === TOP) dot(c, a, 28, r + 7, 'rgba(255,214,120,.3)'); SK.gem(c, a, 28, r, i, .001); if (i < TOP) say(c, '›', a + st / 2 + .8, 26, 20, 'rgba(255,255,255,.7)'); }
    }
  };
});

// 8. Три однакові. [шарів, стовпців, рядів, видів, скільки карток на поличці тримає розвʼязок, зерно]: добирає gen-data.js
const TRI = /*TRI*/[[2,3,3,5,2,689775],[2,4,3,6,3,876862],[3,4,3,7,4,802633],[3,4,4,8,4,131968],[3,4,4,8,5,478351],[3,5,4,9,5,717895],[4,4,4,9,5,812567],[4,5,4,9,6,69828],[4,5,4,10,6,754537],[4,5,5,10,6,831502],[4,5,5,10,6,520642],[5,5,5,10,6,553867],[5,5,6,10,6,81534],[5,5,6,10,6,696497]]/*END*/;
level('triple', 'Три однакові', 'Збирай по три однакові. На поличці сім місць.', 'Усе розкладено, на поличці ні порошинки.', (G, lv) => {
  const K = ['mit', 'star', 'gift', 'flower', 'pie', 'note', 'tree', 'hog', 'goose', 'flowr'], S = 58, T = []; let tray = [], end = false, row = []; const vis = [], bt = bits();
  const [LAY, A, B, KN, hold, z0] = TRI[Math.min(lv, TRI.length - 1)]; seedRNG(z0);
  for (let z = 0; z < LAY; z++) { const o = z % 2, n = A - o, m = B - o; for (let r = 0; r < m; r++) for (let q = 0; q < n; q++) { if (z > 1 && (r + q + (z >> 1)) % 2) continue; T.push({ x: 195 + (q - n / 2) * S * 1.18, y: 40 + (r + o / 2) * S * 1.18, z, k: -1, w: S, h: S }); } }
  while (T.length % 3) T.pop();
  const free = (t, L = T) => !L.some((o) => o !== t && !o.gone && o.z > t.z && Math.abs(o.x - t.x) < S - 4 && Math.abs(o.y - t.y) < S - 4);
  // Види роздаємо в порядку розбирання, тож рівень можна пройти. Трійки переплетені: у розвʼязку на поличці буває до hold різних карток.
  { let left = T.slice(), sets = T.length / 3, n = ri(KN); const act = []; while (left.length) { const used = act.reduce((a, b) => a + b.got, 0); if (sets && (!act.length || (act.length < 4 && used + 1 < hold && RNG() < .7))) { act.push({ k: n++ % KN, got: 0 }); sets--; } const can = act.filter((b) => b.got === 2 || used + 1 <= hold), b = can[ri(can.length)] || act.slice().sort((p, q) => q.got - p.got)[0], f = left.filter((t) => !left.some((o) => o !== t && o.z > t.z && Math.abs(o.x - t.x) < S - 4 && Math.abs(o.y - t.y) < S - 4)), t = f[ri(f.length)]; t.k = b.k; t.ord = T.length - left.length; left = left.filter((o) => o !== t); if (++b.got === 3) act.splice(act.indexOf(b), 1); } }
  return {
    T, free,
    down(x, y) { if (end) return; const t = T.filter((q) => !q.gone && inside(x, y, q)).sort((a, b) => b.z - a.z)[0]; if (!t || !free(t)) return; t.gone = true; const i = tray.lastIndexOf(t.k); const at = i < 0 ? tray.length : i + 1, v = { k: t.k, x: t.x, y: t.y, s: 1, out: 0 }; tray.splice(at, 0, t.k); row.splice(at, 0, v); vis.push(v); row.forEach((q, j) => { q.tx = 14 + j * 50.5; }); if (tray.filter((k) => k === t.k).length === 3) { const three = row.filter((q) => q.k === t.k); three.forEach((q) => { q.out = .58; q.mx = three[1].tx; q.mid = q === three[1]; }); tray = tray.filter((k) => k !== t.k); row = row.filter((q) => q.k !== t.k); } if (T.every((q) => q.gone)) { end = true; G.win(1); } else if (tray.length > 6) { end = true; G.lose('Поличка повна. Бери те, що вже має пару.', .8); } },
    tick(d) { bt.tick(d); row.forEach((q, j) => { q.tx = 14 + j * 50.5; }); for (let i = vis.length; i--;) { const v = vis[i]; if (v.out) { v.out -= d; if (v.out < .26) v.tx = v.mx; if (v.out <= 0) { if (v.mid) bt.add(v.x + S / 2, v.y + S / 2, GOLD, 14, 170); vis.splice(i, 1); continue; } } spr(v, 'x', v.tx, d, 260, 19); spr(v, 'y', 476 - (v.out && v.out < .26 ? 20 : 0), d, 230, 17); spr(v, 's', .8, d, 260, 19); } },
    draw(c) { const card = (k, x, y, s, lk) => { SK.put(c, 'tile', x - 2, y - 2, s + 4, s + 4); fit(c, K[k], x + s / 2, y + s * .87, s * .74, s - 12); if (lk) box(c, x - 1, y - 1, s + 2, s + 2, 12, 'rgba(12,24,66,.58)'); };
      for (const t of T) { if (t.gone) continue; box(c, t.x + 1, t.y + 7, S - 2, S - 3, 13, 'rgba(6,14,46,.4)'); box(c, t.x + 1, t.y + 4, S - 2, S - 3, 12, '#a87216'); card(t.k, t.x, t.y, S, !free(t)); }
      SK.frame(c, 16, 474, 358, 64, .34); for (let i = 0; i < 7; i++) box(c, 20 + i * 50.5, 480, 46, 52, 9, 'rgba(150,180,255,.14)'); for (const v of vis) spin(c, v.x + S / 2, v.y + S / 2, 0, () => card(v.k, -S / 2, -S / 2, S), v.s); bt.draw(c); }
  };
});

// 9. Росте з кожним. Зелене коло: можна збирати. Жовтогаряче: зменшує кулю, кожен по-своєму:
// вогник блукає й обпікає одразу; чай ковзає полем, і тане все у його теплому колі; сонце водить променем; сільничка котиться й лишає доріжку солі.
// [вогників, чашок, сонце, сільничок] на кожному рівні
const WARM = [[0, 0, 0, 0], [1, 0, 0, 0], [0, 1, 0, 0], [2, 1, 0, 0], [0, 0, 1, 0], [2, 0, 1, 0], [0, 0, 0, 1], [1, 1, 0, 1], [0, 2, 1, 0], [2, 0, 0, 1], [1, 2, 0, 1], [1, 1, 1, 0], [1, 0, 1, 1], [1, 1, 1, 1]];
level('grow', 'Снігова куля', 'Веди кулю. Збирай те, що менше за неї.', 'Куля вийшла більша за сніговика. Обережно на поворотах.', (G, n) => {
  const GOAL = mix(42, 60, n), FAST = mix(.8, 1.25, n), EASY = mix(.74, .76, n), TIME = [0, 0, 60, 70, 75, 85, 75, 90, 95, 90, 100, 100, 105, 105][n], [HF, HT, HS, HP] = WARM[n], HOT = HF + HT + HS + HP, STEP = mix(.68, .8, n), hit = (k = 1) => { r -= Math.min(r * .1, 1.7) * k; }; // TIME до заходу сонця, STEP приріст від будь-якого предмета, малого чи великого, hit втрата від удару
  const bt = bits(); let r = 15, x = 195, y = 400, tx = 195, ty = 400, t = 0, a = 0, shake = 0, bite = 0, won = 0; const O = [], N = [['flowr', 9], ['mit', 13], ['gift', 19], ['mouse', 27], ['tree', 37], ['bear', 50]], FL = Array.from({ length: HF }, (_, i) => ({ x: 60 + (i * 149) % 280, y: 70 + (i * 97) % 200, vx: (i % 2 ? -1 : 1) * rnd(34, 60) * FAST, vy: rnd(24, 48) * FAST })); const TEA = Array.from({ length: HT }, (_, i) => ({ s: (n + i) % 2 ? 1 : -1, x: (n + i) % 2 ? 292 : 98, y: i ? 470 : 190, Y: i ? 470 : 190, R: 66 })), PEP = Array.from({ length: HP }, () => ({ x: -40, y: 230, vx: 62 * FAST ** .5, k: 0 })), SALT = []; let dead = false, big = 0, thaw = 0, drip = 0;
  // промінь виходить із верхнього лівого кута, половина його ширини росте з відстанню
  const beam = () => .8 + Math.sin(t * .55 - 1.2) * .66, inBeam = (X, Y, q = 0) => { const a = beam(), f = X * Math.cos(a) + Y * Math.sin(a), g = Math.abs(Y * Math.cos(a) - X * Math.sin(a)); return f > 0 && g < 10 + f * .085 + q; };
  const warm = (d) => { let m = 0; for (const c of TEA) { c.x = 195 + c.s * 97 * Math.cos(t * mix(.55, .85, n)); c.y = c.Y + 62 * Math.sin(t * mix(.8, 1.2, n)); } for (const c of TEA) if (Math.hypot(c.x - x, c.y - y) < c.R + r * .2) m = Math.max(m, .15); if (HS && t > 2 && inBeam(x, y, r * .2)) m = Math.max(m, .19);
    for (const p of PEP) { p.x += p.vx * d; if (p.x > 430 || p.x < -40) { p.vx *= -1; p.x = clamp(p.x, -40, 430); p.y = rnd(110, 540); } if ((p.k -= d) <= 0 && p.x > 8 && p.x < 382) { p.k = .3; SALT.push({ x: p.x - Math.sign(p.vx) * 16, y: p.y + 14, t: 5 }); } if (!shake && Math.hypot(p.x - x, p.y - y) < r + 10) { shake = .8; hit(); bt.add(x, y, '#bfe0ff', 12); } }
    for (let i = SALT.length; i--;) { const q = SALT[i]; q.t -= d; if (Math.hypot(q.x - x, q.y - y) < r + 3) { r -= Math.min(r * .045, .35); bt.add(q.x, q.y, '#bfe0ff', 4, 90); q.t = 0; } if (q.t <= 0) SALT.splice(i, 1); }
    if (m) { r = Math.max(Math.min(r, 13), r - Math.min(r, 9) * m * d); if ((drip -= d) <= 0) { drip = .12; bt.add(x + (Math.random() - .5) * r, y + r * .7, '#8fd0ff', 2, 60); } } thaw = clamp(thaw + (m ? d * 5 : -d * 4), 0, 1); };
  const spawn = () => { const m = N.findIndex((q) => q[1] >= r), hi = m < 0 ? 5 : m, k = RNG() < EASY ? clamp(hi - 1 - ri(2), 0, 5) : hi, s = ri(2); O.push({ k, r: N[k][1], x: s ? 430 : -40, y: rnd(60, 580), v: (s ? -1 : 1) * rnd(35, 80) * FAST }); };
  return {
    O, hover: true, get r() { return r; }, get at() { return [x, y]; },
    down(p, q) { tx = p; ty = q; }, move(p, q) { tx = p; ty = q; },
    get FL() { return FL; }, get bad() { const L = [...FL.map((f) => ({ ...f, r: 22 })), ...TEA.map((c) => ({ ...c, r: c.R })), ...PEP.map((p) => ({ ...p, r: 26 })), ...SALT.map((p) => ({ ...p, r: 6 }))]; if (HS) for (let f = 60; f < 720; f += 50) { const a = beam(); L.push({ x: Math.cos(a) * f, y: Math.sin(a) * f, r: 12 + f * .09 }); } return L; }, get t() { return t; }, TIME,
    tick(d) { bt.tick(d); bite = Math.max(0, bite - d * 3); if (dead) return; if (won) { won += d; a += d * 2; return; } const w = t; t += d; shake = Math.max(0, shake - d); big = Math.max(0, big - d); if (Math.floor(t * 2.6) > Math.floor(w * 2.6) && O.length < 16) spawn(); const dx = clamp(tx, r, 390 - r) - x, dy = clamp(ty, r, 620 - r) - y; x += dx * Math.min(1, d * 6); y += dy * Math.min(1, d * 6); a += dx * d * .1;
      for (const o of O) { o.x += o.v * d; if (o.x < -60 || o.x > 450) o.dead = 1; if (Math.hypot(o.x - x, o.y - y) < r + o.r * .5) { if (o.r < r) { o.dead = 1; bite = 1; bt.add(o.x, o.y, '#fff', 7); r = Math.min(84, r + STEP); } else { const l = Math.hypot(x - o.x, y - o.y) || 1, q = r + o.r * .5 + .5; if ((x - o.x) * o.v > 0) o.v *= -1; x = clamp(o.x + (x - o.x) / l * q, r, 390 - r); y = clamp(o.y + (y - o.y) / l * q, r, 620 - r); big = .9; } } } for (const f of FL) { f.x += f.vx * d; f.y += f.vy * d; if (f.x < 18 || f.x > 372) f.vx = Math.abs(f.vx) * (f.x < 18 ? 1 : -1); if (f.y < 50 || f.y > 590) f.vy = Math.abs(f.vy) * (f.y < 50 ? 1 : -1); if (!shake && Math.hypot(f.x - x, f.y - y) < r + 9) { shake = .8; hit(1.3); bt.add(x, y, '#bfe0ff', 12); } } warm(d); for (let i = O.length; i--;) if (O[i].dead) O.splice(i, 1); G.goal(shake ? 'Ой! Куля зменшилась.' : big ? 'Це ще завелике. Підрости й повертайся.' : HOT ? 'Зелене збирай. Від жовтогарячого куля тане.' : TIME ? 'Збирай менше за себе. Встигни до заходу сонця.' : 'Веди кулю. Збирай те, що менше за неї.'); if (n > 1 && r < 9) { dead = true; return G.lose('Куля розтанула. Обходь усе жовтогаряче.'); } if (TIME && t >= TIME && r < GOAL) { dead = true; return G.lose('Сонце зайшло, а куля ще мала. Збирай усе зелене, що поруч, і не спиняйся.'); } if (r >= GOAL) { won = .001; bt.add(x, y, '#fff', 26, 260); G.win(); } },
    draw(c) { box(c, 0, 0, 390, 620, 22, SK.grad(c, 0, 620, '#b4c9f0', '#eef4ff')); for (let k = 0; k < 46; k++) dot(c, (Math.sin(k * 12.9) * 4373 % 1 + 1) % 1 * 390, (Math.sin(k * 78.2) * 4373 % 1 + 1) % 1 * 620, 2 + k % 4, k % 2 ? 'rgba(255,255,255,.85)' : 'rgba(130,158,214,.22)'); const ring = (X, Y, q) => { c.setLineDash([5, 6]); c.strokeStyle = 'rgba(240,120,30,.9)'; c.lineWidth = 3; c.beginPath(); c.arc(X, Y, q, 0, PI2); c.stroke(); c.setLineDash([]); };
      if (HS) { const a = beam(), on = t > 2 ? 1 : .35 + .25 * Math.sin(t * 9), L = 760, w = 10 + L * .085, g = c.createRadialGradient(0, 0, 30, 0, 0, L); g.addColorStop(0, `rgba(255,205,70,${.95 * on})`); g.addColorStop(1, `rgba(255,226,130,${.7 * on})`); c.save(); c.beginPath(); c.roundRect(0, 0, 390, 620, 22); c.clip(); c.rotate(a); c.fillStyle = g; c.beginPath(); c.moveTo(0, -10); c.lineTo(L, -w); c.lineTo(L, w); c.lineTo(0, 10); c.fill(); c.strokeStyle = 'rgba(240,120,30,.6)'; c.lineWidth = 2.5; c.setLineDash([5, 6]); for (const q of [-1, 1]) { c.beginPath(); c.moveTo(0, 10 * q); c.lineTo(L, w * q); c.stroke(); } c.setLineDash([]); c.restore(); c.save(); c.translate(24, 24); c.rotate(t * .4); c.fillStyle = '#ff9d2e'; for (let k = 0; k < 10; k++) { c.rotate(PI2 / 10); c.beginPath(); c.moveTo(-6, 24); c.lineTo(6, 24); c.lineTo(0, 37); c.fill(); } c.restore(); SK.bead(c, 24, 24, 24, '#ffd15a', '#ee7d1c'); }
      for (const q of TEA) { const g = c.createRadialGradient(q.x, q.y, 10, q.x, q.y, q.R); g.addColorStop(0, 'rgba(255,150,50,.6)'); g.addColorStop(1, 'rgba(255,180,90,.16)'); dot(c, q.x, q.y, q.R, g); ring(q.x, q.y, q.R); }
      for (const q of SALT) { const z = Math.min(1, q.t); for (let k = 0; k < 4; k++) box(c, q.x - 7 + (k * 5) % 13, q.y - 5 + (k * 7) % 9, 5 * z, 5 * z, 1, '#fff', '#f0781e', 1.3); }
      const R0 = r, Y0 = y; r *= pops(bite); y -= hop(won, 0, 40) + hop(won - .45, 0, 24);
      for (const o of O) { c.fillStyle = 'rgba(70,98,160,.25)'; c.beginPath(); c.ellipse(o.x, o.y + o.r, o.r * .9, o.r * .24, 0, 0, PI2); c.fill(); if (o.r < r) { c.strokeStyle = 'rgba(31,159,120,.75)'; c.lineWidth = 3; c.beginPath(); c.arc(o.x, o.y, o.r + 6, 0, PI2); c.stroke(); } pic(c, N[o.k][0], o.x, o.y + o.r, o.r * 2); }
      const s = shake ? Math.sin(shake * 50) * 4 : 0, g = c.createRadialGradient(x + s - r * .35, y - r * .4, r * .1, x + s, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.55, '#f1f6ff'); g.addColorStop(1, '#93aee2'); c.fillStyle = 'rgba(60,88,150,.3)'; c.beginPath(); c.ellipse(x + s, y + r * .98, r * .9, r * .22, 0, 0, PI2); c.fill(); dot(c, x + s, y, r, g); c.save(); c.beginPath(); c.arc(x + s, y, r, 0, PI2); c.clip(); c.translate(x + s, y); c.rotate(a); for (let i = 0; i < 9; i++) { const q = i * 2.4, d = r * (.25 + .65 * (i % 4) / 4); dot(c, Math.cos(q) * d, Math.sin(q) * d, r * (.07 + .03 * (i % 3)), 'rgba(122,152,212,.28)'); dot(c, Math.cos(q) * d - r * .02, Math.sin(q) * d - r * .025, r * (.05 + .02 * (i % 3)), 'rgba(255,255,255,.8)'); } c.restore(); r = R0; y = Y0; if (thaw && !won) { c.globalAlpha = thaw; ring(x, y, r + 5); c.globalAlpha = 1; }
      for (const f of FL) { ring(f.x, f.y, 24); for (let k = 0; k < 3; k++) SK.flame(c, f.x - 8 + k * 8, f.y + 15, 32 + Math.sin(t * 7 + k * 2) * 4, t, k); }
      for (const q of TEA) { c.strokeStyle = '#a8202c'; c.lineWidth = 6; c.beginPath(); c.arc(q.x + 21, q.y + 5, 9, -1.4, 1.5); c.stroke(); box(c, q.x - 21, q.y - 12, 42, 36, [5, 5, 16, 16], SK.grad(c, q.y - 12, 36, '#e8505a', '#a8202c')); box(c, q.x - 21, q.y - 1, 42, 5, 0, '#ffe2a0'); c.fillStyle = '#7a3a14'; c.beginPath(); c.ellipse(q.x, q.y - 12, 21, 6, 0, 0, PI2); c.fill(); c.strokeStyle = '#ffd7d0'; c.lineWidth = 2; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 3.5; c.lineCap = 'round'; for (const k of [-9, 1, 11]) { c.beginPath(); for (let s = 0; s < 22; s += 3) c.lineTo(q.x + k + Math.sin(s / 5 + t * 3) * 3, q.y - 21 - s); c.stroke(); } }
      for (const p of PEP) { ring(p.x, p.y, 25); spin(c, p.x, p.y, Math.sign(p.vx) * .5 + Math.sin(t * 9) * .12, () => { box(c, -11, -12, 22, 30, [4, 4, 7, 7], SK.grad(c, -12, 30, '#ffffff', '#c3d3f2'), '#6d84b8', 1.5); box(c, -12, -20, 24, 10, [8, 8, 2, 2], SK.grad(c, -20, 10, '#dfe6f5', '#7d8cba'), '#56679a', 1.5); for (const k of [-5, 0, 5]) dot(c, k, -16, 1.4, '#23264a'); say(c, 'С', 0, 5, 14, '#2f6bb0'); }); } bt.draw(c); SK.bar(c, (r - 14) / (GOAL - 14)); if (TIME) { const q = Math.max(0, TIME - t); SK.bead(c, 330, 24, 12, '#ffd873', '#d8721e'); SK.tag(c, Math.ceil(q), 362, 24, q < 10 ? '#dc4452' : '#2f63c8', q < 10 ? '#971d2d' : '#17357f', 17, 40); } }
  };
});

// 10. Вежа з подарунків
level('stack', 'Вежа подарунків', 'Торкнися, щоб поставити подарунок.', 'Подарунки один на одному, і стоїть!', (G, n) => {
  const NEED = Math.round(mix(7, 24, n)), BW = Math.round(mix(180, 104, n)), SNAP = mix(7, 3, n), WAVE = n > 3, LEAN = n > 6 ? mix(0, 26, n) : 0;
  // SNAP яка похибка прощається, WAVE подарунок то пришвидшується, то сповільнюється, LEAN вежу гойдає вітер
  G.goal(`Торкнися, щоб поставити подарунок. Треба ${NEED}.`);
  const T = [{ x: 195 - BW / 2, w: BW }], H = 40; let m = { x: 0, w: BW }, dir = 1, sway = 0, sp = mix(140, 235, n), clock = 0, cam = 0, end = false, cut = null, yay = 0; const bt = bits(), C = [RED, BLUE, GREEN, '#c07a1c', PLUM];
  return {
    T, get m() { return m; },
    down() { if (end) return; const p = T.at(-1), l = Math.max(p.x, m.x), r = Math.min(p.x + p.w, m.x + m.w); if (r - l < 6) { end = true; cut = { ...m, y: T.length, v: 0 }; return G.lose('Повз! Чекай, поки стане рівно над вежею.'); } let w = r - l, x = l; if (p.w - w < SNAP) { w = p.w; x = p.x; } else cut = { x: m.x < p.x ? m.x : r, w: m.w - w, y: T.length, v: 0 }; T.push({ x, w, q: 1 }); bt.add(x + w / 2, 540 - (T.length - 1) * H + cam + H, '#fff', 8, 120); if (T.length > NEED) { end = true; return G.win(); } dir = T.length % 2 ? 1 : -1; m = { x: dir > 0 ? -w : 390, w }; sp += 5; },
    tick(d) { bt.tick(d); if (end && T.length > NEED) yay += d; for (const b of T) if (b.q) b.q = Math.max(0, b.q - d * 3); if (!end) { clock += d; m.x += dir * sp * d * (WAVE ? 1 + .55 * Math.sin(clock * 2.6) : 1); if (LEAN) { const w = Math.sin(clock * 1.3) * LEAN, v = w - sway; sway = w; for (const b of T) b.x += v; } if (m.x > 390 - m.w * .3) dir = -1; if (m.x < -m.w * .7) dir = 1; } if (cut) cut.v += d * 14; cam += (Math.max(0, T.length - 6) * H - cam) * Math.min(1, d * 5); },
    draw(c) { const Y = (i) => 540 - i * H + cam, g = (b, i, y) => { if (b.w < 4) return; SK.sh(c, 8, 3, .3); SK.wide(c, 'gift' + i % 5, b.x, y - 1, b.w, H + 1, 34); SK.no(c); if (b.w > 26) SK.put(c, 'ribbon', b.x + b.w / 2 - (H + 3) / 2, y - 1.5, H + 3, H + 2); }; SK.ground(c, Y(-1)); T.forEach((b, i) => { const s = pops(b.q || 0); c.save(); c.translate(b.x + b.w / 2, Y(i) + H - hop(yay, T.length - i, 16)); c.scale(s, 2 - s); c.translate(-b.x - b.w / 2, -Y(i) - H); g(b, i, Y(i)); c.restore(); }); bt.draw(c); if (!end) g(m, T.length, Y(T.length)); if (cut) g(cut, cut.y, Y(cut.y) + cut.v * cut.v * 22); say(c, T.length - 1 + ' з ' + NEED, 195, 40, 32); }
  };
});

// 11. Копай. Поле щоразу інше: src звідки кульки, bowl миски [x середини, ширина, скільки треба], w золоті жердини (їх не прокопати),
// fire вогнища [x, y] топлять кульки, dig на скільки вистачить лопатки (частка снігу на полі)
const PITS = [
  { src: 85, bowl: [[312, 120, 12]], w: [[0, 330, 205, 330]] },
  { src: 300, bowl: [[312, 110, 12]], w: [[185, 230, 390, 230], [0, 360, 250, 360]] },
  { src: 195, bowl: [[195, 104, 13]], w: [[95, 260, 295, 260], [195, 260, 195, 400]], fire: [[90, 420]] },
  { src: 80, bowl: [[80, 100, 13]], w: [[0, 235, 170, 285], [390, 300, 165, 385]], fire: [[38, 360], [330, 440]] },
  { src: 174, bowl: [[72, 96, 6], [318, 96, 6]], w: [[195, 300, 90, 370], [195, 300, 300, 370]] },
  { src: 310, bowl: [[195, 96, 14]], w: [[250, 215, 250, 330], [110, 330, 250, 330], [110, 330, 110, 250], [195, 420, 390, 420]], fire: [[352, 372], [60, 455]], dig: .32 },
  { src: 195, bowl: [[195, 90, 14]], w: [[70, 215, 150, 300], [320, 215, 240, 300], [130, 385, 260, 385]], fire: [[195, 335], [60, 400]], dig: .3 },
  { src: 70, bowl: [[255, 90, 14]], w: [[140, 150, 140, 290], [140, 290, 80, 290], [240, 200, 240, 400], [240, 400, 150, 400]], fire: [[195, 350], [330, 300]], dig: .33 },
  { src: 195, bowl: [[65, 90, 7], [325, 90, 7]], w: [[120, 240, 195, 200], [270, 240, 195, 200], [195, 200, 195, 340], [100, 400, 290, 400]], fire: [[125, 330], [265, 330]], dig: .42 },
  { src: 310, bowl: [[270, 84, 15]], w: [[390, 230, 200, 260], [200, 260, 200, 320], [0, 340, 100, 340], [390, 380, 205, 410]], fire: [[290, 330], [50, 300], [60, 470]], dig: .33 },
  { src: 195, bowl: [[60, 84, 15]], w: [[195, 230, 330, 290], [60, 290, 140, 330], [140, 330, 140, 480], [250, 400, 390, 340]], fire: [[98, 400], [330, 430]], dig: .32 },
  { src: 80, bowl: [[195, 80, 15]], w: [[0, 220, 120, 250], [200, 160, 200, 300], [200, 300, 80, 330], [300, 250, 390, 250], [260, 400, 110, 400], [110, 400, 110, 340]], fire: [[320, 330], [195, 355], [26, 465]], dig: .35 },
  { src: 195, bowl: [[55, 80, 8], [335, 80, 8]], w: [[195, 190, 105, 235], [195, 190, 285, 235], [195, 190, 195, 420], [0, 360, 66, 360], [324, 360, 390, 360]], fire: [[166, 330], [224, 330], [28, 440], [362, 440]], dig: .5 },
  { src: 195, bowl: [[195, 78, 16]], w: [[195, 210, 70, 240], [195, 210, 320, 240], [130, 320, 260, 320], [130, 320, 130, 390], [260, 320, 260, 390], [0, 430, 84, 430], [390, 430, 306, 430]], fire: [[195, 275], [195, 430], [28, 370]], dig: .38 },
];
level('dig', 'Прокопай хід', 'Копай сніг пальцем до миски.', 'Повна миска. Копаєш, як справжній кріт.', (G, n) => {
  const S = 6, gw = 65, gh = 104, g = new Uint8Array(gw * gh), B = [], P = PITS[n], BY = 548, BK = P.bowl.map(([x, w, need]) => ({ x: x - w / 2, w, need, got: 0, gp: 0 })), FIRE = P.fire || [], NEED = P.bowl.reduce((a, b) => a + b[2], 0); let end = false, t = 0, lost = 0, still = 0;
  for (let j = 24; j < 80; j++) for (let i = 0; i < gw; i++) { const x = i * S + 3, y = j * S + 3; g[j * gw + i] = P.w.some((s) => { const [a, b] = onSeg(x, y, ...s); return Math.hypot(x - a, y - b) < 10; }) ? 2 : FIRE.some(([a, b]) => Math.hypot(x - a, y - b) < 24) ? 0 : 1; }
  let snow = 0; for (const v of g) snow += v === 1; const FULL = P.dig ? Math.round(snow * P.dig) : 0; let left = FULL;
  for (let i = 0; i < 22; i++) B.push({ x: clamp(P.src, 74, 316) - 60 + (i % 8) * 17, y: 60 + Math.floor(i / 8) * 20, vx: 0, vy: 0, c: [RED, GOLD, BLUE, PINK][i % 4] });
  let im = null, q = null, dirty = true;
  const solid = (x, y) => { const i = Math.floor(x / S), j = Math.floor(y / S); return i < 0 || i >= gw ? 1 : j < 0 || j >= gh ? 0 : g[j * gw + i]; };
  const dig = (x, y) => { if (end || (FULL && left <= 0)) return; for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) if (i * i + j * j <= 17) { const a = Math.floor(x / S) + i, b = Math.floor(y / S) + j; if (a >= 0 && a < gw && b >= 0 && b < gh && g[b * gw + a] === 1) { g[b * gw + a] = 0; left--; dirty = true; } } }; let lp = null; const LEASH = 1.6;
  return {
    B, BK, P, g, get left() { return left; }, get lost() { return lost; },
    down(x, y) { lp = [x, y]; dig(x, y); }, move(x, y) { if (!lp) return; const n = Math.ceil(Math.hypot(x - lp[0], y - lp[1]) / 8) || 1; for (let i = 1; i <= n; i++) dig(lp[0] + (x - lp[0]) * i / n, lp[1] + (y - lp[1]) * i / n); lp = [x, y]; },
    tick(d) {
      t += d; for (const k of BK) k.gp = Math.max(0, k.gp - d * 4); const h = d / 4;
      for (let s = 0; s < 4; s++) {
        for (const b of B) { if (b.in) continue; b.vy = Math.min(420, b.vy + 700 * h); b.x += b.vx * h; b.y += b.vy * h; let nx = 0, ny = 0; for (let k = 0; k < 12; k++) { const a = k / 12 * PI2; if (solid(b.x + Math.cos(a) * 8, b.y + Math.sin(a) * 8)) { nx -= Math.cos(a); ny -= Math.sin(a); } } const l = Math.hypot(nx, ny); if (l > .1) { nx /= l; ny /= l; b.x += nx * 1.3; b.y += ny * 1.3; const v = b.vx * nx + b.vy * ny; if (v < 0) { b.vx -= 1.15 * v * nx; b.vy -= 1.15 * v * ny; } } b.x = clamp(b.x, 8, 382); if (b.y > BY && !b.in) { b.in = 1; const k = BK.find((k) => b.x > k.x - 4 && b.x < k.x + k.w + 4); if (k) { k.got++; k.gp = 1; } else lost++; } else if (FIRE.some(([x, y]) => Math.hypot(b.x - x, b.y - y) < 21)) { b.in = 2; b.t = t; lost++; } }
        for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) { const p = B[i], o = B[j]; if (p.in || o.in) continue; const dx = o.x - p.x, dy = o.y - p.y, l = Math.hypot(dx, dy) || .01; if (l < 16) { const e = (16 - l) / 2 / l; p.x -= dx * e; p.y -= dy * e; o.x += dx * e; o.y += dy * e; const v = ((o.vx - p.vx) * dx + (o.vy - p.vy) * dy) / l; if (v < 0) { const f = v / l * .55; p.vx += f * dx; p.vy += f * dy; o.vx -= f * dx; o.vy -= f * dy; } } }
      }
      // малюємо кульку на короткому повідку: дрібні поштовхи снігу до неї не доходять, тож вона лежить спокійно
      for (const b of B) { b.sx ??= b.x; b.sy ??= b.y; const dx = b.x - b.sx, dy = b.y - b.sy, l = Math.hypot(dx, dy); if (l > LEASH) { b.sx += dx * (1 - LEASH / l); b.sy += dy * (1 - LEASH / l); } }
      const all = BK.reduce((a, k) => a + k.got, 0), miss = BK.reduce((a, k) => a + Math.max(0, k.need - k.got), 0), alive = B.filter((b) => !b.in); G.goal(all ? 'У мисках ' + BK.map((k) => `${k.got} з ${k.need}`).join(' і ') : FULL ? 'Обійди вогонь. Жовта смужка: скільки ще можна копати.' : FIRE.length ? 'Проведи кульки в миску. Вогню стережися.' : BK[1] ? 'Кульки потрібні в обох мисках.' : 'Копай сніг пальцем до миски.'); if (end) return;
      if (!miss) { end = true; G.win(); } else if (alive.length < miss) { end = true; G.lose(B.some((b) => b.in === 2) ? 'Вогонь розтопив забагато кульок. Обійди його далі.' : 'Забагато кульок пробігло повз. Веди хід точніше.'); }
      still = FULL && left <= 0 && alive.every((b) => Math.hypot(b.x - (b.px ?? 0), b.y - (b.py ?? 0)) < 1.2 * d * 60) ? still + d : 0; for (const b of alive) { b.px = b.x; b.py = b.y; } if (still > 2.5) { end = true; G.lose('Лопатка стомилася, а кульки застрягли. Шукай коротший шлях.'); }
    },
    draw(c) {
      if (!im) { im = document.createElement('canvas'); im.width = 780; im.height = 1248; q = im.getContext('2d'); }
      // сніг малюємо м'якими клубками поверх сітки, тому край ходу округлий, а не з квадратів
      if (dirty) { q.setTransform(2, 0, 0, 2, 0, 0); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, 390, 624); q.fillStyle = '#fff'; q.beginPath(); for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) { const k = j * gw + i; if (!g[k]) continue; if (g[k - 1] && g[k + 1] && g[k - gw] && g[k + gw]) q.rect(i * S - 1, j * S - 1, S + 2, S + 2); else { q.moveTo(i * S + 9.4, j * S + 3); q.arc(i * S + 3, j * S + 3, 6.4, 0, PI2); } } q.fill(); q.globalCompositeOperation = 'source-atop'; q.fillStyle = SK.grad(q, 140, 345, '#e9f0fe', '#a3bbea'); q.fillRect(0, 0, 390, 624); for (let k = 0; k < 150; k++) dot(q, (k * 83) % 390, 146 + (k * 57) % 336, 1.5 + k % 4, k % 2 ? 'rgba(255,255,255,.75)' : 'rgba(96,126,190,.16)'); q.fillStyle = '#fff'; q.beginPath(); for (let j = 1; j < gh; j++) for (let i = 0; i < gw; i++) if (g[j * gw + i] === 1 && !g[(j - 1) * gw + i]) { q.moveTo(i * S + 8, j * S - 1); q.arc(i * S + 3, j * S - 1, 5, 0, PI2); } q.fill(); q.globalCompositeOperation = 'source-over'; dirty = false; }
      c.drawImage(im, 0, 0, 390, 624); for (const [x, y] of FIRE) { dot(c, x, y, 23, 'rgba(60,20,30,.55)'); for (let k = 0; k < 3; k++) SK.flame(c, x - 11 + k * 11, y + 17, 30 + Math.sin(t * 6 + k * 2) * 4, t, k); } for (const [x1, y1, x2, y2] of P.w) { SK.sh(c, 6, 4); SK.rod(c, 19, (o) => { c.moveTo(x1, y1 + o); c.lineTo(x2, y2 + o); }); SK.no(c); for (const [x, y] of [[x1, y1], [x2, y2]]) if (x > 0 && x < 390) SK.bead(c, x, y, 11, '#e0404e', '#8c1626'); }
      if (FULL) SK.bar(c, Math.max(0, left) / FULL, '#ffd873', '#d8921e');
      for (const b of B) if (!b.in) SK.bead(c, b.sx ?? b.x, b.sy ?? b.y, 8.5, b.c, { [RED]: '#7d1420', [GOLD]: '#b8781a', [BLUE]: '#173a78', [PINK]: '#a8405c' }[b.c]); for (const k of BK) { const z = 1 + k.gp * .06; SK.sh(c, 8, 4); SK.put(c, 'bowl', k.x + k.w / 2 - k.w * .54 * z, BY - 6, k.w * 1.08 * z, 66); SK.no(c); SK.tag(c, `${k.got}/${k.need}`, k.x + k.w / 2, BY + 30, ...(k.got >= k.need ? ['#25a67e', '#116048'] : ['#2f63c8', '#17357f']), 20 * (1 + k.gp * .3), 64); }
    }
  };
});

// 12. Розбий лід. Візерунки: # лід, x камінь (не бʼється, кульки треба заводити за нього). TOUGH: скільки ударів тримає нижній ряд
const FLOE = [['.#.#.#.', '#.#.#.#', '.#.#.#.'], ['#######', '.#####.', '..###..'], ['#.###.#', '#.###.#', '#.....#', '#######'], ['..###..', '.#...#.', '#.###.#', '.xx.xx.'], ['#######', '#.....#', '#.###.#', 'x.....x'], ['##.#.##', '###.###', 'xx###xx', '..###..'], ['#..#..#', '.#####.', 'x##x##x', '.#####.'], ['#######', 'xx...xx', '#######', '..xxx..'], ['.#####.', '##xxx##', '#.###.#', '##...##'], ['###.###', '#x#.#x#', '###.###', '.x...x.', '#.###.#'], ['#######', '.xxxxx.', '#######', '#.#.#.#', '.#x.x#.'], ['##x.x##', '#######', 'x.###.x', '##...##', '.##x##.'], ['###x###', '#.###.#', '#xx.xx#', '#######', '..x.x..'], ['#######', 'x#x#x#x', '#######', '.x###x.', '##...##']];
const TOUGH = [4, 6, 8, 9, 10, 11, 12, 11, 15, 14, 14, 16, 17, 18];
level('ice', 'Розбий лід', 'Веди пальцем ліворуч чи праворуч, щоб прицілитися. Відпусти, і кульки полетять.', 'Увесь лід розбито, можна плавати.', (G, lv) => {
  const S = 52, ox = 13, K = [], B = [], bt = bits(); let n = Math.round(mix(22, 32, lv)), x = 195, aim = null, st = 0, q = 0, t = 0, nx = null, a = 0, end = false; const F = 590;
  FLOE[lv].forEach((s, r) => [...s].forEach((k, i) => { if (k === '#') K.push({ i, r, h: Math.max(1, Math.round((TOUGH[lv] * (r + 2)) / (FLOE[lv].length + 1) * rnd(.75, 1.15))) }); if (k === 'x') K.push({ i, r, h: 1, s: 1 }); }));
  if (K.some((k) => k.s)) G.goal('Веди пальцем убік і відпусти. Камінь не бʼється, лише відбиває.');
  // Приціл лише по горизонталі: палець праворуч, і пуск дивиться праворуч. Від краю екрана крок дрібніший, щоб дістати будь-який кут
  const aimed = () => { const [s, p] = aim, k = p > s ? Math.min(165, Math.max(50, 380 - s)) : Math.min(165, Math.max(50, s - 10)); return -Math.PI / 2 + clamp((p - s) / k, -1, 1) * (Math.PI / 2 - .15); };
  return {
    K, get st() { return st; }, get x() { return x; }, get dir() { return aim ? aimed() : null; }, shoot(v) { a = v; st = 1; q = n; t = 0; nx = null; },
    down(p) { if (!st) aim = [p, p, 0]; }, move(p) { if (aim) { aim[1] = p; if (Math.abs(p - aim[0]) > 6) aim[2] = 1; } },
    up() { if (!aim) return; const v = aimed(), go = aim[2]; aim = null; if (go) this.shoot(v); },
    tick(d) {
      bt.tick(d); if (st !== 1) return; t -= d; if (q && t <= 0) { B.push({ x, y: F, vx: Math.cos(a) * 640, vy: Math.sin(a) * 640, l: 0 }); q--; t = .055; }
      for (let s = 0; s < 4; s++) for (const b of B) { if (b.dead) continue; const h = d / 4; b.l += h; b.x += b.vx * h; hit(b, 0); b.y += b.vy * h; hit(b, 1); if (b.x < 7) { b.x = 7; b.vx = Math.abs(b.vx); } if (b.x > 383) { b.x = 383; b.vx = -Math.abs(b.vx); } if (b.y < 7) { b.y = 7; b.vy = Math.abs(b.vy); } if (b.l > 7) b.vy += 500 * h; if (b.y > F) { b.dead = 1; nx ??= clamp(b.x, 20, 370); } }
      if (K.every((k) => k.s) && !end) { end = true; G.win(); }
      if (!q && B.every((b) => b.dead) && !end) { B.length = 0; st = 0; x = nx ?? x; n += 4; for (const k of K) k.r++; for (let i = K.length; i--;) if (K[i].s && K[i].r > 8) K.splice(i, 1); if (K.some((k) => k.r > 8)) { end = true; G.lose('Лід доповз донизу. Цілься так, щоб кульки застрягали вгорі.'); } }
      function hit(b, v) { for (let i = K.length; i--;) { const k = K[i], X = ox + k.i * S, Y = 40 + k.r * S; if (b.x > X - 5 && b.x < X + S + 3 && b.y > Y - 5 && b.y < Y + S + 3) { if (v) { b.vy *= -1; b.y = b.vy > 0 ? Y + S + 3 : Y - 5; } else { b.vx *= -1; b.x = b.vx > 0 ? X + S + 3 : X - 5; } k.f = .12; if (!k.s && !--k.h) { K.splice(i, 1); bt.add(X + S / 2, Y + S / 2, '#d5efff', 12, 190); } return; } } }
    },
    draw(c) { for (const k of K) { k.f = Math.max(0, (k.f || 0) - .016); const z = k.f * 22, X = ox + k.i * S, Y = 40 + k.r * S; if (k.s) { box(c, X + 1, Y + 1, S - 4, S - 4, 9, SK.grad(c, Y, S, '#6d7694', '#2c3352'), '#aab4d4', 2); for (const [a, b] of [[10, 10], [S - 13, 10], [10, S - 13], [S - 13, S - 13]]) dot(c, X + a, Y + b, 2.6, '#c9d2ee'); if (k.f) box(c, X + 2, Y + 2, S - 6, S - 6, 9, `rgba(255,255,255,${k.f * 3})`); continue; } SK.put(c, 'ice' + (k.h > 8 ? 2 : k.h > 4 ? 1 : 0), X + z, Y + z, S - 2 - z * 2, S - 2 - z * 2); if (k.f) box(c, X + 2 + z, Y + 2 + z, S - 6 - z * 2, S - 6 - z * 2, 9, `rgba(255,255,255,${k.f * 5})`); say(c, k.h, X + S / 2 - 1, Y + S / 2 + 1, 24, k.h > 8 ? '#fff' : INK); }
      SK.dash(c, () => { c.moveTo(4, 508); c.lineTo(386, 508); }, 'rgba(255,170,150,.85)', 4); if (aim) { const v = aimed(), dx = Math.cos(v), dy = Math.sin(v); for (let i = 1; i < 13; i++) { let X = x + dx * i * 34; if (X < 0) X = -X; if (X > 390) X = 780 - X; dot(c, X, F + dy * i * 34, 5 - i * .22, 'rgba(255,226,150,.95)'); } }
      for (const b of B) if (!b.dead) SK.bead(c, b.x, b.y, 7.5, '#ffd873', '#c07f16'); bt.draw(c); SK.gem(c, x, F - 3, 16, 3, .001); SK.tag(c, '×' + (st ? q : n), clamp(x + 52, 30, 356), F - 2, '#2f63c8', '#17357f', 20, 58); }
  };
});

// 13. Склади блоки. Що далі, то більше ліній, більші фігури й хитріше поле на старті.
// Фігури, що додаються по дві на рівень: Г, Z, довгі кути, хрест, квадрат 3 на 3, палиця на пʼять
const BIG = [[[0, 0], [0, 1], [0, 2], [1, 2]], [[1, 0], [1, 1], [1, 2], [0, 2]], [[0, 0], [1, 0], [1, 1], [2, 1]], [[1, 0], [0, 1], [1, 1], [0, 2]], [[0, 0], [1, 0], [2, 0], [0, 1]], [[0, 0], [0, 1], [0, 2], [1, 1]], [[0, 0], [0, 1], [0, 2], [1, 2], [2, 2]], [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2]], [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]], [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4]], [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]], [[1, 0], [0, 1], [1, 1], [2, 1], [1, 2]], [[1, 0], [2, 0], [0, 1], [1, 1]], [[0, 0], [0, 1], [1, 1], [1, 2]], [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2], [1, 2]], [[0, 0], [1, 0], [2, 0], [1, 1], [1, 2]], [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [0, 2], [1, 2], [2, 2]], [[0, 0], [1, 0], [2, 0], [0, 1], [2, 1]], [[0, 0], [1, 0], [0, 1], [0, 2], [1, 2]], [[2, 0], [2, 1], [0, 2], [1, 2], [2, 2]]];
// Що вже стоїть на полі: 14 візерунків, щоб кожен рівень починався інакше
const FIELD = [[], ['', '', '', '..#..#', '', '', '', ''], ['#......#', '', '', '...##', '...##', '', '', '#......#'], ['#', '.#', '..#', '...#', '....#', '.....#', '......#'], ['..#..#', '', '#......#', '', '', '#......#', '', '..#..#'], ['', '.######', '.#', '.#....#', '.#....#', '......#', '.######'], ['#.#.#.#', '', '.#.#.#.#', '', '#.#.#.#', '', '.#.#.#.#'], ['...##', '...##', '', '##....##', '##....##', '', '...##', '...##'], ['##....##', '#......#', '', '...##', '...##', '', '#......#', '##....##'], ['.#....#', '#.#..#.#', '.#....#', '', '', '.#....#', '#.#..#.#', '.#....#'], ['#.......', '##......', '###.....', '####....', '........', '....####', '.....###'], ['##.##.##', '#......#', '', '.##..##', '', '#......#', '##.##.##'], ['..####', '.#....#', '#..##..#', '#.#..#.#', '#.#..#.#', '#..##..#', '.#....#', '..####'], ['#.#.#.#', '.#.#.#.#', '', '#.#..#.#', '.#.##.#', '', '#.#.#.#', '.#.#.#.#']];
level('blocks', 'Склади блоки', 'Перетягуй фігури, збирай повні лінії.', 'Лінії зібрано, і порядок у голові.', (G, lv) => {
  const NEED = [6, 8, 10, 12, 13, 14, 16, 17, 18, 19, 20, 21, 22, 24][lv];
  const N = 8, S = 42, ox = 27, oy = 30, g = Array(64).fill(0), P = [[[0, 0]], [[0, 0], [1, 0]], [[0, 0], [0, 1]], [[0, 0], [1, 0], [2, 0]], [[0, 0], [0, 1], [0, 2]], [[0, 0], [1, 0], [0, 1], [1, 1]], [[0, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [1, 1]], [[0, 0], [1, 0], [2, 0], [3, 0]], [[0, 0], [0, 1], [0, 2], [0, 3]], [[0, 0], [1, 0], [2, 0], [1, 1]], ...BIG.slice(0, Math.max(0, lv - 1) * 2)], C = [0, RED, '#4f9ed8', '#58b88f', GOLD, '#8d6be0', PINK]; let hand = [], drag = null, lines = 0, end = false, fl = [], ret = null; const nw = Array(64).fill(0), bt = bits();
  // Чесна роздача: усі три фігури точно можна поставити в якомусь порядку. У якому саме, вже справа гравця.
  const goes = (G, L, lim) => { if (!L.length) return true; for (let i = 0; i < L.length; i++) for (let k = 0; k < 64; k++) { if (--lim.n < 0) return false; const x = k % 8, y = k >> 3, p = L[i]; if (p.some(([a, b]) => x + a > 7 || y + b > 7 || G[(y + b) * 8 + x + a])) continue; const q = G.slice(), del = []; for (const [a, b] of p) q[(y + b) * 8 + x + a] = 1; for (let r = 0; r < 8; r++) { const h = [0, 1, 2, 3, 4, 5, 6, 7]; if (h.every((z) => q[r * 8 + z])) h.forEach((z) => del.push(r * 8 + z)); if (h.every((z) => q[z * 8 + r])) h.forEach((z) => del.push(z * 8 + r)); } del.forEach((z) => { q[z] = 0; }); if (goes(q, L.filter((_, j) => j !== i), lim)) return true; } return false; };
  const deal = () => { let k = 0; do { const m = P.length - (k > 30 ? Math.max(0, P.length - 6) : 0); hand = [0, 1, 2].map(() => ({ p: P[ri(m)], c: 1 + ri(6) })); } while (++k < 60 && !goes(g, hand.map((h) => h.p), { n: 6000 })); };
  const fits = (p, x, y) => p.every(([a, b]) => x + a >= 0 && y + b >= 0 && x + a < N && y + b < N && !g[(y + b) * N + x + a]);
  const any = () => hand.some((h) => h && [...Array(64).keys()].some((i) => fits(h.p, i % 8, i >> 3)));
  const put = (i, x, y) => { const h = hand[i]; if (!h || !fits(h.p, x, y)) return false; h.p.forEach(([a, b]) => { g[(y + b) * N + x + a] = h.c; nw[(y + b) * N + x + a] = 1; }); hand[i] = null; const del = new Set(); for (let k = 0; k < N; k++) { const r = [...Array(N).keys()]; if (r.every((q) => g[k * N + q])) { lines++; r.forEach((q) => del.add(k * N + q)); } if (r.every((q) => g[q * N + k])) { lines++; r.forEach((q) => del.add(q * N + k)); } } fl = [...del].map((q, k) => [q, 1 + k * .05, g[q]]); del.forEach((q) => { g[q] = 0; }); if (hand.every((q) => !q)) deal(); G.goal(`Ліній: ${Math.min(NEED, lines)} з ${NEED}`); if (lines >= NEED) { end = true; G.win(.9); } else if (!any()) { end = true; G.lose('Фігурам немає куди стати. Лишай вільні куточки.'); } return true; };
  FIELD[lv].forEach((r, y) => [...r].forEach((k, x) => { if (k === '#') g[y * 8 + x] = 1 + (x + y) % 6; }));
  G.goal(`Перетягуй фігури. Повних ліній треба ${NEED}.`); deal(); const cell = () => [Math.round((drag.x - ox - drag.w * S / 2) / S), Math.round((drag.y - 74 - oy - drag.h * S / 2) / S)];
  return {
    g, fits, put, get hand() { return hand; }, get lines() { return lines; },
    down(x, y) { if (end || y < 400) return; const i = clamp(Math.floor(x / 130), 0, 2), h = hand[i]; if (h) drag = { i, x, y, w: 1 + Math.max(...h.p.map((q) => q[0])), h: 1 + Math.max(...h.p.map((q) => q[1])) }; }, move(x, y) { if (drag) { drag.x = x; drag.y = y; } }, up() { if (drag) { if (!put(drag.i, ...cell())) ret = { i: drag.i, x: drag.x, y: drag.y - 74, s: S }; drag = null; } },
    tick(d) { fl = fl.map(([q, a, k]) => { const b = a - d * 2.4; if (a >= .5 && b < .5) bt.add(ox + (q % 8 + .5) * S, oy + ((q >> 3) + .5) * S, C[k] || CREAM, 4, 120); return [q, b, k]; }).filter((q) => q[1] > 0); nw.forEach((v, i) => { if (v) nw[i] = Math.max(0, v - d * 3); }); bt.tick(d); if (ret) { spr(ret, 'x', 65 + ret.i * 130, d, 260, 18); spr(ret, 'y', 492, d, 260, 18); spr(ret, 's', 27, d, 260, 20); if (Math.hypot(ret.x - 65 - ret.i * 130, ret.y - 492) < 2) ret = null; } },
    draw(c) { SK.frame(c, ox - 7, oy - 7, N * S + 14, N * S + 14); const sq = (x, y, s, k, z = 1, a = 1) => { x += s * (1 - z) / 2; y += s * (1 - z) / 2; s *= z; c.globalAlpha = a; SK.put(c, 'block' + [4, 1, 2, 3, 0, 5][k - 1], x + .5, y + .5, s - 1, s - 1); c.globalAlpha = 1; };
      g.forEach((v, i) => { const x = ox + (i % 8) * S, y = oy + (i >> 3) * S; box(c, x + 2.5, y + 2.5, S - 5, S - 5, 8, 'rgba(150,180,255,.13)'); if (v) sq(x, y, S, v, pops(nw[i])); }); fl.forEach(([q, a, k]) => { if (k) sq(ox + (q % 8) * S, oy + (q >> 3) * S, S, k, a > .5 ? 1.12 : a * 2.2); }); if (drag && hand[drag.i]) { const [a, b] = cell(), h = hand[drag.i]; if (fits(h.p, a, b)) h.p.forEach(([p, q]) => sq(ox + (a + p) * S, oy + (b + q) * S, S, h.c, 1, .42)); }
      hand.forEach((h, i) => { if (!h) return; const w = 1 + Math.max(...h.p.map((q) => q[0])), H = 1 + Math.max(...h.p.map((q) => q[1])), on = drag?.i === i, rt = !on && ret?.i === i ? ret : null, s = on ? S : rt ? rt.s : Math.min(27, 118 / Math.max(w, H)), cx = on ? drag.x : rt ? rt.x : 65 + i * 130, cy = on ? drag.y - 74 : rt ? rt.y : 492; SK.sh(c, on ? 16 : 7, on ? 12 : 4); h.p.forEach(([p, q]) => sq(cx + (p - w / 2) * s, cy + (q - H / 2) * s, s, h.c)); SK.no(c); }); bt.draw(c); }
  };
});

// 14. Місточок
level('bridge', 'Місточок', 'Тримай, щоб виріс місток. Відпусти вчасно.', 'Мишка перейшла все поле й не замочила лапок.', (G, n) => {
  const M = Math.round(mix(4, 13, n)), GS = mix(175, 330, n), SWAY = n > 3 ? mix(6, 44, n) : 0, P = [{ x: 0, w: 90 }]; for (let i = 0; i < M; i++) { const p = P.at(-1); P.push({ x: p.x + p.w + rnd(55, 145), w: rnd(mix(62, 26, n), mix(92, 40, n)) }); } // з рівня 5 дальші опори гойдаються: відпускати треба на випередження
  P.forEach((p, i) => { p.x0 = p.x; p.f = rnd(0, 6); p.a = i > 1 && i % 2 === 0 ? SWAY : 0; }); let clock = 0; if (SWAY) G.goal('Опори гойдаються. Відпускай на випередження.');
  let at = 0, st = 0, len = 0, ang = -Math.PI / 2, mx = 66, my = 0, cam = 0, ok = false, yay = 0; const Y = 430;
  return {
    P, get at() { return at; }, get st() { return st; }, get len() { return len; }, get clock() { return clock; },
    down() { if (st === 0) { st = 1; len = 0; } }, up() { if (st === 1) { st = 2; } },
    tick(d) {
      if (st === 5) yay += d; if (st < 3) { clock += d; P.forEach((p, i) => { if (p.a && i > at) p.x = p.x0 + Math.sin(clock * 1.7 + p.f) * p.a; }); } const p = P[at], e = p.x + p.w; if (st === 1) len = Math.min(330, len + d * GS); if (st === 2) { ang = Math.min(0, ang + d * 6); if (ang === 0) { const n = P[at + 1]; ok = e + len >= n.x && e + len <= n.x + n.w; st = 3; } }
      if (st === 3) { const to = ok ? P[at + 1].x + P[at + 1].w - 24 : e + len + 6; mx = Math.min(to, mx + d * 230); if (mx >= to) { if (ok) { at++; st = 0; len = 0; ang = -Math.PI / 2; G.goal(`Пройдено ${at} з ${M}`); if (at === M) { st = 5; G.win(); } } else { st = 4; G.lose(e + len < P[at + 1].x ? 'Закороткий місток.' : 'Задовгий місток.'); } } } if (st === 4) my += d * 500; cam += (P[at].x - 20 - cam) * Math.min(1, d * 6);
    },
    draw(c) { c.save(); c.translate(-Math.max(0, cam), 0); P.forEach((p, i) => { const s = c.createLinearGradient(p.x, 0, p.x + p.w, 0); [[0, '#2a4c9e'], [.22, '#6f9ae6'], [.6, '#3f6cc4'], [1, '#1d3a80']].forEach(([q, k]) => s.addColorStop(q, k)); box(c, p.x, Y, p.w, 420, 8, s); box(c, p.x + p.w * .14, Y + 16, Math.max(3, p.w * .07), 400, 3, 'rgba(255,255,255,.35)'); for (let k = 0; k < 3; k++) SK.rod(c, 6, (o) => { c.moveTo(p.x, Y + 62 + k * 62 + o); c.lineTo(p.x + p.w, Y + 62 + k * 62 + o); }); SK.snow(c, p.x - 5, Y + 5, p.w + 10, 13); if (i) SK.bead(c, p.x + p.w / 2, Y + 34, 9, '#ffd873', '#b8781a'); });
      const p = P[at], x = p.x + p.w; if (len) { c.save(); c.translate(x, Y - 6); c.rotate(ang); SK.rod(c, 10, (o) => { c.moveTo(0, o); c.lineTo(len, o); }); SK.bead(c, len, 0, 6, '#e0404e', '#8c1626'); c.restore(); } pic(c, 'mouse', mx, Y - 5 + my - hop(yay, 0, 26) - hop(yay - .42, 0, 26) - hop(yay - .84, 0, 16) - (st === 3 ? Math.abs(Math.sin(mx / 9)) * 4 : 0), 66); c.restore(); }
  };
});

// Запитання: ситуація, як краще, як гірше, що сталося; з другого рівня ще третій варіант, майже розумний, і що сталося після нього
const CHOICES = [
  ["На сковорідці спалахнула олія!", "Накрити кришкою", "Залити водою", "Воду на олію не можна: полум’я розлетиться. Кришка гасить вогонь."],
  ["Кіт дивиться на рибу. Дуже уважно.", "Дати котові його рибку", "Вийти на хвилинку", "Риби більше немає. Кіт теж удає, що немає."],
  ["Гості дзвонять, а стіл порожній.", "Поставити вареники й обійняти всіх", "Вимкнути світло й не дихати", "Вони бачили твоє вікно."],
  ["Борщ пересолений.", "Вкинути картоплину й долити води", "Досипати цукру", "Тепер це солоний десерт.", "Розвести сметаною", "Тепер це солона сметана."],
  ["Салату наготували на двадцятьох, а вас троє.", "Роздати сусідам", "З’їсти самотужки до ранку", "Після третьої миски салат переміг.", "Заморозити до Великодня", "Майонез після морозилки дивиться на тебе з докором."],
  ["Дитина питає, де Святий Миколай паркує сани.", "На даху, там вільно", "У платній зоні, без талона", "Тепер вона хвилюється за штраф.", "Просто на дитячому майданчику", "Вранці двір шукатиме оленів."],
  ["Тісто для пампушок утекло з миски.", "Обім’яти й накрити рушником", "Наздоганяти з качалкою", "Тісто швидше. І на кухні тепер біло.", "Посипати борошном і чекати", "Тісто наїлося й побігло швидше."],
  ["Хтось сів на торт.", "Подати його в склянках як десерт", "Посадити гостя рівніше", "Торт став ще пласкішим.", "Сказати, що так і було", "Крем на штанях свідчить проти вас."],
  ["Гірлянда не світиться.", "Перевірити, чи ввімкнена в розетку", "Потрусити ялинку", "Гірлянда мовчить, зате голок повна підлога.", "Купити нову просто зараз", "Магазин зачинено, а розетка й досі вільна."],
  ["Подарунок для тітки забули вдома.", "Чесно сказати й обійняти", "Загорнути її власну вазу", "Тітка впізнала вазу. Одразу.", "Подарувати їй листівку з картинкою подарунка", "Тітка просить показати картинку зблизька."],
  ["Компот розлився на білу скатертину.", "Поставити зверху вазон", "Розлити решту, щоб рівномірно", "Скатертина рожева. Настрій теж не дуже.", "Зачекати, поки висохне", "Висохло. Пляма лишилася жити."],
  ["Дядько почав той самий анекдот.", "Посміхнутися, він старається", "Розказати кінець замість нього", "Дядько образився й почав довший.", "Засміятися на півдорозі", "Дядько вирішив, що ти знаєш смішніший. Тепер твоя черга."],
  ["Зникло світло посеред вечері.", "Запалити свічки й співати", "Їсти навпомацки", "Це була не котлета. Це була серветка.", "Відкрити холодильник, там світло", "Холодильник теж без світла. Зате всі знайшли пиріг."],
  ["Свічка стоїть надто близько до фіранки.", "Переставити на середину столу", "Прикрити фіранкою, щоб не дуло", "Фіранка проти. Свічку ставимо подалі від тканини.", "Відсунути фіранку рукою й далі їсти", "Рука втомиться раніше за свічку. Переставляй свічку."],
  ["Кіт заліз на ялинку.", "Поманити ласощами вниз", "Прикрасити його кулькою", "Кіт пішов униз разом із ялинкою.", "Потрусити ялинку", "Кіт тримається краще за кульки."],
  ["Телефон майже розрядився, а бабуся чекає дзвінка.", "Подзвонити їй зараз", "Дограти рівень", "Рівень пройдено, а бабуся хвилюється.", "Написати їй смайлик", "Бабуся шукає окуляри, щоб роздивитися смайлик."],
  ["Гість не їсть м’яса.", "Запропонувати вареники з картоплею", "Сказати, що ковбаса майже овоч", "Гість перевірив. Ковбаса не овоч.", "Витягти м’ясо з борщу", "Борщ пам’ятає, що в ньому було. Гість теж здогадається."],
  ["Сусіди знизу просять тихіше.", "Запросити їх на чай", "Тупотіти в ритмі вибачення", "Вибачення не розібрали.", "Вимкнути музику й співати самим", "Без музики вийшло ще гучніше."],
  ["Пиріг підгорів знизу.", "Зрізати низ і присипати пудрою", "Перевернути догори дриґом", "Тепер він підгорілий зверху.", "Обрізати чорне й сказати, що це шоколад", "Гість попросив рецепт такого шоколаду."],
  ["Діти сперечаються, хто вішатиме зірку.", "Один тримає, другий вішає", "Сховати зірку", "Тепер вони разом шукають зірку. Гучно.", "Повісити самотужки, поки сперечаються", "Тепер вони сперечаються з тобою."],
  ["Пес з’їв шкарпетку з подарунками.", "Подзвонити ветеринарові", "Дати йому другу, для пари", "Собаці це небезпечно. Краще одразу до лікаря.", "Зачекати до ранку", "Зі шкарпеткою в животі не чекають. Лікареві краще дзвонити одразу."],
  ["Забули купити хліб, магазин зачинений.", "Спекти коржі на сковорідці", "Різати торт скибками", "Борщ із тортом сподобався лише дядькові.", "Подати борщ без хліба мовчки", "Мовчати не вийшло. Спитали всі."],
  ["Вареники злиплися в один.", "Полити маслом і розділити ложкою", "Назвати це піцою", "Піца здивувалася.", "Проварити ще раз", "Тепер це один дуже великий вареник."],
  ["Подруга щойно розійшлася з хлопцем.", "Сісти поруч і послухати", "Поставити тост за кохання", "Невчасно. Тепер серветки потрібні всім.", "Познайомити її з дядьком", "Дядько почав анекдот. Їй потрібна тиша."],
  ["Бульбашки втекли з пляшки на стелю.", "Витерти й розлити, що лишилося", "Струснути другу для порівняння", "Друга долетіла вище.", "Приклеїти на стелю дощик", "Липне чудово. Крапає теж."],
  ["Мама питає, коли вже онуки.", "Поцілувати маму й подати їй салат", "Показати їй кота", "Мама вже плете котові светр.", "Сказати, що спершу дім", "Мама вже шукає вам дім."],
  ["За столом почали сперечатися про ремонт.", "Запропонувати потанцювати", "Принести перфоратор", "Сусіди згадали про вас добрим словом.", "Увімкнути телевізор гучніше", "Тепер сперечаються з телевізором."],
  ["Мандаринки закінчилися о десятій.", "Дістати схований запас", "Вивчати шкірки", "Шкірки підтвердили: закінчилися.", "Подати лимони", "Обличчя в гостей стали дуже святкові."],
  ["Хтось заснув ще до півночі.", "Укрити пледом", "Намалювати вуса", "Він прокинувся на фото. Із вусами.", "Увімкнути музику гучніше", "Прокинувся. І сусіди теж."],
  ["Гість привів ще трьох гостей.", "Підсунути табуретки", "Порахувати вареники вголос", "Вареників вистачило, а ніяково стало всім.", "Попросити їх зачекати у дворі", "Надворі мороз. І вони вже все чують."],
  ["Рушник упав на гарячу плиту.", "Вимкнути плиту й прибрати рушник", "Помахати, щоб не диміло", "Від махання жевріє дужче. Спершу вимикаємо плиту.", "Залити плиту водою", "Воду на гарячу плиту не лийте. Спершу вимкнути, тоді прибрати рушник."],
  ["Мікрофон караоке захопив дідусь.", "Співати разом із ним", "Витягти батарейки", "Дідусь співає й без мікрофона.", "Поставити таймер", "Дідусь співає під таймер."],
  ["У сніговика вкрали ніс.", "Дати йому нову морквину", "Приклеїти огірок", "Тепер це сніговик-алігатор.", "Забрати ніс у сусіднього сніговика", "Тепер без носа двоє. Почалося розслідування."],
  ["Подаровано третю однакову чашку.", "Щиро подякувати", "Дістати попередні дві", "Гість порахував чашки. І замовк.", "Сказати, що якраз такої не вистачало", "Гість відчинив шафу. Там дві такі самі."],
  ["Салат виявився вчорашнім і дивно пахне.", "Викинути без жалю", "Додати більше майонезу", "Майонез не лікує. Сумнівне краще викинути.", "Посмажити з цибулею", "Смажений вчорашній салат лишається вчорашнім. Викидаємо."],
  ["Хтось плаче на кухні.", "Тихо зайти й обійняти", "Гукнути всіх подивитися", "Іноді потрібна одна людина, а не публіка.", "Гукнути крізь двері, що все минеться", "Крізь двері обійми не проходять."],
  ["За хвилину північ, а всі шукають келихи.", "Узяти чашки", "Перенести північ", "Північ не погодилася.", "Пити з пляшки по колу", "До північі коло не встигло замкнутися."],
  ["Друг пише, що святкує сам.", "Подзвонити йому з відео", "Надіслати фото повного столу", "Йому краще чути вас, ніж бачити холодець.", "Поставити сердечко", "Сердечко гарне. Голос кращий."],
  ["Загадали бажання, а записку згубили.", "Загадати ще раз вголос", "Скасувати новий рік", "Рік уже почався, він без записок.", "Шукати записку до ранку", "Записку знайшов кіт. Бажання тепер його."],
  ["Гості пішли, лишилася гора посуду.", "Залити водою й лягати спати", "Мити до світанку зі слізьми", "Посуд нікуди не дінеться. А сон дінеться.", "Помити лише келихи", "Келихи блищать. Гора дивиться."],
  ["Останній вареник дивиться на двох.", "Поділити навпіл", "Влаштувати двобій", "Поки билися, вареник з’їв кіт.", "Лишити на завтра", "Уночі хтось приходив. Вареника нема."],
  ["Ніхто не пам’ятає слів щедрівки.", "Наспівувати мелодію", "Мовчки кивати", "Тиша вийшла дуже святкова. Але коротка.", "Шукати слова в телефоні", "Кожен знайшов інший варіант. Співають усі одразу."]
];

// 15. Обери правильно
level('choose', 'Врятуй вечерю', 'Гості вже на порозі. Обери, що робити.', 'Свято врятовано, гості нічого не помітили.', (G, n) => {
  const Q = CHOICES.slice(n * 3, n * 3 + 3), THREE = !!Q[0][4], WHO = ['cat', 'hog', 'mouse', 'bear', 'hare', 'goat', 'fox'];
  let i = 0, mood = 0, t = 0, side = ri(THREE ? 3 : 2), nx = 0, md = 9; const KS = THREE ? [0, 1, 2] : [0, 1], btn = (k) => THREE ? { x: 25, y: 388 + k * 76, w: 340, h: 68 } : { x: 25, y: 400 + k * 98, w: 340, h: 84 }, what = (q, k) => k === side ? 1 : THREE && k === (side + 1) % 3 ? 4 : 2;
  const wrap = (c, s, x, y, w, size, col) => { c.font = `400 ${size}px Kurale, serif`; const L = ['']; for (const q of s.split(' ')) { const n = (L.at(-1) + ' ' + q).trim(); if (c.measureText(n).width > w) L.push(q); else L[L.length - 1] = n; } L.forEach((l, k) => say(c, l, x, y + (k - (L.length - 1) / 2) * size * 1.15, size, col)); };
  return {
    get i() { return i; }, get side() { return side; }, btn,
    down(x, y) { if (mood) return; const k = KS.find((q) => inside(x, y, btn(q))); if (k === undefined) return; md = 0; if (k === side) { mood = 1; nx = .8; } else { mood = -1; G.lose(Q[i][what(Q[i], k) + 1]); } },
    tick(d) { t += d; md += d; if (mood === 1 && (nx -= d) <= 0) { mood = 0; if (++i === Q.length) { i--; mood = 2; md = 0; G.win(); } else { side = ri(THREE ? 3 : 2); G.goal(`Крок ${i + 1} з ${Q.length}`); } } },
    draw(c) { const q = Q[i], fire = q[0].includes('олія'); SK.frame(c, 30, 30, 330, 338, .42, '#3a5cae', '#1c3576');
      c.save(); c.beginPath(); c.roundRect(34, 34, 322, 330, 12); c.clip(); const gl = c.createRadialGradient(195, 230, 20, 195, 230, 210); gl.addColorStop(0, 'rgba(255,214,130,.75)'); gl.addColorStop(1, 'rgba(255,190,100,0)'); c.fillStyle = gl; c.fillRect(30, 30, 330, 340); box(c, 28, 296, 336, 80, 0, SK.grad(c, 296, 70, '#fff8ea', '#d9c7a4')); SK.rod(c, 8, (o) => { c.moveTo(24, 297 + o); c.lineTo(366, 297 + o); }); c.restore();
      spin(c, 110 + (mood < 0 && md < .5 ? Math.sin(md * 45) * 5 : 0), 340 - (mood > 0 ? hop(md, 0, 22) + hop(md - .42, 0, 12) : 0), 0, () => { SK.sh(c, 8, 4); pic(c, WHO[(n * 3 + i) % WHO.length], 0, 0, 142); SK.no(c); }); box(c, 196, 306, 148, 28, [6, 6, 20, 20], SK.grad(c, 306, 28, '#4d5a8c', '#20294f')); SK.rod(c, 7, (o) => { c.moveTo(192, 306 + o); c.lineTo(348, 306 + o); });
      if (fire && mood <= 0) for (let k = 0; k < 5; k++) SK.flame(c, 212 + k * 28, 304, 50 + Math.sin(t * 8 + k * 2) * 12, t, k); else if (fire) { box(c, 196, 286, 148, 18, 9, SK.grad(c, 286, 18, '#cdd8f5', '#7d8cba')); SK.bead(c, 270, 283, 7, '#ffd873', '#b8781a'); } else { SK.sh(c, 6, 3); pic(c, 'korovai', 270, 304, 62); SK.no(c); for (let k = 0; k < 3; k++) { c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); for (let s = 0; s < 34; s += 4) c.lineTo(240 + k * 30 + Math.sin(s / 7 + t * 3) * 5, 232 - s); c.stroke(); } }
      box(c, 45, 46, 300, 88, 18, SK.grad(c, 46, 88, '#ffffff', '#e6edff')); wrap(c, q[0], 195, 91, 272, 24, INK); for (const k of KS) { const b = btn(k), ok = mood && k === side; box(c, b.x, b.y, b.w, b.h, 20, SK.grad(c, b.y, b.h, ok ? '#27a980' : '#3a58b4', ok ? '#126a50' : '#223a86')); box(c, b.x + 12, b.y + 5, b.w - 24, 2, 1, 'rgba(255,255,255,.4)'); wrap(c, q[what(q, k)], 195, b.y + b.h / 2 + 1, 304, THREE ? 20 : 22, '#fff'); } }
  };
});

// 16 і 17. «Бісерна вишивка» й «Розмотай светр». Усе в блоці, щоб короткі назви не перетнулися з іншими файлами.
{
const HUE = ['#7c4fd6', '#2f86d6', '#1f9f78', '#f4b52a', '#d3202f', '#ee7d98', '#e9edff'], DARK = ['#3a1c86', '#114a8c', '#0a5a41', '#a86708', '#7a0914', '#a8415f', '#8292c9'], PALE = ['#c3a8ff', '#a5d4ff', '#8fe6c4', '#ffe7a0', '#ff9c96', '#ffd3de', '#ffffff'];
// Готова картинка дрібної деталі: малюється раз, далі лише копіюється
const CACHE = {}, stamp = (key, w, h, f) => { if (CACHE[key]) return CACHE[key]; const v = document.createElement('canvas'), k = w < 16 ? 2.6 : 4; v.width = w * k; v.height = h * k; const c = v.getContext('2d'); c.scale(k, k); f(c); return CACHE[key] = v; };
const plaque = (c, x, y, w, h, r = 14, a = .62) => { box(c, x, y, w, h, r, `rgba(9,20,62,${a})`, 'rgba(233,183,90,.75)', 1.5); };

// ---------- 1. Бісерна вишивка ----------
// Малюнок: p фіолетовий, b синій, g зелений, y золотий, r червоний, k рожевий, w білий, крапка: порожньо
// [назва, скільки намистин у скриньці, черг, місць, малюнок]
const PIX = [
  ['Серце', 9, 3, 4, ['.rr...rr.', 'rkkr.rkkr', 'rkkkrkkkr', 'rkkyyykkr', 'rkkyyykkr', '.rkkykkr.', '..rkkkr..', '...rkr...', '....r....']],
  ['Ялинка', 7, 3, 4, ['bbbbbybbbbb', 'bbbbyyybbbb', 'bbbbbgbbbbb', 'bbbbgggbbbb', 'bbbgrgggbbb', 'bbbbgggbbbb', 'bbbgggkgbbb', 'bbgkgggggbb', 'bgggggrgggb', 'bbbbbybbbbb', 'bbbbbybbbbb']],
  ['Подарунок', 6, 3, 3, ['bbbyybbbyybbb', 'bbyrrybyrrybb', 'bbyrryyyrrybb', 'bbbyyyryyybbb', 'kkkkkyyykkkkk', 'kkkkkyyykkkkk', 'brrrryyyrrrrb', 'brkrryyyrrkrb', 'brrrryyyrrrrb', 'byyyyyyyyyyyb', 'brrrryyyrrrrb', 'brkrryyyrrkrb', 'brrrryyyrrrrb']],
  ['Рукавичка', 7, 4, 3, ['bbbbbbbbbbbb', 'bbbrrrrrbbbb', 'bbrrrrrrrbbb', 'bbrkrkrkrbbb', 'bbrrrrrrrbrr', 'bbrykykyrrrr', 'bbrrrrrrrrrr', 'bbrkrkrkrrrb', 'bbrrrrrrrrbb', 'bbbrrrrrrbbb', 'bbbyyyyyybbb', 'bbbyyyyyybbb']],
  ['Свічка', 7, 3, 4, ['bbbbbbbbbbb', 'bbbbbybbbbb', 'bbbbyyybbbb', 'bbbbyrybbbb', 'bbbbbybbbbb', 'bbbkkkkkbbb', 'bbbkkkkkbbb', 'bbbkrkrkbbb', 'bbbkkkkkbbb', 'bbbkrkrkbbb', 'bgbkkkkkbgb', 'bgggrrrgggb', 'bbyyyyyyybb']],
  ['Чашка', 7, 4, 3, ['bbbbkbbbkbbbb', 'bbbkbbbkbbbbb', 'bbbbkbbbkbbbb', 'brrrrrrrrrbbb', 'brrrrrrrrrrrb', 'bryryryryrbrr', 'brryryryrrbbr', 'bryryryryrbrr', 'brrrrrrrrrrrb', 'bbrrrrrrrbbbb', 'bbbrrrrrbbbbb', 'yyyyyyyyyyybb']],
  ['Сніговик', 6, 3, 3, ['bbbbbpppbbbbb', 'bbbbbpppbbbbb', 'bbbbpppppbbbb', 'bbbbwwwwwbbbb', 'bbbbwpwpwbbbb', 'bbbbwwywwbbbb', 'bbbbrrrrrbbbb', 'bbbwwrwrwwbbb', 'bpbwwwpwwwbpb', 'bbpwwwwwwwpbb', 'bbwwwwpwwwwbb', 'bbwwwwwwwwwbb', 'bbwwwwpwwwwbb', 'bbbwwwwwwwbbb']],
  ['Соняшник', 6, 3, 3, ['bbbbbbybbbbbb', 'bbbybyyybybbb', 'bbyyyyyyyyybb', 'bbbyyrpryybbb', 'bbyyrprpryybb', 'byyyprprpyyyb', 'bbyyrprpryybb', 'bbbyyrpryybbb', 'bbyyyyyyyyybb', 'bbbybyyybybbb', 'bbbbbbybbbbbb', 'bbbbgggggbbbb', 'bbbggbgbggbbb', 'bbbbbbgbbbbbb']],
  ['Цукерка', 7, 4, 3, ['bbbbbbbbbbbbbbb', 'bbbbbrwwwrbbbbb', 'rbbbrrrrwwrbbbr', 'rkbrwwwrrwrrbkr', 'rkrwwrryrwrwrkr', 'rkrwrryyyrrwrkr', 'rkrwrwryrrwwrkr', 'rkbrrwrrwwwrbkr', 'rbbbrwwrrrrbbbr', 'bbbbbrwwwrbbbbb', 'bbbbbbbbbbbbbbb']],
  ['Кулька', 7, 4, 3, ['bbbbbbybbbbbb', 'bbbbbyyybbbbb', 'bbbbbpppbbbbb', 'bbbpppppppbbb', 'bbpppppppppbb', 'bkkkkkkkkkkkb', 'bpppppppppppb', 'bryryryryryrb', 'byryryryryryb', 'bpppppppppppb', 'bkkkkkkkkkkkb', 'bbpppppppppbb', 'bbbpppppppbbb', 'bbbbbpppbbbbb']],
  ['Глечик', 7, 4, 3, ['bbbbyyyyybbbb', 'bbbbrrrrrbbbb', 'bbbbbrrrbbbbb', 'bbbbbrrrbbbbb', 'bbbbrrrrrbbbb', 'bbbyyyyyyybbb', 'bbrrkrrrkrrbb', 'brrkgkrkgkrrb', 'brrrkrrrkrrrb', 'brrrrrrrrrrrb', 'byyyyyyyyyyyb', 'bbrrrrrrrrrbb', 'bbbrrrrrrrbbb', 'bbbyyyyyyybbb']],
  ['Ромб', 7, 4, 3, ['bppbbggyggbbppb', 'ppbbggyryggbbpp', 'pbbggyrkryggbbp', 'bbggyrkkkryggbb', 'bggyrkkrkkryggb', 'ggyrkkrrrkkrygg', 'gyrkkrryrrkkryg', 'yrkkrrykyrrkkry', 'gyrkkrryrrkkryg', 'ggyrkkrrrkkrygg', 'bggyrkkrkkryggb', 'bbggyrkkkryggbb', 'pbbggyrkryggbbp', 'ppbbggyryggbbpp', 'bppbbggyggbbppb']],
  ['Сніжинка', 7, 4, 3, ['bbbbbbbkbbbbbbb', 'bbbbbwbwbwbbbbb', 'bbbbbbwwwbbbbbb', 'bbbkbbbwbbbkbbb', 'bbbbwbpwpbwbbbb', 'bwbbbwbwbwbbbwb', 'bbwbpbwywbpbwbb', 'kwwwwwyyywwwwwk', 'bbwbpbwywbpbwbb', 'bwbbbwbwbwbbbwb', 'bbbbwbpwpbwbbbb', 'bbbkbbbwbbbkbbb', 'bbbbbbwwwbbbbbb', 'bbbbbwbwbwbbbbb', 'bbbbbbbkbbbbbbb']],
  ['Зірка', 7, 4, 3, ['gggrggyggrggg', 'ggrkrgrgrkrgg', 'grkkkrrrkkkrg', 'rkkyykrkyykkr', 'grkypyrypykrg', 'ggrkyypyykrgg', 'yrrrrpyprrrry', 'ggrkyypyykrgg', 'grkypyrypykrg', 'rkkyykrkyykkr', 'grkkkrrrkkkrg', 'ggrkrgrgrkrgg', 'gggrggyggrggg']]
];
const QUEUE = /*QUEUE*/[[3,[[5,4,0],[1,3],[2,6]]],[3,[[0,3,6,7,12,13,17],[1,4,8,10,15,16,19],[2,5,9,11,14,18]]],[2,[[6,16,29,2,10,18,17,24,26,20,25],[28,1,23,0,22,27,8,11,21,5],[9,12,19,4,13,14,30,3,7,15]]],[2,[[2,7,12,8,5,13],[0,6,19,17,22,20],[4,3,16,21,10,14],[9,1,11,15,18]]],[2,[[2,10,3,1,8,21,17,20],[7,12,15,4,11,14,13,18],[6,16,0,5,9,22,19]]],[2,[[22,8,2,13,9,3,19,20,24],[5,12,7,11,18,14,23,21,25],[6,4,10,0,16,17,15,1]]],[2,[[33,9,5,10,6,15,14,31,27],[0,12,20,24,29,1,21,18,8],[32,17,25,23,7,22,30,28],[4,13,3,16,26,19,11,2]]],[2,[[1,2,11,23,6,27,25,13,32,30,24],[16,15,18,21,0,28,8,20,14,19,26],[12,17,3,7,9,10,22,5,4,31,29]]],[2,[[12,21,1,18,7,0,10,17,24],[8,9,13,23,19,22,11,5],[2,16,6,20,15,14,3,4]]],[2,[[3,16,1,25,21,0,23,19],[9,12,14,5,24,17,27],[11,28,15,22,20,7,26],[2,10,6,8,4,13,18]]],[2,[[2,28,13,21,8,15,3,11,9,29],[12,4,23,10,27,24,5,18,17,0],[6,16,7,26,22,14,20,25,1,19]]],[2,[[0,6,10,17,16,21,11,5,25,33,27,28],[1,4,14,9,8,19,7,34,31,20,23,24],[3,13,15,2,18,26,12,29,32,22,30]]],[2,[[24,10,35,12,29,4,27,2,18],[3,1,26,13,16,28,22,32,34],[30,5,17,11,33,20,21,23,0],[9,8,31,19,7,14,6,15,25]]],[2,[[24,25,6,16,13,3,7,17,15],[2,10,11,4,14,12,23,8,1],[26,21,20,5,0,9,18,19,22]]]]/*END*/;
const linen = () => stamp('linen', 300, 300, (c) => { c.fillStyle = '#f4ead6'; c.fillRect(0, 0, 300, 300); for (let i = 0; i < 300; i += 3) { c.fillStyle = i % 2 ? 'rgba(150,120,80,.13)' : 'rgba(255,255,255,.4)'; c.fillRect(i, 0, 1.2, 300); c.fillRect(0, i, 300, 1.2); } });
const mkBeads = (G, n) => {
  const [title, cap, , , art] = PIX[n], [SL, ORDER] = QUEUE[n], COLS = ORDER.length, H = art.length, W = art[0].length, S = 300 / Math.max(W, H), ox = 195 - W * S / 2, oy = 34 + (300 - H * S) / 2;
  const g = art.join('').split('').map((k) => 'pbgyrkw'.indexOf(k)), seen = g.slice(), B = bits();
  // Хвилею від місця, де стоїть мишка, шукаємо найближчу намистинку кольору k (або вихід, коли k = -1). Навколо картинки доріжка завширшки одну клітинку.
  const w2 = W + 2, h2 = H + 2, ENT = (h2 - 1) * w2 + (w2 >> 1), reach = (a, k, at = ENT) => {
    const from = new Int16Array(w2 * h2).fill(-1), q = [at]; from[at] = at; const way = (z) => { const p = [z]; while (z !== at) p.push(z = from[z]); return p.reverse(); }; if (k < 0 && at === ENT) return { z: at, path: [at] };
    for (let i = 0; i < q.length; i++) { const p = q[i], x = p % w2, y = p / w2 | 0; for (const [dx, dy] of [[0, -1], [-1, 0], [1, 0], [0, 1]]) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= w2 || Y >= h2) continue; const z = Y * w2 + X; if (from[z] >= 0) continue; const inn = X > 0 && Y > 0 && X <= W && Y <= H, cell = (Y - 1) * W + X - 1, v = inn ? a[cell] : -1; if (v >= 0 && v !== k) continue; from[z] = p; if (v >= 0) return { cell, z, path: way(z) }; if (k < 0 && z === ENT) return { z, path: way(z) }; q.push(z); } }
    return null;
  };
  // Черга складається з розвʼязку: щоразу беремо колір, до якого вже можна дійти. Тому кожен рівень точно проходиться.
  seedRNG(500 + n); const take = (a, k) => { let m = 0, at = ENT, r; while (m < cap && (r = reach(a, k, at))) { a[r.cell] = -1; at = r.z; m++; } return m; };
  const sol = []; { const a = g.slice(); let last = -1; while (a.some((v) => v >= 0)) { const o = [0, 1, 2, 3, 4, 5, 6].filter((k) => reach(a, k)).map((k) => [k, take(a.slice(), k)]), top = Math.max(...o.map((z) => z[1])), big = o.filter((q) => q[1] >= top * .6), alt = big.filter((q) => q[0] !== last), [k] = (alt.length ? alt : big)[ri((alt.length ? alt : big).length)]; sol.push({ k, n: take(a, k) }); last = k; } }
  // Порядок у чергах підібрано перебором (find.js): номер мішечка з розвʼязку вище, по чергах. Проходиться, але не навмання.
  const cols = ORDER.map((q) => q.map((id) => ({ ...sol[id], id, left: sol[id].n, out: 0, y: 0, x: 0, s: 1 })));
  const slots = Array(SL).fill(null), M = [], CW = Math.min(82, 350 / COLS), cx = (j) => 195 + (j - (COLS - 1) / 2) * CW, sx = (i) => 195 + (i - (SL - 1) / 2) * 66, SY = 398;
  // уся черга на виду: перша скринька велика, друга менша, решта дрібні по три в ряд
  const seat = (j, r) => r < 2 ? [cx(j), 482 + r * 46, r ? .78 : 1] : [cx(j) + ((r - 2) % 3 - 1) * 25, 566 + Math.floor((r - 2) / 3) * 21, .46];
  cols.forEach((q, j) => q.forEach((b, r) => { [b.x, b.y, b.s] = seat(j, r); }));
  let t = 0, end = false, shake = 0, yay = 0;
  const P = (z) => [ox + (z % w2 - .5) * S, oy + ((z / w2 | 0) - .5) * S];
  const bead = (k) => stamp('bead' + k, 30, 30, (c) => { SK.bead(c, 15, 15, 14, HUE[k], DARK[k]); dot(c, 15, 15, 3.2, DARK[k]); dot(c, 15, 15.8, 2.2, 'rgba(255,255,255,.28)'); });
  // Мишка згори: лапки дріботять, хвостик відстає
  const runner = (c, x, y, a, i) => { const z = CALM ? 0 : Math.sin(t * 30 + i) * 1.5; c.save(); c.translate(x, y); c.rotate(a); c.scale(1.3, 1.3); c.strokeStyle = '#e59aa6'; c.lineWidth = 1.7; c.lineCap = 'round'; c.beginPath(); c.moveTo(-8, 0); c.quadraticCurveTo(-13, z * 2.4, -17, -z * 1.6); c.stroke(); c.fillStyle = 'rgba(8,14,44,.3)'; c.beginPath(); c.ellipse(0, 2.5, 12, 7.4, 0, 0, PI2); c.fill(); for (const q of [-1, 1]) { dot(c, 4 + z * q, 6 * q, 1.9, '#e59aa6'); dot(c, -5 - z * q, 6 * q, 1.9, '#e59aa6'); } const b = c.createRadialGradient(-2, -2, 1, -1, 0, 11); b.addColorStop(0, '#dcd5e6'); b.addColorStop(1, '#8a80a0'); c.fillStyle = b; c.beginPath(); c.ellipse(-1, 0, 10, 6.8, 0, 0, PI2); c.fill(); c.beginPath(); c.ellipse(8, 0, 5.6, 4.7, 0, 0, PI2); c.fill(); for (const q of [-1, 1]) { dot(c, 4, 5.4 * q, 4, '#a197b3'); dot(c, 4, 5.4 * q, 2.4, '#f2b3bd'); dot(c, 10, 2 * q, 1, '#23264a'); } dot(c, 13.8, 0, 1.4, '#d9697c'); c.restore(); };
  const head = (c, x, y, h) => { const i = IMG.mouse; if (!i?.complete || !i.naturalWidth) return; const q = .47, w = h * i.naturalWidth / (i.naturalHeight * q); c.drawImage(i, 0, 0, i.naturalWidth, i.naturalHeight * q, x - w / 2, y - h, w, h); };
  const crate = (c, b, on) => { c.save(); c.translate(b.x, b.y); c.scale(b.s, b.s); c.globalAlpha = on ? 1 : .8; if (on && !b.m) head(c, 0, -15, 25); if (on) SK.sh(c, 6, 3); SK.put(c, b.k === 6 ? 'ice0' : 'block' + b.k, -24, -23, 48, 48); SK.no(c); c.globalAlpha = 1; c.lineJoin = 'round'; c.font = '400 25px Kurale, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeStyle = DARK[b.k]; c.lineWidth = 5; c.strokeText(b.left, 0, 2); c.fillStyle = '#fff'; c.fillText(b.left, 0, 2); c.restore(); c.globalAlpha = 1; };
  // Шлях мишки: одна довга ламана. Де була мишка мить тому, там тепер намистина з її низки.
  const go = (m, P2) => { for (const p of P2) { const o = m.p.at(-1); m.len.push(m.len.at(-1) + Math.hypot(p[0] - o[0], p[1] - o[1])); m.p.push(p); } }, on = (m, s) => { let i = m.len.length - 1; if (s >= m.len[i]) return m.p[i]; while (i > 1 && m.len[i - 1] > s) i--; const f = clamp((s - m.len[i - 1]) / (m.len[i] - m.len[i - 1] || 1), 0, 1), a = m.p[i - 1], b = m.p[i]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; };
  const pick = (m, at) => { const r = m.b.left && reach(g, m.b.k, at); if (!r) return false; g[r.cell] = -1; m.b.left--; m.z = r.z; m.cell = r.cell; go(m, r.path.map(P)); return true; };
  const stuck = () => slots.every((b) => b && b.wait === undefined && b.left > 0 && !reach(g, b.k)) && !M.length;
  return {
    g, sol, cols, slots, stuck, title, reach,
    tap(j) { const b = cols[j][0], i = slots.indexOf(null); if (end || !b) return false; if (i < 0) { shake = .3; return false; } cols[j].shift(); slots[i] = b; b.i = i; b.cd = .28; return true; },
    down(x, y) { if (y < 440) return; const j = Math.round((x - 195) / CW + (COLS - 1) / 2); if (cols[j]) this.tap(j); },
    tick(d) {
      t += d; shake = Math.max(0, shake - d); if (end === 'win') yay += d;
      cols.forEach((q, j) => q.forEach((b, r) => { const [x, y, s] = seat(j, r); spr(b, 'x', x, d, 260, 22); spr(b, 'y', y, d, 260, 22); spr(b, 's', s, d, 260, 22); }));
      slots.forEach((b, i) => { if (!b) return; spr(b, 'x', sx(i), d, 260, 24); spr(b, 'y', SY, d, 260, 24); spr(b, 's', 1, d, 300, 14); if ((b.cd -= d) > 0 || b.m || !b.left || end) return; const m = { b, i, d: 0, n: 0, p: [[sx(i), SY - 14]], len: [0], cell: -1, z: ENT }; go(m, [[sx(i), oy + H * S + S * .5 + 4]]); if (pick(m, ENT)) { b.m = m; M.push(m); } });
      for (let i = M.length; i--;) {
        const m = M[i], b = m.b, L = m.len.at(-1); m.d += d * (CALM ? 1400 : 540); if (m.d < L) continue;
        if (!m.home) { m.d = L; seen[m.cell] = -1; m.n++; if (!pick(m, m.z)) { m.home = true; go(m, [...reach(g, -1, m.z).path.map(P), [sx(m.i), oy + H * S + S * .5 + 4], [sx(m.i), SY - 14]]); } }
        else if (m.d > L + 14 + m.n * 11) { M.splice(i, 1); b.m = null; b.cd = .05; b.s = 1.12; if (!b.left) { B.add(b.x, b.y, HUE[b.k], 12, 170); slots[b.i] = null; } }
      }
      B.tick(d); if (end) return;
      if (g.every((v) => v < 0) && !M.length) { end = 'win'; G.win(1); } else if (stuck()) { end = 'lose'; shake = .4; G.lose('Усі місця зайняті, а до цих кольорів ще не дійти. Бери ті, чий колір уже скраю.'); }
    },
    draw(c) {
      SK.frame(c, 40, 29, 310, 310, .42, '#f4ead6', '#f4ead6'); c.save(); c.beginPath(); c.roundRect(41, 30, 308, 308, 14); c.clip(); c.drawImage(linen(), 40, 29, 310, 310);
      for (let i = 0; i < seen.length; i++) { if (seen[i] < 0) continue; const x = ox + i % W * S, y = oy + (i / W | 0) * S; c.fillStyle = 'rgba(20,20,60,.16)'; c.beginPath(); c.arc(x + S / 2, y + S / 2 + 1.5, S * .47, 0, PI2); c.fill(); c.drawImage(bead(seen[i]), x, y, S, S); }
      if (yay && !CALM) { const x = -120 + yay * 520, h = c.createLinearGradient(x, 0, x + 110, 60); h.addColorStop(0, 'rgba(255,255,255,0)'); h.addColorStop(.5, 'rgba(255,255,255,.75)'); h.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = h; c.fillRect(40, 29, 310, 310); } // полотно чисте: по ньому пробігає світло
      c.restore();
      const q = shake ? Math.sin(shake * 60) * 4 : 0; if (end !== 'win') plaque(c, 195 - SL * 33 - 10 + q, 366, SL * 66 + 20, 64, 18); if (end !== 'win') for (let i = 0; i < SL; i++) { box(c, sx(i) - 27 + q, 372, 54, 52, 13, 'rgba(150,180,255,.13)', 'rgba(255,226,160,.22)', 1.5); }
      cols.forEach((a) => { for (let r = a.length; r--;) crate(c, a[r], r === 0); });
      slots.forEach((b) => { if (b) crate(c, b, true); });
      for (const m of M) { const z = clamp(S * .62, 13, 17), L = m.len.at(-1); for (let i = m.n; i--;) { const s = m.d - 20 - i * 11; if (s >= L || s < 0) continue; const [x, y] = on(m, s); c.drawImage(bead(m.b.k), x - z / 2, y - z / 2, z, z); } if (m.d < L || !m.home) { const [x, y] = on(m, m.d), [u, v] = on(m, m.d - 5), [e, f] = on(m, m.d + 3); runner(c, x, y, Math.atan2(f - v, e - u), m.i * 2); } }
      B.draw(c);
    },
  };
};
const BEADS = { name: 'Бісерна вишивка', goal: 'Клич мишок. Кожна збирає свій колір, починаючи з краю.', yes: 'Чистісінько! Полотно готове до нового візерунка.', titles: PIX.map((p) => p[0]), make: mkBeads };

// ---------- 2. Розмотай светр ----------
// Річ складається з трубок: опорні точки [x, y, радіус] уздовж осі, між ними плавна крива. Вісь y дивиться вниз, z до гравця.
// flat сплющує трубку вглиб, sq робить її квадратною, loop замикає в кільце, open лишає видною порожнину.
const ring = (x, y, R, r, n = 10) => Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * PI2) * R, y + Math.sin(i / n * PI2) * R, r]);
const orb = (x, y, r) => Array.from({ length: 9 }, (_, i) => [x, y - Math.cos(i / 8 * Math.PI) * r, Math.sin(i / 8 * Math.PI) * r]);
const both = (f) => [f(-1), f(1)];
// [назва, кольорів, котушок, шарів, приблизно шматків, трубки]
const KNIT = [
  ['Кулька', 3, 5, 1, 12, [{ p: orb(0, 18, 128) }, { p: [[0, -148, 0], [0, -146, 16], [0, -136, 25], [0, -108, 26]] }]],
  ['Яблуко', 3, 5, 1, 18, [{ p: [[0, -62, 0], [0, -84, 24], [0, -94, 62], [0, -66, 112], [0, 4, 134], [0, 72, 108], [0, 112, 58], [0, 108, 22], [0, 98, 0]] }, { p: [[0, -70, 10], [5, -105, 10], [16, -134, 12], [19, -142, 0]] }]],
  ['Шапка', 4, 4, 2, 24, [{ p: orb(0, -122, 42) }, { p: [[0, -92, 0], [0, -90, 36], [0, -66, 88], [0, -14, 124], [0, 50, 132]], open: 1 }, { p: [[0, 34, 146], [0, 64, 151], [0, 100, 148]], open: 1 }]],
  ['Бублик', 4, 4, 2, 27, [{ p: ring(0, 0, 94, 54), loop: 1 }]],
  ['Ялинка', 4, 4, 2, 30, [{ p: [[0, -172, 0], [0, -160, 12], [0, -92, 72], [0, -80, 46], [0, -14, 106], [0, 0, 70], [0, 84, 142], [0, 98, 122], [0, 102, 0]] }, { p: [[0, 96, 28], [0, 136, 30], [0, 146, 22], [0, 148, 0]] }]],
  ['Рукавичка', 5, 3, 2, 33, [{ p: [[-18, -160, 0], [-18, -154, 40], [-18, -116, 80], [-18, -40, 92], [-18, 30, 88], [-18, 86, 70]], flat: .55 }, { p: [[-18, 78, 82], [-18, 110, 86], [-18, 148, 84]], flat: .6, open: 1 }, { p: [[40, 34, 32], [88, 0, 36], [116, -42, 34], [124, -72, 22], [126, -82, 0]], flat: .85 }]],
  ['Светр', 5, 3, 2, 36, [{ p: [[0, -96, 48], [0, -88, 78], [0, -58, 92], [0, 20, 90], [0, 136, 94]], flat: .62, open: 1 }, { p: [[0, -140, 46], [0, -116, 45], [0, -90, 52]], open: 1 }, ...both((k) => ({ p: [[k * 62, -64, 38], [k * 108, -36, 38], [k * 134, 34, 33], [k * 142, 104, 29]], open: 1 }))]],
  ['Чашка', 5, 3, 2, 39, [{ p: [[-26, -112, 98], [-26, 40, 98], [-26, 96, 80], [-26, 116, 50], [-26, 117, 0]], open: 1 }, { p: [[58, -66, 18], [104, -68, 19], [134, -18, 20], [110, 38, 19], [56, 46, 18]] }]],
  ['Сніговик', 6, 3, 2, 42, [{ p: orb(0, 88, 92) }, { p: orb(0, -34, 68) }, { p: orb(0, -126, 50) }]],
  ['Шкарпетка', 6, 3, 2, 42, [{ p: [[26, -150, 60], [26, -50, 58], [24, 24, 62], [2, 84, 68], [-48, 116, 62], [-100, 122, 54], [-136, 121, 32], [-147, 120, 0]] }, { p: [[26, -178, 72], [26, -150, 74], [26, -116, 72]], open: 1 }]],
  ['Подарунок', 6, 2, 2, 45, [{ p: [[0, -58, 0], [0, -62, 60], [0, -60, 104], [0, -44, 114], [0, 40, 114], [0, 120, 114], [0, 134, 104], [0, 136, 60], [0, 134, 0]], sq: 1 }, ...both((k) => ({ p: ring(k * 48, -106, 34, 17, 8), loop: 1 }))]],
  ['Льодяник', 6, 2, 2, 48, [{ p: [[-92, -52, 0], [-92, -58, 26], [-88, -104, 37], [-46, -148, 38], [10, -146, 38], [46, -102, 38], [50, -30, 38], [50, 70, 38], [50, 166, 37], [50, 178, 24], [50, 181, 0]] }]],
  ['Гриб', 6, 2, 2, 51, [{ p: [[0, -148, 0], [0, -145, 38], [0, -108, 108], [0, -48, 152], [0, -10, 144], [0, 2, 92], [0, -6, 44]] }, { p: [[0, -14, 48], [0, 50, 46], [0, 112, 60], [0, 146, 52], [0, 152, 0]] }]],
  ['Великий светр', 6, 2, 3, 60, [{ p: [[0, -96, 56], [0, -88, 88], [0, -56, 104], [0, 20, 102], [0, 118, 106]], flat: .66, open: 1 }, { p: [[0, 108, 114], [0, 150, 112]], flat: .68, open: 1 }, { p: [[0, -158, 56], [0, -124, 54], [0, -92, 62]], open: 1 }, ...both((k) => ({ p: [[k * 72, -62, 42], [k * 116, -36, 42], [k * 138, 26, 37], [k * 142, 100, 34]], open: 1 }))]],
];
const SEED = /*SEED*/[[4,204360],[3,135648],[2,914823],[2,301640],[2,734456],[2,978360],[2,32557],[1,337235],[2,887577],[1,52024],[1,938198],[1,511834],[1,1252],[1,258312]]/*END*/;
const DEEP = [0, 0, .3, .5, .4, .6, .7, .8, .7, .85, .9, .9, .95, 1]; // як часто потрібний колір лежить у глибшому шарі: тоді зверху лишаються кольори «на потім»
const GEO = [], LW = 15, LH = 16, DEEP3 = 10; // розмір петлі й товщина шару
const knitGeo = (n) => {
  if (GEO[n]) return GEO[n]; const [, , , LAYERS, want, tubes] = KNIT[n], T = [];
  for (const { p, loop, flat = 1, sq } of tubes) {
    const N = p.length, K = loop ? N : N - 1, at = (i) => loop ? p[(i + N) % N] : i < 0 ? p[0].map((v, k) => 2 * v - p[1][k]) : i >= N ? p[N - 1].map((v, k) => 2 * v - p[N - 2][k]) : p[i], cr = (q) => { const s = loop ? ((q % K) + K) % K : clamp(q, 0, K), i = Math.min(K - 1, Math.floor(s)), f = s - i, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; return [0, 1, 2].map((k) => .5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f * f)); };
    const Z = 240, sm = [], L = [0]; for (let i = 0; i <= Z; i++) { sm.push(cr(i / Z * K)); if (i) L.push(L[i - 1] + Math.hypot(...sm[i].map((v, k) => v - sm[i - 1][k]))); }
    const straight = p.every((q) => q[0] === p[0][0]), len = L[Z], at2 = (u) => { let s = loop ? ((u % 1) + 1) % 1 * len : clamp(u, 0, 1) * len, i = 1; while (i < Z && L[i] < s) i++; const f = (s - L[i - 1]) / (L[i] - L[i - 1] || 1), A = sm[i - 1], B = sm[i]; let tx = 0, ty = 1; if (!straight) { const a = sm[loop ? (i - 4 + Z) % Z : Math.max(0, i - 4)], b = sm[loop ? (i + 3) % Z : Math.min(Z, i + 3)], m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; tx = (b[0] - a[0]) / m; ty = (b[1] - a[1]) / m; } return [A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f, Math.max(0, A[2] + (B[2] - A[2]) * f), tx, ty]; };
    const pt = (u, v) => { const [x, y, r, tx, ty] = at2(u), a = v * PI2, C = Math.cos(a), S = Math.sin(a), R = sq ? r / (Math.abs(C) ** 7 + Math.abs(S) ** 7) ** (1 / 7) : r; return [x + ty * C * R, y - tx * C * R, S * R * flat]; };
    let side = 1; const nor = (u, v) => { const e = .004; if (!loop) u = clamp(u, .012, .988); const a = pt(u - e, v), b = pt(u + e, v), c = pt(u, v - e), d = pt(u, v + e), [x1, y1, z1] = b.map((q, k) => q - a[k]), [x2, y2, z2] = d.map((q, k) => q - c[k]); let q = [y1 * z2 - z1 * y2, z1 * x2 - x1 * z2, x1 * y2 - y1 * x2]; const m = Math.hypot(...q); return m < 1e-6 ? [0, u < .5 ? -1 : 1, 0] : q.map((s) => s / m * side); }; { const q = nor(.5, .1), [x, y] = at2(.5), P = pt(.5, .1); if (q[0] * (P[0] - x) + q[1] * (P[1] - y) + q[2] * P[2] < 0) side = -1; }
    const big = Math.max(...sm.map((q) => q[2])); const co = big > 140 ? 1.25 : 1; T.push({ rows: Math.max(3, Math.round(len / LH / co)), cols: Math.max(8, Math.round(PI2 * big * (1 + flat) / 2 / LW / co * (sq ? 1.15 : 1))), pt, nor, at2, big, flat, sm, layers: Math.max(1, Math.min(LAYERS, Math.floor((big * Math.min(1, flat + .2) - 8) / DEEP3))) });
  }
  // чи точка всередині іншої трубки: таких петель не видно, їх не вʼяжемо
  const buried = (q, me) => T.some((t) => { if (t === me) return false; let m = 1e9, b; for (let i = 0; i <= 240; i += 6) { const s = t.sm[i], d = (s[0] - q[0]) ** 2 + (s[1] - q[1]) ** 2; if (d < m) { m = d; b = i; } } const s = t.sm[b], r = s[2] - 3, a = t.at2(clamp(b / 240, 0, 1)); if (r < 8) return false; const o = [q[0] - s[0], q[1] - s[1]], along = o[0] * a[3] + o[1] * a[4]; if ((b === 0 && along < 13) || (b === 240 && along > -13)) return false; return Math.abs(along) < 14 && (Math.hypot(...o) / r) ** 2 + (q[2] / r / t.flat) ** 2 < 1; });
  const cells = [], grid = []; T.forEach((t, ti) => { for (let l = 0; l < t.layers; l++) for (let r = 0; r < t.rows; r++) for (let k = 0; k < t.cols; k++) { const off = (u, v) => { const P = t.pt(u, v), N = t.nor(u, v); return P.map((s, i) => s - N[i] * l * DEEP3); }, u = (r + .5) / t.rows, v = (k + .5) / t.cols, P = off(u, v); if (buried(P, t)) continue; const h = .5 / t.rows, w = .5 / t.cols, A = off(u, v - w), A2 = off(u, v + w), B = off(u - h * .98, v), B2 = off(u + h * .98, v); cells.push({ t: ti, l, r, k, p: P, n: t.nor(u, v), a: A2.map((s, i) => s - A[i]), b: B2.map((s, i) => s - B[i]), last: l === t.layers - 1, open: tubes[ti].open }); grid[[ti, l, r, k]] = cells.at(-1); } });
  for (const q of cells) { const t = T[q.t], g = (l, r, k) => grid[[q.t, l, r, (k + t.cols) % t.cols]]; q.over = q.l ? [g(q.l - 1, q.r, q.k), g(q.l - 1, q.r - 1, q.k), g(q.l - 1, q.r + 1, q.k), g(q.l - 1, q.r, q.k - 1), g(q.l - 1, q.r, q.k + 1)].filter(Boolean) : []; }
  // ділимо на шматки пряжі: смуги по три-чотири ряди, кожна на дуги приблизно однакової довжини
  const split = (len) => { const S = []; T.forEach((t, ti) => { const bands = Math.max(1, Math.round(t.rows / 3.6)); for (let l = 0; l < t.layers; l++) for (let b = 0; b < bands; b++) { const r0 = Math.round(b * t.rows / bands), r1 = Math.round((b + 1) * t.rows / bands), rad = t.at2((r0 + r1) / 2 / t.rows)[2], m = Math.max(1, Math.round(PI2 * rad * (1 + t.flat) / 2 / len)), sh = Math.round((b * .37 + l * .21) * t.cols / m); let hold = []; for (let i = 0; i < m; i++) { const k0 = Math.round(i * t.cols / m), k1 = Math.round((i + 1) * t.cols / m); let C = []; for (let r = r0; r < r1; r++) for (let q = 0; q < k1 - k0; q++) { const k = (sh + ((r - r0) % 2 ? k1 - 1 - q : k0 + q)) % t.cols, x = grid[[ti, l, r, k]]; if (x) C.push(x); } C = hold.concat(C); hold = []; if (C.length < 14) { if (i < m - 1) hold = C; else if (S.length && S.at(-1).t === ti && S.at(-1).l === l) S.at(-1).c.push(...C); else if (C.length > 5) S.push({ t: ti, l, c: C }); } else S.push({ t: ti, l, c: C }); } } }); return S; };
  let best = null; for (let len = 60; len < 900; len *= 1.06) { const S = split(len), d = Math.abs(S.length - want); if (!best || d < best.d) best = { d, S }; }
  const S = best.S; while (S.length % 3) { const q = S.reduce((x, z) => z.c.length > x.c.length ? z : x), C = q.c.slice().sort((x, y) => x.k - y.k), m = C[C.length >> 1].k, o = q.c.filter((x) => x.k >= m); q.c = q.c.filter((x) => x.k < m); if (!q.c.length) { q.c = o.splice(0, o.length >> 1); } S.push({ t: q.t, l: q.l, c: o }); }
  const live = new Set(); S.forEach((s, i) => s.c.forEach((x) => { x.s = i; live.add(x); })); const all = cells.filter((x) => live.has(x));
  for (const x of all) { const t = T[x.t], z = grid[[x.t, x.l, x.r, (x.k + t.cols - 1) % t.cols]], y = grid[[x.t, x.l, x.r - 1, x.k]]; x.e = (z && live.has(z) && z.s !== x.s ? 1 : 0) + (y && live.has(y) && y.s !== x.s ? 2 : 0); x.over = x.over.filter((o) => live.has(o)); }
  // чим прикрита кожна петля шматка: набори верхніх шматків і скільки петель під кожним набором
  S.forEach((s) => { const M = new Map(); for (const x of s.c) { const a = []; for (let o = x; o.l && (o = grid[[o.t, o.l - 1, o.r, o.k]]);) if (live.has(o)) a.push(o.s); const key = [...new Set(a)].sort().join(); M.set(key, (M.get(key) || 0) + 1); } s.under = [...M].map(([k, m]) => [k ? k.split(',').map(Number) : [], m]); });
  return GEO[n] = { cells: all, S };
};
const mkKnit = (G, n) => {
  const [title, HU] = KNIT[n], NB = SEED[n][0], geo = knitGeo(n), CX = 195, CY = 398, UP = 220, S = geo.S.map((s, i) => ({ i, c: s.c, l: s.l, under: s.under, cut: 0 })); seedRNG(SEED[n][1]);
  // Тягнути можна все, що видно: досить, щоб хоч частину шматка вже нічого не прикривало
  const free = (s, off = (z) => z.off, min = 1) => !off(s) && s.under.some(([a, m]) => m >= min && a.every((i) => off(S[i])));
  // Кольори складаються з розвʼязку: знімаємо шматки в можливому порядку й роздаємо двом клубкам, що зараз у роботі
  const queue = [], sol = []; { const act = [], gone = new Set(); let left = S.length / 3, prev = -1; const next = () => { if (!left) return; left--; let k; do k = ri(HU); while (act.some((b) => b.k === k) || (HU > 3 && k === prev)); prev = k; queue.push(k); act.push({ k, n: 0 }); }; next(); next(); while (gone.size < S.length) { const f = S.filter((s) => !gone.has(s) && free(s, (z) => gone.has(z), 12) || (!gone.has(s) && s.c.length < 12 && free(s, (z) => gone.has(z)))), deep = n > 1 && RNG() < DEEP[n] ? f.filter((q) => q.l === Math.max(...f.map((z) => z.l))) : f, s = deep[ri(deep.length)] || S.find((q) => !gone.has(q) && free(q, (z) => gone.has(z))), b = act[ri(act.length)]; s.k = b.k; gone.add(s); sol.push(s); if (++b.n === 3) { act.splice(act.indexOf(b), 1); next(); } } }
  const PAL = [4, 3, 1, 2, 5, 0], hue = (k) => PAL[k]; let qi = 0, t = 0, end = false, shake = 0, yay = 0, wrong = null, yaw = -.5, pitch = .22, vy = 0, touched = false, drag = null, hot = -1, brim = 0, dirty = true, view = null, seen = []; const B = bits(), F = [], fly = [], buf = Array(NB).fill(null), BX = (i) => 135 + i * 120, BY = 74, bx = (i) => 195 + (i - (NB - 1) / 2) * 50, UY = 152;
  const born = (i, wait) => qi < queue.length ? { k: queue[qi++], have: 0, got: 0, v: 0, wait, i, s: 0 } : null, act = [born(0, 0), born(1, .1)];
  const seat = (s, from) => { // куди йде нитка: до клубка свого кольору або на вільну котушку
    const b = act.find((z) => z && z.k === s.k && z.have < 3); if (b) { b.have++; F.push({ s, from, to: b, t: 0 }); if (b.have === 3) { act[b.i] = born(b.i, 9); b.next = act[b.i]; fly.push(b); const nw = act[b.i]; if (nw) buf.forEach((o, i) => { if (o && o.s.k === nw.k && nw.have < 3) { buf[i] = null; seat(o.s, o); } }); } return true; }
    const i = buf.indexOf(null); if (i < 0) return false; const o = { s, i, v: 0 }; buf[i] = o; F.push({ s, from, to: o, t: 0 }); return true;
  };
  const spot = (o) => o.have !== undefined ? [BX(o.i), BY + (o.up || 0)] : [bx(o.i), UY];
  const ballOf = (k) => stamp('yarn' + k, 80, 80, (c) => { const g = c.createRadialGradient(28, 24, 4, 40, 40, 39); g.addColorStop(0, PALE[k]); g.addColorStop(.35, HUE[k]); g.addColorStop(1, DARK[k]); dot(c, 40, 40, 38, g); c.save(); c.beginPath(); c.arc(40, 40, 38, 0, PI2); c.clip(); for (const [a, m, off] of [[.5, 9, 0], [-.7, 8, 0], [1.7, 6, 14]]) { c.save(); c.translate(40, 40); c.rotate(a); c.translate(0, off); for (let i = -m; i <= m; i++) { if (off && i < 0) continue; for (const [col, w, d] of [[DARK[k], 2, 1], [PALE[k], 1, 0]]) { c.strokeStyle = col; c.globalAlpha = d ? .55 : .5; c.lineWidth = w; c.beginPath(); c.ellipse(0, i * 3.6 + d, 40, 13, 0, off ? 0 : Math.PI, off ? Math.PI : PI2); c.stroke(); } } c.restore(); } c.restore(); const h = c.createRadialGradient(27, 22, 0, 27, 22, 20); h.addColorStop(0, 'rgba(255,255,255,.5)'); h.addColorStop(1, 'rgba(255,255,255,0)'); dot(c, 27, 22, 20, h); });
  const thread = (c, x0, y0, x1, y1, k, u) => { const w = Math.sin(t * 17) * 16, f = () => { c.beginPath(); c.moveTo(x0, y0); c.bezierCurveTo(x0 + w, y0 - (y0 - y1) * .35, x1 - w * 1.5, y1 + (y0 - y1) * .35, x1, y1); }; c.lineCap = 'round'; for (const [col, lw] of [[DARK[k], 4.6], [HUE[k], 3.2], [PALE[k], 1]]) { c.strokeStyle = col; c.lineWidth = lw; f(); c.stroke(); } };
  const spool = (c, x, y, k, v) => { c.fillStyle = 'rgba(5,12,40,.3)'; c.beginPath(); c.ellipse(x, y + 20, 18, 4, 0, 0, PI2); c.fill(); box(c, x - 6, y - 14, 12, 30, 2, SK.grad(c, y - 14, 30, '#e8c07a', '#a66b26')); if (v > .02) { const w = 8 + 10 * v; box(c, x - w, y - 10, w * 2, 22, 6, HUE[k]); c.save(); c.beginPath(); c.roundRect(x - w, y - 10, w * 2, 22, 6); c.clip(); for (let i = 0; i < 8; i++) { c.strokeStyle = i % 2 ? PALE[k] : DARK[k]; c.globalAlpha = .55; c.lineWidth = 1.3; c.beginPath(); c.moveTo(x - w, y - 9 + i * 3); c.lineTo(x + w, y - 6 + i * 3); c.stroke(); } c.restore(); } for (const q of [-17, 13]) box(c, x - 17, y + q, 34, 5, 2.5, SK.grad(c, y + q, 5, '#ffdf9a', '#b4762a')); };
  // Петля: дві нахилені дужки на темній основі. z рівень світла 0..5, dim ще прикрита, e межа шматка
  const LP = [], loop = (k, z, dim, e) => LP[k * 64 + z * 8 + dim * 4 + e] ||= stamp(`lp${k}|${z}|${dim}|${e}`, 14, 14, (c) => { c.fillStyle = DARK[k]; c.fillRect(1.1, 1.1, 11.8, 11.8); for (const q of [-1, 1]) { c.save(); c.translate(7 + q * 2.75, 7); c.rotate(-q * .44); const g = c.createLinearGradient(-3, 0, 3, 0); g.addColorStop(0, PALE[k]); g.addColorStop(.42, HUE[k]); g.addColorStop(1, DARK[k]); c.beginPath(); c.ellipse(0, 0, 2.75, 7, 0, 0, PI2); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = .6; for (const w of [-1, .5]) { c.beginPath(); c.moveTo(w - .5, -4.4); c.lineTo(w + .5, 4); c.stroke(); } c.restore(); } if (e & 1) { c.fillStyle = 'rgba(8,10,40,.62)'; c.fillRect(.6, .6, 1.9, 12.8); } if (e & 2) { c.fillStyle = 'rgba(8,10,40,.62)'; c.fillRect(.6, .6, 12.8, 1.9); } const a = [.6, .42, .26, .12, 0, 0, 0][z]; c.globalCompositeOperation = 'source-atop'; if (a) { c.fillStyle = `rgba(10,14,56,${a})`; c.fillRect(0, 0, 14, 14); } if (z > 4) { c.fillStyle = z > 5 ? 'rgba(255,255,255,.42)' : 'rgba(255,255,255,.13)'; c.fillRect(0, 0, 14, 14); } if (dim) { c.fillStyle = 'rgba(16,24,72,.42)'; c.fillRect(0, 0, 14, 14); } });
  const turn = () => { const a = Math.cos(yaw), b = Math.sin(yaw), p = Math.cos(pitch), q = Math.sin(pitch); return (v) => { const x = v[0] * a + v[2] * b, z = v[2] * a - v[0] * b; return [x, v[1] * p - z * q, v[1] * q + z * p]; }; };
  const gone = (x) => { const s = S[x.s]; return s.gone || x.c0 < s.cut; };
  S.forEach((s) => s.c.forEach((x, i) => { x.c0 = i; }));
  // UP: скільки місця на полотні над серединою речі. Малюнок і `seen` мають збігатися, інакше дотик влучає в сусідній шматок.
  // Річ малюється на окреме полотно й лише тоді, коли щось змінилося: повернули, розмотали. Решту часу телефон відпочиває.
  const paint = (K) => {
    const R = turn(), O = [], any = S.some((s) => s.off), A = Math.cos(yaw), Q = Math.sin(yaw), Cp = Math.cos(pitch), Sp = Math.sin(pitch);
    for (const x of geo.cells) {
      if (gone(x)) continue; const n = x.n, p = x.p, nz0 = n[2] * A - n[0] * Q, nx = n[0] * A + n[2] * Q, ny = n[1] * Cp - nz0 * Sp, nz = n[1] * Sp + nz0 * Cp, pz0 = p[2] * A - p[0] * Q, px = p[0] * A + p[2] * Q, py = p[1] * Cp - pz0 * Sp, pz = p[1] * Sp + pz0 * Cp, back = nz - (px * nx + py * ny) / 900 < -.02;
      if (back && !(x.last && (x.open || any))) continue; const o = x.over; if (o.length === 5 && !(gone(o[0]) || gone(o[1]) || gone(o[2]) || gone(o[3]) || gone(o[4]))) continue;
      O.push({ x, P: [px, py, pz], m: 900 / (900 - pz), back, z: back ? 0 : x.s === hot ? 6 : clamp(Math.round((nz * .72 - ny * .5 - nx * .38) * 3.4 + 1.9), 0, 5) });
    }
    O.sort((a, b) => a.P[2] - b.P[2]); const w = 390 * K, h = 440 * K; view ||= document.createElement('canvas'); if (view.width !== Math.ceil(w) || view.height !== Math.ceil(h)) { view.width = Math.ceil(w); view.height = Math.ceil(h); } const c = view.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, view.width, view.height);
    for (const { x, P, m, back, z } of O) { const a = R(x.a), b = R(x.b), f = K * m, s = S[x.s], dx = s === wrong ? Math.sin(s.w * 50) * 3 : 0; c.setTransform(a[0] * f, a[1] * f, b[0] * f, b[1] * f, (CX + P[0] * m + dx) * K, (UP + P[1] * m) * K); c.drawImage(loop(hue(s.k), z, back ? 1 : 0, x.e), -.59, -.59, 1.18, 1.18); }
    seen = O.filter((o) => !o.back).map(({ x, P, m }) => [CX + P[0] * m, CY + P[1] * m, P[2], x.s]);
  };
  const stuck = () => buf.every(Boolean) && !S.some((s) => free(s) && act.some((b) => b && b.k === s.k));
  return {
    S, sol, queue, act, buf, free, stuck, title, spin(y, p = pitch) { yaw = y; pitch = p; touched = dirty = true; }, seen: () => seen,
    pull(s) { if (end || !free(s)) return false; if (!seat(s, null)) { shake = .35; brim = 1.6; return false; } s.off = true; dirty = true; return true; },
    // шматок обираємо в мить дотику, щоб палець не «промахувався», поки річ крутиться
    at(X, Y) { let best = -1, z = -1e9, near = 34; for (const [x, y, q, s] of seen) { const m = Math.hypot(x - X, y - Y); if (m < 12 ? near > 12 || q > z : m < near) { if (m < 12) { near = 12; z = q; } else near = m; best = s; } } return best; },
    down(x, y) { if (drag) this.up(); if (y < 180 || end) return; touched = true; vy = 0; hot = this.at(x, y); dirty = true; drag = { x, y, X: x, Y: y, t0: t, far: false }; },
    move(x, y) { const g = drag; if (!g) return; g.x1 = x; g.y1 = y; if (!g.far && Math.hypot(x - g.X, y - g.Y) < 14) return; if (!g.far) { g.far = true; g.x = x; g.y = y; } const dx = x - g.x, dy = y - g.y; yaw += dx * .0105; pitch = clamp(pitch - dy * .009, -1.35, 1.35); vy = dx * .0105 * 60 * .5 + vy * .5; g.x = x; g.y = y; g.t = t; if (t - g.t0 > .2) hot = -1; dirty = true; },
    up() { const g = drag, id = hot; drag = null; hot = -1; dirty = true; if (!g) return; const short = t - g.t0 < .22 && Math.hypot((g.x1 ?? g.X) - g.X, (g.y1 ?? g.Y) - g.Y) < 30; if (g.far && !short) { if (t - (g.t || 0) > .09) vy = 0; return; } vy = 0; if (id < 0) return; const s = S[id]; if (!this.pull(s)) { wrong = s; s.w = .35; } },
    tick(d) {
      t += d; shake = Math.max(0, shake - d); brim = Math.max(0, brim - d); if (wrong) { dirty = true; if ((wrong.w -= d) <= 0) wrong = null; } if (end === 'win') yay += d;
      if (!touched && !CALM) { yaw += d * .45; dirty = true; } else if (!drag && Math.abs(vy) > .02) { yaw += vy * d; vy *= Math.exp(-d * 3.2); dirty = true; }
      for (const b of [...act, ...fly.filter((o) => !act.includes(o))]) if (b) { if (b.wait < 9) b.wait -= d; if (b.wait <= 0) spr(b, 's', 1, d, 240, 14); }
      for (let i = F.length; i--;) { const f = F[i], b = f.to; if (b.have !== undefined && b.wait > 0) continue; if (f.from && F.some((z) => z !== f && z.to === f.from)) continue; f.t += d / (f.from ? .42 : .55); const q = Math.min(1, f.t); if (!f.from) { f.s.cut = Math.floor(q * f.s.c.length); dirty = true; } if (b.have === undefined) b.v = q; else b.v = b.got + q; if (f.from) f.from.v = 1 - q; if (q === 1) { F.splice(i, 1); if (!f.from) f.s.gone = true; if (b.have !== undefined) { b.got++; b.v = b.got; b.s = 1.1; } if (f.from) f.from.dead = true; } }
      for (let i = fly.length; i--;) { const b = fly[i]; if (b.got < 3) continue; b.t = (b.t || 0) + d; if (b.t > .12 && !b.pop) { b.pop = true; B.add(BX(b.i), BY, HUE[hue(b.k)], 14, 190); } b.up = -900 * Math.max(0, b.t - .15) ** 2; if (b.next && b.next.wait >= 9 && b.t > .3) b.next.wait = .05; if (b.t > .65) fly.splice(i, 1); }
      B.tick(d); if (end) return;
      if (S.every((s) => s.gone) && !F.length && !fly.length) { end = 'win'; G.win(1.5); } else if (!F.length && !fly.length && stuck()) { end = 'lose'; G.lose('Котушки повні, а потрібного кольору не видно. Крути річ і спершу шукай кольори клубків угорі.'); }
    },
    draw(c) {
      const full = c.getTransform().a, K = drag?.far || Math.abs(vy) > .3 ? full * .62 : full, low = 586; { const g = c.createRadialGradient(0, 0, 10, 0, 0, 130); g.addColorStop(0, 'rgba(4,8,34,.5)'); g.addColorStop(1, 'rgba(4,8,34,0)'); c.save(); c.translate(CX, low + 6); c.scale(1, .13); c.fillStyle = g; c.fillRect(-140, -140, 280, 280); c.restore(); }
      if (dirty || !view || view.width !== Math.ceil(390 * K)) { paint(K); dirty = false; } if (end !== 'win') c.drawImage(view, 0, CY - UP, 390, 440);
      // після перемоги всі змотані клубки складаються гіркою
      if (end === 'win') { let i = 0; const m = Math.min(queue.length, 10); for (const [r, w] of [[0, 4], [1, 3], [2, 2], [3, 1]]) for (let q = 0; q < w && i < m; q++, i++) { const u = CALM ? 1 : clamp(yay * 2.4 - i * .1, 0, 1), y = 420 - r * 47 - (1 - u) ** 2 * 260; if (u) { c.globalAlpha = Math.min(1, u * 3); c.drawImage(ballOf(hue(queue[i])), CX + (q - (w - 1) / 2) * 56 - 29, y - 29, 58, 58); c.globalAlpha = 1; } } }
      const q = shake ? Math.sin(shake * 60) * 4 : 0; if (end !== 'win') { plaque(c, 60, 18, 270, 100, 20);
      for (const i of [0, 1]) { box(c, BX(i) - 52, 28, 104, 80, 16, 'rgba(150,180,255,.12)', 'rgba(255,226,160,.22)', 1.5); if (!act[i] && !fly.some((b) => b.i === i)) say(c, 'готово', BX(i), 68, 19, '#c9d6fb'); }
      plaque(c, 195 - NB * 25 - 8 + q, 126, NB * 50 + 16, 50, 16); for (let i = 0; i < NB; i++) box(c, bx(i) - 21 + q, 131, 42, 40, 10, 'rgba(150,180,255,.12)'); }
      const did = new Set(); for (const o of [...buf, ...F.map((f) => f.from), ...F.map((f) => f.to.have === undefined ? f.to : null)]) if (o && !o.dead && !did.has(o)) { did.add(o); spool(c, bx(o.i) + q, UY - 1, hue(o.s.k), o.v); }
      for (const b of [...act, ...fly]) { if (!b || b.wait > 0) continue; const k = hue(b.k), r = (22 + 3.6 * b.v) * b.s, [X, Y] = spot(b); c.globalAlpha = clamp(1 + (b.up || 0) / 160, 0, 1); c.fillStyle = 'rgba(5,12,40,.35)'; if (!b.up) { c.beginPath(); c.ellipse(X, 96, r * .8, 4, 0, 0, PI2); c.fill(); } spin(c, X, Y - 9, b.v * 2.2, () => c.drawImage(ballOf(k), -r, -r, r * 2, r * 2)); for (let i = 0; i < 3; i++) dot(c, X + (i - 1) * 15, 101 + (b.up || 0), 4.2, i < b.got ? HUE[k] : 'rgba(9,20,62,.7)', i < b.got ? '#fff' : PALE[k], 1.6); c.globalAlpha = 1; }
      if (F.some((f) => f.t && !f.from)) { const R = turn(); for (const f of F) if (f.t && !f.from) { const P = R(f.s.c[Math.min(f.s.c.length - 1, f.s.cut)].p), m = 900 / (900 - P[2]); f.p = [CX + P[0] * m, CY + P[1] * m]; } }
      for (const f of F) { if (!f.t) continue; const [x0, y0] = f.from ? [bx(f.from.i), UY] : f.p, [x1, y1] = spot(f.to); thread(c, x0, y0, x1, y1 - (f.to.have !== undefined ? 9 : 0), hue(f.s.k)); }
      if (brim && !end) { c.globalAlpha = Math.min(1, brim * 3); box(c, 62, 182, 266, 34, 17, '#f8faff'); c.font = '600 15px Com, sans-serif'; c.fillStyle = '#1b2352'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Котушки повні: бери колір клубка', 195, 200); c.globalAlpha = 1; }
      B.draw(c);
    },
  };
};
DATA.QUEUE = QUEUE; DATA.SEED = SEED; DATA.KNIT = KNIT; DATA.PIX = PIX;
const YARN = { name: 'Розмотай светр', goal: 'Крути річ і торкайся будь-де. Три шматки одного кольору складають клубок.', yes: 'Розмотано до останньої петлі. Є клубки на нову річ!', titles: KNIT.map((k) => k[0]), make: mkKnit };
for (const [id, o] of [['beads', BEADS], ['knit', YARN]]) level(id, o.name, o.goal, o.yes, o.make);
}

// 228 рівнів: спершу кожна механіка по разу, далі перемішані. Складність кожної механіки росте з кожною її появою.
// o: номер рівня в попередній версії на 200 рівнів. За ним переносимо позначки «пройдено», і від нього ж залежить розклад рівня.
const PLAN = [];
{ let s = 77; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, OLD = []; for (let r = 0; OLD.length < 200; r++) { const a = Array.from({ length: 15 }, (_, i) => i); if (r) for (;;) { for (let i = 14; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } if (a[0] !== OLD.at(-1).m) break; } for (const m of a) if (OLD.length < 200) OLD.push({ m, n: r, o: OLD.length }); }
  // дві новіші механіки стають усередину кожного кола, не поруч одна з одною
  for (let r = 0; r < 14; r++) { const a = OLD.filter((p) => p.n === r), L = a.length, x = 1 + Math.floor(R() * (L / 2 - 1)), y = Math.ceil(L / 2) + Math.floor(R() * (L / 2 - 1)), t = R() < .5; a.splice(y, 0, { m: t ? 15 : 16, n: r }); a.splice(x, 0, { m: t ? 16 : 15, n: r }); PLAN.push(...a); }
  // Хвиля замість рівної гірки: у кожної другої гри сусідні кола 4 і 5, 7 і 8, 10 і 11 міняються складністю, тож після важкого рівня є де перевести подих
  for (const p of PLAN) { const q = p.n - 3; if (p.m % 2 && q >= 0 && q < 9 && q % 3 < 2) p.n += q % 3 ? -1 : 1; } }
if (typeof module !== 'undefined') module.exports = { LEVELS, PLAN, PINS, POUR, PARK, TOWER, TRI, WAY, DATA, pinStep, parkGen, parkRun, towerGen, calc, seedRNG };
