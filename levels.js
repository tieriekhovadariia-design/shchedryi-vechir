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
const level = (id, name, goal, yes, make) => LEVELS.push({ id, name, goal, yes, make });

// 1. Шпильки. Вміст камер згори донизу: P коровай, W вода, F вогонь, . порожньо
const PINS = /*PINS*/["PWF","FFP.","FP..","W.PWF","WPWF.","WPW.F","WPF.W","WPW..F","PWWWF.","PWF.F.","PWWWWF","PWFF.F","WPWF.F","WPW.WF"]/*END*/;
const pinStep = (st, pins) => { // один крок падіння; повертає 'win', текст поразки, true або false
  for (let i = st.length - 1; i >= 0; i--) {
    const a = st[i]; if (a === '.' || pins[i]) continue; st[i] = '.';
    if (i === st.length - 1) return a === 'P' ? 'win' : a === 'F' ? 'Гаряче! Спершу погаси вогонь.' : 'Ведмідь мокрий і без короваю.';
    const b = st[i + 1]; if (b === '.' || b === a) st[i + 1] = a; else if (a !== 'P' && b !== 'P') st[i + 1] = '.', st.steam = i + 1; else return (a + b).includes('W') ? 'Коровай розмок у воді.' : 'Коровай згорів.';
    return true;
  }
  return false;
};
level('pin', 'Витягни шпильку', 'Дай ведмедеві коровай. Торкайся шпильок.', 'Ведмідь ситий, коровай цілий, нікого не обпекло.', (G, n) => {
  const st = PINS[Math.min(n, PINS.length - 1)].split(''), M = st.length, H = 372 / M, X = 125, w = 140, pins = st.map(() => 1), pull = st.map(() => 0), off = st.map(() => 0); let steam = 0, sy = 0, end = false, t = 0, wait = 0, fed = 0, yay = 0;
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
        if (k === 'P') { SK.sh(c, 6, 3); pic(c, 'korovai', 195, y, Math.min(72, H - 14)); SK.no(c); } }); c.restore();
      if (steam) for (let i = 0; i < 9; i++) dot(c, X + 8 + i * 16, 58 + (sy + .6) * H - (1 - steam) * 70 - (i % 3) * 14, 18, `rgba(255,255,255,${steam * .35})`);
      pins.forEach((p, i) => { if (pull[i] >= 1) return; const y = 58 + (i + 1) * H - 3, h = Math.min(36, H * .62); c.globalAlpha = 1 - pull[i]; SK.sh(c, 6, 4); SK.put(c, 'pin', X - 34 + pull[i] * 260, y - h / 2, 640 / 92 * 36, h); SK.no(c); c.globalAlpha = 1; });
    }
  };
});

// 2. Колір до кольору
const POUR = /*POUR*/[[[0,0,2,1],[0,1,2,2],[2,1,1,0],[],[]],[[0,0,2,0],[1,0,2,2],[2,1,1,1],[],[]],[[1,2,3,2],[2,1,3,0],[0,0,2,1],[0,3,1,3],[],[]],[[0,3,1,0],[1,1,1,0],[2,3,2,2],[3,3,2,0],[],[]],[[3,0,1,1],[0,2,3,0],[2,0,1,2],[2,3,1,3],[],[]],[[4,4,0,1],[2,1,0,2],[0,2,3,3],[1,2,0,3],[3,1,4,4],[],[]],[[1,3,2,0],[3,4,4,4],[1,0,0,3],[4,0,1,2],[2,2,1,3],[],[]],[[4,1,3,2],[4,3,4,3],[0,4,1,0],[3,0,1,2],[1,2,0,2],[],[]],[[4,1,0,2],[5,4,1,5],[2,3,2,5],[3,1,0,4],[2,1,5,0],[4,3,0,3],[],[]],[[0,4,4,5],[2,2,1,0],[2,1,3,0],[1,3,3,2],[4,5,5,4],[0,3,5,1],[],[]],[[4,2,0,0],[5,1,1,0],[4,2,1,0],[3,3,2,2],[5,4,5,1],[5,4,3,3],[],[]],[[3,2,1,5],[4,0,5,5],[1,2,6,0],[6,4,5,0],[1,6,3,3],[2,6,4,3],[4,1,0,2],[],[]],[[6,6,4,5],[1,0,1,2],[2,3,2,0],[6,3,1,4],[0,5,4,5],[3,0,3,6],[4,1,2,5],[],[]],[[3,3,4,6],[3,5,6,6],[2,1,2,5],[6,1,1,4],[2,4,0,1],[5,0,5,3],[0,2,4,0],[],[]]]/*END*/;
level('pour', 'Налий узвар', 'Збери кожен колір в одній карафці.', 'Усе по кольорах, жоден узвар не змішався.', (G, n) => {
  const g = POUR[Math.min(n, POUR.length - 1)].map((a) => a.slice()), cols = Math.ceil(g.length / 2), gw = cols > 4 ? 58 : cols > 3 ? 68 : 80, sx = 390 / cols, up = g.map(() => ({ y: 0 })); let sel = -1, no = 0, fx = null, yay = 0, won = false;
  const pos = (i) => ({ x: sx * (i % cols + .5) - gw / 2, y: 60 + Math.floor(i / cols) * 280, w: gw, h: 220 });
  const pour = (a, b) => { const A = g[a], B = g[b]; if (!A.length || B.length > 3 || (B.length && B.at(-1) !== A.at(-1))) return false; const k = A.at(-1); while (A.length && A.at(-1) === k && B.length < 4) B.push(A.pop()); return true; };
  return {
    g, pour, pos,
    down(x, y) { const i = g.findIndex((_, j) => { const p = pos(j); return inside(x, y, { x: p.x - 8, y: p.y - 30, w: p.w + 16, h: p.h + 50 }); }); if (i < 0) return (sel = -1); if (sel < 0) { if (g[i].length) sel = i; return; } const was = g[i].length; if (i !== sel) { if (pour(sel, i)) fx = { a: sel, b: i, k: g[i].at(-1), n: g[i].length - was, t: 0 }; else no = .3; } sel = -1; if (g.every((a) => !a.length || (a.length === 4 && a.every((k) => k === a[0])))) { won = true; G.win(1); } },
    tick(d) { no = Math.max(0, no - d); if (fx && (fx.t += d / .62) >= 1) fx = null; if (won && !fx) yay += d; up.forEach((u, i) => spr(u, 'y', i === sel ? 24 : 0, d, 300, 15)); },
    draw(c) { UZ.draw(c, { g, pos, up, fx, no, yay, sel }); }
  };
});

const SLED = { [RED]: 0, [BLUE]: 1, [GREEN]: 2, '#c07a1c': 3, [PLUM]: 4 };
// 3. Стоянка
level('park', 'Випусти санчата', 'Торкайся санчат, у яких вільний шлях.', 'Стоянка порожня, усі поїхали кататися.', (G, n) => {
  const N = 5 + (n > 1) + (n > 5) + (n > 9), S = 360 / N, z = S / 60, ox = 15, oy = 110, D = [[1, 0], [0, 1], [-1, 0], [0, -1]], cars = [], at = (x, y, sk) => cars.find((k) => k !== sk && !k.go && k.cells.some(([a, b]) => a === x && b === y));
  const clear = (k) => { const [dx, dy] = D[k.d]; let [x, y] = k.cells[0]; for (x += dx, y += dy; x >= 0 && y >= 0 && x < N && y < N; x += dx, y += dy) if (at(x, y, k)) return false; return true; };
  for (let t = 0; t < 4000 && cars.length < Math.round(mix(7, 25, n)); t++) { const d = ri(4), [dx, dy] = D[d], x = ri(N), y = ri(N), k = { d, cells: [[x, y], [x - dx, y - dy]], m: 0, b: 0, col: [RED, BLUE, GREEN, '#c07a1c', PLUM][cars.length % 5] }; if (k.cells.some(([a, b]) => a < 0 || b < 0 || a >= N || b >= N || at(a, b))) continue; if (clear(k)) cars.push(k); }
  return {
    cars, clear, S,
    down(x, y) { const k = at(Math.floor((x - ox) / S), Math.floor((y - oy) / S)); if (!k) return; if (clear(k)) { k.go = true; } else k.b = .3; },
    tick(d) { for (const k of cars) { if (k.go) k.m += d * 900; k.b = Math.max(0, k.b - d); } if (cars.every((q) => q.go && q.m > 320)) G.win(); },
    draw(c) {
      SK.frame(c, ox - 6, oy - 6, N * S + 12, N * S + 12, .36); for (let i = 0; i < N * N; i++) box(c, ox + (i % N) * S + 2.5, oy + Math.floor(i / N) * S + 2.5, S - 5, S - 5, 8, 'rgba(150,180,255,.12)');
      say(c, 'Лишилося: ' + cars.filter((k) => !k.go).length, 195, 60, 26);
      for (const k of cars) { if (k.m > 700) continue; const [dx, dy] = D[k.d], cx = ox + (k.cells[0][0] + k.cells[1][0] + 1) / 2 * S + dx * (k.m + Math.sin(k.b * 50) * k.b * 16), cy = oy + (k.cells[0][1] + k.cells[1][1] + 1) / 2 * S + dy * (k.m + Math.sin(k.b * 50) * k.b * 16); c.save(); c.translate(cx, cy); c.rotate(k.d * Math.PI / 2); c.scale(z, z); box(c, -50, -17, 88, 38, 12, 'rgba(6,14,46,.35)'); SK.put(c, 'sled' + SLED[k.col], -60, -26, 120, 52.5); c.restore(); }
    }
  };
});

