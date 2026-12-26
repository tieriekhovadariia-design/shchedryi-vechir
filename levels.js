// П'ятнадцять механік. Поле 390 x 620. make(G, n) -> { draw, tick, down, move, up }, де n = 0..13 це складність.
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

// 1. Шпильки. Вміст камер згори донизу: P пиріжок, W вода, F вогонь, . порожньо
const PINS = /*PINS*/["PWF","FFP.","FP..","W.PWF","WPWF.","WPW.F","WPF.W","WPW..F","PWWWF.","PWF.F.","PWWWWF","PWFF.F","WPWF.F","WPW.WF"]/*END*/;
const pinStep = (st, pins) => { // один крок падіння; повертає 'win', текст поразки, true або false
  for (let i = st.length - 1; i >= 0; i--) {
    const a = st[i]; if (a === '.' || pins[i]) continue; st[i] = '.';
    if (i === st.length - 1) return a === 'P' ? 'win' : a === 'F' ? 'Гаряче! Спершу погаси вогонь.' : 'Ведмідь мокрий і без пиріжка.';
    const b = st[i + 1]; if (b === '.' || b === a) st[i + 1] = a; else if (a !== 'P' && b !== 'P') st[i + 1] = '.', st.steam = i + 1; else return (a + b).includes('W') ? 'Пиріжок розмок у воді.' : 'Пиріжок згорів.';
    return true;
  }
  return false;
};
level('pin', 'Витягни шпильку', 'Дай ведмедеві пиріжок. Торкайся шпильок.', 'Ведмідь ситий, пиріжок цілий, нікого не обпекло.', (G, n) => {
  const st = PINS[Math.min(n, PINS.length - 1)].split(''), M = st.length, H = 372 / M, X = 125, w = 140, pins = st.map(() => 1), pull = st.map(() => 0), off = st.map(() => 0); let steam = 0, sy = 0, end = false, t = 0, wait = 0, fed = 0, yay = 0;
  return {
    st, pins, M, H, y: (i) => 58 + (i + 1) * H,
    down(x, y) { if (end || wait > 0) return; const i = Math.round((y - 58) / H) - 1; if (i >= 0 && i < M && pins[i] && Math.abs(y - 58 - (i + 1) * H) < Math.min(28, H / 2)) { pins[i] = 0; wait = .16; } },
    tick(d) { t += d; if (fed) yay += d; steam = Math.max(0, steam - d * .8); pins.forEach((p, i) => { if (!p) pull[i] = Math.min(1, pull[i] + d * 5); off[i] = Math.max(0, off[i] - d * 7); }); if (end || (wait -= d) > 0) return; const was = st.slice(), q = pinStep(st, pins); if (q === true) { wait = .15; st.forEach((k, i) => { if (k !== was[i] && k !== '.') off[i] = 1; }); if (st.steam) { steam = 1; sy = st.steam; st.steam = 0; } } else if (q === 'win') { end = true; fed = 1; G.win(1.1); } else if (q) { end = true; G.lose(q); } },
    draw(c) {
      box(c, X - 12, 46, w + 24, 396, 14, '#4a2142', '#b8653b', 5); box(c, X, 58, w, 372, 8, '#2c1430'); pic(c, 'bear', 195, 618 - hop(yay - .45, 0, 26) - hop(yay - .95, 0, 14), 158); if (!fed) say(c, 'ням?', 290, 500, 24); else { const q = Math.min(1, yay / .4); pic(c, 'pie', 195, 452 + q * q * 126, 36); }
      st.forEach((k, i) => { const top = 58 + (i - off[i]) * H, y = top + H - 8, h = Math.min(H - 14, 80);
        if (k === 'W') { box(c, X + 2, y - h, w - 4, h, 6, '#4f9ed8'); c.fillStyle = '#9fd4f5'; c.beginPath(); for (let q = 0; q <= w - 4; q += 6) c.lineTo(X + 2 + q, y - h + Math.sin(q / 14 + t * 3) * 3); c.lineTo(X + w - 2, y - h + 12); c.lineTo(X + 2, y - h + 12); c.fill(); }
        if (k === 'F') for (let q = 0; q < 6; q++) { const f = h * .8 + Math.sin(t * 7 + q * 2) * h * .16, x = X + 18 + q * 21; for (const [m, col] of [[1, '#ff7a2e'], [.55, '#ffe08a']]) { c.fillStyle = col; c.beginPath(); c.moveTo(x, y - f * m); c.quadraticCurveTo(x + 17 * m, y - 10, x, y); c.quadraticCurveTo(x - 17 * m, y - 10, x, y - f * m); c.fill(); } }
        if (k === 'P') { const z = Math.min(32, H - 16); pic(c, 'pie', 168, y, z); pic(c, 'pie', 222, y, z); if (H > 70) pic(c, 'pie', 195, y - z * .6, z); } });
      if (steam) for (let i = 0; i < 7; i++) dot(c, X + 15 + i * 18, 58 + (sy + .6) * H - (1 - steam) * 70 - (i % 3) * 14, 20, `rgba(255,255,255,${steam * .6})`);
      pins.forEach((p, i) => { if (pull[i] >= 1) return; const dx = pull[i] * 260, y = 58 + (i + 1) * H - 6; c.globalAlpha = 1 - pull[i]; box(c, X - 22 + dx, y, w + 80, 11, 5, GOLD); dot(c, X + w + 68 + dx, y + 5, Math.min(17, H * .27), null, GOLD, 7); c.globalAlpha = 1; });
    }
  };
});

