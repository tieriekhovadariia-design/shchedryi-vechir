// Рух: сніг, снігова завіса, перехід убік, картки з колоди, зірки. Хто вимкнув анімації в телефоні, бачить спокійну версію.
const Fx = {
  mq: matchMedia('(prefers-reduced-motion:reduce)'), get still() { return this.mq.matches; },
  a(el, f, ms = 300, o = {}) { if (!el || (this.still && o.iterations !== Infinity)) ms = 1; if (!el || (this.still && o.iterations === Infinity)) return Promise.resolve(); return el.animate(f, { duration: ms, easing: 'ease-out', ...o }).finished.catch(() => {}); },
  wait: (ms) => new Promise((r) => setTimeout(r, ms)),
  canvas(host, css) { const v = document.createElement('canvas'), d = Math.min(2, devicePixelRatio || 1); v.className = 'fx'; v.style.cssText = css; v.setAttribute('aria-hidden', 'true'); host.append(v); const fit = () => { v.width = v.clientWidth * d; v.height = v.clientHeight * d; }; fit(); return { v, c: v.getContext('2d'), d, fit, get w() { return v.width / d; }, get h() { return v.height / d; } }; },

  // Сніг не вмикається одразу: перші сніжинки народжуються над екраном і опускаються.
  snow(host, col = '#ffffff') {
    if (this.still) return; const K = this.canvas(host, 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:4'), n = Math.min(130, Math.round(K.w * K.h / 5200)), L = [];
    for (let i = 0; i < n; i++) { const z = Math.random(); L.push({ x: Math.random(), y: -20 - Math.random() * K.h * 1.25, r: 1 + z * z * 3.4, v: 22 + z * 42, a: .35 + z * .6, p: Math.random() * 7, s: 6 + Math.random() * 16 }); }
    L.sort((a, b) => a.r - b.r); let t0 = 0, t = 0; const ro = new ResizeObserver(() => K.fit()); ro.observe(K.v);
    const step = (now) => { if (!K.v.isConnected) return ro.disconnect(); const dt = Math.min(.05, (now - t0) / 1000 || 0); t0 = now; t += dt; const { c, w, h } = K; c.setTransform(K.d, 0, 0, K.d, 0, 0); c.clearRect(0, 0, w, h); c.fillStyle = col; for (const f of L) { f.y += f.v * dt; if (f.y > h + 8) { f.y = -8 - Math.random() * 40; f.x = Math.random(); } if (f.y < -6) continue; c.globalAlpha = f.a; c.beginPath(); c.arc(f.x * w + Math.sin(t * .7 + f.p) * f.s, f.y, f.r, 0, 7); c.fill(); } requestAnimationFrame(step); }; requestAnimationFrame(step);
  },

  // Дим з комина: багато прозорих клубків накладаються, ростуть, сповільнюються і вітер зносить їх убік. x, y: верх комина у відсотках від хати
  puff: {},
  smoke(house, x, y) {
    if (this.still) return; const W = house.clientWidth, top = house.closest('.hall,#home').getBoundingClientRect().top, up = Math.min(W * .95, house.getBoundingClientRect().top - top + W * 1.63 * y / 100), wd = W * 1.1, S = Math.min(W, up * 1.25); let v = null;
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

  // Сторінка їде вбік: dir 1 уперед, -1 назад
  slide(V, render, dir) {
    document.querySelectorAll('.ghost').forEach((x) => x.remove()); if (this.still || !dir || !V.firstChild) return render();
    const r = V.getBoundingClientRect(), g = document.createElement('div'), i = document.createElement('div'), y = V.scrollTop; g.className = 'ghost'; g.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`; i.style.cssText = `height:100%;transform:translateY(${-y}px)`; i.append(...V.childNodes); g.append(i); g.inert = true; document.body.append(g); V.scrollTop = 0; render();
    const o = { easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'forwards' }; this.a(g, [{ transform: 'none', opacity: 1 }, { transform: `translateX(${-dir * 100}%)`, opacity: .4 }], 340, o).then(() => g.remove()); [...V.children].forEach((x) => this.a(x, [{ transform: `translateX(${dir * 100}%)` }, { transform: 'none' }], 340, { easing: o.easing }));
  },

  // Нова картка з колоди: стара відлітає, під нею вже нова. get() знаходить картку, render() міняє вміст.
  deck(get, render, dir = 1, ms = 380) {
    const o = get(); if (!o || this.still) return render(); const r = o.getBoundingClientRect(), g = o.cloneNode(true); document.querySelectorAll('.fly').forEach((x) => x.remove()); g.removeAttribute('id'); g.inert = true; g.classList.add('fly'); g.style.cssText += `;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;min-height:0`; render(); const n = get(); if (!n) return; const V = n.closest('main'); V.append(g);
    this.a(g, [{ transform: 'none', opacity: 1 }, { opacity: 1, offset: .7 }, { transform: `translate(${dir * (r.width * .55 + 160)}px,-40px) rotate(${dir * 20}deg)`, opacity: 0 }], ms, { easing: 'ease-in', fill: 'forwards' }).then(() => g.remove());
    this.a(n, [{ transform: `rotate(${-dir * 2.4}deg) scale(.95)` }, { transform: `rotate(${-dir * 2.4}deg) scale(.95)`, offset: .35 }, { transform: 'scale(1.02)', offset: .8 }, { transform: 'none' }], ms + 160);
  },
  hop(el, h = 26, ms = 560) { return this.a(el, [{ transform: 'none' }, { transform: 'scale(1.12,.84)', offset: .2 }, { transform: `translateY(${-h}px) scale(.95,1.08) rotate(-6deg)`, offset: .55 }, { transform: 'scale(1.06,.92)', offset: .85 }, { transform: 'none' }], ms); },

  // Зірка летить від звіра до лічильника
  async star(from, to) { const a = from.getBoundingClientRect(), b = to.getBoundingClientRect(), s = new Image(); s.src = APP.uri('star'); s.alt = ''; s.className = 'fx'; s.style.cssText = `position:fixed;z-index:12;width:38px;height:38px;left:${a.left + a.width / 2 - 19}px;top:${a.top + a.height / 2 - 19}px`; document.body.append(s); const x = b.left + b.width / 2 - a.left - a.width / 2, y = b.top + b.height / 2 - a.top - a.height / 2; await this.a(s, [{ transform: 'scale(.2)' }, { transform: `translate(${x * .15}px,${y * .3 - 50}px) scale(1.7) rotate(100deg)`, offset: .45 }, { transform: `translate(${x}px,${y}px) scale(.5) rotate(260deg)` }], 950, { easing: 'ease-in-out', fill: 'forwards' }); s.remove(); this.a(to, [{ transform: 'none' }, { transform: 'scale(1.3)' }, { transform: 'none' }], 360); },

  // Північ: з коминів піднімаються зірки й складаються в рік
  year(home, y) {
    const D = { 0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001111001111', 4: '101101111001001', 5: '111100111001111', 6: '111100111101111', 7: '111001010010010', 8: '111101111101111', 9: '111101111001111' }, H = home.getBoundingClientRect(), hd = home.querySelector('.yt'), h = hd.getBoundingClientRect(); if (home.querySelector('.yr')) return; hd.style.visibility = 'hidden'; const box = document.createElement('div'); box.className = 'yr'; box.setAttribute('role', 'img'); box.setAttribute('aria-label', String(y)); const s = Math.min((H.width - 32) / 15, h.height / 5, 34), x0 = (H.width - s * 15) / 2, y0 = h.top - H.top + (h.height - s * 5) / 2; home.append(box);
    const C = [...home.querySelectorAll('.hs')].map((e) => { const r = e.getBoundingClientRect(); return [r.left - H.left + r.width * .6, r.top - H.top + r.height * .16]; }); let i = 0;
    [...String(y)].forEach((d, q) => [...D[d]].forEach((b, k) => { if (b !== '1') return; const X = x0 + (q * 4 + k % 3) * s, Y = y0 + Math.floor(k / 3) * s, m = new Image(), [fx, fy] = C[i % C.length]; m.src = APP.uri('star'); m.alt = ''; m.style.cssText = `left:${X}px;top:${Y}px;width:${s}px;height:${s}px`; box.append(m); this.a(m, [{ transform: `translate(${fx - X}px,${fy - Y}px) scale(.1)`, opacity: 0 }, { opacity: 1, offset: .15 }, { transform: `translate(${(fx - X) * .4 + Math.sin(i) * 40}px,${(fy - Y) * .35}px) scale(.8) rotate(90deg)`, offset: .6 }, { transform: 'none', opacity: 1 }], 2400, { delay: i * 60, easing: 'ease-in-out', fill: 'backwards' }).then(() => this.a(m, [{ opacity: 1 }, { opacity: .8 }], 1300 + i % 7 * 260, { iterations: Infinity, direction: 'alternate' })); i++; }));
  }
};