// 4. Ворота множення
const calc = (n, g) => { const v = +g.slice(1); return Math.max(0, Math.floor(g[0] === '×' ? n * v : g[0] === '÷' ? n / v : g[0] === '+' ? n + v : n - v)); };
level('gates', 'Гусяча зграя', 'Веди гусей у вигідніші ворота.', 'Зграя така велика, що луна йде полем.', (G, lv) => {
  const K = Math.round(mix(4, 9, lv)), GATES = [], sp = mix(180, 265, lv); let best = 5;
  while (GATES.length < K) { // пари воріт із близьким, але різним результатом
    const op = () => { const o = best > 220 ? '−÷+'[ri(3)] : best < 18 ? '+×+'[ri(3)] : '+×−+÷'[ri(5)]; return o + (o === '×' ? 2 + ri(best < 60 ? 2 : 1) : o === '÷' ? 2 : Math.max(2, Math.round(best * rnd(.15, .9)))); }, a = op(), b = op(), x = calc(best, a), y = calc(best, b), hi = Math.max(x, y), lo = Math.min(x, y);
    if (hi === lo || hi < 6 || hi > 420 || lo / hi > mix(.8, .93, lv) || lo / hi < mix(0, .45, lv) || hi < best * .55) continue; GATES.push([a, b]); best = hi;
  }
  const need = Math.max(5, Math.floor(best * mix(.62, .9, lv))), endY = K * 330 + 340; G.goal(`Веди гусей у вигідніші ворота. Потрібно ${need}.`);
  let n = 5, x = 195, tx = 195, y = 0, i = 0, end = false, pop = 0, yay = 0;
  return {
    get n() { return n; }, get i() { return i; }, GATES, hover: true,
    down(a) { tx = a; }, move(a) { tx = a; },
    tick(d) { if (end) { yay += d; return; } x += (clamp(tx, 40, 350) - x) * Math.min(1, d * 14); y += d * sp; pop = Math.max(0, pop - d * 3); if (i < K && y > (i + 1) * 330) { n = calc(n, GATES[i][x < 195 ? 0 : 1]); i++; pop = 1; if (!n) { end = true; G.lose('Гуси розлетілися. Обирай, де їх більшає.'); } } if (y > endY) { end = true; n >= need ? G.win() : G.lose('Прилетіло ' + n + `, а треба ${need}. Порахуй, які ворота вигідніші.`); } },
    draw(c) {
      box(c, 20, 0, 350, 620, 22, SK.grad(c, 0, 620, '#b9cdf2', '#f4f8ff')); for (let k = 0; k < 26; k++) { const q = (k * 97 + y) % 660 - 20; dot(c, 34 + (k * 131) % 322, q, 2 + k % 3, k % 2 ? 'rgba(255,255,255,.95)' : 'rgba(140,168,222,.35)'); } SK.dash(c, () => { c.lineDashOffset = -y; c.setLineDash([2, 16]); c.moveTo(195, 0); c.lineTo(195, 620); }, '#8fabdf', 6); c.lineDashOffset = 0;
      for (const X of [20, 370]) SK.rod(c, 9, (o) => { c.moveTo(X + o, 0); c.lineTo(X + o, 620); });
      GATES.forEach((g, k) => { const gy = 500 - ((k + 1) * 330 - y); if (gy < -80 || gy > 660 || k < i) return; g.forEach((t, s) => { const good = '+×'.includes(t[0]); SK.sh(c, 9, 5); SK.wide(c, good ? 'plate0' : 'plate1', 27 + s * 170, gy - 64, 166, 68); SK.no(c); say(c, t, 110 + s * 170, gy - 28, 36, '#fff'); }); });
      const fy = 500 - (endY - y); if (fy > -60) { SK.wide(c, 'plate2', 24, fy - 58, 342, 56); say(c, 'Потрібно ' + need, 195, fy - 29, 26, INK); }
      const m = Math.min(n, 70), F = []; for (let k = 0; k < m; k++) { const r = 5 * Math.sqrt(k) * 1.75, a = k * 2.4; F.push([clamp(x + Math.cos(a) * r, 34, 356), 530 + Math.sin(a) * r * .8 + Math.sin(y / 14 + k) * 2 - (n >= need ? Math.max(0, Math.sin(yay * 9 - k * .5)) * 13 * (yay > 0) : 0), k]); } F.sort((a, b) => a[1] - b[1]).forEach(([a, b, k]) => pic(c, 'goose', a, b, 30, k % 2));
      SK.tag(c, n, x, 593, '#2f63c8', '#17357f', 26 + pop * 6, 76);
    }
  };
});

// 5. Вежа чисел
level('tower', 'Вежа завірюх', 'Долай тих, у кого число менше за твоє.', 'Їжачок розігнав усі завірюхи. Рахуєш ти чудово.', (G, lv) => {
  const TW = lv > 6 ? 3 : 2, FL = Math.min(5, 2 + Math.ceil((lv + 1) / 3)), climb = lv > 3, rw = TW > 2 ? 82 : 104, rh = FL > 3 ? 84 : 112, step = rh + 8, x0 = TW > 2 ? 118 : 150, dx = rw + 12, y0 = 530 - FL * step;
  let me = 6 + ri(8), pos = null, t = 0, hit = 0, yay = 0, end = 0; const R = [], J = { x: 58, y: 530, fx: 58, fy: 530, tx: 58, ty: 530, t: 1 }, bt = bits();
  { let m = me; const next = Array(TW).fill(FL - 1); while (R.length < TW * FL) { const a = ri(TW); if (next[a] < 0) continue; const k = Math.max(1, Math.min(m - 1, Math.round(m * (RNG() < mix(.2, .62, lv) ? rnd(.06, .2) : rnd(mix(.3, .6, lv), mix(.75, .96, lv)))))); R.push({ n: k, a, f: next[a], x: x0 + a * dx, y: y0 + next[a] * step, w: rw, h: rh }); next[a]--; m += k; } }
  const locked = (r) => climb && R.some((q) => q.n && q.a === r.a && q.f > r.f); if (climb) G.goal('Долай менші числа. Поверхи відкриваються знизу.');
  return {
    R, locked, get me() { return me; },
    down(x, y) { const r = R.find((q) => inside(x, y, q)); if (!r || locked(r)) return; pos = r; Object.assign(J, { fx: J.x, fy: J.y, tx: r.x + rw / 2, ty: r.y + rh - 4, t: 0 }); if (!r.n) return; if (me > r.n) { me += r.n; r.was = r.n; r.die = 1; r.n = 0; hit = 1; if (R.every((q) => !q.n)) { end = 1; G.win(1); } } else end = -1, G.lose(`У завірюхи ${r.n}, а в тебе ${me}. Почни з менших.`, .9); },
    tick(d) { t += d; hit = Math.max(0, hit - d * 3); const w = J.t; J.t = CALM ? 1 : Math.min(1, J.t + d / .36); J.x = J.fx + (J.tx - J.fx) * J.t; J.y = J.fy + (J.ty - J.fy) * J.t; bt.tick(d); if (J.t === 1) { if (end > 0) yay += d; for (const r of R) if (r.die) { if (r.die === 1) bt.add(r.x + rw / 2, r.y + rh * .6, '#dfe8ff', 12); r.die = Math.max(0, r.die - d * 3.2); } } },
    draw(c) {
      for (let a = 0; a < TW; a++) { const x = x0 + a * dx - 6, W = rw + 12, m = x + W / 2, [u, v] = [['#a83348', '#6b1f33'], ['#6a50a8', '#3d2d70'], ['#2a7f8f', '#154c5c']][a]; box(c, x, y0 - 8, W, 548 - y0, 0, SK.grad(c, y0, 530 - y0, u, v)); c.fillStyle = SK.grad(c, y0 - 62, 60, u, v); c.beginPath(); c.moveTo(x - 4, y0 - 4); c.lineTo(m, y0 - 62); c.lineTo(x + W + 4, y0 - 4); c.fill(); SK.bead(c, m, y0 - 26, 8, '#ffcb57', '#b8781a'); for (const s of [-1, 1]) { c.save(); c.translate(m, y0 - 66); c.rotate(s * Math.atan2(62, W / 2 + 6)); if (s < 0) c.scale(-1, 1); SK.snow(c, -3, 3, Math.hypot(62, W / 2 + 8), 9); c.restore(); } SK.bead(c, m, y0 - 74, 7, '#ffe08a', '#c98a1c'); }
      for (const r of R) { const lk = locked(r), n = r.n || (r.die ? r.was : 0); c.globalAlpha = lk ? .5 : 1; SK.frame(c, r.x + 4, r.y + 4, r.w - 8, r.h - 8, .2, n ? '#24407f' : '#ffd98a', n ? '#122556' : '#f0963c'); if (!n) { c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(r.x + rw / 2, r.y + rh * .5, rw * .28, rh * .28, 0, 0, PI2); c.fill(); }
        if (n) { c.save(); if (!r.n) { c.globalAlpha = r.die; const s = 1 + (1 - r.die) * .7; c.translate(r.x + rw / 2, r.y + rh * .62); c.scale(s, s); c.translate(-r.x - rw / 2, -r.y - rh * .62); } const x = r.x + rw / 2, y = r.y + rh * .64, z = rh > 100 ? 9 : 6; for (let k = 0; k < 4; k++) { c.strokeStyle = ['#ffffff', '#dbe8ff', '#b4cdfb', '#88a9ea'][k]; c.lineWidth = 7 - k * 1.2; c.lineCap = 'round'; c.beginPath(); const a = t * (3 - k * .5) + k * 1.7; c.arc(x, y, 4 + k * z * .8, a, a + 4.2); c.stroke(); } for (const s of [-5, 6]) { dot(c, x + s, y - 2, 3.4, '#fff'); dot(c, x + s, y - 1.500, 1.8, INK); } SK.tag(c, n, x, r.y + (rh > 100 ? 24 : 20), '#dc4452', '#971d2d', rh > 100 ? 21 : 18, 52); c.restore(); } } c.globalAlpha = 1;
      SK.ground(c, 532); bt.draw(c); const hx = J.x + (end < 0 && J.t === 1 ? Math.sin(t * 40) * 3 : 0), hy = J.y - (J.t < 1 ? Math.sin(J.t * Math.PI) * 58 : 0) - Math.abs(hop(yay, 0, 22) + hop(yay - .45, 0, 16)), sq = J.t < 1 ? 1.06 : 1; spin(c, hx, hy, J.t < 1 ? Math.sin(J.t * PI2) * -.18 : 0, () => pic(c, 'hog', 0, 0, rh > 100 ? 62 : 50), 1 / sq, sq); SK.tag(c, me, hx, hy - 68 - hit * 8, '#25a67e', '#116048', 23, 64);
    }
  };
});