// 2. Колір до кольору
const POUR = /*POUR*/[[[0,0,2,1],[0,1,2,2],[2,1,1,0],[],[]],[[0,0,2,0],[1,0,2,2],[2,1,1,1],[],[]],[[1,2,3,2],[2,1,3,0],[0,0,2,1],[0,3,1,3],[],[]],[[0,3,1,0],[1,1,1,0],[2,3,2,2],[3,3,2,0],[],[]],[[3,0,1,1],[0,2,3,0],[2,0,1,2],[2,3,1,3],[],[]],[[4,4,0,1],[2,1,0,2],[0,2,3,3],[1,2,0,3],[3,1,4,4],[],[]],[[1,3,2,0],[3,4,4,4],[1,0,0,3],[4,0,1,2],[2,2,1,3],[],[]],[[4,1,3,2],[4,3,4,3],[0,4,1,0],[3,0,1,2],[1,2,0,2],[],[]],[[4,1,0,2],[5,4,1,5],[2,3,2,5],[3,1,0,4],[2,1,5,0],[4,3,0,3],[],[]],[[0,4,4,5],[2,2,1,0],[2,1,3,0],[1,3,3,2],[4,5,5,4],[0,3,5,1],[],[]],[[4,2,0,0],[5,1,1,0],[4,2,1,0],[3,3,2,2],[5,4,5,1],[5,4,3,3],[],[]],[[3,2,1,5],[4,0,5,5],[1,2,6,0],[6,4,5,0],[1,6,3,3],[2,6,4,3],[4,1,0,2],[],[]],[[6,6,4,5],[1,0,1,2],[2,3,2,0],[6,3,1,4],[0,5,4,5],[3,0,3,6],[4,1,2,5],[],[]],[[3,3,4,6],[3,5,6,6],[2,1,2,5],[6,1,1,4],[2,4,0,1],[5,0,5,3],[0,2,4,0],[],[]]]/*END*/;
level('pour', 'Налий узвар', 'Збери кожен колір в одній склянці.', 'Усе по кольорах, жоден узвар не змішався.', (G, n) => {
  const g = POUR[Math.min(n, POUR.length - 1)].map((a) => a.slice()), COL = ['#d8434a', '#ffcb57', '#58b88f', '#8d6be0', '#4f9ed8', '#ef8fa4', '#b9774a'], cols = Math.ceil(g.length / 2), gw = cols > 4 ? 58 : cols > 3 ? 68 : 80, sx = 390 / cols, up = g.map(() => ({ y: 0 })); let sel = -1, no = 0, fx = null, yay = 0, won = false;
  const pos = (i) => ({ x: sx * (i % cols + .5) - gw / 2, y: 60 + Math.floor(i / cols) * 280, w: gw, h: 220 });
  const pour = (a, b) => { const A = g[a], B = g[b]; if (!A.length || B.length > 3 || (B.length && B.at(-1) !== A.at(-1))) return false; const k = A.at(-1); while (A.length && A.at(-1) === k && B.length < 4) B.push(A.pop()); return true; };
  return {
    g, pour, pos,
    down(x, y) { const i = g.findIndex((_, j) => { const p = pos(j); return inside(x, y, { x: p.x - 8, y: p.y - 30, w: p.w + 16, h: p.h + 50 }); }); if (i < 0) return (sel = -1); if (sel < 0) { if (g[i].length) sel = i; return; } const was = g[i].length; if (i !== sel) { if (pour(sel, i)) fx = { a: sel, b: i, k: g[i].at(-1), n: g[i].length - was, t: 0 }; else no = .3; } sel = -1; if (g.every((a) => !a.length || (a.length === 4 && a.every((k) => k === a[0])))) { won = true; G.win(1); } },
    tick(d) { no = Math.max(0, no - d); if (fx && (fx.t += d / .62) >= 1) fx = null; if (won && !fx) yay += d; up.forEach((u, i) => spr(u, 'y', i === sel ? 24 : 0, d, 300, 15)); },
    draw(c) { const ord = g.map((_, i) => i); if (fx) ord.push(ord.splice(ord.indexOf(fx.a), 1)[0]);
      for (const i of ord) { const a = g[i], p = pos(i), L = a.map((k) => [k, 48]); let x = p.x + p.w / 2 + (no ? Math.sin(no * 60) * 3 : 0), y = p.y + p.h / 2 - up[i].y - (a.length ? hop(yay, i, 22) : 0), rot = 0;
        if (fx && i === fx.b) { const q = clamp((fx.t - .3) / .5, 0, 1); for (let k = 0; k < fx.n; k++) L[L.length - 1 - k][1] = 48 * q; if (fx.t > .26 && fx.t < .84) box(c, x - 4, p.y - 26, 8, p.h - 48 * (a.length - fx.n * (1 - q)) + 28, 4, COL[fx.k]); }
        if (fx && i === fx.a) { const b = pos(fx.b), m = Math.sin(Math.PI * clamp(fx.t, 0, 1)) ** .6, s = b.x > p.x || (b.x === p.x && p.x < 195) ? 1 : -1, q = clamp((fx.t - .3) / .5, 0, 1); for (let k = 0; k < fx.n; k++) L.push([fx.k, 48 * (1 - q)]); x += (b.x + p.w / 2 - s * (p.w * .5 + 66) - x) * m; y += (b.y + 22 - y) * m; rot = s * 1.05 * m; }
        c.save(); c.translate(x, y); c.rotate(rot); const X = -p.w / 2, Y = -p.h / 2; c.beginPath(); c.roundRect(X, Y, p.w, p.h, [6, 6, 34, 34]); c.fillStyle = 'rgba(255,255,255,.12)'; c.fill(); c.save(); c.clip(); let yy = Y + p.h; for (const [k, h] of L) { if (h < .5) continue; yy -= h; c.fillStyle = COL[k]; c.fillRect(X, yy, p.w, h + 1); c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(X, yy, p.w, Math.min(6, h)); if (h > 30) say(c, ['●', '▲', '■', '◆', '✚', '♥', '★'][k], 0, yy + h / 2, 17, 'rgba(35,20,50,.45)'); } c.restore(); box(c, X, Y, p.w, p.h, [6, 6, 34, 34], null, i === sel ? GOLD : '#dfe8ff', 4); c.restore(); } }
  };
});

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
      box(c, ox - 6, oy - 6, N * S + 12, N * S + 12, 14, '#cfdcf2'); for (let i = 0; i < N * N; i++) box(c, ox + (i % N) * S + 3, oy + Math.floor(i / N) * S + 3, S - 6, S - 6, 8, '#e6eefb');
      say(c, 'Лишилося: ' + cars.filter((k) => !k.go).length, 195, 60, 26);
      for (const k of cars) { if (k.m > 700) continue; const [dx, dy] = D[k.d], cx = ox + (k.cells[0][0] + k.cells[1][0] + 1) / 2 * S + dx * (k.m + Math.sin(k.b * 50) * k.b * 16), cy = oy + (k.cells[0][1] + k.cells[1][1] + 1) / 2 * S + dy * (k.m + Math.sin(k.b * 50) * k.b * 16); c.save(); c.translate(cx, cy); c.rotate(k.d * Math.PI / 2); c.scale(z, z); c.strokeStyle = '#7a4327'; c.lineWidth = 5; c.lineCap = 'round'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(-50, s * 19); c.lineTo(42, s * 19); c.quadraticCurveTo(56, s * 19, 53, s * 9); c.stroke(); } box(c, -48, -15, 88, 30, 9, k.col); c.fillStyle = CREAM; c.beginPath(); c.moveTo(30, 0); c.lineTo(10, -10); c.lineTo(10, -4); c.lineTo(-26, -4); c.lineTo(-26, 4); c.lineTo(10, 4); c.lineTo(10, 10); c.fill(); c.restore(); }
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
      box(c, 20, 0, 350, 620, 18, '#e6eefb'); c.setLineDash([18, 18]); c.lineDashOffset = -y; c.strokeStyle = '#b4c7e8'; c.lineWidth = 4; c.beginPath(); c.moveTo(195, 0); c.lineTo(195, 620); c.stroke(); c.setLineDash([]);
      GATES.forEach((g, k) => { const gy = 500 - ((k + 1) * 330 - y); if (gy < -80 || gy > 660 || k < i) return; g.forEach((t, s) => { const good = '+×'.includes(t[0]); box(c, 28 + s * 170, gy - 62, 164, 66, 12, good ? BLUE : RED, CREAM, 3); say(c, t, 110 + s * 170, gy - 28, 36); }); });
      const fy = 500 - (endY - y); if (fy > -60) { box(c, 20, fy - 50, 350, 40, 0, GOLD); say(c, 'Потрібно ' + need, 195, fy - 30, 26, INK); }
      const m = Math.min(n, 70); for (let k = 0; k < m; k++) { const r = 5 * Math.sqrt(k) * 1.45, a = k * 2.4, gx = clamp(x + Math.cos(a) * r, 30, 360), gy = 520 + Math.sin(a) * r * .8 + Math.sin(y / 14 + k) * 2 - (n >= need ? Math.max(0, Math.sin(yay * 9 - k * .5)) * 13 * (yay > 0) : 0); dot(c, gx, gy, 8, '#fff', '#a9bce0', 1.5); dot(c, gx, gy - 9, 5, '#fff', '#a9bce0', 1.5); c.fillStyle = '#ef9130'; c.fillRect(gx - 2, gy - 17, 4, 5); }
      box(c, x - 34, 574, 68, 36, 18, INK); say(c, n, x, 593, 26 + pop * 8, GOLD);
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
      for (let a = 0; a < TW; a++) { const x = x0 + a * dx - 6, W = rw + 12, m = x + W / 2, col = ['#7d2c3f', '#75435c', '#1b5a70'][a]; c.fillStyle = col; c.beginPath(); c.moveTo(x, y0 - 6); c.lineTo(m, y0 - 62); c.lineTo(x + W, y0 - 6); c.fill(); c.strokeStyle = SNOW; c.lineWidth = 13; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(x, y0 - 8); c.lineTo(m, y0 - 64); c.lineTo(x + W, y0 - 8); c.stroke(); box(c, x, y0 - 8, W, 548 - y0, 0, col); }
      for (const r of R) { c.globalAlpha = locked(r) ? .45 : 1; const n = r.n || (r.die ? r.was : 0); box(c, r.x, r.y, r.w, r.h, 14, n ? '#27407a' : '#f0a852', '#fff1d0', 4); if (n) { c.save(); if (!r.n) { c.globalAlpha = r.die; const s = 1 + (1 - r.die) * .7; c.translate(r.x + rw / 2, r.y + rh * .62); c.scale(s, s); c.translate(-r.x - rw / 2, -r.y - rh * .62); } const x = r.x + rw / 2, y = r.y + rh * .62, z = rh > 100 ? 9 : 6; for (let k = 0; k < 3; k++) { c.strokeStyle = '#dfe8ff'; c.lineWidth = 6 - k; c.lineCap = 'round'; c.beginPath(); c.arc(x, y, z + k * z, t * (3 - k * .6) + k * 2, t * (3 - k * .6) + k * 2 + 4.4); c.stroke(); } dot(c, x - 5, y - 2, 2.6, '#fff'); dot(c, x + 6, y - 2, 2.6, '#fff'); box(c, x - 26, r.y + 6, 52, 26, 13, RED); say(c, n, x, r.y + 20, 21); c.restore(); } } c.globalAlpha = 1;
      bt.draw(c); const hx = J.x + (end < 0 && J.t === 1 ? Math.sin(t * 40) * 3 : 0), hy = J.y - (J.t < 1 ? Math.sin(J.t * Math.PI) * 58 : 0) - Math.abs(hop(yay, 0, 22) + hop(yay - .45, 0, 16)), sq = J.t < 1 ? 1.06 : 1; spin(c, hx, hy, J.t < 1 ? Math.sin(J.t * PI2) * -.18 : 0, () => pic(c, 'hog', 0, 0, rh > 100 ? 62 : 50), 1 / sq, sq); box(c, hx - 32, hy - 82 - hit * 8, 64, 30, 15, GREEN); say(c, me, hx, hy - 66 - hit * 8, 24);
      box(c, 0, 532, 390, 88, 0, SNOW);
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
      box(c, 0, 546, 390, 74, 0, SNOW); spin(c, dog.x, 556 - hop(yay, 0, 24) - hop(yay - .45, 0, 24) - hop(yay - .9, 0, 16), hurt ? .06 : Math.sin(yay * 14) * (yay ? .07 : 0), () => pic(c, 'dog', 0, 0, 124));
      c.strokeStyle = '#8a4327'; c.lineWidth = 11; c.lineCap = c.lineJoin = 'round'; c.beginPath(); line.forEach((p) => c.lineTo(...p)); c.stroke(); c.strokeStyle = '#d98a4a'; c.lineWidth = 4; c.stroke();
      for (const b of B) dot(c, b.x, b.y, b.r, '#fff', '#a9bce0', 2);
      if (st < 2) { box(c, 95, 26, 200, 16, 8, 'rgba(255,255,255,.2)'); box(c, 95, 26, 200 * Math.max(0, ink) / INKM, 16, 8, GOLD); if (Math.abs(wind) > 25) say(c, wind > 0 ? 'Вітер →' : '← Вітер', 195, 66, 22); if (!line.length) { c.setLineDash([8, 10]); c.strokeStyle = 'rgba(255,243,214,.6)'; c.lineWidth = 4; c.beginPath(); c.moveTo(dog.x - 100, 430); c.quadraticCurveTo(dog.x, 300, dog.x + 100, 430); c.stroke(); c.setLineDash([]); } } else say(c, Math.max(0, Math.ceil(LONG + 2 - t)), 195, 40, 40);
    }
  };
});

