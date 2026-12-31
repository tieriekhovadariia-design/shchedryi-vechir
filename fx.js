// Рух: сніг, снігова завіса, перехід убік, картки з колоди, зірки. Хто вимкнув анімації в телефоні, бачить спокійну версію.
const Fx = {
  mq: matchMedia('(prefers-reduced-motion:reduce)'), get still() { return this.mq.matches; },
  a(el, f, ms = 300, o = {}) { if (!el || (this.still && o.iterations !== Infinity)) ms = 1; if (!el || (this.still && o.iterations === Infinity)) return Promise.resolve(); return el.animate(f, { duration: ms, easing: 'ease-out', ...o }).finished.catch(() => {}); },
  wait: (ms) => new Promise((r) => setTimeout(r, ms)),
  canvas(host, css) { const v = document.createElement('canvas'), d = Math.min(2, devicePixelRatio || 1); v.className = 'fx'; v.style.cssText = css; v.setAttribute('aria-hidden', 'true'); host.append(v); const fit = () => { v.width = v.clientWidth * d; v.height = v.clientHeight * d; }; fit(); return { v, c: v.getContext('2d'), d, fit, get w() { return v.width / d; }, get h() { return v.height / d; } }; },

  // Сніг не вмикається одразу: перші сніжинки народжуються над екраном і опускаються. hand: рука, яка їх штовхає (live.js).
  snow(host, col = '#ffffff', hand) {
    if (this.still) return; const K = this.canvas(host, 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:4'), n = Math.min(130, Math.round(K.w * K.h / 5200)), L = [];
    for (let i = 0; i < n; i++) { const z = Math.random(); L.push({ x: Math.random(), y: -20 - Math.random() * K.h * 1.25, r: 1 + z * z * 3.4, v: 22 + z * 42, a: .35 + z * .6, p: Math.random() * 7, s: 6 + Math.random() * 16, vx: 0, vy: 0 }); }
    L.sort((a, b) => a.r - b.r); let t0 = 0, t = 0; const ro = new ResizeObserver(() => K.fit()); ro.observe(K.v);
    const step = (now) => { if (!K.v.isConnected) return ro.disconnect(); const dt = Math.min(.05, (now - t0) / 1000 || 0); t0 = now; t += dt; const { c, w, h } = K; c.setTransform(K.d, 0, 0, K.d, 0, 0); c.clearRect(0, 0, w, h); c.fillStyle = col; hand?.d(c, dt); for (const f of L) { if (hand && f.y > -6) { hand.f(f, f.x * w + Math.sin(t * .7 + f.p) * f.s, f.y, dt); f.x += f.vx * dt / w; if (f.x < -.05) f.x += 1.1; if (f.x > 1.05) f.x -= 1.1; } f.y += (f.v + f.vy) * dt; if (f.y > h + 8) { f.y = -8 - Math.random() * 40; f.x = Math.random(); f.vx = f.vy = 0; } if (f.y < -6) continue; c.globalAlpha = f.a; c.beginPath(); c.arc(f.x * w + Math.sin(t * .7 + f.p) * f.s, f.y, f.r, 0, 7); c.fill(); } requestAnimationFrame(step); }; requestAnimationFrame(step);
  },

  // Дим з комина: багато прозорих клубків накладаються, ростуть, сповільнюються і вітер зносить їх убік. x, y: верх комина у відсотках від хати
  puff: {},
  smoke(house, x, y) {
    if (this.still) return; const W = house.clientWidth, top = house.closest('#home').getBoundingClientRect().top, up = Math.min(W * .95, house.getBoundingClientRect().top - top + W * 1.63 * y / 100), wd = W * 1.1, S = Math.min(W, up * 1.25); let v = null;
    // хата змінила розмір (поворот телефона, інше вікно): дим починається заново на новому місці
    const ro = new ResizeObserver(() => { if (!house.isConnected) return ro.disconnect(); if (Math.abs(house.clientWidth - W) < 1) return; ro.disconnect(); v?.remove(); this.smoke(house, x, y); }); ro.observe(house); if (up < 24) return;
    const day = document.body.classList.contains('day'), rgb = day ? '172,184,216' : '226,234,250', puff = this.puff[rgb] ||= [0, 1, 2].map(() => { const v = document.createElement('canvas'), c = v.getContext('2d'); v.width = v.height = 96; for (let i = 0; i < 26; i++) { const a = Math.random() * 7, q = Math.sqrt(Math.random()) * 27, r = 9 + Math.random() * 15, X = 48 + Math.cos(a) * q, Y = 48 + Math.sin(a) * q, g = c.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, `rgba(${rgb},${day ? .13 : .2})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(0, 0, 96, 96); } return v; });
    const K = this.canvas(house, `position:absolute;left:${W * x / 100 - W * .2}px;top:${W * 1.63 * y / 100 - up}px;width:${wd}px;height:${up + 4}px;pointer-events:none;z-index:1`), L = []; v = K.v; let t0 = 0, t = Math.random() * 9, born = 0;
    const step = (now) => { if (!K.v.isConnected) return; const dt = Math.min(.05, (now - t0) / 1000 || 0); t0 = now; t += dt; born += dt; if (born > .13) { born = 0; L.push({ a: 0, l: 5.2 + Math.random() * 1.6, s: Math.random() * 7, k: L.length % 3, w: .8 + Math.random() * .4, r: Math.random() * 7, g: .85 + Math.random() * .35 }); }
      const { c } = K; c.setTransform(K.d, 0, 0, K.d, 0, 0); c.clearRect(0, 0, wd, up + 4); const wind = .5 + .16 * Math.sin(t * .23) + .08 * Math.sin(t * .61);
      for (let i = L.length; i--;) { const p = L[i]; p.a += dt; const q = p.a / p.l; if (q >= 1) { L.splice(i, 1); continue; } const h = 1 - (1 - q) ** 1.5, r = S * (.034 + .15 * h * p.g), X = W * .2 + S * wind * p.w * q ** 1.7 + Math.sin(p.s + t * .5 + h * 5) * S * .035 * h, Y = up - h * (up - S * .16) * .96; c.globalAlpha = Math.min(1, q * 9) * (1 - q) ** 1.35 * .8; c.translate(X, Y); c.rotate(p.r + q * .9 * (p.k - 1)); c.drawImage(puff[p.k], -r * 1.5, -r * 1.5, r * 3, r * 3); c.setTransform(K.d, 0, 0, K.d, 0, 0); } c.globalAlpha = 1; requestAnimationFrame(step); }; requestAnimationFrame(step);
  },

  // Снігова завіса: опускається, під нею міняється сцена, і сніг сходить далі донизу.
  cur: null,
  curtain(mid) {
    if (this.still) return mid(); if (this.cur) { if (this.cur.mid) this.cur.mid = mid; else mid(); return; }
    const K = this.canvas(document.body, 'position:fixed;inset:0;width:100%;height:100%;z-index:40'), S = this.cur = { mid }, T = 520, G = 110, t0 = performance.now(), B = Array.from({ length: 46 }, () => [Math.random(), Math.random() * 90, 2 + Math.random() * 5, Math.random()]);
    const ease = (q) => q < .5 ? 2 * q * q : 1 - (2 - 2 * q) ** 2 / 2, edge = (y, w, s) => Array.from({ length: 25 }, (_, i) => [i / 24 * w, y + Math.sin(i * .9 + s) * 13 + Math.sin(i * .37 + s * 2) * 17]);
    const draw = (now) => { if (!K.v.isConnected) return; const q = now - t0, { c, w, h } = K, H = h + 150, y2 = -75 + ease(Math.min(1, q / T)) * H, y1 = -75 + ease(Math.max(0, Math.min(1, (q - T - G) / T))) * H; c.setTransform(K.d, 0, 0, K.d, 0, 0); c.clearRect(0, 0, w, h); const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#d5e1f5'); g.addColorStop(1, '#8fa9d8'); c.fillStyle = g; c.beginPath(); edge(y1, w, 1).forEach((p) => c.lineTo(...p)); edge(y2, w, 4).reverse().forEach((p) => c.lineTo(...p)); c.closePath(); if (y2 - y1 > 4) { c.fill(); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 5; c.beginPath(); edge(y2 - 3, w, 4).forEach((p) => c.lineTo(...p)); c.stroke(); } c.fillStyle = '#fff'; for (const [x, o, r, a] of B) { c.globalAlpha = .4 + a * .6; c.beginPath(); c.arc(x * w, (q < T + G ? y2 + o : y1 - o), r, 0, 7); c.fill(); } c.globalAlpha = 1; requestAnimationFrame(draw); };
    requestAnimationFrame(draw); setTimeout(() => { const m = S.mid; S.mid = null; m(); }, T + G / 2); setTimeout(() => { K.v.remove(); if (this.cur === S) this.cur = null; }, T * 2 + G + 30);
  },

  // Сторінка їде вбік: dir 1 уперед, -1 назад. deal: відкрився розділ, тож сторінка міняється тихо, а картки роздаються.
  // Роздача лише після дотику людини: «назад» у браузері веде до готових карток
  slide(V, render, dir, deal) {
    const w = this.win; this.win = null; document.querySelectorAll('.ghost,.portal').forEach((x) => x.remove()); V.getAnimations().forEach((x) => x.cancel()); if (this.still || !dir || !V.firstChild) return render(); if (w && w.a.isConnected && performance.now() - w.t < 600) return this.enter(V, render, w.a);
    const r = V.getBoundingClientRect(), g = document.createElement('div'), i = document.createElement('div'), y = V.scrollTop; g.className = 'ghost'; g.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`; i.style.cssText = `height:100%;transform:translateY(${-y}px)`; i.className = V.className; i.append(...V.childNodes); g.append(i); g.inert = true; document.body.append(g); V.scrollTop = 0; render();
    if (deal && performance.now() - this.hit < 700) { this.a(g, [{ opacity: 1 }, { opacity: 0 }], 180, { fill: 'forwards' }).then(() => g.remove()); return this.deal(V); }
    const o = { easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'forwards' }; this.a(g, [{ transform: 'none', opacity: 1 }, { transform: `translateX(${-dir * 100}%)`, opacity: .4 }], 340, o).then(() => g.remove()); [...V.children].forEach((x) => this.a(x, [{ transform: `translateX(${dir * 100}%)` }, { transform: 'none' }], 340, { easing: o.easing }));
  },

  // Пружина як крива linear(): браузер рахує її сам
  spring(k = 180, c = 18) { const w = Math.sqrt(k), z = Math.min(.999, c / (2 * w)), d = w * Math.sqrt(1 - z * z), T = Math.min(1.6, 7 / (z * w)), e = `linear(${Array.from({ length: 41 }, (_, i) => i > 39 ? 1 : +(1 - Math.exp(-z * w * T * i / 40) * (Math.cos(d * T * i / 40) + z * w / d * Math.sin(d * T * i / 40))).toFixed(4)).join()})`; return CSS.supports('animation-timing-function', e) ? { duration: T * 1000, easing: e } : { duration: 340, easing: 'cubic-bezier(.3,1.3,.5,1)' }; },

  // Роздача з колоди: картки лежать стосиком і розходяться на місця. Смуги на телефоні зʼїжджають униз із-під верхньої. Широка картка просто проступає
  deal(V) {
    const G = V.querySelector('.grid') || V.closest('.grid'); if (!G) return; const T = [...G.querySelectorAll('.tile:not(.wide)')], R = T.map((x) => x.getBoundingClientRect()), n = T.length, col = n > 1 && R.every((q) => Math.abs(q.left - R[0].left) < 2), L = Math.min(...R.map((q) => q.left)), W = Math.max(...R.map((q) => q.right)), U = R[0].top, D = Math.min(innerHeight, Math.max(...R.map((q) => q.bottom)));
    this.a(G, [{ opacity: 0 }, { opacity: 1 }], 140); T.forEach((x, i) => { const q = R[i], s = col ? this.spring(170, 24) : this.spring(170, 19); this.a(x, col ? [{ transform: `translateY(${U - q.top + i * 3}px) rotate(${i % 2 ? 1.3 : -1.3}deg)` }, { transform: 'none' }] : [{ transform: `translate(${(L + W - q.left - q.right) / 2}px,${(U + D - q.top - q.bottom) / 2}px) rotate(${[-9, 5, -3, 8, -6, 4, -2][i % 7]}deg) scale(.86)` }, { transform: 'none' }], s.duration, { easing: s.easing, delay: 110 + (col ? n - 1 - i : i) * Math.min(50, 260 / n), fill: 'backwards' }); });
  },

  // Вікно відчиняється: стулки картки розчиняються, всередині тепле світло й уже нова сторінка, і ми входимо в неї.
  // Мініатюра (копія сторінки) і справжня сторінка ростуть за одним законом, тому підміна непомітна
  win: null, hit: -9e9, pane(a) { const c = getComputedStyle(a, '::before'), b = parseFloat(c.borderTopWidth) || 0; return c.display !== 'none' && b ? { c, b } : null; },
  aim(a) { this.win = this.pane(a) ? { a, t: performance.now() } : null; },
  enter(V, render, a) {
    a.getAnimations().forEach((x) => x.finish()); const { c, b } = this.pane(a), r = V.getBoundingClientRect(), q = a.getBoundingClientRect(), A = getComputedStyle(a), f = parseFloat, pw = f(c.width) + b * 2, ph = f(c.height) + b * 2, x = q.left - r.left + f(A.paddingLeft) + f(c.marginLeft), y = q.top - r.top + f(A.paddingTop) + f(c.marginTop), W = r.width, H = r.height, s = Math.max(pw / W, ph / H), dx = W / 2 - x - pw / 2, dy = H / 2 - y - ph / 2, m = a.querySelector('img'), mr = m.getBoundingClientRect(), rad = c.borderRadius, hue = A.getPropertyValue('--s') || '#f0c4cc';
    const box = (cls, css, h = '') => `<div class="${cls}" style="${css}">${h}</div>`, g = document.createElement('div'), i = document.createElement('div'), P = document.createElement('div'), E = 'cubic-bezier(.45,0,.25,1)';
    g.className = 'ghost'; P.className = 'portal'; g.style.cssText = P.style.cssText = `left:${r.left}px;top:${r.top}px;width:${W}px;height:${H}px`; i.style.cssText = `height:100%;transform:translateY(${-V.scrollTop}px)`; i.append(...V.childNodes); g.append(i); g.inert = P.inert = true; P.setAttribute('aria-hidden', 'true'); document.body.append(g); V.scrollTop = 0; render();
    const sash = (l) => box('sash ' + (l ? 'l' : 'r'), `border-radius:${rad}`, box('', `position:absolute;${l ? 'left' : 'right'}:0;top:0;width:${pw}px;height:100%;background:${a.querySelector('.sn') ? 'radial-gradient(120% 46% at 50% 118%,#e2eafb 96%,transparent 97%),linear-gradient(#33498f,#8c9ed8)' : `radial-gradient(circle at 50% 70%,#fffaf0,${hue} 85%)`}`));
    P.innerHTML = box('win', `left:${x}px;top:${y}px;width:${pw}px;height:${ph}px`, box('in', `border-radius:${rad}`, box('mini', `width:${W}px;height:${H}px;margin:${-H / 2}px 0 0 ${-W / 2}px;transform:scale(${s})`, box('', '')) + box('warm', '')) + sash(1) + sash(0) + box('frame', `border:${b}px solid var(--cream);border-radius:${rad}`)); const w = P.firstChild, mini = P.querySelector('.mini'), bg = mini.firstChild, B = getComputedStyle(document.body);
    Object.assign(bg.style, { position: 'absolute', left: -r.left + 'px', top: -r.top + 'px', width: innerWidth + 'px', height: innerHeight + 'px', backgroundColor: B.backgroundColor, backgroundImage: B.backgroundImage, backgroundPosition: B.backgroundPosition, backgroundSize: B.backgroundSize, backgroundRepeat: B.backgroundRepeat }); const page = document.createElement('div'); page.style.cssText = 'position:absolute;inset:0;overflow:hidden'; page.append(...[...V.childNodes].map((k) => k.cloneNode(true))); mini.append(page);
    P.querySelectorAll('.sash>div').forEach((d) => { const k = m.cloneNode(); k.removeAttribute('id'); k.style.cssText = `position:absolute;object-fit:contain;max-width:none;max-height:none;margin:0;left:${mr.left - q.left - (x - q.left + r.left)}px;top:${mr.top - q.top - (y - q.top + r.top)}px;width:${mr.width}px;height:${mr.height}px`; d.append(k); }); document.body.append(P);
    const F = { fill: 'both' }, out = (e, ms, delay = 0) => this.a(e, [{ opacity: getComputedStyle(e).opacity }, { opacity: 0 }], ms, { ...F, delay }); for (let e = a; e !== i; e = e.parentNode) [...e.parentNode.children].forEach((k) => { if (k !== e) out(k, 200); }); out(a, 200, 180);
    [['.l', -112], ['.r', 112]].forEach(([k, d]) => this.a(P.querySelector(k), [{ transform: 'rotateY(0deg)', opacity: 1 }, { opacity: 1, offset: .5 }, { transform: `rotateY(${d}deg)`, opacity: 0 }], 430, { ...F, easing: E })); this.a(P.querySelector('.warm'), [{ opacity: 1 }, { opacity: 0 }], 300, { ...F, delay: 160, easing: 'ease-in-out' });
    const o = { ...F, delay: 120, easing: E }; this.a(w, [{ transform: 'none' }, { transform: `translate(${dx}px,${dy}px) scale(${1 / s})` }], 440, o); this.a(V, [{ transform: `translate(${-dx}px,${-dy}px) scale(${s})` }, { transform: 'none' }], 440, { ...o, fill: 'backwards' }); this.a(V, [{ opacity: 0 }, { opacity: 1 }], 190, { delay: 370, easing: 'ease-in-out', fill: 'backwards' }).then(() => { g.remove(); P.remove(); });
  },

  // Нова картка, а стара йде вбік і ховається під низ колоди. get() знаходить картку, render() міняє вміст. dir -1: у лівий бік
  deck(get, render, dir = 1, ms = 380) {
    const o = get(); if (!o || this.still) return render(); const main = o.closest('main'); main.getAnimations().forEach((x) => x.finish()); document.querySelectorAll('.fly').forEach((x) => x.remove()); o.getAnimations().forEach((x) => x.cancel());
    const r = o.getBoundingClientRect(), g = o.cloneNode(true), fly = (e) => { e.removeAttribute('id'); e.querySelectorAll('[id]').forEach((x) => x.removeAttribute('id')); e.inert = true; e.setAttribute('aria-hidden', 'true'); e.classList.remove('top1', 'pop'); e.classList.add('fly'); e.style.cssText += `;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;min-height:0`; }; fly(g); render(); const n = get(); if (!n) return; const V = n.closest('main'), b = n.cloneNode(false); fly(b); b.classList.add('low'); n.classList.add('top1'); V.append(b, g);
    const low = `translateY(5px) rotate(${-dir * 1.6}deg)`, side = `translate(${dir * 66}%,-4px) rotate(${dir * 7}deg) scale(.84)`, up = ms * .6, back = ms * .7; this.a(b, [{ transform: `translateY(4px) rotate(${dir * 1.6}deg)`, opacity: 0 }, { opacity: 1, offset: .2 }, { opacity: 1, offset: .85 }, { transform: low, opacity: 0 }], up + back, { easing: 'linear', fill: 'forwards' });
    this.a(n, [{ transform: `translateY(4px) rotate(${dir * 1.6}deg) scale(.985)` }, { transform: 'none' }], up + back * .6, { easing: 'cubic-bezier(.3,.2,.2,1)' });
    this.a(g, [{ transform: 'none' }, { transform: side }], up, { easing: 'cubic-bezier(.35,.2,.4,1)', fill: 'forwards' }).then(() => { if (!g.isConnected) return; g.classList.add('low'); this.a(g, [{ opacity: 1 }, { opacity: 0 }], back * .3, { delay: back * .7, fill: 'forwards' }); return this.a(g, [{ transform: side }, { transform: low }], back, { easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' }).then(() => { if (g.isConnected) n.classList.remove('top1'); g.remove(); b.remove(); }); });
  },

  // Відлік: нова цифра скочується згори на місце старої. big: дні, години, хвилини помітніше, секунди ледь-ледь
  cells: (v) => [...String(v)].map((c) => `<u class="dg"><u>${c}</u></u>`).join(''),
  roll(b, v, big) {
    v = String(v); const was = b.dataset.n ?? b.textContent; if (was === v) return; b.dataset.n = v; if (this.still || document.hidden || was.length !== v.length) { b.innerHTML = this.cells(v); return; }
    [...v].forEach((c, i) => { if (c === was[i]) return; const d = b.children[i], o = d.lastChild, n = document.createElement('u'), h = big ? .5 : .16, ms = big ? 440 : 220; while (d.firstChild !== o) d.firstChild.remove(); n.textContent = c; o.className = 'old'; o.setAttribute('aria-hidden', 'true'); d.append(n); this.a(n, [{ transform: `translateY(${-h}em)`, opacity: 0 }, { transform: 'none', opacity: 1 }], ms, { easing: 'cubic-bezier(.2,.8,.2,1)' }); this.a(o, [{ transform: 'none', opacity: 1 }, { transform: `translateY(${h}em)`, opacity: 0 }], ms * .8, { fill: 'forwards' }).then(() => o.remove()); });
  },

  // Вивіски на мотузках: пружини на кожну вивіску й лампочку. Поштовх розходиться на сусідів, лампочки поруч хитаються разом. Цикл живе, доки є рух.
  // Стан не залежить від вузлів: меню перемальовується на новій сторінці, а гойдання триває. Дошка внизу телефона не гойдається
  rope: { A: Array.from({ length: 4 }, () => [0, 0]), B: Array.from({ length: 21 }, () => [0, 0]), on: false, el: null },
  hang() { const R = this.rope; if (R.el?.k.isConnected) return R.el; const h = document.querySelector('#home>.signs'), N = document.getElementById('nav'), box = h ? h.parentNode : N, bulbs = box?.querySelector('.bulbs'); if (!bulbs || getComputedStyle(bulbs).display === 'none') return null; const S = [...(h || N).querySelectorAll('a:not(.logo)')]; return R.el = { k: S[0], S, L: [...bulbs.children], w: box.clientWidth }; },
  kick(i, f) {
    const E = !this.still && this.hang(), R = this.rope; if (!E || !E.S[i]) return; const c = (e) => { const r = e.getBoundingClientRect(); return r.left + r.width / 2; }, X = E.S.map(c), gap = X[1] - X[0]; R.A.forEach((a, k) => { a[1] += f * [1, .24, .05, 0][Math.abs(k - i)]; }); R.B.forEach((b, k) => { if (E.L[k]) b[1] += f * 2.4 * Math.exp(-(((c(E.L[k]) - X[i]) / gap) ** 2)); }); if (R.on) return; R.on = true; let t0 = performance.now();
    const step = (now) => { const E = this.hang(), dt = Math.min(.032, Math.max(0, now - t0) / 1000); t0 = now; let e = 0; const put = (a, k, el, w, d) => { a[1] += (-w * a[0] - d * a[1]) * dt; a[0] = Math.max(-.3, Math.min(.3, a[0] + a[1] * dt)); e = Math.max(e, Math.abs(a[0]), Math.abs(a[1]) * .2); if (el) el.style.rotate = a[0].toFixed(4) + 'rad'; }; R.A.forEach((a, k) => put(a, k, E?.S[k], 26, 2.1)); R.B.forEach((b, k) => put(b, k, E?.L[k], 34 + k % 3 * 6, 2.3)); if (E && e > .0025) return requestAnimationFrame(step); R.on = false; [...R.A, ...R.B].forEach((a) => { a[0] = a[1] = 0; }); if (E) [...E.S, ...E.L].forEach((x) => { x.style.rotate = ''; }); }; requestAnimationFrame(step);
  },

  // Сніжок на жовтій кнопці: шапка намальована в стилях, а тут грудочки сповзають від натиску. Сніг падає окремим шаром, тож дія кнопки не чекає
  shed(b) {
    if (this.still || b.disabled || b.matches('[aria-pressed],.bare') || b.closest('dialog,.fly,.ghost')) return; const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; if (!r.width) return; const bare = (e) => { e.classList.add('bare'); setTimeout(() => e.classList.remove('bare'), 1700); }; bare(b);
    const f = document.createElement('div'), n = Math.max(3, Math.min(8, Math.round(r.width / 62))), w = (r.width - 8) / n; f.className = 'fall'; f.setAttribute('aria-hidden', 'true'); f.style.cssText = `left:${r.left + 4}px;top:${r.top - 6}px`; f.innerHTML = Array.from({ length: n }, (_, i) => `<i style="left:${i * w}px;width:${w + .6}px;background-position:${i % 3 * 50}% 0"></i>`).join('') + Array.from({ length: n * 2 }, (_, i) => `<b style="left:${(i + .5) * w / 2}px;width:${3 + i % 3}px;height:${3 + i % 3}px"></b>`).join(''); document.body.append(f);
    [...f.children].forEach((e, i) => { const k = i < n, h = r.height + (k ? 10 : 22), s = i % 2 ? 1 : -1; this.a(e, [{ transform: 'none', opacity: k ? 1 : 0 }, { transform: `translate(${s * 3}px,${h * .4}px) rotate(${k ? s * 5 : 0}deg) scale(${k ? .85 : 1})`, opacity: k ? .5 : .9, offset: .5 }, { transform: `translate(${s * 5}px,${h}px) rotate(${k ? s * 9 : 0}deg) scale(${k ? .55 : 1})`, opacity: 0 }], k ? 620 : 860, { delay: [40, 0, 80, 20, 100][i % 5], easing: k ? 'cubic-bezier(.45,.05,.75,.75)' : 'linear', fill: 'both' }); }); setTimeout(() => f.remove(), 1000);
    // Кнопку могли перемалювати на тому самому місці: шапка й там повернеться згодом. Якщо відкрилась інша сторінка, сніг зникає
    requestAnimationFrame(() => { if (b.isConnected && !b.closest('.ghost')) return; const z = document.elementsFromPoint(x, y).find((e) => e.matches('.big')); if (z) bare(z); else this.a(f, [{ opacity: 1 }, { opacity: 0 }], 160, { fill: 'forwards' }); });
  },
  hop(el, h = 26, ms = 560) { return this.a(el, [{ transform: 'none' }, { transform: 'scale(1.12,.84)', offset: .2 }, { transform: `translateY(${-h}px) scale(.95,1.08) rotate(-6deg)`, offset: .55 }, { transform: 'scale(1.06,.92)', offset: .85 }, { transform: 'none' }], ms); },

  // Зірка летить від звіра до лічильника
  async star(from, to) { const a = from.getBoundingClientRect(), b = to.getBoundingClientRect(), s = new Image(); s.src = APP.uri('star'); s.alt = ''; s.className = 'fx'; s.style.cssText = `position:fixed;z-index:12;width:38px;height:38px;left:${a.left + a.width / 2 - 19}px;top:${a.top + a.height / 2 - 19}px`; document.body.append(s); const x = b.left + b.width / 2 - a.left - a.width / 2, y = b.top + b.height / 2 - a.top - a.height / 2; await this.a(s, [{ transform: 'scale(.2)' }, { transform: `translate(${x * .15}px,${y * .3 - 50}px) scale(1.7) rotate(100deg)`, offset: .45 }, { transform: `translate(${x}px,${y}px) scale(.5) rotate(260deg)` }], 950, { easing: 'ease-in-out', fill: 'forwards' }); s.remove(); this.a(to, [{ transform: 'none' }, { transform: 'scale(1.3)' }, { transform: 'none' }], 360); },

  // Північ: з коминів піднімаються зірки, складаються в рік і три секунди сяють. Обіцянка виконується, коли сяйво згасло
  async year(home, y) {
    const D = { 0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001111001111', 4: '101101111001001', 5: '111100111001111', 6: '111100111101111', 7: '111001010010010', 8: '111101111101111', 9: '111101111001111' }, hd = home.querySelector('.yt'); if (home.querySelector('.yr')) return; hd.style.visibility = 'hidden'; const box = document.createElement('div'); box.className = 'yr'; box.setAttribute('role', 'img'); box.setAttribute('aria-label', String(y)); home.append(box); let H, s, x0, y0; const S = [], size = () => { const h = hd.getBoundingClientRect(); H = home.getBoundingClientRect(); s = Math.min((H.width - 32) / 15, h.height / 5, 34); x0 = (H.width - s * 15) / 2; y0 = h.top - H.top + (h.height - s * 5) / 2; }, put = ([m, c, r]) => { m.style.cssText = `left:${x0 + c * s}px;top:${y0 + r * s}px;width:${s}px;height:${s}px`; }; size();
    const C = [...home.querySelectorAll('.hs')].map((e) => { const r = e.getBoundingClientRect(); return [r.left - H.left + r.width * .6, r.top - H.top + r.height * .16]; }); let i = 0;
    [...String(y)].forEach((d, q) => [...D[d]].forEach((b, k) => { if (b !== '1') return; const c = q * 4 + k % 3, r = Math.floor(k / 3), X = x0 + c * s, Y = y0 + r * s, m = new Image(), [fx, fy] = C[i % C.length]; m.src = APP.uri('star'); m.alt = ''; S.push([m, c, r]); put(S[i]); box.append(m); this.a(m, [{ transform: `translate(${fx - X}px,${fy - Y}px) scale(.1)`, opacity: 0 }, { opacity: 1, offset: .15 }, { transform: `translate(${(fx - X) * .4 + Math.sin(i) * 40}px,${(fy - Y) * .35}px) scale(.8) rotate(90deg)`, offset: .6 }, { transform: 'none', opacity: 1 }], 2400, { delay: i * 60, easing: 'ease-in-out', fill: 'backwards' }).then(() => this.a(m, [{ opacity: 1 }, { opacity: .8 }], 1300 + i % 7 * 260, { iterations: Infinity, direction: 'alternate' })); i++; }));
    const ro = new ResizeObserver(() => { if (!box.isConnected) return ro.disconnect(); size(); S.forEach(put); }); ro.observe(home); ro.observe(hd); // екран повернули чи вікно розтягли: рік лишається посередині
    if (this.still) return this.wait(3000); await this.wait(i * 60 + 2400); const L = S.map(([m]) => m), end = performance.now() + 1900; let last = []; // останні спалахи згасають до кінця третьої секунди; ті самі зірки поспіль не беремо
    const glow = () => { if (!box.isConnected || performance.now() > end) return; const F = L.filter((e) => !last.includes(e)), m = F[Math.floor(Math.random() * F.length)], g = document.createElement('i'), z = s * (3.6 + Math.random() * 1.8), ms = 900 + Math.random() * 300; last = [...last.slice(-7), m]; g.style.cssText = `left:${m.offsetLeft + s / 2 - z / 2}px;top:${m.offsetTop + s / 2 - z / 2}px;width:${z}px;height:${z}px`; box.append(g); this.a(m, [{ transform: 'none' }, { transform: 'scale(1.22)', offset: .4 }, { transform: 'none' }], ms, { easing: 'ease-in-out' }); this.a(g, [{ transform: 'scale(.2) rotate(-20deg)', opacity: 0 }, { transform: 'scale(1)', opacity: 1, offset: .4 }, { transform: 'scale(.3) rotate(25deg)', opacity: 0 }], ms, { easing: 'ease-in-out', fill: 'forwards' }).then(() => g.remove()); setTimeout(glow, 120 + Math.random() * 180); };
    glow(); await this.wait(3000);
  }
};
// Дотики, які рух слухає сам, без викликів зі сторінок. Перехоплення: до того, як дія перемалює кнопку
document.addEventListener('click', (e) => { Fx.hit = performance.now(); const b = e.target.closest?.('.big'); if (b) Fx.shed(b); }, true);
{ const sign = (e, f) => { const a = e.target.closest?.('.signs a,#nav a:not(.logo)'); if (!a || a.contains(e.relatedTarget) || a.closest('.ghost')) return; const r = a.getBoundingClientRect(), L = [...a.parentNode.querySelectorAll('a:not(.logo)')]; Fx.kick(L.indexOf(a), e.clientX < r.left + r.width / 2 ? -f : f); }; document.addEventListener('pointerdown', (e) => sign(e, .55)); document.addEventListener('pointerover', (e) => { if (e.pointerType === 'mouse') sign(e, .3); }); }

// Живі сцени (Лялькар): звірята виходять із віконець карток, сусіди визирають із хат, сніг слухає палець, витинанки після перемоги, сніг із ялинок.
// Вигляд у кінці site.css. Усе вмикається з одного годинника раз на секунду, одночасно оживає щось одне. Хто вимкнув анімації, бачить нерухому картинку.
const Live = (() => {
  const { sin, cos, PI, min, max, abs, random, hypot } = Math, rnd = (a, b) => a + random() * (b - a), sm = (a, b, v) => { v = min(1, max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); }, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const busy = () => Fx.still || document.hidden || !$('#game').hidden || $('#tut,dialog[open]');

  /* Картки: нічне віконце з кучугурою, а сніг падає на тлі сторінки (sky у site.js). Звірята стоять на снігу, зірка, нота й квітка висять, решта лежить */
  const KIND = { star: 'vy', note: 'vy', nota: 'vy', flower: 'vy', flowr: 'vy', gift: 'le', pie: 'le', mit: 'le', korovai: 'le', tree: 'le' };
  const card = (p) => p === 'mapa' ? '' : `<i class="sn ${KIND[p] || 'zv'}" aria-hidden="true"></i>`;
  let who = -1; function step() {
    const L = $$('#view .tile:has(>.sn)').filter((e) => e.firstElementChild.offsetWidth); if (!L.length || L.some((e) => e.matches('.out') || matchMedia('(hover:hover)').matches && e.matches(':hover'))) return;
    const a = L[who = (who + 1 + Math.floor(random() * max(1, L.length - 1))) % L.length]; a.classList.add('out'); setTimeout(() => a.classList.remove('out'), 1900);
  }

  /* Хати. Вікна в пікселях малюнка 675x1100: ліва, права, верх, низ */
  const UP = [[109, 311, 438, 636], [364, 566, 438, 636]], LOW = [[116, 558, 776, 1004]], WIN = { company: [...UP, ...LOW], all: [...UP, ...LOW], self: [...UP, ...LOW], kids: [[109, 308, 450, 636], [364, 566, 450, 636], [109, 308, 786, 992], [364, 566, 786, 992]] };
  const pc = (v, of) => v / of * 100 + '%', put = (el, [a, b, t, u]) => { el.style.left = pc(a, 675); el.style.width = pc(b - a, 675); el.style.top = pc(t, 1100); el.style.height = pc(u - t, 1100); };
  // Де є місце для гостя: хата, вікно, середина гостя, хто приходить (не ті, хто вже намальований у цьому вікні)
  const SPOT = [['all', 0, 185, ['mouse', 'hare', 'kit', 'fox']], ['self', 2, 318, ['cat', 'hare', 'goose']], ['kids', 3, 442, ['dog', 'fox', 'goose']], ['company', 2, 256, ['mouse', 'owl', 'kit']]]; let sp = 0;
  function guest() {
    const [id, w, x, G] = SPOT[sp % 4], h = $(`#home .hs[data-id=${id}]`); if (!h || $('.guest')) return; const n = G[Math.floor(sp / 4) % G.length]; sp++;
    // На телефоні вікно завширшки з ніготь, тож гість більший за вікно й визирає перед рамою
    const k = min(1.55, max(1, 1.9 - h.clientWidth / 270)), H = 205 * k, [, , , u] = WIN[id][w], g = document.createElement('div'); g.className = 'guest'; g.setAttribute('aria-hidden', 'true'); put(g, [x - 100 * k, x + 100 * k, u - 165 * k, u]); g.innerHTML = `<img alt="" src="${APP.uri(n)}"><img alt="" src="${APP.uri('mit')}">`; h.append(g); const [a, m] = g.children; a.style.height = pc(H, 165 * k);
    const ms = 4600, o = { easing: 'ease-in-out' }; Fx.a(a, [{ transform: 'translateY(102%)' }, { transform: 'translateY(-4%)', offset: .13 }, { transform: 'none', offset: .18 }, { transform: 'rotate(-2deg)', offset: .4 }, { transform: 'rotate(2deg)', offset: .6 }, { transform: 'none', offset: .84 }, { transform: 'translateY(102%)' }], ms, o);
    Fx.a(m, [{ transform: 'translateY(180%)' }, { transform: 'translateY(180%)', offset: .1 }, { transform: 'rotate(8deg)', offset: .22 }, ...[-16, 20, -16, 20, -12].map((d, i) => ({ transform: `rotate(${d}deg)`, offset: .29 + i * .085 })), { transform: 'rotate(6deg)', offset: .76 }, { transform: 'translateY(180%)', offset: .92 }, { transform: 'translateY(180%)' }], ms, o).then(() => g.remove());
  }
  // Фіранки лише від миші: дотик до хати відкриває розділ
  function drapes(home) {
    if (Fx.still || !matchMedia('(hover:hover)').matches) return; let was = '';
    home.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return; const h = e.target.closest('.hs'); if (!h) { was = ''; return; } const r = h.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 675, y = (e.clientY - r.top) / r.height * 1100, i = WIN[h.dataset.id].findIndex(([a, b, t, u]) => x > a && x < b && y > t && y < u), key = i < 0 ? '' : h.dataset.id + i; if (key === was) return; was = key; if (!key || h.querySelector(`.drape[data-i="${i}"]`)) return;
      const d = document.createElement('div'); d.className = 'drape'; d.dataset.i = i; d.innerHTML = '<i></i><i></i>'; put(d, WIN[h.dataset.id][i]); h.append(d); const f = [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)', offset: .3 }, { transform: 'scaleX(1)', offset: .62 }, { transform: 'scaleX(0)' }], o = { easing: 'ease-in-out', fill: 'both' }; Fx.a(d.children[0], f, 2100, o); Fx.a(d.children[1], f, 2100, o).then(() => d.remove());
    }, { passive: true });
  }

  /* Сніг головної слухає палець. f(сніжинка, x, y, dt) її штовхає, d(c, dt) домальовує сніг із гілок у те саме полотно */
  let shed = []; const LEDGE = [[.14, .09], [.23, .16], [.34, .22], [.5, .31], [.66, .38], [.84, .45]]; // снігові гілки ялинки: висота й півширина в частках малюнка
  function wind(home) {
    if (Fx.still) return; shed = []; let p = { x: 0, y: 0, vx: 0, vy: 0, at: -9e9 }, puff = null, box = null, now = 0;
    const at = (e) => { box = home.getBoundingClientRect(); return [e.clientX - box.left, e.clientY - box.top]; }, mv = (e) => { const [x, y] = at(e), t = performance.now(), g = max(8, t - p.at) / 1000, k = t - p.at < 200; p = { x, y, vx: k ? max(-900, min(900, p.vx * .6 + (x - p.x) / g * .4)) : 0, vy: k ? max(-900, min(900, p.vy * .6 + (y - p.y) / g * .4)) : 0, at: t }; };
    home.addEventListener('pointermove', mv, { passive: true }); home.addEventListener('pointerdown', (e) => { mv(e); puff = [p.x, p.y]; }, { passive: true });
    // Дотик до ялинки: хати й вивіски головніші, тому дивимось лише на дотики повз кнопки. На телефоні ялинки майже сховані за хатами, тож сніг струшує ще й сніговик
    home.addEventListener('click', (e) => { if (e.target.closest('#snow')) return branch(near(), null, true); if (e.target.closest('a,button,.tip')) return; const f = firs().reverse().find((i) => { const r = i.getBoundingClientRect(), v = (e.clientY - r.top) / r.height; return v > -.05 && v < 1.02 && abs(e.clientX - r.left - r.width / 2) < r.width * (.12 + v * .45); }); if (f) branch(f, e); });
    return {
      f(q, x, y, dt) {
        q.vx *= 1 - min(1, dt * 1.7); q.vy *= 1 - min(1, dt * 1.7);
        if (puff && puff[2]) { const dx = x - puff[0], dy = y - puff[1], d = hypot(dx, dy) || 1; if (d < 130) { const k = (1 - d / 130) * 125; q.vx += dx / d * k - dy / d * k * .55; q.vy += dy / d * k * .7 + dx / d * k * .4 - 22; } }
        if (now - p.at < 1300) { const dx = x - p.x, dy = y - p.y, d = hypot(dx, dy) || 1; if (d < 90) { const k = 1 - d / 90; q.vx += (dx / d * 210 * k + p.vx * k * 1.1) * dt; q.vy += (dy / d * 150 * k + p.vy * k * .8) * dt; } }
      },
      d(c, dt) {
        now = performance.now(); p.vx *= Math.exp(-dt * 9); p.vy *= Math.exp(-dt * 9); if (puff) puff = puff[2] ? null : [...puff, 1]; if (!shed.length) return; c.fillStyle = '#fff';
        for (const f of shed) { if ((f.w -= dt) > 0) continue; f.vy = min(105, f.vy + 135 * dt); f.vx *= 1 - min(1, dt * .9); f.x += f.vx * dt; f.y += f.vy * dt; if (f.y > f.end) { f.y = f.end; f.vx = f.vy = 0; f.o -= dt * 1.1; } if (f.o <= 0) continue; c.globalAlpha = min(1, f.o); c.beginPath(); c.arc(f.x, f.y, f.r, 0, 7); c.fill(); } shed = shed.filter((f) => f.o > 0);
      }
    };
  }

  /* Сніг із гілки, сніговик киває */
  const firs = () => $$('#home .fir').filter((i) => { const r = i.getBoundingClientRect(); return r.width && r.right > 14 && r.left < innerWidth - 14; });
  const near = () => { const L = firs(); return L[Math.floor(random() * L.length)]; };
  function branch(f, e, self) {
    const home = $('#home'); if (Fx.still || !home || !f || shed.length > 130) return; const r = f.getBoundingClientRect(), h = home.getBoundingClientRect(), X = r.left - h.left + r.width / 2, Y = r.top - h.top, s = r.height / 250, v = e ? (e.clientY - r.top) / r.height : [.34, .5, .66][Math.floor(random() * 3)], side = e ? (e.clientX < r.left + r.width / 2 ? -1 : 1) : X < h.width / 2 ? -1 : 1, H = $$('.hs', home).map((e) => { const q = e.getBoundingClientRect(); return [q.left - h.left + q.width * .05, q.right - h.left - q.width * .05]; }); let k = 0; LEDGE.forEach((l, i) => { if (abs(l[0] - v) < abs(LEDGE[k][0] - v)) k = i; });
    const add = (n, i, w) => { const [a, b] = LEDGE[min(5, i)]; for (; n--;) { const d = n % 5 ? side : -side, x = X + d * b * r.width * rnd(.25, .95); if (H.some((q) => x > q[0] && x < q[1])) continue; /* ялинка стоїть за хатою */ shed.push({ x, y: Y + a * r.height + rnd(-3, 5) * s, r: max(1, rnd(1.2, 4.2) * min(1.2, max(.62, s))), vx: d * rnd(3, 20), vy: rnd(0, 18), o: 1, w: w + random() * .35, end: Y + r.height * rnd(.95, 1.02) }); } }; add(20, k, 0); if (k < 5) add(9, k + 1, .35);
    f.style.transformOrigin = '50% 100%'; Fx.a(f, [0, 1.5, -1.1, .7, -.35, 0].map((d) => ({ transform: `rotate(${d * side}deg) skewX(${-d * side * .8}deg)` })), 1100, { easing: 'ease-in-out' });
    const sn = $('#snow img'); if (sn && !self) Fx.a(sn, [0, 0, 8, -2, 6, 0].map((d) => ({ rotate: d + 'deg' })), 1500, { easing: 'ease-in-out' });
  }

  /* Витинанки: паперові сніжинки після перемоги. Лежать під написом, песиком і підказкою, поле видно крізь них */
  const LACE = {}; const paper = (k, col) => LACE[k + col] ||= (() => {
    const v = document.createElement('canvas'), c = v.getContext('2d'), R = 62; v.width = v.height = 128; c.translate(64, 64); c.fillStyle = col; const P = (...a) => { c.beginPath(); a.forEach(([x, y]) => c.lineTo(x * R, y * R)); c.fill(); }, six = (f) => { for (let i = 0; i < 6; i++) { c.save(); c.rotate(i * PI / 3); f(); c.restore(); } }, E = (x, y, a, b, r = 0) => { c.beginPath(); c.ellipse(x * R, y * R, a * R, b * R, r, 0, 7); c.fill(); }, two = (f) => { f(1); f(-1); };
    six(() => { P([0, 0], [.2, -.32], [.075, -.6], [.17, -.8], [0, -1], [-.17, -.8], [-.075, -.6], [-.2, -.32]); if (k === 0) two((s) => P([.03 * s, -.45], [.33 * s, -.68], [.29 * s, -.5], [.05 * s, -.33])); if (k === 1) two((s) => { E(.25 * s, -.6, .17, .075, -.75 * s); E(.17 * s, -.4, .14, .06, -.6 * s); }); if (k === 2) { two((s) => E(.29 * s, -.5, .11, .11)); P([-.3, -.55], [.3, -.55], [.3, -.45], [-.3, -.45]); } }); E(0, 0, .36, .36);
    c.globalCompositeOperation = 'destination-out'; six(() => { P([0, -.14], [.065, -.25], [0, -.42], [-.065, -.25]); P([0, -.7], [.055, -.8], [0, -.9], [-.055, -.8]); if (k === 2) two((s) => E(.29 * s, -.5, .045, .045)); c.rotate(PI / 6); P([0, -.2], [.045, -.26], [0, -.33], [-.045, -.26]); }); E(0, 0, .055, .055); return v; })();
  function lace(win) {
    const K = Fx.canvas(win, 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none'), { v, c } = K; win.prepend(v); K.fit(); const n = min(26, max(14, Math.round(K.w / 26))), F = Array.from({ length: n }, (_, i) => ({ x: (i * .618 + .2) % 1, d: i * .16, D: rnd(24, 38) * (i % 5 ? 1 : 1.25) * min(1.5, max(1, K.h / 600)), v: rnd(.9, 1.15), k: i % 3, p: random() * 7, a: random() * 6, up: rnd(8, 40) })); let t = Fx.still ? 99 : 0, t0 = 0, all = 0;
    const draw = () => { const { w, h } = K, V = max(105, h / 5.2); all = 1; c.setTransform(K.d, 0, 0, K.d, 0, 0); c.clearRect(0, 0, w, h); for (const f of F) { const T = t - f.d; if (T < 0) { all = 0; continue; } const end = h - f.up, y = -30 + T * V * f.v, Y = min(y, end), g = sm(end - 34, end, y), X = 20 + f.x * (w - 40) + sin(min(T, (end + 30) / V / f.v) * 1.3 + f.p) * 17; if (y < end) all = 0; const o = sm(-8, 44, Y); c.save(); c.globalAlpha = o; c.translate(X, Y); c.scale(1, 1 - .64 * g); if (g > .9) { c.globalAlpha = .28; c.drawImage(paper(f.k, '#5d76b8'), -f.D / 2 + 1, -f.D / 2 + 6, f.D, f.D); c.globalAlpha = o; } c.rotate(f.a + sin(Y * .018 + f.p) * .7); c.scale(g + (1 - g) * (.55 + .45 * abs(cos(Y * .017 + f.p))), 1); c.drawImage(paper(f.k, '#fdf6e6'), -f.D / 2, -f.D / 2, f.D, f.D); c.restore(); } };
    const ro = new ResizeObserver(() => { if (!v.isConnected) return ro.disconnect(); K.fit(); draw(); }); ro.observe(v); const tick = (now) => { if (!v.isConnected) return; t += min(.05, (now - t0) / 1000 || 0); t0 = now; draw(); if (!all) requestAnimationFrame(tick); }; draw(); if (!Fx.still) requestAnimationFrame(tick);
  }

  /* Спільний годинник. Лік починається заново з кожною сторінкою, щоб нічого не ворушилось, поки вона ще заїжджає */
  let page = null, sec = 0, next = 3; setInterval(() => { const n = $('#view .shelf .grid,#view>.page,#home'); if (n !== page) { page = n; sec = 0; next = 3; return; } if (busy() || ++sec < next) return; if (n?.id === 'home') { sp % 3 === 2 && !shed.length && next !== 5 ? (branch(near()), next = 5) : (guest(), next = 9); sec = 0; } else if (n) { step(); sec = 0; next = 4; } }, 1000);
  return { card, wind, drapes, lace };
})();
