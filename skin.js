// Скло й золото: спільний вигляд 17 міні-ігор. Деталі зрендерено в Blender (resursy/ihrashky), усі лежать в одній картинці kit.webp.
// Ігри в levels.js рахують правила самі, а звідси беруть лише малюнки.
const SK = (() => {
  const R = {"frame":[0,0,480,480],"ball0":[484,0,220,220],"ball1":[708,0,220,220],"ball2":[0,484,220,220],"ball3":[224,484,220,220],"ball4":[448,484,220,220],"ball5":[672,484,220,220],"plate0":[0,708,480,192],"plate1":[484,708,480,192],"plate2":[0,904,480,192],"tile":[484,904,176,176],"bowl":[664,904,360,170],"ice0":[0,1100,160,160],"ice1":[164,1100,160,160],"ice2":[328,1100,160,160],"block0":[492,1100,140,140],"block1":[636,1100,140,140],"block2":[780,1100,140,140],"block3":[0,1264,140,140],"block4":[144,1264,140,140],"block5":[288,1264,140,140],"ribbon":[432,1264,112,112],"gift0":[0,1408,480,112],"gift1":[484,1408,480,112],"gift2":[0,1524,480,112],"gift3":[484,1524,480,112],"gift4":[0,1640,480,112],"sled0":[484,1640,256,112],"sled1":[744,1640,256,112],"sled2":[0,1756,256,112],"sled3":[260,1756,256,112],"sled4":[520,1756,256,112],"pin":[0,1872,640,92],"ball6":[0,1968,220,220],"ball7":[224,1968,220,220]}, FB = { ball: ['#7c4fd6', '#2f86d6', '#1f9f78', '#f4b52a', '#d3202f', '#ee7d98', '#ef7d22', '#22b5b0'], ice: ['#cdeafb', '#8cc6f2', '#4a8fdc'], plate: ['#2b66c9', '#c9303a', '#f0b02c'], gift: ['#d3202f', '#2f86d6', '#1f9f78', '#f4b52a', '#7c4fd6'] }; FB.block = FB.ball; FB.sled = FB.gift;
  let im = null; if (typeof Image !== 'undefined') { im = new Image(); const src = 'kit.webp'; im.src = src; }
  const ready = () => im?.complete && im.naturalWidth;
  // малюнок за назвою; доки картинка не завантажилась, проста кольорова форма, щоб гра не була порожня
  const put = (c, n, x, y, w, h) => { const r = R[n]; if (ready()) c.drawImage(im, ...r, x, y, w, h); else if (n !== 'frame') { const [, k, i] = n.match(/([a-z]+)(\d?)/); box(c, x, y, w, h, k === 'ball' ? w / 2 : 8, FB[k]?.[+i] || (k === 'tile' ? CREAM : GOLD)); } };
  const part = (c, n, sx, sy, sw, sh, x, y, w, h) => { const r = R[n]; c.drawImage(im, r[0] + sx, r[1] + sy, sw, sh, x, y, w, h); };
  const sh = (c, b = 8, y = 4, a = .35) => { const k = c.getTransform?.().a || 1; c.shadowColor = `rgba(5,12,40,${a})`; c.shadowBlur = b * k; c.shadowOffsetY = y * k; }, no = (c) => { c.shadowColor = 'transparent'; c.shadowBlur = c.shadowOffsetY = 0; };
  const grad = (c, y, h, a, b) => { const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
  // золота рамка: кути не тягнуться
  const frame = (c, x, y, w, h, k = .42, top = '#10245a', low = '#0b1a44') => {
    if (top) box(c, x, y, w, h, 38 * k, grad(c, y, h, top, low)); if (!ready()) return box(c, x, y, w, h, 38 * k, null, GOLD, 5);
    const q = 96, d = q * k, o = 33 * k, X = x - o, Y = y - o, W = w + 2 * o, H = h + 2 * o, z = 480 - q, m = 480 - 2 * q;
    for (const [sx, sy, dx, dy] of [[0, 0, X, Y], [z, 0, X + W - d, Y], [0, z, X, Y + H - d], [z, z, X + W - d, Y + H - d]]) part(c, 'frame', sx, sy, q, q, dx, dy, d, d);
    for (const [sy, dy] of [[0, Y], [z, Y + H - d]]) part(c, 'frame', q, sy, m, q, X + d - .5, dy, W - 2 * d + 1, d); for (const [sx, dx] of [[0, X], [z, X + W - d]]) part(c, 'frame', sx, q, q, m, dx, Y + d - .5, d, H - 2 * d + 1);
  };
  // плашка будь-якої ширини: краї цілі, середина тягнеться
  const wide = (c, n, x, y, w, h, cut = 60) => { if (!ready()) return put(c, n, x, y, w, h); const [, , W, H] = R[n], k = h / H, e = Math.min(cut, w / 2 / k); part(c, n, 0, 0, e, H, x, y, e * k, h); if (w > 2 * e * k) part(c, n, e, 0, W - 2 * e, H, x + e * k - .5, y, w - 2 * e * k + 1, h); part(c, n, W - e, 0, e, H, x + w - e * k, y, e * k, h); };
  // снігова шапка
  const snow = (c, x, y, w, h = 13) => { const n = Math.max(3, Math.round(w / 26)), s = w / n, T = Array.from({ length: n + 1 }, (_, i) => Math.sin(i * 2.3 + w) * .22 + .85); c.fillStyle = grad(c, y - h, 2 * h, '#fff', '#bcd0f3'); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x, y - h * .9, x + s * .5, y - h * T[0]); for (let i = 1; i < n; i++) c.quadraticCurveTo(x + i * s, y - h * (T[i] + .25), x + (i + .5) * s, y - h * T[i]); c.quadraticCurveTo(x + w, y - h * .9, x + w, y); for (let i = n; i > 0; i--) { const d = h * (.35 + .5 * Math.abs(Math.sin(i * 1.7 + w))); c.bezierCurveTo(x + (i - .1) * s, y + d, x + (i - .9) * s, y + d, x + (i - 1) * s, y); } c.fill(); };
  const ground = (c, y) => { c.fillStyle = grad(c, y, 110, '#ffffff', '#a9c0ec'); c.beginPath(); c.moveTo(0, y + 5); c.quadraticCurveTo(195, y - 9, 390, y + 6); c.lineTo(390, 1200); c.lineTo(0, 1200); c.fill(); };
  const gem = (c, x, y, r, k, a = 0) => { if (!a && r > 14) sh(c, r * .28, r * .14); c.save(); c.translate(x, y); if (a) c.rotate(a); put(c, 'ball' + k, -r * 1.06, -r * 1.06, r * 2.12, r * 2.12); c.restore(); no(c); };
  // дрібна скляна кулька без розпису
  const bead = (c, x, y, r, col, deep) => { const g = c.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.28, col); g.addColorStop(1, deep); dot(c, x, y, r, g); };
  // золотий прут уздовж лінії
  const rod = (c, w, f) => { c.lineCap = c.lineJoin = 'round'; for (const [k, col] of [[1, '#8a5a12'], [.74, '#e0a02c'], [.26, '#fff0b8']]) { c.strokeStyle = col; c.lineWidth = w * k; c.beginPath(); f(k < .5 ? -w * .16 : 0); c.stroke(); } };
  // число на скляній пігулці
  const tag = (c, t, x, y, col, deep, s = 24, w = 62) => { const h = s * 1.3; box(c, x - w / 2, y - h / 2, w, h, h / 2, grad(c, y - h / 2, h, col, deep), 'rgba(255,226,160,.95)', 2); box(c, x - w / 2 + 7, y - h / 2 + 3, w - 14, h * .26, h * .13, 'rgba(255,255,255,.25)'); say(c, t, x, y + 1, s, '#fff'); };
  const bar = (c, q, col = '#1f9f78', deep = '#0f6a4e') => { box(c, 93, 14, 204, 20, 10, 'rgba(9,20,60,.65)', '#e0a93c', 2.5); if (q > .02) { box(c, 96, 17, 198 * clamp(q, .06, 1), 14, 7, grad(c, 17, 14, col, deep)); box(c, 101, 19, Math.max(0, 198 * clamp(q, .06, 1) - 10), 3, 1.5, 'rgba(255,255,255,.4)'); } };
  const dash = (c, f, col = 'rgba(255,214,120,.8)', w = 3) => { c.setLineDash([1, 9]); c.lineCap = 'round'; c.strokeStyle = col; c.lineWidth = w; c.beginPath(); f(); c.stroke(); c.setLineDash([]); };
  const flame = (c, x, y, f, t, q = 0) => { for (const [m, a, b] of [[1, '#ffb13d', '#e8501f'], [.62, '#fff1a8', '#ffb02e']]) { const o = Math.sin(t * 5 + q) * 4 * m; c.fillStyle = grad(c, y - f * m, f * m, a, b); c.beginPath(); c.moveTo(x + o, y - f * m); c.bezierCurveTo(x + 20 * m, y - f * m * .5, x + 18 * m, y, x, y); c.bezierCurveTo(x - 18 * m, y, x - 20 * m, y - f * m * .5, x + o, y - f * m); c.fill(); } };
  return { put, part, sh, no, grad, frame, wide, snow, ground, gem, bead, rod, tag, bar, dash, flame };
})();