// 6. Намалюй захист
level('draw', 'Врятуй песика', 'Одним рухом намалюй дашок над песиком.', 'Жодна сніжка не влучила. Песик махає хвостом.', (G, n) => {
  const INKM = mix(560, 330, n), LONG = mix(4, 8, n), RATE = mix(5, 10, n), wind = n ? rnd(-1, 1) * mix(0, 110, n) : 0;
  let line = [], ink = INKM, st = 0, t = 0, hurt = false, yay = 0; const B = [], dog = { x: n ? Math.round(rnd(110, 280)) : 195, y: 490, r: 46 };
  return {
    dogX: dog.x,
    down(x, y) { if (st === 0) { line = [[x, y]]; st = 1; } },
    move(x, y) { if (st !== 1) return; const p = line.at(-1), l = Math.hypot(x - p[0], y - p[1]); if (l < 7 || ink <= 0 || Math.hypot(x - dog.x, y - dog.y) < dog.r + 8) return; ink -= l; line.push([x, y]); },
    up() { if (st === 1) { if (line.length < 4) { st = 0; ink = INKM; return; } st = 2; G.goal('Тримайся! Сніжки летять.'); } },
    tick(d) {
      if (yay) yay += d; if (st !== 2) return; const was = t; t += d;
      if (t < LONG && Math.floor(t * RATE) > Math.floor(was * RATE)) B.push({ x: dog.x + rnd(-120, 120) - wind * 1.1, y: -10, vx: rnd(-35, 35) + wind, vy: 180, r: 11 });
      for (let k = 0; k < 3; k++) for (const b of B) {
        const h = d / 3; b.vy += 420 * h; b.x += b.vx * h; b.y += b.vy * h;
        for (let i = 1; i < line.length; i++) { const [x1, y1] = line[i - 1], [x2, y2] = line[i], dx = x2 - x1, dy = y2 - y1, u = clamp(((b.x - x1) * dx + (b.y - y1) * dy) / (dx * dx + dy * dy || 1), 0, 1), nx = b.x - x1 - dx * u, ny = b.y - y1 - dy * u, l = Math.hypot(nx, ny) || 1; if (l < b.r + 5) { const a = nx / l, e = ny / l, v = b.vx * a + b.vy * e; b.x = x1 + dx * u + a * (b.r + 5); b.y = y1 + dy * u + e * (b.r + 5); if (v < 0) { b.vx -= 1.4 * v * a; b.vy -= 1.4 * v * e; } } }
        if (b.y > 536) { b.y = 536; b.vy *= -.3; b.vx = b.vx * .9 + (b.x < dog.x ? -24 : 24); }
        if (!hurt && Math.hypot(b.x - dog.x, b.y - dog.y) < dog.r + b.r - 6) { if (b.y < 520) { hurt = true; G.lose('Сніжка пролізла. Зроби дашок ширшим і похилим.'); } else b.x += b.x < dog.x ? -4 : 4; }
      }
      if (t > LONG + 2 && !hurt) { yay ||= .001; G.win(); }
    },
    draw(c) {
      SK.ground(c, 546); spin(c, dog.x, 556 - hop(yay, 0, 24) - hop(yay - .45, 0, 24) - hop(yay - .9, 0, 16), hurt ? .06 : Math.sin(yay * 14) * (yay ? .07 : 0), () => pic(c, 'dog', 0, 0, 124));
      if (line.length > 1) { SK.sh(c, 7, 4); SK.rod(c, 13, (o) => line.forEach(([a, b]) => c.lineTo(a, b + o))); SK.no(c); for (const p of [line[0], line.at(-1)]) SK.bead(c, p[0], p[1], 9, '#e0404e', '#8c1626'); }
      for (const b of B) SK.bead(c, b.x, b.y, b.r + 1, '#eef4ff', '#8fa9dc');
      if (st < 2) { SK.bar(c, Math.max(0, ink) / INKM, '#ffd873', '#d8921e'); if (Math.abs(wind) > 25) say(c, wind > 0 ? 'Вітер →' : '← Вітер', 195, 62, 22); if (!line.length) SK.dash(c, () => { c.moveTo(dog.x - 100, 430); c.quadraticCurveTo(dog.x, 300, dog.x + 100, 430); }, 'rgba(255,226,150,.85)', 5); } else say(c, Math.max(0, Math.ceil(LONG + 2 - t)), 195, 40, 40);
    }
  };
});

// 7. Кинь і зліпи
// номери підібрано перебором: гірка на початку майже не злипається сама
const PILE = /*PILE*/[434,3969,3102,7939,3290,2950,161,3634,3325,319,4784,3452,4507,3020]/*END*/;
level('merge', 'Зліпи велику', 'Однакові кульки зливаються.', 'Оце кулька! Така й ялинку прикрасить, і сусідню.', (G, n) => {
  const TOP = n < 3 ? 6 : 7; G.goal(`Однакові зливаються. Зроби кульку ${TOP + 1}.`);
  const R = [14, 19, 26, 34, 44, 55, 67, 80], C = ['#8d6be0', '#4f9ed8', '#58b88f', '#ffcb57', '#d8434a', '#ef8fa4', '#ef7d22', '#22b5b0'], B = []; const bt = bits(); let x = 195, nxt = ri(2), wait = 0, end = false, hot = 0; const L = Math.round(mix(28, 56, n)), Rr = 390 - L, F = 590;
  // Коробка вже не порожня: на дні лежать шари різних кульок, сусідні завжди різні, тож одразу є що зліплювати
  seedRNG(PILE[n] ?? n + 1);
  for (let r = 0, y = F, was = -1, low = []; r < 4; r++) { const row = []; let w = 0; for (;;) { let k, q = 0; do k = ri(4); while (q++ < 20 && (k === was || low.some((b) => b.k === k && Math.abs(b.x - L - w - R[k]) < R[k] * 2.2))); if (w + 2 * R[k] > Rr - L) break; was = k; row.push(k); w += 2 * R[k]; } const gap = (Rr - L - w) / row.length, top = Math.max(...row.map((k) => 2 * R[k])); let a = L; for (const k of row) { B.push({ x: a + gap / 2 + R[k], y: y - R[k], vx: 0, vy: 0, k, a: 0 }); a += 2 * R[k] + gap; } low = B.slice(-row.length); y -= top; }
  return {
    B, hover: true, get ready() { return wait <= 0; }, get nxt() { return nxt; },
    down(a) { x = a; }, move(a) { x = a; },
    up(a) { if (wait > 0 || end) return; x = clamp(a, L + R[nxt], Rr - R[nxt]); B.push({ x, y: 90, vx: rnd(-3, 3), vy: 0, k: nxt, a: 0 }); nxt = ri(4); wait = .4; },
    tick(d) {
      bt.tick(d); for (const b of B) if (b.p) b.p = Math.max(0, b.p - d * 2.4); wait -= d; const h = d / 4;
      for (let s = 0; s < 4; s++) {
        for (const b of B) { b.vy += 1300 * h; b.x += b.vx * h; b.y += b.vy * h; b.a += h / 1; const r = R[b.k]; if (b.x < L + r) { b.x = L + r; b.vx = Math.abs(b.vx) * .2; } if (b.x > Rr - r) { b.x = Rr - r; b.vx = -Math.abs(b.vx) * .2; } if (b.y > F - r) { b.y = F - r; b.vy *= -.1; b.vx *= .97; } }
        for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) {
          const p = B[i], q = B[j]; if (p.dead || q.dead) continue; const dx = q.x - p.x, dy = q.y - p.y, l = Math.hypot(dx, dy) || .01, o = R[p.k] + R[q.k] - l; if (o <= 0) continue;
          if (p.k === q.k && p.k < 7) { q.dead = true; p.k++; p.x = (p.x + q.x) / 2; p.y = (p.y + q.y) / 2; p.vx = p.vy = 0; p.a = 0; p.p = 1; bt.add(p.x, p.y, C[p.k], p.k === TOP ? 26 : 10, 110 + Math.min(5, p.k) * 35); if (p.k === TOP && !end) { end = true; G.win(); } continue; }
          const nx = dx / l, ny = dy / l, mp = R[p.k] ** 2, mq = R[q.k] ** 2, w = mq / (mp + mq); p.x -= nx * o * w; p.y -= ny * o * w; q.x += nx * o * (1 - w); q.y += ny * o * (1 - w);
          const v = (q.vx - p.vx) * nx + (q.vy - p.vy) * ny; if (v < 0) { const J = -1.1 * v; p.vx -= J * w * nx; p.vy -= J * w * ny; q.vx += J * (1 - w) * nx; q.vy += J * (1 - w) * ny; }
        }
        for (let i = B.length; i--;) if (B[i].dead) B.splice(i, 1);
      }
      hot = B.some((b) => b.a > 1.4 && b.y - R[b.k] < 135) ? hot + d : 0; if (hot > 1 && !end) { end = true; G.lose('Коробка повна. Складай однакові ближче одну до одної.'); }
    },
    draw(c) {
      SK.frame(c, L - 8, 138, Rr - L + 16, F - 130); SK.dash(c, () => { c.moveTo(L + 4, 160); c.lineTo(Rr - 4, 160); });
      const X = clamp(x, L + R[nxt], Rr - R[nxt]); if (wait <= 0) { SK.dash(c, () => { c.moveTo(X, 165); c.lineTo(X, F - 6); }, 'rgba(255,255,255,.28)', 2); SK.gem(c, X, 96, R[nxt], nxt); }
      for (const b of B) SK.gem(c, b.x, b.y, R[b.k] * pops(b.p || 0), b.k, (b.x - 195) / R[b.k] * .5 || .001); bt.draw(c);
      for (let i = 0; i <= TOP; i++) { const r = 9 + i * 1.7, st = Math.min(56, 372 / (TOP + 1)), a = 195 + (i - TOP / 2) * st; if (i === TOP) dot(c, a, 28, r + 7, 'rgba(255,214,120,.3)'); SK.gem(c, a, 28, r, i, .001); if (i < TOP) say(c, '›', a + st / 2 + .8, 26, 20, 'rgba(255,255,255,.7)'); }
    }
  };
});

