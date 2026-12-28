// Інструменти: звук, лампа, листівки
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };

// Звуки створюються на льоту, файлів немає
const Sound = {
  ctx: null, on: {}, timer: 0, min: 0,
  list: { fire: ['Камін', 'Тріщать дрова'], wind: ['Вітер', 'Далеко за шибкою'], rain: ['Відлига', 'Краплі з даху'], cat: ['Кіт', 'Муркоче поруч'], box: ['Музична скринька', 'Тихий «Щедрик»'] },
  noise(brown) { const c = this.ctx, b = c.createBuffer(1, c.sampleRate * 6, c.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; l = (l + .02 * w) / 1.02; d[i] = brown ? l * 3.5 : w; } const f = 4000; for (let i = 0; i < f; i++) d[i] = d[i] * i / f + d[d.length - f + i] * (1 - i / f); const s = c.createBufferSource(); s.buffer = b; s.loop = true; s.loopEnd = 6 - f / c.sampleRate; return s; },
  filt(type, f, q = .7) { const x = this.ctx.createBiquadFilter(); x.type = type; x.frequency.value = f; x.Q.value = q; return x; },
  start(k, vol) {
    this.ctx ??= new (window.AudioContext || window.webkitAudioContext)(); const c = this.ctx; if (navigator.audioSession) navigator.audioSession.type = 'playback'; /* iPhone: грати й у беззвучному режимі */ c.resume(); this.stop(k);
    const out = c.createGain(); out.gain.value = 0; out.gain.linearRampToValueAtTime(vol, c.currentTime + 1.2); out.connect(c.destination); const src = [], o = { out, src, live: true };
    const lfo = (f, amt, param) => { const w = c.createOscillator(), g = c.createGain(); w.frequency.value = f; g.gain.value = amt; w.connect(g).connect(param); w.start(); src.push(w); };
    const later = (fn, a, b) => { const go = () => { if (!o.live) return; fn(); setTimeout(go, a + Math.random() * b); }; setTimeout(go, 60); };
    if (k === 'fire') { const n = this.noise(true), g = c.createGain(); g.gain.value = .7; n.connect(this.filt('lowpass', 420)).connect(g).connect(out); lfo(.4, .15, g.gain); n.start(); src.push(n); const cr = this.noise(false); const e = c.createGain(); e.gain.value = 0; cr.connect(this.filt('bandpass', 2600, 1.2)).connect(e).connect(out); cr.start(); src.push(cr); later(() => { const t = c.currentTime, v = .08 + Math.random() * .35; e.gain.cancelScheduledValues(t); e.gain.setValueAtTime(v, t); e.gain.exponentialRampToValueAtTime(.0001, t + .02 + Math.random() * .07); }, 70, 620); }
    if (k === 'wind') { const n = this.noise(true), f = this.filt('bandpass', 420, .9), g = c.createGain(); g.gain.value = 1; n.connect(f).connect(g).connect(out); lfo(.07, 190, f.frequency); lfo(.11, .5, g.gain); n.start(); src.push(n); }
    if (k === 'rain') { const n = this.noise(false), g = c.createGain(); g.gain.value = .035; n.connect(this.filt('lowpass', 1800)).connect(g).connect(out); n.start(); src.push(n); later(() => { const t = c.currentTime, w = c.createOscillator(), e = c.createGain(), f = 700 + Math.random() * 700; w.frequency.setValueAtTime(f, t); w.frequency.exponentialRampToValueAtTime(f * 1.6, t + .05); e.gain.setValueAtTime(.13, t); e.gain.exponentialRampToValueAtTime(.0001, t + .13); w.connect(e).connect(out); w.start(t); w.stop(t + .15); }, 160, 700); }
    if (k === 'cat') { const n = this.noise(true), g = c.createGain(), b = c.createGain(); g.gain.value = .6; b.gain.value = .6; n.connect(this.filt('lowpass', 260)).connect(g).connect(b).connect(out); lfo(25, .6, g.gain); lfo(.38, .4, b.gain); n.start(); src.push(n); }
    if (k === 'box') { const M = [[70, 1], [69, .5], [70, .5], [67, 1]], B = [[], [55], [58], [51], [50], [55], [63], [62]]; let i = 0, bar = 0, next = c.currentTime + .1; const ding = (m, t, v) => { const f = 440 * 2 ** ((m - 69) / 12); for (const [h, a, d] of [[1, 1, 1.6], [2, .35, .9], [4.1, .12, .35]]) { const w = c.createOscillator(), e = c.createGain(); w.frequency.value = f * h; e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(v * a, t + .006); e.gain.exponentialRampToValueAtTime(.0001, t + d); w.connect(e).connect(out); w.start(t); w.stop(t + d + .05); } }; const go = () => { if (!o.live) return; while (next < c.currentTime + .6) { const [m, d] = M[i]; ding(m + 12, next, .16); if (!i) for (const b of B[bar]) ding(b + 12, next, .1); next += d * .52; if (++i === 4) { i = 0; bar = (bar + 1) % 8; } } setTimeout(go, 200); }; go(); }
    this.on[k] = o;
  },
  vol(k, v) { const o = this.on[k]; if (o) { o.out.gain.cancelScheduledValues(0); o.out.gain.setTargetAtTime(v, this.ctx.currentTime, .08); } },
  stop(k) { const o = this.on[k]; if (!o) return; o.live = false; o.out.gain.setTargetAtTime(0, this.ctx.currentTime, .25); setTimeout(() => { o.src.forEach((s) => { try { s.stop(); } catch {} }); o.out.disconnect(); }, 1200); delete this.on[k]; },
  sleep(min, done) { clearTimeout(this.timer); this.min = min; if (min) this.timer = setTimeout(() => { this.min = 0; Object.keys(this.on).forEach((k) => this.stop(k)); done(); }, min * 6e4); }
};

