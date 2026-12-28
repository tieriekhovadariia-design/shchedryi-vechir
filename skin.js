// Скло й золото: спільний вигляд 15 міні-ігор. Деталі зрендерено в Blender (resursy/ihrashky), усі лежать в одній картинці kit.webp.
// Ігри в levels.js рахують правила самі, а звідси беруть лише малюнки.
const SK = (() => {
  const R = {"frame":[0,0,480,480],"ball0":[484,0,220,220],"ball1":[708,0,220,220],"ball2":[0,484,220,220],"ball3":[224,484,220,220],"ball4":[448,484,220,220],"ball5":[672,484,220,220],"plate0":[0,708,480,192],"plate1":[484,708,480,192],"plate2":[0,904,480,192],"tile":[484,904,176,176],"bowl":[664,904,360,170],"ice0":[0,1100,160,160],"ice1":[164,1100,160,160],"ice2":[328,1100,160,160],"block0":[492,1100,140,140],"block1":[636,1100,140,140],"block2":[780,1100,140,140],"block3":[0,1264,140,140],"block4":[144,1264,140,140],"block5":[288,1264,140,140],"ribbon":[432,1264,112,112],"gift0":[0,1408,480,112],"gift1":[484,1408,480,112],"gift2":[0,1524,480,112],"gift3":[484,1524,480,112],"gift4":[0,1640,480,112],"sled0":[484,1640,256,112],"sled1":[744,1640,256,112],"sled2":[0,1756,256,112],"sled3":[260,1756,256,112],"sled4":[520,1756,256,112],"pin":[0,1872,640,92]}, FB = { ball: ['#7c4fd6', '#2f86d6', '#1f9f78', '#f4b52a', '#d3202f', '#ee7d98'], ice: ['#cdeafb', '#8cc6f2', '#4a8fdc'], plate: ['#2b66c9', '#c9303a', '#f0b02c'], gift: ['#d3202f', '#2f86d6', '#1f9f78', '#f4b52a', '#7c4fd6'] }; FB.block = FB.ball; FB.sled = FB.gift;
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