// 8. Три однакові
level('triple', 'Три однакові', 'Збирай по три однакові. На поличці сім місць.', 'Усе розкладено, на поличці ні порошинки.', (G, lv) => {
  const K = ['mit', 'star', 'gift', 'flower', 'pie', 'note', 'tree', 'hog', 'goose', 'flowr'], KN = Math.round(mix(5, 10, lv)), S = 58, T = []; let tray = [], end = false, row = []; const vis = [], bt = bits();
  const LAY = 2 + (lv > 2) + (lv > 7), A = Math.min(5, 3 + (lv > 1) + (lv > 9)), B = Math.min(5, 3 + (lv > 4) + (lv > 8));
  for (let z = 0; z < LAY; z++) { const o = z % 2, n = A - o, m = B - o; for (let r = 0; r < m; r++) for (let q = 0; q < n; q++) { if (z > 1 && (r + q) % 2) continue; T.push({ x: 195 + (q - n / 2) * S * 1.18, y: 40 + (r + o / 2) * S * 1.18, z, k: -1, w: S, h: S }); } }
  while (T.length % 3) T.pop();
  const free = (t, L = T) => !L.some((o) => o !== t && !o.gone && o.z > t.z && Math.abs(o.x - t.x) < S - 4 && Math.abs(o.y - t.y) < S - 4);
  // види роздаємо у порядку розбирання, тому рівень завжди можна пройти
  let left = T.slice(), n = ri(KN); while (left.length) { const pick = []; for (let i = 0; i < 3; i++) { const f = left.filter((t) => !left.some((o) => o !== t && o.z > t.z && Math.abs(o.x - t.x) < S - 4 && Math.abs(o.y - t.y) < S - 4)), t = f[ri(f.length)]; t.k = n % KN; t.ord = T.length - left.length; left = left.filter((o) => o !== t); } n++; }
  return {
    T, free,
    down(x, y) { if (end) return; const t = T.filter((q) => !q.gone && inside(x, y, q)).sort((a, b) => b.z - a.z)[0]; if (!t || !free(t)) return; t.gone = true; const i = tray.lastIndexOf(t.k); const at = i < 0 ? tray.length : i + 1, v = { k: t.k, x: t.x, y: t.y, s: 1, out: 0 }; tray.splice(at, 0, t.k); row.splice(at, 0, v); vis.push(v); row.forEach((q, j) => { q.tx = 14 + j * 50.5; }); if (tray.filter((k) => k === t.k).length === 3) { const three = row.filter((q) => q.k === t.k); three.forEach((q) => { q.out = .58; q.mx = three[1].tx; q.mid = q === three[1]; }); tray = tray.filter((k) => k !== t.k); row = row.filter((q) => q.k !== t.k); } if (T.every((q) => q.gone)) { end = true; G.win(1); } else if (tray.length > 6) { end = true; G.lose('Поличка повна. Бери те, що вже має пару.', .8); } },
    tick(d) { bt.tick(d); row.forEach((q, j) => { q.tx = 14 + j * 50.5; }); for (let i = vis.length; i--;) { const v = vis[i]; if (v.out) { v.out -= d; if (v.out < .26) v.tx = v.mx; if (v.out <= 0) { if (v.mid) bt.add(v.x + S / 2, v.y + S / 2, GOLD, 14, 170); vis.splice(i, 1); continue; } } spr(v, 'x', v.tx, d, 260, 19); spr(v, 'y', 476 - (v.out && v.out < .26 ? 20 : 0), d, 230, 17); spr(v, 's', .8, d, 260, 19); } },
    draw(c) { const card = (k, x, y, s, lk) => { SK.put(c, 'tile', x - 2, y - 2, s + 4, s + 4); fit(c, K[k], x + s / 2, y + s * .87, s * .74, s - 12); if (lk) box(c, x - 1, y - 1, s + 2, s + 2, 12, 'rgba(12,24,66,.58)'); };
      for (const t of T) { if (t.gone) continue; box(c, t.x + 1, t.y + 7, S - 2, S - 3, 13, 'rgba(6,14,46,.4)'); box(c, t.x + 1, t.y + 4, S - 2, S - 3, 12, '#a87216'); card(t.k, t.x, t.y, S, !free(t)); }
      SK.frame(c, 16, 474, 358, 64, .34); for (let i = 0; i < 7; i++) box(c, 20 + i * 50.5, 480, 46, 52, 9, 'rgba(150,180,255,.14)'); for (const v of vis) spin(c, v.x + S / 2, v.y + S / 2, 0, () => card(v.k, -S / 2, -S / 2, S), v.s); bt.draw(c); }
  };
});

// 9. Росте з кожним
level('grow', 'Снігова куля', 'Веди кулю. Збирай те, що менше за неї.', 'Куля вийшла більша за сніговика. Обережно на поворотах.', (G, n) => {
  const GOAL = mix(44, 78, n), FAST = mix(.8, 1.9, n), EASY = mix(.72, .5, n);
  const bt = bits(); let r = 15, x = 195, y = 400, tx = 195, ty = 400, t = 0, a = 0, shake = 0, bite = 0, won = 0; const O = [], N = [['flowr', 9], ['mit', 13], ['gift', 19], ['mouse', 27], ['tree', 37], ['bear', 50]];
  const spawn = () => { const m = N.findIndex((q) => q[1] >= r), hi = m < 0 ? 5 : m, k = RNG() < EASY ? clamp(hi - 1 - ri(2), 0, 5) : hi, s = ri(2); O.push({ k, r: N[k][1], x: s ? 430 : -40, y: rnd(60, 580), v: (s ? -1 : 1) * rnd(35, 80) * FAST }); };
  return {
    O, hover: true, get r() { return r; }, get at() { return [x, y]; },
    down(p, q) { tx = p; ty = q; }, move(p, q) { tx = p; ty = q; },
    tick(d) { bt.tick(d); bite = Math.max(0, bite - d * 3); if (won) { won += d; a += d * 2; return; } const w = t; t += d; shake = Math.max(0, shake - d); if (Math.floor(t * 2.6) > Math.floor(w * 2.6) && O.length < 16) spawn(); const dx = clamp(tx, r, 390 - r) - x, dy = clamp(ty, r, 620 - r) - y; x += dx * Math.min(1, d * 6); y += dy * Math.min(1, d * 6); a += dx * d * .1;
      for (const o of O) { o.x += o.v * d; if (o.x < -60 || o.x > 450) o.dead = 1; if (Math.hypot(o.x - x, o.y - y) < r + o.r * .5) { if (o.r < r) { o.dead = 1; bite = 1; bt.add(o.x, o.y, '#fff', 7); r = Math.min(84, Math.sqrt(r * r + o.r * o.r * .34)); } else if (!shake) { shake = .8; r = Math.max(14, r * .88); o.v *= -1; } } } for (let i = O.length; i--;) if (O[i].dead) O.splice(i, 1); G.goal(shake ? 'Ой, це поки завелике!' : 'Веди кулю. Збирай те, що менше за неї.'); if (r >= GOAL) { won = .001; bt.add(x, y, '#fff', 26, 260); G.win(); } },
    draw(c) { box(c, 0, 0, 390, 620, 22, SK.grad(c, 0, 620, '#b4c9f0', '#eef4ff')); for (let k = 0; k < 46; k++) dot(c, (Math.sin(k * 12.9) * 4373 % 1 + 1) % 1 * 390, (Math.sin(k * 78.2) * 4373 % 1 + 1) % 1 * 620, 2 + k % 4, k % 2 ? 'rgba(255,255,255,.85)' : 'rgba(130,158,214,.22)'); const R0 = r, Y0 = y; r *= pops(bite); y -= hop(won, 0, 40) + hop(won - .45, 0, 24);
      for (const o of O) { c.fillStyle = 'rgba(70,98,160,.25)'; c.beginPath(); c.ellipse(o.x, o.y + o.r, o.r * .9, o.r * .24, 0, 0, PI2); c.fill(); if (o.r < r) { c.strokeStyle = 'rgba(31,159,120,.75)'; c.lineWidth = 3; c.beginPath(); c.arc(o.x, o.y, o.r + 6, 0, PI2); c.stroke(); } pic(c, N[o.k][0], o.x, o.y + o.r, o.r * 2); }
      const s = shake ? Math.sin(shake * 50) * 4 : 0, g = c.createRadialGradient(x + s - r * .35, y - r * .4, r * .1, x + s, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.55, '#f1f6ff'); g.addColorStop(1, '#93aee2'); c.fillStyle = 'rgba(60,88,150,.3)'; c.beginPath(); c.ellipse(x + s, y + r * .98, r * .9, r * .22, 0, 0, PI2); c.fill(); dot(c, x + s, y, r, g); c.save(); c.beginPath(); c.arc(x + s, y, r, 0, PI2); c.clip(); c.translate(x + s, y); c.rotate(a); for (let i = 0; i < 9; i++) { const q = i * 2.4, d = r * (.25 + .65 * (i % 4) / 4); dot(c, Math.cos(q) * d, Math.sin(q) * d, r * (.07 + .03 * (i % 3)), 'rgba(122,152,212,.28)'); dot(c, Math.cos(q) * d - r * .02, Math.sin(q) * d - r * .025, r * (.05 + .02 * (i % 3)), 'rgba(255,255,255,.8)'); } c.restore(); r = R0; y = Y0; bt.draw(c); SK.bar(c, (r - 14) / (GOAL - 14)); }
  };
});

// 10. Вежа з подарунків
level('stack', 'Вежа подарунків', 'Торкнися, щоб поставити подарунок.', 'Подарунки один на одному, і стоїть!', (G, n) => {
  const NEED = Math.round(mix(6, 20, n)), BW = Math.round(mix(190, 130, n)); G.goal(`Торкнися, щоб поставити подарунок. Треба ${NEED}.`);
  const T = [{ x: 195 - BW / 2, w: BW }], H = 40; let m = { x: 0, w: BW }, dir = 1, sp = mix(130, 215, n), cam = 0, end = false, cut = null, yay = 0; const bt = bits(), C = [RED, BLUE, GREEN, '#c07a1c', PLUM];
  return {
    T, get m() { return m; },
    down() { if (end) return; const p = T.at(-1), l = Math.max(p.x, m.x), r = Math.min(p.x + p.w, m.x + m.w); if (r - l < 6) { end = true; cut = { ...m, y: T.length, v: 0 }; return G.lose('Повз! Чекай, поки стане рівно над вежею.'); } let w = r - l, x = l; if (p.w - w < 7) { w = p.w; x = p.x; } else cut = { x: m.x < p.x ? m.x : r, w: m.w - w, y: T.length, v: 0 }; T.push({ x, w, q: 1 }); bt.add(x + w / 2, 540 - (T.length - 1) * H + cam + H, '#fff', 8, 120); if (T.length > NEED) { end = true; return G.win(); } dir = T.length % 2 ? 1 : -1; m = { x: dir > 0 ? -w : 390, w }; sp += 5; },
    tick(d) { bt.tick(d); if (end && T.length > NEED) yay += d; for (const b of T) if (b.q) b.q = Math.max(0, b.q - d * 3); if (!end) { m.x += dir * sp * d; if (m.x > 390 - m.w * .3) dir = -1; if (m.x < -m.w * .7) dir = 1; } if (cut) cut.v += d * 14; cam += (Math.max(0, T.length - 6) * H - cam) * Math.min(1, d * 5); },
    draw(c) { const Y = (i) => 540 - i * H + cam, g = (b, i, y) => { if (b.w < 4) return; SK.sh(c, 8, 3, .3); SK.wide(c, 'gift' + i % 5, b.x, y - 1, b.w, H + 1, 34); SK.no(c); if (b.w > 26) SK.put(c, 'ribbon', b.x + b.w / 2 - (H + 3) / 2, y - 1.5, H + 3, H + 2); }; SK.ground(c, Y(-1)); T.forEach((b, i) => { const s = pops(b.q || 0); c.save(); c.translate(b.x + b.w / 2, Y(i) + H - hop(yay, T.length - i, 16)); c.scale(s, 2 - s); c.translate(-b.x - b.w / 2, -Y(i) - H); g(b, i, Y(i)); c.restore(); }); bt.draw(c); if (!end) g(m, T.length, Y(T.length)); if (cut) g(cut, cut.y, Y(cut.y) + cut.v * cut.v * 22); say(c, T.length - 1 + ' з ' + NEED, 195, 40, 32); }
  };
});