// «Налий узвар»: посуд, напій і фрукти. s = { g, pos, up, fx, no, yay, sel }
const UZ = (() => {
  const U = 36, LAY = 44, TILT = .156, COL = ['#d81f33', '#ffb02e', '#35b878', '#8a4fd8', '#3486e6', '#f4709a', '#b9743a'], DEEP = ['#6d0718', '#b25c05', '#0c573c', '#35157a', '#0d3a88', '#9c2453', '#54260c'], LITE = ['#ff7a7a', '#ffe08a', '#96efbf', '#c9a2ff', '#93cbff', '#ffc0d2', '#eab27a'];
  // карафка: base відстань від полички до дна, rim верх, lip радіус горла, top місце корка, P внутрішній контур (висота, радіус) в одиницях U
  const v = { base: .14, rim: 5.86, lip: .6, top: 6.3, P: [[0, .95], [.5, 1.01], [3.2, 1.01], [3.95, .95], [4.5, .74], [4.95, .48], [5.3, .4], [5.86, .5]] };
  const rad = (v, y) => { const P = v.P; if (y <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (y <= P[i][0]) { const [a, b] = P[i - 1], [d, e] = P[i], q = (y - a) / (d - a); return b + (e - b) * q * q * (3 - 2 * q); } return P.at(-1)[1]; };
  v.path = (c) => { c.beginPath(); for (let y = 0; y <= v.rim; y += .12) c.lineTo(rad(v, y) * U, -y * U); for (let y = v.rim; y >= 0; y -= .12) c.lineTo(-rad(v, y) * U, -y * U); const r = v.P[0][1] * U; c.quadraticCurveTo(0, r * TILT * 2, r, 0); };
  const R = {"Bb":[0,0,270,740],"Bf":[274,0,270,740],"tB":[548,0,270,200],"f0":[548,204,130,130],"f1":[692,204,130,130],"f2":[548,338,130,130],"f3":[692,338,130,130],"f4":[548,472,130,130],"f5":[692,472,130,130],"f6":[548,606,130,130]}; let im = null; if (typeof Image !== 'undefined') { im = new Image(); const src = 'uzvar.webp'; im.src = src; }
  const put = (c, n, x, y, w, h) => { if (im?.complete && im.naturalWidth) c.drawImage(im, ...R[n], x, y, w, h); };
  const memo = new WeakMap();
  // напій: шари згори донизу, кожен нижчий накриває верхній своєю опуклою межею
  const drink = (c, v, L, t, k, id) => {
    c.save(); v.path(c); c.clip(); c.transform(1, k, 0, 1, 0, 0); let y = 0; const S = L.map(([q, h]) => { const o = { q, h, b: y, y: y + h }; y += h; return o; }).filter((o) => o.h > .5);
    for (let j = S.length - 1; j >= 0; j--) {
      const { q, h, y: T, b } = S[j], r = rad(v, T / U) * U, e = r * TILT, w = rad(v, (T + b) / 2 / U) * U, up = S[j + 1], g = c.createLinearGradient(-w, 0, w, 0);
      g.addColorStop(0, DEEP[q]); g.addColorStop(.2, COL[q]); g.addColorStop(.42, LITE[q]); g.addColorStop(.62, COL[q]); g.addColorStop(1, DEEP[q]);
      const under = () => { c.beginPath(); c.moveTo(-60, -T); c.lineTo(-r, -T); c.quadraticCurveTo(0, -T + 2 * e, r, -T); c.lineTo(60, -T); c.lineTo(60, 60); c.lineTo(-60, 60); };
      if (!up) { c.beginPath(); c.ellipse(0, -T, r + 1, e, 0, Math.PI, PI2); c.lineTo(60, -T); c.lineTo(60, 60); c.lineTo(-60, 60); c.lineTo(-60, -T); } else if (up.q !== q) under(); else { c.beginPath(); c.rect(-60, -T, 120, T + 60); }
      if (!up || up.q !== q) { c.fillStyle = g; c.fill(); }
      const low = c.createLinearGradient(0, -T, 0, -b + 6); low.addColorStop(0, 'rgba(255,255,255,.10)'); low.addColorStop(.5, 'rgba(255,255,255,0)'); low.addColorStop(1, 'rgba(10,0,30,.20)'); if (!j || S[j - 1].q !== q) { c.fillStyle = low; c.fillRect(-60, -T + e, 120, h); }
      if (!up) { const s = c.createLinearGradient(0, -T - e, 0, -T + e); s.addColorStop(0, COL[q]); s.addColorStop(1, LITE[q]); c.beginPath(); c.ellipse(0, -T, r, e, 0, 0, PI2); c.fillStyle = s; c.fill(); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.2; c.stroke(); }
      else if (up.q !== q) { c.beginPath(); c.moveTo(-r, -T); c.quadraticCurveTo(0, -T + 2 * e, r, -T); c.strokeStyle = 'rgba(255,255,255,.38)'; c.lineWidth = 1.4; c.stroke(); }
    }
    for (let j = 0; j < S.length; j++) { const { q, h, y: T, b } = S[j], a = clamp((h - 12) / 26, 0, 1), m = -(T + b) / 2 + 6, w = rad(v, (T + b) / 2 / U), f = (j * 7 + id * 3 + q) % 2 ? 1 : -1, bob = CALM ? 0 : Math.sin(t * 1.3 + j * 2 + id) * 1.1; if (!a) continue;
      for (const [x, yy, s, al] of [[f * 21 * w, 8, 21, .7], [-f * 7 * w, 0, 36, 1]]) { c.save(); c.globalAlpha = a * al; c.translate(x, m + yy + bob); c.rotate(f * .22 + Math.sin(t * .7 + j + id) * (CALM ? 0 : .05)); put(c, 'f' + q, -s / 2, -s / 2, s, s); c.restore(); } }
    c.restore();
  };
  // бульбашки малюються щокадру поверх готової картинки
  const fizz = (c, a, t, id) => { c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); a.forEach((_, j) => { for (let i = 0; i < 3; i++) { const u = CALM ? (i + .5) / 3 : (t * .22 + i * .37 + j * .21 + id * .13) % 1, r = (1.1 + i % 2 * .7) * Math.sin(u * Math.PI), x = (i - 1) * 13 + Math.sin(t + i) * 2, y = -(j + u) * LAY + 4; c.moveTo(x + r, y); c.arc(x, y, r, 0, PI2); } }); c.fill(); };
  const shelf = (c, y) => { c.fillStyle = 'rgba(5,12,40,.28)'; c.beginPath(); c.ellipse(195, y + 24, 176, 7, 0, 0, PI2); c.fill(); box(c, 10, y - 3, 370, 19, 9, SK.grad(c, y - 3, 19, '#4d74d6', '#132a6e')); box(c, 18, y + 7, 354, 3, 1.5, 'rgba(255,255,255,.22)'); SK.rod(c, 5, (o) => { c.moveTo(14, y + 16 + o); c.lineTo(376, y + 16 + o); }); SK.snow(c, 8, y + 2, 374, 9); };
  // Непорушна карафка чи поличка малюється один раз на окреме полотно. Щокадру оновлюється лише одна карафка, тому фрукти гойдаються, а телефон не гріється.
  const shot = (o, key, k, x, y, w, h, f, fresh) => { if (o.key !== key || fresh) { o.v ||= document.createElement('canvas'); const W = Math.ceil(w * k), H = Math.ceil(h * k), q = o.v.getContext('2d'); if (o.v.width !== W || o.v.height !== H) { o.v.width = W; o.v.height = H; } else { q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, W, H); } q.setTransform(k, 0, 0, k, -x * k, -y * k); f(q); o.key = key; } return o.v; };
  // куди й наскільки нахилити: карафка лягає в бік, де більше місця, і лише так, щоб дно не зайшло за край екрана
  const lean = (bx, x, z) => { const d = bx < 194 ? -1 : bx > 196 || bx > x ? 1 : -1, room = d < 0 ? 390 - bx : bx; let A = 1.16; while (A > .6 && (216 * Math.sin(A) + 61 * Math.cos(A)) * z > room - 3) A -= .02; return [d, A]; };
  const draw = (c, s) => {
    const { g, pos, up, fx, no, yay, sel } = s, t = performance.now() / 1000, cols = Math.ceil(g.length / 2), z = Math.min(1, 390 / cols * .88 / 76), full = (a) => a.length === 4 && a.every((k) => k === a[0]); let M = memo.get(g); if (!M) memo.set(g, M = { d: g.map(() => 0), w: g.map(() => 0), o: g.map(() => ({})), sh: {}, n: 0, t }); const dt = Math.min(.05, t - M.t); M.t = t;
    const fy = (i) => pos(i).y + 236, ord = g.map((_, i) => i), K = c.getTransform().a; M.n++; { const y = fy(0) - 12, h = fy(g.length - 1) + 36 - y; c.drawImage(shot(M.sh, 's' + K, K, 0, y, 390, h, (q) => { shelf(q, fy(0)); shelf(q, fy(g.length - 1)); }), 0, y, 390, h); } if (fx) ord.push(ord.splice(ord.indexOf(fx.a), 1)[0]);
    if (sel >= 0) { const x = pos(sel).x + pos(sel).w / 2, y = fy(sel) - up[sel].y, h = c.createRadialGradient(x, y - 110 * z, 20, x, y - 110 * z, 130 * z); h.addColorStop(0, 'rgba(255,214,120,.5)'); h.addColorStop(1, 'rgba(255,214,120,0)'); c.fillStyle = h; c.fillRect(x - 130, y - 250, 260, 280); }
    for (const i of ord) {
      const a = g[i], p = pos(i), L = a.map((k) => [k, LAY]); let x = p.x + p.w / 2 + (no ? Math.sin(no * 60) * 3 : 0), y = fy(i) - up[i].y - (a.length ? hop(yay, i, 22) : 0), rot = 0, jet = null;
      const H = v.rim + v.base;
      if (fx && i === fx.b) { const q = clamp((fx.t - .3) / .5, 0, 1); for (let k = 0; k < fx.n; k++) L[L.length - 1 - k][1] = LAY * q; if (fx.t > .27 && fx.t < .84) jet = L.reduce((n, l) => n + l[1], 0); M.w[i] = 1; } else M.w[i] = Math.max(0, M.w[i] - dt * 1.4);
      if (fx && i === fx.a) { const bx = pos(fx.b).x + pos(fx.b).w / 2, m = Math.sin(Math.PI * clamp(fx.t, 0, 1)) ** .6, [d, A] = lean(bx, x, z), q = clamp((fx.t - .3) / .5, 0, 1); for (let k = 0; k < fx.n; k++) L.push([fx.k, LAY * (1 - q)]); rot = d * A * m; const lx = d * v.lip * U * z, ly = -H * U * z, C = Math.cos(d * A), Z = Math.sin(d * A), by = fy(fx.b) - H * U * z - 20; x += (bx - (lx * C - ly * Z) - x) * m; y += (by - (lx * Z + ly * C) - y) * m; }
      const low = L.find((l) => l[1] > 6); if (!rot && low) { c.globalAlpha = .4; c.fillStyle = COL[low[0]]; c.beginPath(); c.ellipse(x, fy(i) + 2, 40 * z, 5, 0, 0, PI2); c.fill(); c.globalAlpha = 1; }
      c.save(); c.translate(x, y); c.rotate(rot); c.scale(z, z); c.translate(0, -v.base * U); const T = -(2.45 + 3.7) * U, bk = (c) => { c.globalAlpha = .6; put(c, 'Bb', -1.35 * U, T, 2.7 * U, 7.4 * U); c.globalAlpha = 1; };
      const still = !rot && jet === null && M.w[i] === 0 && ready(), body = (c) => { v.path(c); c.fillStyle = 'rgba(12,26,80,.38)'; c.fill(); bk(c); drink(c, v, L, t, rot ? clamp(-Math.tan(rot), -.85, .85) : CALM ? 0 : Math.sin(t * 13) * .1 * M.w[i], i); };
      if (still) { c.drawImage(shot(M.o[i], a.join() + '|' + K * z, K * z, -1.35 * U, T, 2.7 * U, 7.4 * U, (q) => { body(q); put(q, 'Bf', -1.35 * U, T, 2.7 * U, 7.4 * U); }, !CALM && M.n % (g.length * 2) === i * 2), -1.35 * U, T, 2.7 * U, 7.4 * U); fizz(c, a, t, i); } else body(c);
      if (jet !== null) { const k = fx.k, y0 = -(v.rim * U + 20 / z), y1 = -jet + 3, q = clamp((fx.t - .27) / .08, 0, 1), r0 = clamp((fx.t - .76) / .08, 0, 1), ya = y0 + (y1 - y0) * r0, yb = y0 + (y1 - y0) * q, w = c.createLinearGradient(-5, 0, 5, 0); w.addColorStop(0, DEEP[k]); w.addColorStop(.35, LITE[k]); w.addColorStop(.6, COL[k]); w.addColorStop(1, DEEP[k]); c.fillStyle = w; c.beginPath(); c.moveTo(-5, ya); c.quadraticCurveTo(-3, (ya + yb) / 2, -3.4, yb); c.lineTo(3.4, yb); c.quadraticCurveTo(3, (ya + yb) / 2, 5, ya); c.closePath(); c.fill(); if (q === 1 && !r0 && !CALM) for (let n = 0; n < 5; n++) { const u = (t * 3.2 + n * .2) % 1, sx = (n - 2) * 5 * (.4 + u); dot(c, sx, y1 - Math.sin(u * Math.PI) * (9 + n % 3 * 4), 1.8 * (1 - u) + .5, LITE[k]); } }
      if (!still) put(c, 'Bf', -1.35 * U, T, 2.7 * U, 7.4 * U);
      M.d[i] = full(a) && !(fx && i === fx.b) ? CALM ? 1 : Math.min(1, M.d[i] + dt * 2.6) : 0; const e = M.d[i]; if (e) { const o = 1 - (1 - e) ** 3, b = e > .7 ? Math.sin((e - .7) / .3 * Math.PI) * 3 : 0; c.globalAlpha = Math.min(1, e * 3); put(c, 'tB', -1.35 * U, -v.top * U - U - (1 - o) * 46 - b, 2.7 * U, 2 * U); c.globalAlpha = 1; }
      c.restore();
    }
  };
  const ready = () => im?.complete && im.naturalWidth;
  return { draw };
})();