// 7. Кинь і зліпи
level('merge', 'Зліпи велику', 'Однакові кульки зливаються.', 'Оце кулька! Така й ялинку прикрасить, і сусідню.', (G, n) => {
  const TOP = n < 3 ? 3 : n < 9 ? 4 : 5; G.goal(`Однакові зливаються. Зроби кульку ${TOP + 1}.`);
  const R = [17, 24, 33, 43, 56, 70], C = ['#8d6be0', '#4f9ed8', '#58b88f', '#ffcb57', '#d8434a', '#ef8fa4'], B = []; const bt = bits(); let x = 195, nxt = ri(2), wait = 0, end = false, hot = 0; const L = Math.round(mix(40, 62, n)), Rr = 390 - L, F = 590;
  return {
    B, hover: true, get ready() { return wait <= 0; }, get nxt() { return nxt; },
    down(a) { x = a; }, move(a) { x = a; },
    up(a) { if (wait > 0 || end) return; x = clamp(a, L + R[nxt], Rr - R[nxt]); B.push({ x, y: 90, vx: rnd(-3, 3), vy: 0, k: nxt, a: 0 }); nxt = ri(3); wait = .45; },
    tick(d) {
      bt.tick(d); for (const b of B) if (b.p) b.p = Math.max(0, b.p - d * 2.4); wait -= d; const h = d / 4;
      for (let s = 0; s < 4; s++) {
        for (const b of B) { b.vy += 1300 * h; b.x += b.vx * h; b.y += b.vy * h; b.a += h / 1; const r = R[b.k]; if (b.x < L + r) { b.x = L + r; b.vx = Math.abs(b.vx) * .2; } if (b.x > Rr - r) { b.x = Rr - r; b.vx = -Math.abs(b.vx) * .2; } if (b.y > F - r) { b.y = F - r; b.vy *= -.1; b.vx *= .97; } }
        for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) {
          const p = B[i], q = B[j]; if (p.dead || q.dead) continue; const dx = q.x - p.x, dy = q.y - p.y, l = Math.hypot(dx, dy) || .01, o = R[p.k] + R[q.k] - l; if (o <= 0) continue;
          if (p.k === q.k && p.k < 5) { q.dead = true; p.k++; p.x = (p.x + q.x) / 2; p.y = (p.y + q.y) / 2; p.vx = p.vy = 0; p.a = 0; p.p = 1; bt.add(p.x, p.y, C[p.k], p.k === TOP ? 26 : 10, 110 + p.k * 35); if (p.k === TOP && !end) { end = true; G.win(); } continue; }
          const nx = dx / l, ny = dy / l, mp = R[p.k] ** 2, mq = R[q.k] ** 2, w = mq / (mp + mq); p.x -= nx * o * w; p.y -= ny * o * w; q.x += nx * o * (1 - w); q.y += ny * o * (1 - w);
          const v = (q.vx - p.vx) * nx + (q.vy - p.vy) * ny; if (v < 0) { const J = -1.1 * v; p.vx -= J * w * nx; p.vy -= J * w * ny; q.vx += J * (1 - w) * nx; q.vy += J * (1 - w) * ny; }
        }
        for (let i = B.length; i--;) if (B[i].dead) B.splice(i, 1);
      }
      hot = B.some((b) => b.a > 1.4 && b.y - R[b.k] < 135) ? hot + d : 0; if (hot > 1 && !end) { end = true; G.lose('Коробка повна. Складай однакові ближче одну до одної.'); }
    },
    draw(c) {
      box(c, L - 8, 130, Rr - L + 16, F - 122, [0, 0, 18, 18], 'rgba(35,38,74,.75)', '#e9b75a', 5); c.setLineDash([8, 8]); c.strokeStyle = 'rgba(255,143,164,.8)'; c.lineWidth = 2; c.beginPath(); c.moveTo(L, 135); c.lineTo(Rr, 135); c.stroke(); c.setLineDash([]);
      const X = clamp(x, L + R[nxt], Rr - R[nxt]); if (wait <= 0) { c.strokeStyle = 'rgba(255,255,255,.2)'; c.beginPath(); c.moveTo(X, 100); c.lineTo(X, F); c.stroke(); ball(c, X, 78, R[nxt], C[nxt]); }
      for (const b of B) { const s = R[b.k] * pops(b.p || 0); ball(c, b.x, b.y, s, C[b.k]); say(c, b.k + 1, b.x, b.y + 2, s * .9, 'rgba(35,20,50,.5)'); } bt.draw(c); C.slice(0, TOP + 1).forEach((k, i) => { ball(c, 60 + i * 54, 24, 9 + i * 2.4, k); });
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
    draw(c) { for (const t of T) { if (t.gone) continue; box(c, t.x, t.y + 5, S, S, 12, '#8a5a3c'); box(c, t.x, t.y, S, S, 12, CREAM, '#e0c9a0', 2); fit(c, K[t.k], t.x + S / 2, t.y + 51, 44, S - 6); if (!free(t)) box(c, t.x, t.y, S, S + 5, 12, 'rgba(20,24,60,.5)'); } box(c, 12, 470, 366, 72, 16, '#7a4327', '#e9b75a', 4); for (let i = 0; i < 7; i++) { box(c, 20 + i * 50.5, 480, 46, 52, 9, 'rgba(0,0,0,.25)'); } for (const v of vis) spin(c, v.x + S / 2, v.y + S / 2, 0, () => { box(c, -S / 2, -S / 2 + 4, S, S, 12, 'rgba(90,50,30,.5)'); box(c, -S / 2, -S / 2, S, S, 12, CREAM, '#e0c9a0', 2); fit(c, K[v.k], 0, S / 2 - 7, 44, S - 6); }, v.s); bt.draw(c); }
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
    draw(c) { box(c, 0, 0, 390, 620, 18, '#cfdcf2'); const R0 = r, Y0 = y; r *= pops(bite); y -= hop(won, 0, 40) + hop(won - .45, 0, 24); for (const o of O) { if (o.r < r) dot(c, o.x, o.y, o.r + 4, 'rgba(31,122,92,.25)'); pic(c, N[o.k][0], o.x, o.y + o.r, o.r * 2); } const s = shake ? Math.sin(shake * 50) * 4 : 0; dot(c, x + s, y + r * .16, r, '#9fb5de'); dot(c, x + s, y, r, '#fff', '#a9bce0', 2); c.save(); c.translate(x + s, y); c.rotate(a); for (let i = 0; i < 5; i++) dot(c, Math.cos(i * 1.26) * r * .55, Math.sin(i * 1.26) * r * .55, r * .11, '#d5e1f5'); c.restore(); box(c, 95, 16, 200, 16, 8, 'rgba(35,38,74,.35)'); r = R0; y = Y0; bt.draw(c); box(c, 95, 16, 200 * clamp((r - 14) / (GOAL - 14), .04, 1), 16, 8, GREEN); }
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
    draw(c) { const Y = (i) => 540 - i * H + cam, g = (b, i, y) => { box(c, b.x, y, b.w, H - 2, 6, C[i % 5]); c.fillStyle = GOLD; c.fillRect(b.x + b.w / 2 - 5, y, 10, H - 2); c.fillRect(b.x, y + H / 2 - 4, b.w, 6); }; box(c, 0, Y(-1), 390, 200, 0, SNOW); T.forEach((b, i) => { const s = pops(b.q || 0); c.save(); c.translate(b.x + b.w / 2, Y(i) + H - hop(yay, T.length - i, 16)); c.scale(s, 2 - s); c.translate(-b.x - b.w / 2, -Y(i) - H); g(b, i, Y(i)); c.restore(); }); bt.draw(c); if (!end) g(m, T.length, Y(T.length)); if (cut) g(cut, cut.y, Y(cut.y) + cut.v * cut.v * 22); say(c, T.length - 1 + ' з ' + NEED, 195, 40, 32); }
  };
});