// Лампа: яскравий екран, що не гасне, і ліхтарик, де телефон дозволяє
const Lamp = {
  lock: null, track: null, want: false,
  phone: /Android|iPhone|iPod/.test(navigator.userAgent), // на комп'ютері ліхтарика немає, а запит камери лякає
  // Телефон знімає блокування щоразу, коли сайт згортають, тому після повернення просимо знову. Тримаємо лише одне.
  async awake() { this.want = true; if (this.lock && !this.lock.released) return true; try { const l = await navigator.wakeLock.request('screen'); if (!this.want || (this.lock && !this.lock.released)) { l.release(); return this.want; } this.lock = l; return true; } catch { return false; } },
  sleep() { this.want = false; this.lock?.release?.(); this.lock = null; },
  async torch() {
    if (!this.phone) return 'no';
    if (this.track) { this.track.stop(); this.track = null; return 'off'; }
    let s; try { s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }); } catch { return 'no'; }
    const t = s.getVideoTracks()[0]; try { await t.applyConstraints({ advanced: [{ torch: true }] }); if (t.getCapabilities && !t.getCapabilities().torch) throw 0; this.track = t; return 'on'; } catch { t.stop(); return 'no'; }
  }
};

document.addEventListener('visibilitychange', () => { if (document.hidden) return; if (Lamp.want) Lamp.awake(); if (Object.keys(Sound.on).length && Sound.ctx.state !== 'running') Sound.ctx.resume().catch(() => {}); });

// Листівка 1080 x 1350
const Post = {
  pics: { town: 'Містечко', dog: 'Песик', goat: 'Коза', owl: 'Сова', hog: 'Їжачок', all: 'Секретна' },
  img: {},
  async load(src) { if (!this.img[src]) { const i = new Image(); i.src = src; await i.decode(); this.img[src] = i; } return this.img[src]; },
  async draw(cv, pic, text, from) {
    cv.width = 1080; cv.height = 1350; const c = cv.getContext('2d'), put = async (src, x, y, h) => { const i = await this.load(src), w = h * i.width / i.height; c.drawImage(i, x - w / 2, y - h, w, h); }, sp = (n) => APP.uri(n);
    await document.fonts.load('60px Kurale', 'Щ'); const bg = await this.load('bg-wide.webp'), bh = 830, bw = bh * bg.width / bg.height;
    c.fillStyle = '#fff6e4'; c.fillRect(0, 0, 1080, 1350); c.save(); c.beginPath(); c.roundRect(44, 44, 992, bh, 34); c.clip(); c.drawImage(bg, 540 - bw / 2, 44, bw, bh);
    if (pic === 'town') { const H = ['h-company', 'h-all', 'h-kids', 'h-self']; for (let i = 0; i < 4; i++) await put(H[i] + '.webp', 178 + i * 241, 824, 392); await put(sp('rooster'), 419, 473, 38); }
    else if (pic === 'all') { const A = ['goose', 'fox', 'bear', 'owl', 'cat', 'mouse', 'hare', 'dog']; for (let i = 0; i < 4; i++) await put(sp(A[i]), 190 + i * 235, 690, 270); for (let i = 4; i < 8; i++) await put(sp(A[i]), 190 + (i - 4) * 235, 868, 260); await put(sp('star'), 540, 330, 200); }
    else { await put('h-' + { dog: 'self', goat: 'all', owl: 'kids', hog: 'company' }[pic] + '.webp', 300, 822, 560); await put(sp(pic), 720, 862, pic === 'hog' ? 300 : 500); await put(sp('gift'), 905, 856, 130); }
    c.restore(); c.strokeStyle = '#c9303a'; c.lineWidth = 6; c.beginPath(); c.roundRect(20, 20, 1040, 1310, 48); c.stroke();
    for (const [x, n] of [[100, 'flowr'], [540, 'star'], [980, 'flower']]) await put(sp(n), x, 44 + bh + 50, 100);
    c.fillStyle = '#23264a'; c.textAlign = 'center'; c.textBaseline = 'middle'; let size = 66, L; do { size -= 3; c.font = `400 ${size}px Kurale, serif`; L = ['']; for (const w of text.trim().split(/\s+/)) { const n = (L.at(-1) + ' ' + w).trim(); if (c.measureText(n).width > 900 && L.at(-1)) L.push(w); else L[L.length - 1] = n; } } while (L.length * size * 1.24 > 290 && size > 26);
    const y0 = 1095 - (from ? 22 : 0); L.forEach((l, i) => c.fillText(l, 540, y0 + (i - (L.length - 1) / 2) * size * 1.24)); if (from) { c.fillStyle = '#c9303a'; c.font = '400 44px Kurale, serif'; c.fillText(from, 540, 1272); }
  }
};