// 11. Копай
level('dig', 'Прокопай хід', 'Копай сніг пальцем до миски.', 'Повна миска. Копаєш, як справжній кріт.', (G, n) => {
  const S = 6, gw = 65, gh = 104, g = new Uint8Array(gw * gh), B = []; let got = 0, end = false, t = 0, lost = 0, gp = 0; const right = ri(2), NB = Math.min(3, 1 + Math.floor(n / 4)), BWD = Math.round(mix(120, 78, n)), bk = { x: right ? 378 - BWD : 12, w: BWD, y: 548 }, BARS = [];
  for (let j = 24; j < 80; j++) for (let i = 0; i < gw; i++) g[j * gw + i] = 1; for (let b = 0; b < NB; b++) { const side = (NB - 1 - b) % 2 ? !right : right, len = Math.round(mix(34, 50, n)), y = 36 + Math.round((b + .5) * 40 / NB); BARS.push({ gap: side ? (len + gw) / 2 * S : (gw - len) / 2 * S, y: y * S }); for (let i = 0; i < len; i++) for (let j = y; j < y + 3; j++) g[j * gw + (side ? i : gw - 1 - i)] = 2; }
  for (let i = 0; i < 22; i++) B.push({ x: (right ? 50 : 220) + (i % 8) * 17, y: 60 + Math.floor(i / 8) * 20, vx: 0, vy: 0, c: [RED, GOLD, BLUE, PINK][i % 4] });
  let im = null, q = null, dirty = true;
  const solid = (x, y) => { const i = Math.floor(x / S), j = Math.floor(y / S); return i < 0 || i >= gw ? 1 : j < 0 || j >= gh ? 0 : g[j * gw + i]; };
  const dig = (x, y) => { for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) if (i * i + j * j <= 17) { const a = Math.floor(x / S) + i, b = Math.floor(y / S) + j; if (a >= 0 && a < gw && b >= 0 && b < gh && g[b * gw + a] === 1) { g[b * gw + a] = 0; dirty = true; } } }; let lp = null; const LEASH = 1.6;
  return {
    B, bk, BARS, get got() { return got; },
    down(x, y) { lp = [x, y]; dig(x, y); }, move(x, y) { const n = Math.ceil(Math.hypot(x - lp[0], y - lp[1]) / 8) || 1; for (let i = 1; i <= n; i++) dig(lp[0] + (x - lp[0]) * i / n, lp[1] + (y - lp[1]) * i / n); lp = [x, y]; },
    tick(d) {
      t += d; gp = Math.max(0, gp - d * 4); const h = d / 4;
      for (let s = 0; s < 4; s++) {
        for (const b of B) { if (b.in) continue; b.vy = Math.min(420, b.vy + 700 * h); b.x += b.vx * h; b.y += b.vy * h; let nx = 0, ny = 0; for (let k = 0; k < 12; k++) { const a = k / 12 * PI2; if (solid(b.x + Math.cos(a) * 8, b.y + Math.sin(a) * 8)) { nx -= Math.cos(a); ny -= Math.sin(a); } } const l = Math.hypot(nx, ny); if (l > .1) { nx /= l; ny /= l; b.x += nx * 1.3; b.y += ny * 1.3; const v = b.vx * nx + b.vy * ny; if (v < 0) { b.vx -= 1.15 * v * nx; b.vy -= 1.15 * v * ny; } } b.x = clamp(b.x, 8, 382); if (b.y > bk.y && !b.in) { b.in = 1; if (b.x > bk.x - 4 && b.x < bk.x + bk.w + 4) { got++; gp = 1; } else lost++; } }
        for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) { const p = B[i], o = B[j]; if (p.in || o.in) continue; const dx = o.x - p.x, dy = o.y - p.y, l = Math.hypot(dx, dy) || .01; if (l < 16) { const e = (16 - l) / 2 / l; p.x -= dx * e; p.y -= dy * e; o.x += dx * e; o.y += dy * e; const v = ((o.vx - p.vx) * dx + (o.vy - p.vy) * dy) / l; if (v < 0) { const f = v / l * .55; p.vx += f * dx; p.vy += f * dy; o.vx -= f * dx; o.vy -= f * dy; } } }
      }
      // малюємо кульку на короткому повідку: дрібні поштовхи снігу до неї не доходять, тож вона лежить спокійно
      for (const b of B) { b.sx ??= b.x; b.sy ??= b.y; const dx = b.x - b.sx, dy = b.y - b.sy, l = Math.hypot(dx, dy); if (l > LEASH) { b.sx += dx * (1 - LEASH / l); b.sy += dy * (1 - LEASH / l); } }
      G.goal(got ? `У мисці ${got}, треба 12` : 'Копай сніг пальцем до миски.'); if (!end && got >= 12) { end = true; G.win(); } else if (!end && lost > 10) { end = true; G.lose('Забагато кульок пробігло повз миску. Копай ближче до неї.'); }
    },
    draw(c) {
      if (!im) { im = document.createElement('canvas'); im.width = 780; im.height = 1248; q = im.getContext('2d'); }
      // сніг малюємо м'якими клубками поверх сітки, тому край ходу округлий, а не з квадратів
      if (dirty) { q.setTransform(2, 0, 0, 2, 0, 0); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, 390, 624); q.fillStyle = '#fff'; q.beginPath(); for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) { const k = j * gw + i; if (!g[k]) continue; if (g[k - 1] && g[k + 1] && g[k - gw] && g[k + gw]) q.rect(i * S - 1, j * S - 1, S + 2, S + 2); else { q.moveTo(i * S + 9.4, j * S + 3); q.arc(i * S + 3, j * S + 3, 6.4, 0, PI2); } } q.fill(); q.globalCompositeOperation = 'source-atop'; q.fillStyle = SK.grad(q, 140, 345, '#e9f0fe', '#a3bbea'); q.fillRect(0, 0, 390, 624); for (let k = 0; k < 150; k++) dot(q, (k * 83) % 390, 146 + (k * 57) % 336, 1.5 + k % 4, k % 2 ? 'rgba(255,255,255,.75)' : 'rgba(96,126,190,.16)'); q.fillStyle = '#fff'; q.beginPath(); for (let j = 1; j < gh; j++) for (let i = 0; i < gw; i++) if (g[j * gw + i] === 1 && !g[(j - 1) * gw + i]) { q.moveTo(i * S + 8, j * S - 1); q.arc(i * S + 3, j * S - 1, 5, 0, PI2); } q.fill(); q.globalCompositeOperation = 'source-over'; dirty = false; }
      c.drawImage(im, 0, 0, 390, 624); for (const b of BARS) { const a = b.gap > 195 ? [-10, 2 * b.gap - 390] : [2 * b.gap, 400]; SK.sh(c, 6, 4); SK.rod(c, 19, (o) => { c.moveTo(a[0], b.y + 9 + o); c.lineTo(a[1], b.y + 9 + o); }); SK.no(c); const e = b.gap > 195 ? a[1] : a[0]; SK.bead(c, e, b.y + 9, 11, '#e0404e', '#8c1626'); }
      for (const b of B) if (!b.in) SK.bead(c, b.sx ?? b.x, b.sy ?? b.y, 8.5, b.c, { [RED]: '#7d1420', [GOLD]: '#b8781a', [BLUE]: '#173a78', [PINK]: '#a8405c' }[b.c]); const z = 1 + gp * .06; SK.sh(c, 8, 4); SK.put(c, 'bowl', bk.x + bk.w / 2 - bk.w * .54 * z, bk.y - 6, bk.w * 1.08 * z, 66); SK.no(c); SK.tag(c, got, bk.x + bk.w / 2, bk.y + 30, '#2f63c8', '#17357f', 24 * (1 + gp * .3), 54);
    }
  };
});

// 12. Розбий лід
level('ice', 'Розбий лід', 'Потягни вниз, прицілься й відпусти.', 'Увесь лід розбито, можна плавати.', (G, lv) => {
  const S = 52, ox = 13, K = [], B = [], bt = bits(); let n = Math.round(mix(22, 34, lv)), x = 195, aim = null, st = 0, q = 0, t = 0, nx = null, a = 0, end = false; const F = 590;
  for (let r = 0; r < Math.round(mix(3, 5, lv)); r++) for (let i = 0; i < 7; i++) if (RNG() < .74) K.push({ i, r, h: Math.round(rnd(2, mix(8, 17, lv))) });
  return {
    K, get st() { return st; }, get x() { return x; }, shoot(v) { a = v; st = 1; q = n; t = 0; nx = null; },
    down(p, s) { if (!st) aim = [p, s, p, s]; }, move(p, s) { if (aim) { aim[2] = p; aim[3] = s; } },
    up() { if (!aim) return; const dx = aim[0] - aim[2], dy = aim[1] - aim[3]; aim = null; if (dy < -12) this.shoot(clamp(Math.atan2(dy, dx), -Math.PI + .15, -.15)); },
    tick(d) {
      bt.tick(d); if (st !== 1) return; t -= d; if (q && t <= 0) { B.push({ x, y: F, vx: Math.cos(a) * 640, vy: Math.sin(a) * 640, l: 0 }); q--; t = .055; }
      for (let s = 0; s < 4; s++) for (const b of B) { if (b.dead) continue; const h = d / 4; b.l += h; b.x += b.vx * h; hit(b, 0); b.y += b.vy * h; hit(b, 1); if (b.x < 7) { b.x = 7; b.vx = Math.abs(b.vx); } if (b.x > 383) { b.x = 383; b.vx = -Math.abs(b.vx); } if (b.y < 7) { b.y = 7; b.vy = Math.abs(b.vy); } if (b.l > 7) b.vy += 500 * h; if (b.y > F) { b.dead = 1; nx ??= clamp(b.x, 20, 370); } }
      if (!K.length && !end) { end = true; G.win(); }
      if (!q && B.every((b) => b.dead) && !end) { B.length = 0; st = 0; x = nx ?? x; n += 4; for (const k of K) k.r++; if (K.some((k) => k.r > 8)) { end = true; G.lose('Лід доповз донизу. Цілься так, щоб кульки застрягали вгорі.'); } }
      function hit(b, v) { for (let i = K.length; i--;) { const k = K[i], X = ox + k.i * S, Y = 40 + k.r * S; if (b.x > X - 5 && b.x < X + S + 3 && b.y > Y - 5 && b.y < Y + S + 3) { if (v) { b.vy *= -1; b.y = b.vy > 0 ? Y + S + 3 : Y - 5; } else { b.vx *= -1; b.x = b.vx > 0 ? X + S + 3 : X - 5; } k.f = .12; if (!--k.h) { K.splice(i, 1); bt.add(X + S / 2, Y + S / 2, '#d5efff', 12, 190); } return; } } }
    },
    draw(c) { for (const k of K) { k.f = Math.max(0, (k.f || 0) - .016); const z = k.f * 22, X = ox + k.i * S, Y = 40 + k.r * S; SK.put(c, 'ice' + (k.h > 8 ? 2 : k.h > 4 ? 1 : 0), X + z, Y + z, S - 2 - z * 2, S - 2 - z * 2); if (k.f) box(c, X + 2 + z, Y + 2 + z, S - 6 - z * 2, S - 6 - z * 2, 9, `rgba(255,255,255,${k.f * 5})`); say(c, k.h, X + S / 2 - 1, Y + S / 2 + 1, 24, k.h > 8 ? '#fff' : INK); }
      SK.dash(c, () => { c.moveTo(4, 508); c.lineTo(386, 508); }, 'rgba(255,170,150,.85)', 4); if (aim) { const dx = aim[0] - aim[2], dy = aim[1] - aim[3], l = Math.hypot(dx, dy); if (dy < -12) for (let i = 1; i < 13; i++) { let X = x + dx / l * i * 34; if (X < 0) X = -X; if (X > 390) X = 780 - X; dot(c, X, F + dy / l * i * 34, 5 - i * .22, 'rgba(255,226,150,.95)'); } }
      for (const b of B) if (!b.dead) SK.bead(c, b.x, b.y, 7.5, '#ffd873', '#c07f16'); bt.draw(c); SK.gem(c, x, F - 3, 16, 3, .001); SK.tag(c, '×' + (st ? q : n), clamp(x + 52, 30, 356), F - 2, '#2f63c8', '#17357f', 20, 58); }
  };
});

