// «Привіт, Україно!»: мапа, на яку люди надсилають привітання. Адреса бази в routes.js (HELLO), схема бази в resursy/pryvit/baza.sql.
// Поки база не підключена, сторінки на сайті немає. На localhost вона працює з вигаданими прикладами.
if (SLUG.hello) GAMES.hello = ({ V, $, $$, page, live }) => {
  const LIM = 140, HINT = ['Україно, з Новим роком! Бажаю тобі ', 'Привіт усім із мого рідного міста! Хай ', 'Вітаю кожного, хто це читає. Нехай у вашому домі ', 'Обіймаю всіх, хто зараз ', 'Мої любі земляки, хай наступний рік ', 'Бажаю кожній родині '];
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), form = (n, a, b) => { const x = n % 10, y = n % 100; return x > 0 && x < 5 && (y < 11 || y > 14) ? a : b; };
  // Севастополь у списку форми стоїть окремо, як Київ (вирішила Дарʼя, 30.12), а в базі й на мапі це Крим із містом Севастополь: окремого контуру, лічби й «ще чекаємо» в нього немає
  const SEV = 'Севастополь', isSev = (g) => g.c === SEV;
  const IX = Object.fromEntries(UA.map((o, i) => [o.id, i])), from = (g) => isSev(g) ? 'м. ' + SEV : !g.c || UA[g.o].n === 'м. ' + g.c ? UA[g.o].n : `${g.c}, ${UA[g.o].n}`;
  let dead = false, timer = 0, poll = 0, card = null, mine = null, total = 0, L = [], draft = store.get('hello-draft', { t: '', o: '', c: '' }); const ids = new Set(), own = new Set(), key = (g) => g.o + '|' + g.t; // own: свої листівки, яких база ще не віддала
  V.innerHTML = page('Привіт, Україно!', `<p class="lead" id="hs" role="status">Збираємо привітання…</p><div id="hw"><div id="hm"><svg viewBox="-6 -10 1012 690" role="group" aria-label="Мапа України"><defs id="hx"></defs><g id="hl"></g><g class="h-deco" id="hd"></g><g id="hz">${UA.map((o, i) => `<g data-z="${i}"></g>`).join('')}</g><g id="hv" pointer-events="none"></g></svg><div id="hk"></div></div></div><button class="big" id="ha">Написати привітання</button><aside id="hf" aria-labelledby="hft"><div class="f-top"><h2 id="hft">Вісті з мапи</h2><p id="hfs"></p><p id="hfl"></p><button type="button" id="hfo" aria-expanded="false" aria-controls="hfb">Почитати</button></div><div id="hfb"><div id="hfr" tabindex="0" role="region" aria-label="Стрічка привітань"><h3>Щойно прилетіли</h3><ul id="hfn"></ul><h3>Усі привітання</h3><ul id="hfa"></ul></div><button type="button" id="hfu" hidden>Є нові привітання</button><div id="hfq"></div></div></aside><dialog id="hg"></dialog>`, 'party');
  $('.page').classList.add('hello'); const map = $('#hm svg'), dlg = $('#hg'), box = $('#hm');

  // ---------- мапа ----------
  $('#hl').innerHTML = `<g transform="translate(0 9)">${UA.map((o) => `<path class="h-sh" d="${o.d}"/>`).join('')}</g>${UA.map((o) => `<path class="h-ed" d="${o.d}"/>`).join('')}${UA.map((o, i) => `<path class="h-ob" data-o="${i}" d="${o.d}" tabindex="0" role="button" aria-label="${o.n}"/>`).join('')}<circle class="h-kc" cx="465" cy="181" r="46" fill="transparent" aria-hidden="true"/>`;
  const wv = ([x, y]) => `<path d="M${x} ${y}q6-6 12 0t12 0 12 0" fill="none" stroke="#a9bfee" stroke-width="2.4"/>`;
  $('#hd').innerHTML = [[505, 596], [545, 640], [820, 560], [850, 584], [470, 655]].map(wv).join('') + '<text x="520" y="622">Чорне море</text><text x="850" y="545">Азовське море</text>';
  const rnd = (a) => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  // Маленька зірочка означає одне привітання. 5, 10, 25 і 100 привітань з однієї області складаються в більші зірки (вирішила Дарʼя, 30.12). Зірки не натискаються: дотик проходить до області.
  // Стоять вони навмисно не на самому місті. SP: місця всередині області [x, y, відстань до межі]
  const SUM = [1, 5, 10, 25, 100], RAY = () => innerWidth < 800 ? [11.5, 16.5, 21, 27, 36] : [8.5, 12.5, 16, 20.5, 29];
  const SP = UA.map((o) => {
    const segs = (d) => d.split('M').slice(1).flatMap((q) => { const n = q.match(/-?[\d.]+/g).map(Number), P = []; for (let i = 0; i < n.length; i += 2) P.push([n[i], n[i + 1]]); return P.map((a, i) => [a, P[(i + 1) % P.length]]); });
    const E = segs(o.d), C = o.id === 'kyiv' ? segs(UA[IX['kyiv-city']].d) : [], inside = (T, x, y) => T.reduce((r, [a, b]) => (a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0] ? !r : r, false);
    const far = (x, y) => { let m = 1e9; for (const [a, b] of [...E, ...C]) { const u = b[0] - a[0], v = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * u + (y - a[1]) * v) / (u * u + v * v || 1))); m = Math.min(m, Math.hypot(x - a[0] - t * u, y - a[1] - t * v)); } return m; };
    const X = E.map((e) => e[0][0]), Y = E.map((e) => e[0][1]), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y), st = Math.min(7, (x1 - x0) / 12), out = []; for (let y = y0; y < y1; y += st) for (let x = x0; x < x1; x += st) if (inside(E, x, y) && !inside(C, x, y)) out.push([x, y, far(x, y)]);
    return out;
  });
  // Кожна наступна зірка стає якнайдалі від попередніх і від межі, але не торкається їх. EX: наскільки помпони й стрічки виходять за промені. Повертає лише ті, що вмістилися
  const EX = [1.02, 1.08, 1.08, 1.08, 1.18], lay = (o, Z, pad) => { const r = rnd(o + 9), J = SP[o].map(() => r() * 3), D = []; for (const z of Z) { const e = z.r * EX[z.t]; let top = -1e9, q = null; SP[o].forEach(([x, y, m], i) => { if (m < e + 1) return; let d = 1e9; for (const w of D) d = Math.min(d, Math.hypot(x - w.x, y - w.y) - w.r * EX[w.t] - e); if (d < pad) return; const v = Math.min(d, (m - e) * 1.7) - J[i]; if (v > top) { top = v; q = [x, y]; } }); if (!q) break; [z.x, z.y] = q; D.push(z); } return D; };
  // «Зоря щедрувальників» (обрала Дарʼя, 30.12): паперові промені, помпони, стрічки лише на 100. Кожен вид намальовано раз у <defs>, на мапі лише посилання <use>.
  // Кути від верху за годинником, розмір 100. Стани: '' звичайна, 'see' синя, яку читають, 'me' своя, з темним контуром
  const GOLD = ['#8a5200', '#c47f0c', '#f0ab1f', '#ffd766'], TEAL = ['#0b4a43', '#14766a', '#23a18d', '#7fdcc6'], LILAC = ['#3b2275', '#5e3bab', '#8a62d8', '#c3a8f7'], ROSE = ['#7a1f55', '#ab3479', '#d95a9f', '#f8a9cf'], BLUE = ['#102a78', '#1c46ab', '#2f6be0', '#8fb8ff'];
  const zoria = (t, st) => {
    const c = st === 'see' ? BLUE : [GOLD, TEAL, LILAC, ROSE][t], G = GOLD, e = st === 'me' ? '#1b2352' : c[0], n = t > 2 ? 12 : 8, w = t > 2 ? 15 : 22.5, len = [98, 88, 88, 86][t], R = [24, 28, 32, 38][t], valley = [40, 46, 48, 56][t];
    const P = (q, a) => [q * Math.sin(a * Math.PI / 180), -q * Math.cos(a * Math.PI / 180)].map((v) => +v.toFixed(1)), each = (k, f) => Array.from({ length: k }, (_, i) => f(i * 360 / k, i)).join('');
    const half = (a, s, l, fill, ln) => `<path d="M${P(valley, a + s * w).join(' ')}L${P(l, a).join(' ')}L${P(8, a).join(' ')}z" fill="${fill}" ${ln}/>`;
    const rays = each(n, (a, i) => { const odd = t && i % 2, C = odd ? G : c, l = i % 2 ? len * (t ? .86 : .8) : len, ln = `stroke="${odd ? G[0] : e}" stroke-width="${t ? 3 : st === 'me' ? 9 : 5}" stroke-linejoin="round" paint-order="stroke"`; return half(a, -1, l, C[3], ln) + half(a, 1, l, C[2], ln); });
    const pom = t ? each(n, (a, i) => { const [x, y] = P((i % 2 ? len * .86 : len) + 5, a); return `<circle cx="${x}" cy="${y}" r="${i % 2 ? 6 : 8}" fill="${i % 2 ? c[2] : G[3]}" stroke="${i % 2 ? c[0] : G[0]}" stroke-width="2.5"/>`; }) : '';
    const mid = !t ? `<circle r="11" fill="${c[1]}"/>` : `<circle r="${R - 7}" fill="none" stroke="${G[2]}" stroke-width="4" stroke-dasharray="${t > 2 ? '5 4.7' : '4 4.5'}"/>` + (t > 1 ? each(t > 2 ? 8 : 6, (a) => `<ellipse cy="${t > 2 ? -18 : -14}" rx="${t > 2 ? 6.5 : 6}" ry="${t > 2 ? 12 : 10}" fill="${c[2]}" transform="rotate(${a})"/>`) : '') + `<circle r="${t > 1 ? 7 : 11}" fill="${t > 1 ? G[2] : c[2]}"/>`;
    return `<g id="hz${t}${st}" transform="scale(.065)">${rays}${pom}<circle r="${R}" fill="${t ? '#fffaf0' : '#fff6d2'}" stroke="${e}" stroke-width="${t ? 4 : 5}"/>${mid}</g>`;
  };
  // Зірка на 100 привітань (Дарʼя, 30.12): золоте проміння позаду, спереду промені чотирьох кольорів, у серединці квітка з них усіх, унизу шість стрічок
  const sotnia = (st) => {
    const F = st ? [BLUE] : [ROSE, TEAL, LILAC, BLUE], G = GOLD, P = (q, a) => [q * Math.sin(a * Math.PI / 180), -q * Math.cos(a * Math.PI / 180)].map((v) => +v.toFixed(1)), each = (k, f, a0 = 0) => Array.from({ length: k }, (_, i) => f(a0 + i * 360 / k, i, F[i % F.length])).join('');
    const ray = (a, w, v, l, C) => [[-1, 3], [1, 2]].map(([s, i]) => `<path d="M${P(v, a + s * w).join(' ')}L${P(l, a).join(' ')}L${P(8, a).join(' ')}z" fill="${C[i]}" stroke="${C[1]}" stroke-width="2.5" stroke-linejoin="round" paint-order="stroke"/>`).join(''), ball = (q, a, s, C, i) => { const [x, y] = P(q, a); return `<circle cx="${x}" cy="${y}" r="${s}" fill="${C[i]}" stroke="${C[0]}" stroke-width="2"/>`; };
    const tails = [[-40, TEAL], [-25, GOLD], [-9, ROSE], [9, BLUE], [25, GOLD], [40, LILAC]].map(([x, k]) => `<path d="M${x * .6 - 5} 40C${x - 8} 74 ${x * 1.2 + 2} 92 ${x * 1.25 - 6} ${122 - Math.abs(x) * .2}l6-6 7 6C${x * 1.2 + 14} 94 ${x + 5} 74 ${x * .6 + 6} 40z" fill="${k[2]}" stroke="${k[0]}" stroke-width="2"/>`).join('');
    return `<g id="hz4${st}" transform="scale(.065)">${tails}${each(8, (a) => ray(a, 22.5, 54, 92, G) + ball(95, a, 7, G, 3), 22.5)}${each(8, (a, i, C) => ray(a, 20, 48, 92, C) + ball(95, a, 9, C, 2))}<circle r="39" fill="#fffaf0" stroke="${G[1]}" stroke-width="6"/>${each(8, (a, i, C) => `<ellipse cy="-21" rx="8" ry="13" fill="${C[2]}" transform="rotate(${a})"/>`)}<circle r="11" fill="${G[2]}"/></g>`;
  };
  $('#hx').innerHTML = [0, 1, 2, 3].map((t) => zoria(t, '') + zoria(t, 'see')).join('') + zoria(0, 'me') + sotnia('') + sotnia('see');
  const cnt = UA.map(() => 0), Zs = UA.map(() => []), art = (t, st = '') => `<g class="h-z z${t}"><use href="#hz${t}${st}"/></g>`; let seen = null, born = null; // born: щойно прилетіла, крутиться
  const star = (z, isNew) => `<g transform="translate(${z.x} ${z.y}) scale(${z.r / 6.5})"><g class="h-st ${z.me ? 'me' : ''} ${isNew ? 'new' : ''}">${art(z.t, z.me ? 'me' : '')}</g></g>`;
  // Привітання, яке людина зараз читає, світиться синім: синя зірка лягає поверх своєї
  const look = () => { const fresh = seen && seen === born; if (fresh) born = null; $('#hv').innerHTML = seen ? `<g class="h-st ${fresh ? 'new' : ''}" transform="translate(${seen.p[0]} ${seen.p[1]}) scale(${seen.p[2] / 6.5})">${art(seen.p[3], 'see')}</g>` : ''; $$('#hfr li').forEach((li) => li.classList.toggle('on', li.g === seen)); };
  const draw = (o, fresh) => {
    // Привітання області за порядком складаються в найбільші зірки, які виходять, а решта, до чотирьох найновіших, лишається маленькими. Своє стоїть окремо, друге за чергою: у тісному Києві головніша велика зірка
    const ray = RAY(), G = L.filter((g) => g.o === o && g !== mine), A = []; let at = 0, Z = [];
    for (let t = SUM.length - 1; t >= 0; t--) while (G.length - at >= SUM[t]) { A.push({ t, G: G.slice(at, at + SUM[t]) }); at += SUM[t]; } if (mine?.o === o) A.splice(1, 0, { t: 0, me: true, G: [mine] });
    // Розмір зірок підбираємо під область: найбільший, за якого всі стоять на її території. Дрібніше за 0,45 вже не розгледіти, тоді лишаємо ті, що вмістилися, починаючи з найбільших: усі привітання є у списку області
    for (let k = 1; k > .1; k *= .93) { for (const z of A) z.r = ray[z.t] * k * (z.me ? 1.4 : 1); Z = lay(o, A, 2.5 * k); if (Z.length === A.length || (k < .48 && Z.length)) break; } Zs[o] = Z;
    for (const z of A) for (const g of z.G) { const q = Z.includes(z) ? z : Z[0]; g.p = [q.x, q.y, q.r, q.t]; }
    $(`#hz [data-z="${o}"]`).innerHTML = Z.map((z) => star(z, fresh && z.G.includes(fresh))).join(''); $(`[data-o="${o}"]`).setAttribute('aria-label', `${UA[o].n}, ${cnt[o]} ${form(cnt[o], 'привітання', 'привітань')}`); if (seen?.o === o) look();
  };
  const legend = () => { const top = Math.max(0, ...Zs.flat().map((z) => z.t)), pic = (st, t, n) => `<span><svg viewBox="-7 -7 14 14">${art(t, st)}</svg>${n}</span>`; $('#hk').innerHTML = L.length ? `${top ? '<b>Привітань з області</b>' : ''}${SUM.slice(0, top + 1).map((n, t) => pic('', t, top ? n : 'привітання')).join('')}<div>${pic('see', 0, 'читаєш зараз')}</div>` : ''; };
  const place = (g) => { cnt[g.o]++; g.n = L.push(g); }; let was = null; // was: де стояла своя листівка, поки не надіслали нову
  const redraw = () => { UA.forEach((o, i) => draw(i)); legend(); };
  const put = (g) => { born = g; place(g); if (was !== null && was !== g.o) draw(was); was = mine ? mine.o : null; draw(g.o, g); legend(); tell(); feedNew(g); };
  // Уже опубліковані привітання стають на мапу всі разом і без анімації
  const fill = (rows) => { ids.clear(); own.clear(); L = []; cnt.fill(0); mine = null; const G = add(rows), m = store.get('hello-mine', null); if (m && m.o in IX && !G.some((g) => g.o === IX[m.o] && g.t === m.t)) { G.push(mine = { ...m, o: IX[m.o] }); own.add(key(mine)); } G.forEach(place); was = mine ? mine.o : null; if (seen) seen = L.find((g) => g.o === seen.o && g.t === seen.t) || null; redraw(); look(); feedAll(); };
  const tell = (t) => { const n = Math.max(total, L.length); $('#hs').textContent = t || (n ? `Уже ${n} ${form(n, 'привітання', 'привітань')} з усієї країни. Торкнися області, щоб прочитати.` : 'Тут іще тихо. Напиши перше привітання!'); };

  // ---------- «Вісті з мапи»: стрічка праворуч від мапи, на телефоні згорнута під кнопкою ----------
  // Угорі найновіші, нижче решта впереміш. Порядок випадковий, але сталий, доки сторінка відкрита: стрічка не стрибає під час читання
  const NEW = 3, NEWMAX = 6, seed = Math.floor(Math.random() * 1e9), mix = (n) => rnd(seed ^ Math.imul(n, 2654435761))(), feed = $('#hf'), roll = $('#hfr'), up = $('#hfu'); let rest = [];
  const row = (g, isNew) => { const li = document.createElement('li'), b = document.createElement('button'); b.type = 'button'; b.className = isNew ? 'new' : ''; b.innerHTML = `<svg viewBox="-7 -7 14 14" aria-hidden="true">${art(0)}${art(0, 'see')}</svg><b>${esc(g.t)}</b><span>${esc(from(g))}${g === mine ? ', твоя листівка' : ''}</span>`; b.onclick = () => { if (matchMedia(TALL).matches) box.scrollIntoView({ block: 'center' }); show(g); }; li.g = g; li.classList.toggle('on', g === seen); li.append(b); return li; };
  const TALL = 'not all and (min-aspect-ratio:1/1) and (min-width:800px)';
  const more = () => $('#hfa').append(...rest.splice(0, 30).map((g) => row(g)));
  const heads = () => {
    // Рахуємо 25: 24 області й Крим. Київ на мапі окремо, але в лічбі він разом із Київщиною
    const reg = UA.map((o, i) => i).filter((i) => UA[i].id !== 'kyiv-city'), has = (i) => cnt[i] || (UA[i].id === 'kyiv' && cnt[IX['kyiv-city']]), n = reg.filter(has).length, q = reg.filter((i) => !has(i)).sort((a, b) => mix(a + 1) - mix(b + 1)).slice(0, 4), last = $('#hfn li')?.g;
    $('#hfs').textContent = !n ? 'Тут зʼявляться привітання з усієї країни' : n === reg.length ? 'Озвалася вся Україна' : `Уже пишуть із ${n} ${n % 10 === 1 && n !== 11 ? 'області' : 'областей'}`; $('#hfl').textContent = last ? last.t : $('#hfs').textContent;
    $('#hfq').innerHTML = q.length ? `<h3>Звідси ще чекаємо</h3><div>${q.map((i) => `<button type="button" data-q="${i}">${UA[i].n}</button>`).join('')}</div>` : ''; $$('#hfr h3').forEach((h) => { h.hidden = !h.nextElementSibling.children.length; });
  };
  const feedAll = () => { const G = L.slice().reverse(); rest = G.slice(NEW).sort((a, b) => mix(a.id) - mix(b.id)); $('#hfn').replaceChildren(...G.slice(0, NEW).map((g) => row(g))); $('#hfa').replaceChildren(); more(); heads(); };
  // Нове привітання стає першим. Якщо людина читає нижче, стрічку не чіпаємо, лише показуємо кнопку
  const feedNew = (g) => { const n = $('#hfn'), far = roll.scrollTop > 40, h = roll.scrollHeight, y = roll.scrollTop; n.prepend(row(g, true)); while (n.children.length > NEWMAX) { rest.splice(Math.floor(Math.random() * (rest.length + 1)), 0, n.lastChild.g); n.lastChild.remove(); } heads(); if (far) { roll.scrollTop = y + roll.scrollHeight - h; up.hidden = g === mine; } };
  roll.onscroll = () => { if (roll.scrollTop < 40) up.hidden = true; if (rest.length && roll.scrollTop + roll.clientHeight > roll.scrollHeight - 300) more(); };
  up.onclick = () => { up.hidden = true; roll.scrollTo({ top: 0, behavior: Fx.still ? 'auto' : 'smooth' }); roll.focus({ preventScroll: true }); };
  $('#hfo').onclick = (e) => { const on = feed.classList.toggle('open'); e.currentTarget.setAttribute('aria-expanded', on); e.currentTarget.textContent = on ? 'Згорнути' : 'Почитати'; if (on) feed.scrollIntoView({ block: 'nearest', behavior: Fx.still ? 'auto' : 'smooth' }); };
  $('#hfq').onclick = (e) => { const b = e.target.closest('[data-q]'); if (b) { draft.o = UA[b.dataset.q].id; draft.c = ''; write(); } };

  // ---------- листівка: відкривається лише з дотику до рядка стрічки або після надсилання своєї ----------
  const drop = () => { card?.remove(); card = null; if (seen) { seen = null; look(); } $$('.h-ob.on').forEach((e) => e.classList.remove('on')); };
  const show = (g) => {
    drop(); clearTimeout(timer); seen = g; look(); const b = box.getBoundingClientRect(), k = b.width / 1012, c = document.createElement('button'); c.className = 'h-card'; c.innerHTML = `<svg viewBox="0 0 28 34" aria-hidden="true"><path d="M1 1h26v32H1z" fill="#dfe9fa" stroke="#b9c8ea" stroke-dasharray="3 2"/><path d="M14 6l6 9h-3l5 8H6l5-8H8zM12 23h4v4h-4z" fill="#5f9c88" stroke="none"/></svg><b>${esc(g.t)}</b><i>${esc(from(g))}</i>`; box.append(c); card = c; $(`[data-o="${g.o}"]`).classList.add('on');
    const w = c.offsetWidth, h = c.offsetHeight, X0 = (g.p[0] + 6) * k, Y0 = (g.p[1] + 10) * k, room = b.top - $('#hs').getBoundingClientRect().bottom - 4, up = Y0 - h / 2 - 16, x = Math.min(Math.max(X0, w / 2), b.width - w / 2), y = up - h / 2 >= -room ? up : Math.min(Y0 + h / 2 + 16, b.height - h / 2 + 8);
    c.style.left = x + 'px'; c.style.top = y + 'px'; c.style.transformOrigin = `${X0 - x + w / 2}px ${Y0 - y + h / 2}px`;
    const end = () => { if (card !== c) return; c.classList.add('go'); setTimeout(() => { if (card !== c) return; drop(); }, Fx.still ? 0 : 400); }; c.onclick = () => { clearTimeout(timer); end(); }; timer = setTimeout(end, 9000);
  };

  // ---------- база ----------
  const api = (q, o = {}) => fetch(`${HELLO.url}/rest/v1/hello${q}`, { ...o, headers: { apikey: HELLO.key, ...(HELLO.key.startsWith('eyJ') ? { Authorization: 'Bearer ' + HELLO.key } : {}), ...o.headers }, cache: 'no-store', signal: AbortSignal.timeout?.(12000) });
  const add = (rows) => rows.filter((r) => r.o in IX && !ids.has(r.id)).map((r) => { ids.add(r.id); return { id: r.id, o: IX[r.o], c: r.c || '', t: r.t }; }).filter((g) => !own.delete(key(g)));
  // Памʼять браузера: at, коли востаннє завантажували все; rows, привітання, як їх віддала база, від найдавнішого. Понад MEM не тримаємо, щоб лишилося місце для ігор: тоді зберігаємо останню тисячу, лише щоб було що показати без мережі
  const MEM = 10000, FULL = 6 * 3600000, keepAll = () => store.set('hello-last', all.length > MEM ? { at: 0, rows: all.slice(-1000) } : { at, rows: all });
  const count = (r) => { const n = parseInt((r.headers.get('content-range') || '').split('/')[1], 10); return n >= 0 ? n : -1; };
  // Довантажуємо лише нові й двісті номерів із запасом. Давніші беремо з памʼяті, якщо в базі їх стільки само: прибране чи показане пізніше привітання змінює лічбу, і тоді завантажуємо все. Виправлений текст лічби не змінює, тому раз на шість годин (FULL) теж беремо все
  const light = async (mem) => {
    const age = Date.now() - mem.at, edge = (mem.rows.at(-1)?.id || 0) - 200, past = mem.rows.filter((x) => x.id <= edge); if (!past.length || !(age >= 0 && age < FULL)) return null;
    try { const [a, b] = await Promise.all([api(`?select=id&id=lte.${edge}`, { method: 'HEAD', headers: { Prefer: 'count=exact' } }), api(`?select=id,o,c,t&order=id.desc&limit=1000&id=gt.${edge}`)]); if (!a.ok || !b.ok || count(a) !== past.length) return null; const rows = await b.json(); return rows.length < 1000 ? [...rows, ...past.reverse()] : null; } catch { return null; }
  };
  let all = [], at = 0, fail = 0, part = false, going = false, last = Date.now(), lastWide = last;
  const load = async (first, wide) => {
    if (HELLO.demo) { if (first) { const s = document.createElement('script'); s.src = 'resursy/pryvit/demo.js'; s.onload = () => { if (dead) return; fill(HELLO_DEMO); tell(); }; document.head.append(s); } return; }
    // Минулі привітання видно одразу, ще до відповіді бази
    let mem = first ? store.get('hello-last', null) : null; if (Array.isArray(mem)) mem = { at: 0, rows: mem }; if (!mem?.rows) mem = { at: 0, rows: [] }; if (first && !L.length && mem.rows.length) { fill(mem.rows); tell(); }
    const top = ids.size ? [...ids].reduce((a, b) => Math.max(a, b)) : 0; let rows = first ? await light(mem) : null; const quick = !!rows; if (quick) { total = rows.length; part = false; }
    // Зазвичай питаємо лише про новіші за останнє. Зрідка (wide) беремо із запасом у сто номерів: привітання, яке чекало на перевірку, може зʼявитися пізніше за новіші
    if (!quick) try { const r = await api(`?select=id,o,c,t&order=id.desc&limit=1000${first ? '' : `&id=gt.${wide ? Math.max(0, top - 100) : top}`}`, first ? { headers: { Prefer: 'count=exact' } } : {}); if (r.ok) { rows = await r.json(); total = first ? Math.max(0, count(r)) : total + rows.filter((x) => !ids.has(x.id)).length; } } catch {}
    // База віддає щонайбільше тисячу рядків за раз, тож давніші добираємо частинами. Не добрали через збій (part): наступного разу почнемо спочатку
    if (first && !quick) { part = !rows; while (rows && rows.length && rows.length < total && !dead) { let p = null; try { const r = await api(`?select=id,o,c,t&order=id.desc&limit=1000&id=lt.${rows.at(-1).id}`); if (r.ok) p = await r.json(); } catch {} if (!p) { part = true; break; } if (!p.length) break; rows.push(...p); } }
    fail = rows && !part ? 0 : Math.min(fail + 1, 4); if (dead) return; if (first && !rows) return tell(L.length ? 'Немає зв’язку. Показуємо привітання, збережені минулого разу.' : 'Щоб побачити привітання, потрібен інтернет.'); if (!rows) return;
    rows.reverse(); if (first) { all = rows; at = quick ? mem.at : part ? 0 : Date.now(); if (!part || all.length > mem.rows.length) keepAll(); fill(rows); return tell(); }
    const fresh = rows.filter((x) => !ids.has(x.id)); if (fresh.length) { all = [...all, ...fresh].sort((a, b) => a.id - b.id); keepAll(); }
    const G = add(rows); G.forEach(put);
  };

  // ---------- вікна ----------
  const back = $('#ha'); let busy = false; dlg.onclick = (e) => { if (e.target === dlg && !busy) dlg.close(); }; dlg.oncancel = (e) => { if (busy) e.preventDefault(); }; // поки листівка летить, форму не закрити: надіслане вже не скасувати
  const list = (i) => { drop(); const G = L.filter((g) => g.o === i).reverse(); dlg.innerHTML = `<div class="paper"><h2>${UA[i].n} вітає Україну</h2>${G.length ? `<ul class="h-list">${G.map((g) => `<li><b>${esc(g.t)}</b><span>${esc(from(g))}</span></li>`).join('')}</ul>` : '<p>Звідси ще ніхто не писав. Твоє привітання буде першим.</p>'}<div class="row"><button id="hc">Закрити</button><button class="big" id="hq">Написати звідси</button></div></div>`; $('#hc').onclick = () => dlg.close(); $('#hq').onclick = () => { draft.o = UA[i].id; draft.c = ''; write(); }; if (!dlg.open) dlg.showModal(); };
  const check = (v) => v.length < 5 ? 'Напиши хоча б кілька слів' : HINT.some((h) => h.trim() === v.replace(/[\s.…!]+$/, '')) ? 'Це лише початок. Допиши своїми словами' : /https?:|www\.|@|[a-z0-9-]+\.[a-z]{2,}/i.test(v) ? 'Без посилань і нікнеймів, будь ласка' : /\d{7,}/.test(v.replace(/[\s()+-]/g, '')) ? 'Без номерів телефонів і карток, будь ласка' : draft.o === '' ? 'Обери область, звідки ти родом' : '';
  const write = () => {
    drop(); const opt = () => { const u = UA[IX[draft.o]]; const one = (c) => `<option ${c === draft.c ? 'selected' : ''}>${c}</option>`, main = u?.c[0][0]; return `<option value="">Лише область</option>${!u || !TOWNS[u.id] || isSev(draft) ? '' : one(main) + TOWNS[u.id].split('|').map((s, i) => `<optgroup label="${i ? 'Селища' : 'Міста'}">${s.split(',').filter((c) => c !== main).map(one).join('')}</optgroup>`).join('')}`; };
    dlg.innerHTML = `<form class="paper" novalidate><h2>Привітання для всієї України</h2><textarea id="ht" rows="4" maxlength="${LIM}" aria-label="Текст привітання" placeholder="Напиши своїми словами">${esc(draft.t)}</textarea><div class="row"><button type="button" id="hh">Підказати початок</button><span id="hn"></span></div><div class="h-two"><label class="f">Звідки ти родом<select id="ho"><option value="">Обери область</option>${[...UA, { id: 'sevastopol', n: 'м. ' + SEV }].sort((a, b) => a.n.replace('м. ', '').localeCompare(b.n.replace('м. ', ''), 'uk')).map((o) => `<option value="${o.id}" ${o.id === (isSev(draft) ? 'sevastopol' : draft.o) ? 'selected' : ''}>${o.n}</option>`).join('')}</select></label><label class="f">Місто або селище<select id="hy">${opt()}</select></label></div><p id="he" role="alert"></p><p class="h-sm">Привітання побачать усі приблизно за 5 хвилин, а сумнівне спершу перевірить людина. Не пиши прізвищ, телефонів і адрес. Текст, область і місто зберігаються в нашій базі до 31 січня. Докладніше: <a ${Route.to('privacy')}>Приватність і правила</a></p><div class="row"><button type="button" id="hc">Скасувати</button><button class="big" id="hq">Надіслати листівку</button></div></form>`;
    const t = $('#ht'), er = (m) => { $('#he').textContent = m; }, keep = () => { $('#hn').textContent = `Ще ${LIM - t.value.length}`; store.set('hello-draft', draft); }; keep();
    t.oninput = () => { draft.t = t.value; keep(); er(''); }; $('#ho').onchange = (e) => { const sev = e.target.value === 'sevastopol'; draft.o = sev ? 'crimea' : e.target.value; draft.c = sev ? SEV : ''; $('#hy').innerHTML = opt(); keep(); er(''); }; $('#hy').onchange = (e) => { draft.c = e.target.value; keep(); };
    $('#hh').onclick = () => { if (t.value.trim() && !HINT.some((h) => h.trim() === t.value.trim())) return er('Спершу очисти поле, щоб не загубити написане'); let h; do h = HINT[Math.floor(Math.random() * HINT.length)]; while (h === t.value); t.value = draft.t = h; keep(); t.focus(); t.setSelectionRange(h.length, h.length); }; $('#hc').onclick = () => dlg.close(); $('.h-sm a').onclick = () => { keep(); dlg.close(); };
    $('form').onsubmit = async (e) => {
      e.preventDefault(); const v = t.value.trim().replace(/\s+/g, ' '), bad = check(v); if (bad) return er(bad); const b = $('#hq'), row = { o: draft.o, c: draft.c || null, t: v }, f = $('form'); busy = f.inert = b.disabled = $('#hc').disabled = true; b.textContent = 'Надсилаємо…'; let st = 0;
      if (HELLO.demo) st = 201; else try { st = (await api('', { method: 'POST', body: JSON.stringify(row), headers: { 'Content-Type': 'application/json', Prefer: 'return=minimal' } })).status; } catch (x) { if (x?.name === 'TimeoutError') st = -1; }
      busy = f.inert = b.disabled = false; if (f.isConnected) $('#hc').disabled = false; b.textContent = 'Надіслати листівку';
      if (st !== 201) { if (dead || !f.isConnected) return; return er(st === -1 ? 'Відповіді немає, але листівка могла дійти. Глянь на мапу за 5 хвилин, перш ніж надсилати знову.' : st === 429 ? 'Сьогодні дуже багато листівок. Текст збережено, спробуй за годину.' : st === 401 || st === 403 ? 'Збір привітань уже завершено. Дякуємо!' : st === 400 ? 'Такий текст надіслати не можна. Спробуй прибрати цифри й посилання.' : 'Немає зв’язку. Текст збережено, спробуй ще раз пізніше.'); }
      window.Stat?.ev('hello_sent'); store.set('hello-mine', row); if (dead) draft = store.get('hello-draft', draft); const same = (draft.t || '').trim().replace(/\s+/g, ' ') === v; if (same) { draft = { t: '', o: '', c: '' }; store.set('hello-draft', draft); } if (dead) return; if (mine) { mine = null; $$('.h-st.me').forEach((x) => x.classList.remove('me')); } mine = { o: IX[row.o], c: row.c || '', t: v }; own.add(key(mine)); clearTimeout(timer); put(mine); if (same) dlg.close(); clearTimeout(timer); tell('Твоя листівка вже на мапі. Решта побачить її приблизно за 5 хвилин або після перевірки.'); if (!dlg.open) show(mine);
    };
    if (!navigator.onLine) er('Зараз немає інтернету. Можна написати, текст збережеться, а надіслати пізніше.'); if (!dlg.open) dlg.showModal(); t.focus();
  };
  // Київ на телефоні дрібний, тож дотик поруч із ним ловить невидиме коло. Екранний читач його не бачить і відкриває саму область
  $('.h-kc').onclick = () => list(IX['kyiv-city']);
  back.onclick = write; $$('.h-ob').forEach((p) => { p.onclick = () => list(+p.dataset.o); p.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); p.onclick(); } }; });
  // Зірка повертається під мишкою, але лишається прозорою для натискання: його отримує область. Синя, яку читають, лежить зверху й крутиться разом зі своєю
  const spin = (e) => {
    const { x, y } = new DOMPoint(e.clientX, e.clientY).matrixTransform(map.getScreenCTM().inverse()), on = e.type === 'pointermove' && e.pointerType === 'mouse';
    Zs.forEach((Z, o) => Z.forEach((z, i) => { const hit = on && Math.hypot(x - z.x, y - z.y) < z.r * EX[z.t]; $(`#hz [data-z="${o}"]`).children[i]?.firstChild.classList.toggle('hv', hit); if (seen && seen.p[0] === z.x && seen.p[1] === z.y) $('#hv .h-st')?.classList.toggle('hv', hit); }));
  };
  map.onpointermove = map.onpointerleave = spin;
  const wide = matchMedia('(min-width:800px)'); wide.addEventListener('change', redraw); live(() => wide.removeEventListener('change', redraw));
  // Живе оновлення: щохвилини й коли людина повертається на вкладку, але не частіше ніж раз на 45 секунд. Із запасом раз на 5 хвилин. Якщо база не відповідає, питаємо дедалі рідше, до 12 хвилин
  const run = async (first, wide) => { going = true; try { await load(first, wide); } finally { going = false; } }; // лише одне завантаження за раз
  const pull = () => { const t = Date.now(); if (going || document.hidden || !navigator.onLine || t - last < 45000 * 2 ** fail) return; const wide = t - lastWide > 285000; last = t; if (wide) lastWide = t; run(part, wide); };
  heads(); run(true); poll = setInterval(pull, 60000); document.addEventListener('visibilitychange', pull); live(() => { dead = true; clearTimeout(timer); clearInterval(poll); document.removeEventListener('visibilitychange', pull); });
};