// 11. Копай
level('dig', 'Прокопай хід', 'Копай сніг пальцем до кошика.', 'Повний кошик. Копаєш, як справжній кріт.', (G, n) => {
  const S = 6, gw = 65, gh = 104, g = new Uint8Array(gw * gh), B = []; let got = 0, end = false, t = 0, lost = 0, gp = 0; const right = ri(2), NB = Math.min(3, 1 + Math.floor(n / 4)), BWD = Math.round(mix(120, 78, n)), bk = { x: right ? 378 - BWD : 12, w: BWD, y: 548 }, BARS = [];
  for (let j = 24; j < 80; j++) for (let i = 0; i < gw; i++) g[j * gw + i] = 1; for (let b = 0; b < NB; b++) { const side = (NB - 1 - b) % 2 ? !right : right, len = Math.round(mix(34, 50, n)), y = 36 + Math.round((b + .5) * 40 / NB); BARS.push({ gap: side ? (len + gw) / 2 * S : (gw - len) / 2 * S, y: y * S }); for (let i = 0; i < len; i++) for (let j = y; j < y + 3; j++) g[j * gw + (side ? i : gw - 1 - i)] = 2; }
  for (let i = 0; i < 22; i++) B.push({ x: (right ? 50 : 220) + (i % 8) * 17, y: 60 + Math.floor(i / 8) * 20, vx: 0, vy: 0, c: [RED, GOLD, BLUE, PINK][i % 4] });
  let im = null, q = null, dirty = true;
  const solid = (x, y) => { const i = Math.floor(x / S), j = Math.floor(y / S); return i < 0 || i >= gw ? 1 : j < 0 || j >= gh ? 0 : g[j * gw + i]; };
  const dig = (x, y) => { for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) if (i * i + j * j <= 17) { const a = Math.floor(x / S) + i, b = Math.floor(y / S) + j; if (a >= 0 && a < gw && b >= 0 && b < gh && g[b * gw + a] === 1) { g[b * gw + a] = 0; dirty = true; } } }; let lp = null;
  return {
    B, bk, BARS, get got() { return got; },
    down(x, y) { lp = [x, y]; dig(x, y); }, move(x, y) { const n = Math.ceil(Math.hypot(x - lp[0], y - lp[1]) / 8) || 1; for (let i = 1; i <= n; i++) dig(lp[0] + (x - lp[0]) * i / n, lp[1] + (y - lp[1]) * i / n); lp = [x, y]; },
    tick(d) {
      t += d; gp = Math.max(0, gp - d * 4); const h = d / 4;
      for (let s = 0; s < 4; s++) {
        for (const b of B) { if (b.in) continue; b.vy = Math.min(420, b.vy + 700 * h); b.x += b.vx * h; b.y += b.vy * h; let nx = 0, ny = 0; for (let k = 0; k < 12; k++) { const a = k / 12 * PI2; if (solid(b.x + Math.cos(a) * 8, b.y + Math.sin(a) * 8)) { nx -= Math.cos(a); ny -= Math.sin(a); } } const l = Math.hypot(nx, ny); if (l > .1) { nx /= l; ny /= l; b.x += nx * 1.3; b.y += ny * 1.3; const v = b.vx * nx + b.vy * ny; if (v < 0) { b.vx -= 1.15 * v * nx; b.vy -= 1.15 * v * ny; } } b.x = clamp(b.x, 8, 382); if (b.y > bk.y && !b.in) { b.in = 1; if (b.x > bk.x - 4 && b.x < bk.x + bk.w + 4) { got++; gp = 1; } else lost++; } }
        for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) { const p = B[i], o = B[j]; if (p.in || o.in) continue; const dx = o.x - p.x, dy = o.y - p.y, l = Math.hypot(dx, dy) || .01; if (l < 16) { const e = (16 - l) / 2 / l; p.x -= dx * e; p.y -= dy * e; o.x += dx * e; o.y += dy * e; const v = ((o.vx - p.vx) * dx + (o.vy - p.vy) * dy) / l; if (v < 0) { const f = v / l * .55; p.vx += f * dx; p.vy += f * dy; o.vx -= f * dx; o.vy -= f * dy; } } }
      }
      G.goal(got ? `У кошику ${got}, треба 12` : 'Копай сніг пальцем до кошика.'); if (!end && got >= 12) { end = true; G.win(); } else if (!end && lost > 10) { end = true; G.lose('Забагато кульок пробігло повз кошик. Копай ближче до нього.'); }
    },
    draw(c) { if (!im) { im = document.createElement('canvas'); im.width = 390; im.height = 624; q = im.getContext('2d'); } if (dirty) { q.clearRect(0, 0, 390, 624); for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) { const v = g[j * gw + i]; if (!v) continue; q.fillStyle = v === 2 ? '#7a4327' : j && !g[(j - 1) * gw + i] ? '#ffffff' : (i * 7 + j * 13) % 11 ? '#d5e1f5' : '#c3d2ec'; q.fillRect(i * S, j * S, S, S); } dirty = false; } c.drawImage(im, 0, 0, 390, 624); for (const b of B) if (!b.in) ball(c, b.x, b.y, 8, b.c); box(c, bk.x, bk.y, bk.w, 56, [4, 4, 22, 22], '#b8653b', '#7a3b28', 4); c.strokeStyle = '#e0a060'; c.lineWidth = 3; for (let i = 1; i * 18 < bk.w; i++) { c.beginPath(); c.moveTo(bk.x + i * 18, bk.y + 4); c.lineTo(bk.x + i * 18, bk.y + 50); c.stroke(); } say(c, got, bk.x + bk.w / 2, bk.y + 30, 30 * (1 + gp * .45)); }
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
    draw(c) { for (const k of K) { k.f = Math.max(0, (k.f || 0) - .016); const z = k.f * 22; box(c, ox + k.i * S + 1 + z, 40 + k.r * S + 1 + z, S - 4 - z * 2, S - 4 - z * 2, 9, k.f ? '#fff' : k.h > 8 ? '#3f86c8' : k.h > 4 ? '#6fb0dc' : '#a9d8f0', '#e6f6ff', 2); say(c, k.h, ox + k.i * S + S / 2 - 1, 40 + k.r * S + S / 2, 24, INK); } c.strokeStyle = 'rgba(255,143,164,.6)'; c.lineWidth = 2; c.setLineDash([8, 8]); c.beginPath(); c.moveTo(0, 508); c.lineTo(390, 508); c.stroke(); c.setLineDash([]); if (aim) { const dx = aim[0] - aim[2], dy = aim[1] - aim[3], l = Math.hypot(dx, dy); if (dy < -12) for (let i = 1; i < 13; i++) { let X = x + dx / l * i * 34; if (X < 0) X = -X; if (X > 390) X = 780 - X; dot(c, X, F + dy / l * i * 34, 4.5 - i * .2, 'rgba(255,243,214,.85)'); } } for (const b of B) if (!b.dead) ball(c, b.x, b.y, 7, CREAM); bt.draw(c); ball(c, x, F, 12, GOLD); say(c, '×' + (st ? q : n), clamp(x + 34, 30, 360), F, 22, CREAM); }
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
    draw(c) { box(c, ox - 8, oy - 8, N * S + 16, N * S + 16, 14, INK, '#e9b75a', 3); const sq = (x, y, s, f, z = 1) => { x += s * (1 - z) / 2; y += s * (1 - z) / 2; s *= z; box(c, x + 1, y + 1, s - 2, s - 2, s / 6, f); if (f[0] === '#') box(c, x + 4, y + 4, s - 8, s / 5, s / 10, 'rgba(255,255,255,.28)'); }; g.forEach((v, i) => sq(ox + (i % 8) * S, oy + (i >> 3) * S, S, v ? C[v] : 'rgba(255,255,255,.07)', v ? pops(nw[i]) : 1)); fl.forEach(([q, a, k]) => { if (C[k]) sq(ox + (q % 8) * S, oy + (q >> 3) * S, S, C[k], a > .5 ? 1.12 : a * 2.2); }); if (drag && hand[drag.i]) { const [a, b] = cell(), h = hand[drag.i]; if (fits(h.p, a, b)) h.p.forEach(([p, q]) => sq(ox + (a + p) * S, oy + (b + q) * S, S, 'rgba(255,203,87,.45)')); } hand.forEach((h, i) => { if (!h) return; const w = 1 + Math.max(...h.p.map((q) => q[0])), H = 1 + Math.max(...h.p.map((q) => q[1])), on = drag?.i === i, rt = !on && ret?.i === i ? ret : null, s = on ? S : rt ? rt.s : 27, cx = on ? drag.x : rt ? rt.x : 65 + i * 130, cy = on ? drag.y - 74 : rt ? rt.y : 492; h.p.forEach(([p, q]) => sq(cx + (p - w / 2) * s, cy + (q - H / 2) * s, s, C[h.c])); }); bt.draw(c); }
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
    draw(c) { c.save(); c.translate(-Math.max(0, cam), 0); P.forEach((p, i) => { box(c, p.x, Y, p.w, 220, 8, '#75435c'); box(c, p.x - 4, Y - 6, p.w + 8, 20, 10, SNOW); if (i) dot(c, p.x + p.w / 2, Y + 32, 7, GOLD); }); const p = P[at], x = p.x + p.w; if (len) { c.save(); c.translate(x, Y - 5); c.rotate(ang); box(c, 0, -4, len, 8, 4, '#d98a4a'); c.restore(); } pic(c, 'mouse', mx, Y - 3 + my - hop(yay, 0, 26) - hop(yay - .42, 0, 26) - hop(yay - .84, 0, 16) - (st === 3 ? Math.abs(Math.sin(mx / 9)) * 4 : 0), 66); c.restore(); }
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
    draw(c) { const q = Q[i], fire = q[0].includes('олія'); box(c, 25, 24, 340, 350, 22, '#f0a852', '#fff1d0', 7); box(c, 29, 290, 332, 80, [0, 0, 18, 18], '#7a3b28'); spin(c, 110 + (mood < 0 && md < .5 ? Math.sin(md * 45) * 5 : 0), 304 - (mood > 0 ? hop(md, 0, 22) + hop(md - .42, 0, 12) : 0), 0, () => pic(c, WHO[(n * 3 + i) % WHO.length], 0, 0, 132)); box(c, 190, 262, 150, 30, [6, 6, 20, 20], '#3a3f5c');
      if (fire && mood <= 0) for (let k = 0; k < 5; k++) { const h = 50 + Math.sin(t * 8 + k * 2) * 12, x = 210 + k * 27; for (const [m, f] of [[1, '#ff5a2e'], [.55, '#ffe08a']]) { c.fillStyle = f; c.beginPath(); c.moveTo(x, 264 - h * m); c.quadraticCurveTo(x + 18 * m, 250, x, 264); c.quadraticCurveTo(x - 18 * m, 250, x, 264 - h * m); c.fill(); } }
      else if (fire) box(c, 192, 246, 146, 18, 9, '#8f97b8'); else { pic(c, 'pie', 228, 268, 32); pic(c, 'pie', 298, 268, 32); pic(c, 'pie', 263, 246, 32); for (let k = 0; k < 3; k++) { c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 4; c.beginPath(); for (let s = 0; s < 34; s += 4) c.lineTo(235 + k * 30 + Math.sin(s / 7 + t * 3) * 5, 216 - s); c.stroke(); } }
      box(c, 45, 42, 300, 84, 18, CREAM); wrap(c, q[0], 195, 85, 270, 24, INK); for (const k of [0, 1]) { const b = btn(k); box(c, b.x, b.y, b.w, b.h, 18, mood && k === side ? GREEN : INK, '#e9b75a', 3); wrap(c, q[k === side ? 1 : 2], 195, b.y + 43, 300, 22, CREAM); } }
  };
});

// 200 рівнів: спершу кожна механіка по разу, далі перемішані п'ятнадцятки. Складність кожної механіки росте з кожною її появою.
const PLAN = [];
{ let s = 77; const R = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let r = 0; PLAN.length < 200; r++) { const a = LEVELS.map((_, i) => i); if (r) for (;;) { for (let i = 14; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } if (a[0] !== PLAN.at(-1).m) break; } for (const m of a) if (PLAN.length < 200) PLAN.push({ m, n: r }); } }
if (typeof module !== 'undefined') module.exports = { LEVELS, PLAN, PINS, POUR, pinStep, calc, seedRNG };