// 13. Склади блоки
level('blocks', 'Склади блоки', 'Перетягуй фігури, збирай повні лінії.', 'Лінії зібрано, і порядок у голові.', (G, lv) => {
  const NEED = Math.round(mix(3, 10, lv));
  const N = 8, S = 42, ox = 27, oy = 30, g = Array(64).fill(0), P = [[[0, 0]], [[0, 0], [1, 0]], [[0, 0], [0, 1]], [[0, 0], [1, 0], [2, 0]], [[0, 0], [0, 1], [0, 2]], [[0, 0], [1, 0], [0, 1], [1, 1]], [[0, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [1, 1]], [[0, 0], [1, 0], [2, 0], [3, 0]], [[0, 0], [0, 1], [0, 2], [0, 3]], [[0, 0], [1, 0], [2, 0], [1, 1]]], C = [0, RED, '#4f9ed8', '#58b88f', GOLD, '#8d6be0', PINK]; let hand = [], drag = null, lines = 0, end = false, fl = [], ret = null; const nw = Array(64).fill(0), bt = bits();
  const deal = () => { hand = [0, 1, 2].map(() => ({ p: P[ri(P.length)], c: 1 + ri(6) })); };
  const fits = (p, x, y) => p.every(([a, b]) => x + a >= 0 && y + b >= 0 && x + a < N && y + b < N && !g[(y + b) * N + x + a]);
  const any = () => hand.some((h) => h && [...Array(64).keys()].some((i) => fits(h.p, i % 8, i >> 3)));
  const put = (i, x, y) => { const h = hand[i]; if (!h || !fits(h.p, x, y)) return false; h.p.forEach(([a, b]) => { g[(y + b) * N + x + a] = h.c; nw[(y + b) * N + x + a] = 1; }); hand[i] = null; const del = new Set(); for (let k = 0; k < N; k++) { const r = [...Array(N).keys()]; if (r.every((q) => g[k * N + q])) { lines++; r.forEach((q) => del.add(k * N + q)); } if (r.every((q) => g[q * N + k])) { lines++; r.forEach((q) => del.add(q * N + k)); } } fl = [...del].map((q, k) => [q, 1 + k * .05, g[q]]); del.forEach((q) => { g[q] = 0; }); if (hand.every((q) => !q)) deal(); G.goal(`Ліній: ${Math.min(NEED, lines)} з ${NEED}`); if (lines >= NEED) { end = true; G.win(.9); } else if (!any()) { end = true; G.lose('Фігурам немає куди стати. Лишай вільні куточки.'); } return true; };
  for (let k = 0; k < Math.round(mix(0, 14, lv)); k++) g[ri(64)] = 1 + ri(6);
  G.goal(`Перетягуй фігури. Повних ліній треба ${NEED}.`); deal(); const cell = () => [Math.round((drag.x - ox - drag.w * S / 2) / S), Math.round((drag.y - 74 - oy - drag.h * S / 2) / S)];
  return {
    g, fits, put, get hand() { return hand; }, get lines() { return lines; },
    down(x, y) { if (end || y < 400) return; const i = clamp(Math.floor(x / 130), 0, 2), h = hand[i]; if (h) drag = { i, x, y, w: 1 + Math.max(...h.p.map((q) => q[0])), h: 1 + Math.max(...h.p.map((q) => q[1])) }; }, move(x, y) { if (drag) { drag.x = x; drag.y = y; } }, up() { if (drag) { if (!put(drag.i, ...cell())) ret = { i: drag.i, x: drag.x, y: drag.y - 74, s: S }; drag = null; } },
    tick(d) { fl = fl.map(([q, a, k]) => { const b = a - d * 2.4; if (a >= .5 && b < .5) bt.add(ox + (q % 8 + .5) * S, oy + ((q >> 3) + .5) * S, C[k] || CREAM, 4, 120); return [q, b, k]; }).filter((q) => q[1] > 0); nw.forEach((v, i) => { if (v) nw[i] = Math.max(0, v - d * 3); }); bt.tick(d); if (ret) { spr(ret, 'x', 65 + ret.i * 130, d, 260, 18); spr(ret, 'y', 492, d, 260, 18); spr(ret, 's', 27, d, 260, 20); if (Math.hypot(ret.x - 65 - ret.i * 130, ret.y - 492) < 2) ret = null; } },
    draw(c) { SK.frame(c, ox - 7, oy - 7, N * S + 14, N * S + 14); const sq = (x, y, s, k, z = 1, a = 1) => { x += s * (1 - z) / 2; y += s * (1 - z) / 2; s *= z; c.globalAlpha = a; SK.put(c, 'block' + [4, 1, 2, 3, 0, 5][k - 1], x + .5, y + .5, s - 1, s - 1); c.globalAlpha = 1; };
      g.forEach((v, i) => { const x = ox + (i % 8) * S, y = oy + (i >> 3) * S; box(c, x + 2.5, y + 2.5, S - 5, S - 5, 8, 'rgba(150,180,255,.13)'); if (v) sq(x, y, S, v, pops(nw[i])); }); fl.forEach(([q, a, k]) => { if (k) sq(ox + (q % 8) * S, oy + (q >> 3) * S, S, k, a > .5 ? 1.12 : a * 2.2); }); if (drag && hand[drag.i]) { const [a, b] = cell(), h = hand[drag.i]; if (fits(h.p, a, b)) h.p.forEach(([p, q]) => sq(ox + (a + p) * S, oy + (b + q) * S, S, h.c, 1, .42)); }
      hand.forEach((h, i) => { if (!h) return; const w = 1 + Math.max(...h.p.map((q) => q[0])), H = 1 + Math.max(...h.p.map((q) => q[1])), on = drag?.i === i, rt = !on && ret?.i === i ? ret : null, s = on ? S : rt ? rt.s : 27, cx = on ? drag.x : rt ? rt.x : 65 + i * 130, cy = on ? drag.y - 74 : rt ? rt.y : 492; SK.sh(c, on ? 16 : 7, on ? 12 : 4); h.p.forEach(([p, q]) => sq(cx + (p - w / 2) * s, cy + (q - H / 2) * s, s, h.c)); SK.no(c); }); bt.draw(c); }
  };
});

// 14. Місточок
level('bridge', 'Місточок', 'Тримай, щоб виріс місток. Відпусти вчасно.', 'Мишка перейшла все поле й не замочила лапок.', (G, n) => {
  const M = Math.round(mix(4, 10, n)), GS = mix(175, 260, n), P = [{ x: 0, w: 90 }]; for (let i = 0; i < M; i++) { const p = P.at(-1); P.push({ x: p.x + p.w + rnd(55, 145), w: rnd(mix(62, 34, n), mix(92, 52, n)) }); }
  let at = 0, st = 0, len = 0, ang = -Math.PI / 2, mx = 66, my = 0, cam = 0, ok = false, yay = 0; const Y = 430;
  return {
    P, get at() { return at; }, get st() { return st; }, get len() { return len; },
    down() { if (st === 0) { st = 1; len = 0; } }, up() { if (st === 1) { st = 2; } },
    tick(d) {
      if (st === 5) yay += d; const p = P[at], e = p.x + p.w; if (st === 1) len = Math.min(330, len + d * GS); if (st === 2) { ang = Math.min(0, ang + d * 6); if (ang === 0) { const n = P[at + 1]; ok = e + len >= n.x && e + len <= n.x + n.w; st = 3; } }
      if (st === 3) { const to = ok ? P[at + 1].x + P[at + 1].w - 24 : e + len + 6; mx = Math.min(to, mx + d * 230); if (mx >= to) { if (ok) { at++; st = 0; len = 0; ang = -Math.PI / 2; G.goal(`Пройдено ${at} з ${M}`); if (at === M) { st = 5; G.win(); } } else { st = 4; G.lose(e + len < P[at + 1].x ? 'Закороткий місток.' : 'Задовгий місток.'); } } } if (st === 4) my += d * 500; cam += (P[at].x - 20 - cam) * Math.min(1, d * 6);
    },
    draw(c) { c.save(); c.translate(-Math.max(0, cam), 0); P.forEach((p, i) => { const s = c.createLinearGradient(p.x, 0, p.x + p.w, 0); [[0, '#2a4c9e'], [.22, '#6f9ae6'], [.6, '#3f6cc4'], [1, '#1d3a80']].forEach(([q, k]) => s.addColorStop(q, k)); box(c, p.x, Y, p.w, 420, 8, s); box(c, p.x + p.w * .14, Y + 16, Math.max(3, p.w * .07), 400, 3, 'rgba(255,255,255,.35)'); for (let k = 0; k < 3; k++) SK.rod(c, 6, (o) => { c.moveTo(p.x, Y + 62 + k * 62 + o); c.lineTo(p.x + p.w, Y + 62 + k * 62 + o); }); SK.snow(c, p.x - 5, Y + 5, p.w + 10, 13); if (i) SK.bead(c, p.x + p.w / 2, Y + 34, 9, '#ffd873', '#b8781a'); });
      const p = P[at], x = p.x + p.w; if (len) { c.save(); c.translate(x, Y - 6); c.rotate(ang); SK.rod(c, 10, (o) => { c.moveTo(0, o); c.lineTo(len, o); }); SK.bead(c, len, 0, 6, '#e0404e', '#8c1626'); c.restore(); } pic(c, 'mouse', mx, Y - 5 + my - hop(yay, 0, 26) - hop(yay - .42, 0, 26) - hop(yay - .84, 0, 16) - (st === 3 ? Math.abs(Math.sin(mx / 9)) * 4 : 0), 66); c.restore(); }
  };
});

// Запитання: ситуація, як краще, як гірше, що сталося
const CHOICES = [
  ["На сковорідці спалахнула олія!", "Накрити кришкою", "Залити водою", "Воду на олію не можна: полум’я розлетиться. Кришка гасить вогонь."],
  ["Кіт дивиться на рибу. Дуже уважно.", "Дати котові його рибку", "Вийти на хвилинку", "Риби більше немає. Кіт теж удає, що немає."],
  ["Гості дзвонять, а стіл порожній.", "Поставити вареники й обійняти всіх", "Вимкнути світло й не дихати", "Вони бачили твоє вікно."],
  ["Борщ пересолений.", "Вкинути картоплину й долити води", "Досипати цукру", "Тепер це солоний десерт."],
  ["Салату наготували на двадцятьох, а вас троє.", "Роздати сусідам", "З’їсти самотужки до ранку", "Після третьої миски салат переміг."],
  ["Дитина питає, де Святий Миколай паркує сани.", "На даху, там вільно", "У платній зоні, без талона", "Тепер вона хвилюється за штраф."],
  ["Тісто для пампушок утекло з миски.", "Обім’яти й накрити рушником", "Наздоганяти з качалкою", "Тісто швидше. І на кухні тепер біло."],
  ["Хтось сів на торт.", "Подати його в склянках як десерт", "Посадити гостя рівніше", "Торт став ще пласкішим."],
  ["Гірлянда не світиться.", "Перевірити, чи ввімкнена в розетку", "Потрусити ялинку", "Гірлянда мовчить, зате голок повна підлога."],
  ["Подарунок для тітки забули вдома.", "Чесно сказати й обійняти", "Загорнути її власну вазу", "Тітка впізнала вазу. Одразу."],
  ["Компот розлився на білу скатертину.", "Поставити зверху вазон", "Розлити решту, щоб рівномірно", "Скатертина рожева. Настрій теж не дуже."],
  ["Дядько почав той самий анекдот.", "Посміхнутися, він старається", "Розказати кінець замість нього", "Дядько образився й почав довший."],
  ["Зникло світло посеред вечері.", "Запалити свічки й співати", "Їсти навпомацки", "Це була не котлета. Це була серветка."],
  ["Свічка стоїть надто близько до фіранки.", "Переставити на середину столу", "Прикрити фіранкою, щоб не дуло", "Фіранка проти. Свічку ставимо подалі від тканини."],
  ["Кіт заліз на ялинку.", "Поманити ласощами вниз", "Прикрасити його кулькою", "Кіт пішов униз разом із ялинкою."],
  ["Телефон майже розрядився, а бабуся чекає дзвінка.", "Подзвонити їй зараз", "Дограти рівень", "Рівень пройдено, а бабуся хвилюється."],
  ["Гість не їсть м’яса.", "Запропонувати вареники з картоплею", "Сказати, що ковбаса майже овоч", "Гість перевірив. Ковбаса не овоч."],
  ["Сусіди знизу просять тихіше.", "Запросити їх на чай", "Тупотіти в ритмі вибачення", "Вибачення не розібрали."],
  ["Пиріг підгорів знизу.", "Зрізати низ і присипати пудрою", "Перевернути догори дриґом", "Тепер він підгорілий зверху."],
  ["Діти сперечаються, хто вішатиме зірку.", "Один тримає, другий вішає", "Сховати зірку", "Тепер вони разом шукають зірку. Гучно."],
  ["Пес з’їв шкарпетку з подарунками.", "Подзвонити ветеринарові", "Дати йому другу, для пари", "Собаці це небезпечно. Краще одразу до лікаря."],
  ["Забули купити хліб, магазин зачинений.", "Спекти коржі на сковорідці", "Різати торт скибками", "Борщ із тортом сподобався лише дядькові."],
  ["Вареники злиплися в один.", "Полити маслом і розділити ложкою", "Назвати це піцою", "Піца здивувалася."],
  ["Подруга щойно розійшлася з хлопцем.", "Сісти поруч і послухати", "Поставити тост за кохання", "Невчасно. Тепер серветки потрібні всім."],
  ["Бульбашки втекли з пляшки на стелю.", "Витерти й розлити, що лишилося", "Струснути другу для порівняння", "Друга долетіла вище."],
  ["Мама питає, коли вже онуки.", "Поцілувати маму й подати їй салат", "Показати їй кота", "Мама вже плете котові светр."],
  ["За столом почали сперечатися про ремонт.", "Запропонувати потанцювати", "Принести перфоратор", "Сусіди згадали про вас добрим словом."],
  ["Мандаринки закінчилися о десятій.", "Дістати схований запас", "Вивчати шкірки", "Шкірки підтвердили: закінчилися."],
  ["Хтось заснув ще до півночі.", "Укрити пледом", "Намалювати вуса", "Він прокинувся на фото. Із вусами."],
  ["Гість привів ще трьох гостей.", "Підсунути табуретки", "Порахувати вареники вголос", "Вареників вистачило, а ніяково стало всім."],
  ["Рушник упав на гарячу плиту.", "Вимкнути плиту й прибрати рушник", "Помахати, щоб не диміло", "Від махання жевріє дужче. Спершу вимикаємо плиту."],
  ["Мікрофон караоке захопив дідусь.", "Співати разом із ним", "Витягти батарейки", "Дідусь співає й без мікрофона."],
  ["У сніговика вкрали ніс.", "Дати йому нову морквину", "Приклеїти огірок", "Тепер це сніговик-алігатор."],
  ["Подаровано третю однакову чашку.", "Щиро подякувати", "Дістати попередні дві", "Гість порахував чашки. І замовк."],
  ["Салат виявився вчорашнім і дивно пахне.", "Викинути без жалю", "Додати більше майонезу", "Майонез не лікує. Сумнівне краще викинути."],
  ["Хтось плаче на кухні.", "Тихо зайти й обійняти", "Гукнути всіх подивитися", "Іноді потрібна одна людина, а не публіка."],
  ["За хвилину північ, а всі шукають келихи.", "Узяти чашки", "Перенести північ", "Північ не погодилася."],
  ["Друг пише, що святкує сам.", "Подзвонити йому з відео", "Надіслати фото повного столу", "Йому краще чути вас, ніж бачити холодець."],
  ["Загадали бажання, а записку згубили.", "Загадати ще раз вголос", "Скасувати новий рік", "Рік уже почався, він без записок."],
  ["Гості пішли, лишилася гора посуду.", "Залити водою й лягати спати", "Мити до світанку зі слізьми", "Посуд нікуди не дінеться. А сон дінеться."],
  ["Останній вареник дивиться на двох.", "Поділити навпіл", "Влаштувати двобій", "Поки билися, вареник з’їв кіт."],
  ["Ніхто не пам’ятає слів щедрівки.", "Наспівувати мелодію", "Мовчки кивати", "Тиша вийшла дуже святкова. Але коротка."]
];

// 15. Обери правильно
level('choose', 'Врятуй вечерю', 'Гості вже на порозі. Обери, що робити.', 'Свято врятовано, гості нічого не помітили.', (G, n) => {
  const Q = CHOICES.slice(n * 3, n * 3 + 3), WHO = ['cat', 'hog', 'mouse', 'bear', 'hare', 'goat', 'fox'];
  let i = 0, mood = 0, t = 0, side = ri(2), nx = 0, md = 9; const btn = (k) => ({ x: 25, y: 400 + k * 98, w: 340, h: 84 });
  const wrap = (c, s, x, y, w, size, col) => { c.font = `400 ${size}px Kurale, serif`; const L = ['']; for (const q of s.split(' ')) { const n = (L.at(-1) + ' ' + q).trim(); if (c.measureText(n).width > w) L.push(q); else L[L.length - 1] = n; } L.forEach((l, k) => say(c, l, x, y + (k - (L.length - 1) / 2) * size * 1.15, size, col)); };
  return {
    get i() { return i; }, get side() { return side; }, btn,
    down(x, y) { if (mood) return; const k = [0, 1].find((q) => inside(x, y, btn(q))); if (k === undefined) return; md = 0; if (k === side) { mood = 1; nx = .8; } else { mood = -1; G.lose(Q[i][3]); } },
    tick(d) { t += d; md += d; if (mood === 1 && (nx -= d) <= 0) { mood = 0; if (++i === Q.length) { i--; mood = 2; md = 0; G.win(); } else { side = ri(2); G.goal(`Крок ${i + 1} з ${Q.length}`); } } },
    draw(c) { const q = Q[i], fire = q[0].includes('олія'); SK.frame(c, 30, 30, 330, 338, .42, '#3a5cae', '#1c3576');
      c.save(); c.beginPath(); c.roundRect(34, 34, 322, 330, 12); c.clip(); const gl = c.createRadialGradient(195, 230, 20, 195, 230, 210); gl.addColorStop(0, 'rgba(255,214,130,.75)'); gl.addColorStop(1, 'rgba(255,190,100,0)'); c.fillStyle = gl; c.fillRect(30, 30, 330, 340); box(c, 28, 296, 336, 80, 0, SK.grad(c, 296, 70, '#fff8ea', '#d9c7a4')); SK.rod(c, 8, (o) => { c.moveTo(24, 297 + o); c.lineTo(366, 297 + o); }); c.restore();
      spin(c, 110 + (mood < 0 && md < .5 ? Math.sin(md * 45) * 5 : 0), 340 - (mood > 0 ? hop(md, 0, 22) + hop(md - .42, 0, 12) : 0), 0, () => { SK.sh(c, 8, 4); pic(c, WHO[(n * 3 + i) % WHO.length], 0, 0, 142); SK.no(c); }); box(c, 196, 306, 148, 28, [6, 6, 20, 20], SK.grad(c, 306, 28, '#4d5a8c', '#20294f')); SK.rod(c, 7, (o) => { c.moveTo(192, 306 + o); c.lineTo(348, 306 + o); });
      if (fire && mood <= 0) for (let k = 0; k < 5; k++) SK.flame(c, 212 + k * 28, 304, 50 + Math.sin(t * 8 + k * 2) * 12, t, k); else if (fire) { box(c, 196, 286, 148, 18, 9, SK.grad(c, 286, 18, '#cdd8f5', '#7d8cba')); SK.bead(c, 270, 283, 7, '#ffd873', '#b8781a'); } else { SK.sh(c, 6, 3); pic(c, 'korovai', 270, 304, 62); SK.no(c); for (let k = 0; k < 3; k++) { c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); for (let s = 0; s < 34; s += 4) c.lineTo(240 + k * 30 + Math.sin(s / 7 + t * 3) * 5, 232 - s); c.stroke(); } }
      box(c, 45, 46, 300, 88, 18, SK.grad(c, 46, 88, '#ffffff', '#e6edff')); wrap(c, q[0], 195, 91, 272, 24, INK); for (const k of [0, 1]) { const b = btn(k), ok = mood && k === side; box(c, b.x, b.y, b.w, b.h, 20, SK.grad(c, b.y, b.h, ok ? '#27a980' : '#3a58b4', ok ? '#126a50' : '#223a86')); box(c, b.x + 12, b.y + 5, b.w - 24, 2, 1, 'rgba(255,255,255,.4)'); wrap(c, q[k === side ? 1 : 2], 195, b.y + 43, 300, 22, '#fff'); } }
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
const QUEUE = /*QUEUE*/[[[0,3,6],[1,4],[2,5]],[[1,5,9,11,16,13,14],[3,0,7,10,17,18,19],[2,8,4,6,12,15]],[[4,1,6,15,8,12,7,23,30,28,26],[0,9,2,11,17,18,20,22,27,24],[10,3,16,14,5,13,19,25,21,29]],[[5,2,15,8,11,22],[0,13,16,7,12,17],[4,1,14,20,10,21],[6,3,9,18,19]],[[2,1,8,11,19,10,16,22],[4,0,5,15,18,13,12,21],[6,7,3,9,17,20,14]],[[0,5,11,14,19,20,23],[4,6,8,9,15,21,25],[1,3,12,16,22,24],[7,2,13,10,17,18]],[[1,14,19,7,22,0,6,32,15,13,21,30],[4,9,10,5,2,24,16,33,17,23,26],[3,11,12,8,18,20,28,29,27,31,25]],[[6,16,9,2,19,7,8,21,28,25,29],[0,12,5,15,24,10,17,26,31,27,22],[11,1,23,3,32,13,4,18,20,14,30]],[[7,3,1,14,23,16,21],[9,2,15,11,5,17],[4,6,0,10,13,22],[8,12,20,19,18,24]],[[3,0,8,11,12,28,14,27],[13,16,15,2,6,26,24],[5,1,19,20,21,17,18],[4,22,25,10,9,7,23]],[[0,12,7,21,15,22,29,23],[5,1,14,26,28,19,20,27],[3,4,17,13,6,9,16],[2,8,24,11,25,10,18]],[[2,12,9,24,17,23,26,27,28],[6,10,13,8,1,25,15,34,32],[0,5,19,11,14,33,22,16,30],[3,18,21,4,7,31,20,29]],[[3,9,14,2,7,24,25,30,29],[6,0,16,15,20,19,35,21,31],[8,10,1,4,23,13,17,28,27],[5,12,26,22,18,11,34,33,32]],[[0,7,8,1,25,17,16],[3,6,5,15,10,20,21],[2,14,9,13,23,22,18],[4,12,11,24,19,26]]]/*END*/;
const linen = () => stamp('linen', 300, 300, (c) => { c.fillStyle = '#f4ead6'; c.fillRect(0, 0, 300, 300); for (let i = 0; i < 300; i += 3) { c.fillStyle = i % 2 ? 'rgba(150,120,80,.13)' : 'rgba(255,255,255,.4)'; c.fillRect(i, 0, 1.2, 300); c.fillRect(0, i, 300, 1.2); } });
const mkBeads = (G, n) => {
  const [title, cap, COLS, SL, art] = PIX[n], H = art.length, W = art[0].length, S = 300 / Math.max(W, H), ox = 195 - W * S / 2, oy = 34 + (300 - H * S) / 2;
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
  const cols = (QUEUE[n] || [sol.map((_, i) => i)]).map((q) => q.map((id) => ({ ...sol[id], id, left: sol[id].n, out: 0, y: 0, x: 0, s: 1 })));
  const slots = Array(SL).fill(null), M = [], CW = Math.min(82, 350 / COLS), cx = (j) => 195 + (j - (COLS - 1) / 2) * CW, sx = (i) => 195 + (i - (SL - 1) / 2) * 66, SY = 398, cy = (r) => 482 + r * 54;
  cols.forEach((q, j) => q.forEach((b, r) => { b.x = cx(j); b.y = cy(r); }));
  let t = 0, end = false, shake = 0, yay = 0;
  const P = (z) => [ox + (z % w2 - .5) * S, oy + ((z / w2 | 0) - .5) * S];
  const bead = (k) => stamp('bead' + k, 30, 30, (c) => { SK.bead(c, 15, 15, 14, HUE[k], DARK[k]); dot(c, 15, 15, 3.2, DARK[k]); dot(c, 15, 15.8, 2.2, 'rgba(255,255,255,.28)'); });
  // Мишка згори: лапки дріботять, хвостик відстає
  const runner = (c, x, y, a, i) => { const z = CALM ? 0 : Math.sin(t * 30 + i) * 1.5; c.save(); c.translate(x, y); c.rotate(a); c.scale(1.3, 1.3); c.strokeStyle = '#e59aa6'; c.lineWidth = 1.7; c.lineCap = 'round'; c.beginPath(); c.moveTo(-8, 0); c.quadraticCurveTo(-13, z * 2.4, -17, -z * 1.6); c.stroke(); c.fillStyle = 'rgba(8,14,44,.3)'; c.beginPath(); c.ellipse(0, 2.5, 12, 7.4, 0, 0, PI2); c.fill(); for (const q of [-1, 1]) { dot(c, 4 + z * q, 6 * q, 1.9, '#e59aa6'); dot(c, -5 - z * q, 6 * q, 1.9, '#e59aa6'); } const b = c.createRadialGradient(-2, -2, 1, -1, 0, 11); b.addColorStop(0, '#dcd5e6'); b.addColorStop(1, '#8a80a0'); c.fillStyle = b; c.beginPath(); c.ellipse(-1, 0, 10, 6.8, 0, 0, PI2); c.fill(); c.beginPath(); c.ellipse(8, 0, 5.6, 4.7, 0, 0, PI2); c.fill(); for (const q of [-1, 1]) { dot(c, 4, 5.4 * q, 4, '#a197b3'); dot(c, 4, 5.4 * q, 2.4, '#f2b3bd'); dot(c, 10, 2 * q, 1, '#23264a'); } dot(c, 13.8, 0, 1.4, '#d9697c'); c.restore(); };
  const head = (c, x, y, h) => { const i = IMG.mouse; if (!i?.complete || !i.naturalWidth) return; const q = .47, w = h * i.naturalWidth / (i.naturalHeight * q); c.drawImage(i, 0, 0, i.naturalWidth, i.naturalHeight * q, x - w / 2, y - h, w, h); };
  const crate = (c, b, on) => { c.save(); c.translate(b.x, b.y); c.scale(b.s, b.s); c.globalAlpha = on ? 1 : .55; if (on && !b.m) head(c, 0, -15, 25); if (on) SK.sh(c, 6, 3); SK.put(c, b.k === 6 ? 'ice0' : 'block' + b.k, -24, -23, 48, 48); SK.no(c); c.globalAlpha = on ? 1 : .8; c.lineJoin = 'round'; c.font = '400 25px Kurale, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeStyle = DARK[b.k]; c.lineWidth = 5; c.strokeText(b.left, 0, 2); c.fillStyle = '#fff'; c.fillText(b.left, 0, 2); c.restore(); c.globalAlpha = 1; };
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
      cols.forEach((q, j) => q.forEach((b, r) => { spr(b, 'x', cx(j), d, 260, 22); spr(b, 'y', cy(r), d, 260, 22); }));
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
      cols.forEach((a) => { for (let r = Math.min(a.length, 4); r--;) { if (a[r].y > 640) continue; crate(c, a[r], r === 0); } });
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
const SEED = /*SEED*/[77,78,926,2775,1313,1930,3009,392,1471,2858,934,550,2476,167]/*END*/;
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
  const [title, HU, NB] = KNIT[n], geo = knitGeo(n), CX = 195, CY = 398, UP = 220, S = geo.S.map((s, i) => ({ i, c: s.c, l: s.l, under: s.under, cut: 0 })); if (SEED[n]) seedRNG(SEED[n]);
  // Тягнути можна все, що видно: досить, щоб хоч частину шматка вже нічого не прикривало
  const free = (s, off = (z) => z.off, min = 1) => !off(s) && s.under.some(([a, m]) => m >= min && a.every((i) => off(S[i])));
  // Кольори складаються з розвʼязку: знімаємо шматки в можливому порядку й роздаємо двом клубкам, що зараз у роботі
  const queue = [], sol = []; { const act = [], gone = new Set(); let left = S.length / 3, prev = -1; const next = () => { if (!left) return; left--; let k; do k = ri(HU); while (act.some((b) => b.k === k) || (HU > 3 && k === prev)); prev = k; queue.push(k); act.push({ k, n: 0 }); }; next(); next(); while (gone.size < S.length) { const f = S.filter((s) => !gone.has(s) && free(s, (z) => gone.has(z), 12) || (!gone.has(s) && s.c.length < 12 && free(s, (z) => gone.has(z)))), s = f[ri(f.length)] || S.find((q) => !gone.has(q) && free(q, (z) => gone.has(z))), b = act[ri(act.length)]; s.k = b.k; gone.add(s); sol.push(s); if (++b.n === 3) { act.splice(act.indexOf(b), 1); next(); } } }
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
const YARN = { name: 'Розмотай светр', goal: 'Крути річ і торкайся будь-де. Три шматки одного кольору складають клубок.', yes: 'Розмотано до останньої петлі. Є клубки на нову річ!', titles: KNIT.map((k) => k[0]), make: mkKnit };
for (const [id, o] of [['beads', BEADS], ['knit', YARN]]) level(id, o.name, o.goal, o.yes, o.make);
}

// 228 рівнів: спершу кожна механіка по разу, далі перемішані. Складність кожної механіки росте з кожною її появою.
// o: номер рівня в попередній версії на 200 рівнів. За ним переносимо позначки «пройдено», і від нього ж залежить розклад рівня.
const PLAN = [];
{ let s = 77; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, OLD = []; for (let r = 0; OLD.length < 200; r++) { const a = Array.from({ length: 15 }, (_, i) => i); if (r) for (;;) { for (let i = 14; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } if (a[0] !== OLD.at(-1).m) break; } for (const m of a) if (OLD.length < 200) OLD.push({ m, n: r, o: OLD.length }); }
  // дві новіші механіки стають усередину кожного кола, не поруч одна з одною
  for (let r = 0; r < 14; r++) { const a = OLD.filter((p) => p.n === r), L = a.length, x = 1 + Math.floor(R() * (L / 2 - 1)), y = Math.ceil(L / 2) + Math.floor(R() * (L / 2 - 1)), t = R() < .5; a.splice(y, 0, { m: t ? 15 : 16, n: r }); a.splice(x, 0, { m: t ? 16 : 15, n: r }); PLAN.push(...a); } }
if (typeof module !== 'undefined') module.exports = { LEVELS, PLAN, PINS, POUR, pinStep, calc, seedRNG };
