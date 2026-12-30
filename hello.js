// «Привіт, Україно!»: мапа, на яку люди надсилають привітання. Адреса бази в routes.js (HELLO), схема бази в resursy/pryvit/baza.sql.
// Поки база не підключена, сторінки на сайті немає. На localhost вона працює з вигаданими прикладами.
if (SLUG.hello) GAMES.hello = ({ V, $, $$, page, live }) => {
  const LIM = 140, HINT = ['Україно, з Новим роком! Бажаю тобі ', 'Привіт усім із мого рідного міста! Хай ', 'Вітаю кожного, хто це читає. Нехай у вашому домі ', 'Обіймаю всіх, хто зараз ', 'Мої любі земляки, хай наступний рік ', 'Бажаю кожній родині '];
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), form = (n, a, b) => { const x = n % 10, y = n % 100; return x > 0 && x < 5 && (y < 11 || y > 14) ? a : b; };
  const IX = Object.fromEntries(UA.map((o, i) => [o.id, i])), from = (g) => !g.c || UA[g.o].n === 'м. ' + g.c ? UA[g.o].n : `${g.c}, ${UA[g.o].n}`;
  let dead = false, timer = 0, poll = 0, card = null, mine = null, total = 0, L = [], draft = store.get('hello-draft', { t: '', o: '', c: '' }); const ids = new Set(), own = new Set(), key = (g) => g.o + '|' + g.t; // own: свої листівки, яких база ще не віддала
  V.innerHTML = page('Привіт, Україно!', `<p class="lead" id="hs" role="status">Збираємо привітання…</p><div id="hw"><div id="hm"><svg viewBox="-6 -10 1012 690" role="group" aria-label="Мапа України"><g id="hl"></g><g class="h-deco" id="hd"></g><g id="hz"></g></svg></div></div><button class="big" id="ha">Написати привітання</button><aside id="hf" aria-labelledby="hft"><div class="f-top"><h2 id="hft">Вісті з мапи</h2><p id="hfs"></p><p id="hfl"></p><button type="button" id="hfo" aria-expanded="false" aria-controls="hfb">Почитати</button></div><div id="hfb"><div id="hfr" tabindex="0" role="region" aria-label="Стрічка привітань"><h3>Щойно прилетіли</h3><ul id="hfn"></ul><h3>Усі привітання</h3><ul id="hfa"></ul></div><button type="button" id="hfu" hidden>Є нові привітання</button><div id="hfq"></div></div></aside><dialog id="hg"></dialog>`, 'party');
  $('.page').classList.add('hello'); const map = $('#hm svg'), dlg = $('#hg'), box = $('#hm');

  // ---------- мапа ----------
  $('#hl').innerHTML = `<g transform="translate(0 9)">${UA.map((o) => `<path class="h-sh" d="${o.d}"/>`).join('')}</g>${UA.map((o) => `<path class="h-ed" d="${o.d}"/>`).join('')}${UA.map((o, i) => `<path class="h-ob" data-o="${i}" d="${o.d}" tabindex="0" role="button" aria-label="${o.n}"/>`).join('')}`;
  const wv = ([x, y]) => `<path d="M${x} ${y}q6-6 12 0t12 0 12 0" fill="none" stroke="#a9bfee" stroke-width="2.4"/>`;
  $('#hd').innerHTML = [[505, 596], [545, 640], [820, 560], [850, 584], [470, 655]].map(wv).join('') + '<text x="520" y="622">Чорне море</text><text x="850" y="545">Азовське море</text>';
  // Зірочки стоять рівною сіткою всередині області й навмисно не показують саме місто
  const rnd = (a) => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const SP = UA.map((o, i) => { const p = $(`[data-o="${i}"]`), b = p.getBBox(), q = map.createSVGPoint(), out = [], r = rnd(i + 9); for (let y = b.y, n = 0; y < b.y + b.height; y += 19, n++) for (let x = b.x + n % 2 * 11; x < b.x + b.width; x += 22) if ([[0, 0], [9, 0], [-9, 0], [0, 9], [0, -9]].every(([u, v]) => { q.x = x + u; q.y = y + v; return p.isPointInFill(q); })) out.push([x, y, r()]); if (!out.length) out.push([b.x + b.width / 2, b.y + b.height / 2, 0]); return out.sort((a, c) => a[2] - c[2]); });
  const cnt = UA.map(() => 0), star = (g, isNew) => { const s = (innerWidth < 800 ? 1.75 : 1.15) * (g === mine ? 1.5 : 1); return `<g transform="translate(${g.p[0]} ${g.p[1]}) scale(${s})"><g class="h-st ${g.k ? 'b' : ''} ${g === mine ? 'me' : ''} ${isNew ? 'new' : ''}" data-s="${L.indexOf(g)}"><circle r="8" fill="transparent"/><path d="M0-6.500L1.500-1.700 5-5 1.900-1.300 6.500 0 1.900 1.300 5 5 1.500 1.700 0 6.500-1.500 1.700-5 5-1.900 1.300-6.500 0-1.900-1.300-5-5-1.500-1.700z"/></g></g>`; };
  // Зірочок не більше, ніж місць в області; решта привітань є у списку
  const seat = (g) => { const n = cnt[g.o]; g.p = SP[g.o][n % SP[g.o].length]; g.k = (n + g.o) % 3 === 0; g.full = n >= SP[g.o].length; };
  const place = (g, isNew) => { seat(g); cnt[g.o]++; L.push(g); return !g.full || g === mine ? star(g, isNew) : ''; };
  const put = (g) => { $('#hz').insertAdjacentHTML('beforeend', place(g, true)); tell(); feedNew(g); };
  // Уже опубліковані привітання стають на мапу всі разом і без анімації
  const fill = (rows) => { ids.clear(); own.clear(); L = []; cnt.fill(0); mine = null; const G = add(rows), m = store.get('hello-mine', null); if (m && m.o in IX && !G.some((g) => g.o === IX[m.o] && g.t === m.t)) { G.push(mine = { ...m, o: IX[m.o] }); own.add(key(mine)); } $('#hz').innerHTML = G.map((g) => place(g)).join(''); feedAll(); };
  const tell = (t) => { const n = Math.max(total, L.length); $('#hs').textContent = t || (n ? `Уже ${n} ${form(n, 'привітання', 'привітань')} з усієї країни. Торкнися зірочки або області.` : 'Тут іще тихо. Напиши перше привітання!'); };

  // ---------- «Вісті з мапи»: стрічка праворуч від мапи, на телефоні згорнута під кнопкою ----------
  // Угорі найновіші, нижче решта впереміш. Порядок випадковий, але сталий, доки сторінка відкрита: стрічка не стрибає під час читання
  const NEW = 3, NEWMAX = 6, seed = Math.floor(Math.random() * 1e9), mix = (n) => rnd(seed ^ Math.imul(n, 2654435761))(), feed = $('#hf'), roll = $('#hfr'), up = $('#hfu'); let rest = [];
  const row = (g, isNew) => { const li = document.createElement('li'), b = document.createElement('button'); b.type = 'button'; b.className = isNew ? 'new' : ''; b.innerHTML = `<svg viewBox="-7 -7 14 14" aria-hidden="true" class="${g.k ? 'b' : ''}"><path d="M0-6.500L1.500-1.700 5-5 1.900-1.300 6.500 0 1.900 1.300 5 5 1.500 1.700 0 6.500-1.500 1.700-5 5-1.900 1.300-6.500 0-1.900-1.300-5-5-1.500-1.700z"/></svg><b>${esc(g.t)}</b><span>${esc(from(g))}${g === mine ? ', твоя листівка' : ''}</span>`; b.onclick = () => { if (matchMedia(TALL).matches) box.scrollIntoView({ block: 'center' }); show(g); }; li.g = g; li.append(b); return li; };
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

  // ---------- листівка: відкривається лише з дотику до зірочки чи рядка стрічки або після надсилання своєї ----------
  const drop = () => { card?.remove(); card = null; $$('.h-ob.on').forEach((e) => e.classList.remove('on')); };
  const show = (g) => {
    drop(); clearTimeout(timer); const b = box.getBoundingClientRect(), k = b.width / 1012, c = document.createElement('button'); c.className = 'h-card'; c.innerHTML = `<svg viewBox="0 0 28 34" aria-hidden="true"><path d="M1 1h26v32H1z" fill="#dfe9fa" stroke="#b9c8ea" stroke-dasharray="3 2"/><path d="M14 6l6 9h-3l5 8H6l5-8H8zM12 23h4v4h-4z" fill="#5f9c88" stroke="none"/></svg><b>${esc(g.t)}</b><i>${esc(from(g))}</i>`; box.append(c); card = c; $(`[data-o="${g.o}"]`).classList.add('on');
    const w = c.offsetWidth, h = c.offsetHeight, X0 = (g.p[0] + 6) * k, Y0 = (g.p[1] + 10) * k, room = b.top - $('#hs').getBoundingClientRect().bottom - 4, up = Y0 - h / 2 - 16, x = Math.min(Math.max(X0, w / 2), b.width - w / 2), y = up - h / 2 >= -room ? up : Math.min(Y0 + h / 2 + 16, b.height - h / 2 + 8);
    c.style.left = x + 'px'; c.style.top = y + 'px'; c.style.transformOrigin = `${X0 - x + w / 2}px ${Y0 - y + h / 2}px`;
    const end = () => { if (card !== c) return; c.classList.add('go'); setTimeout(() => { if (card !== c) return; drop(); }, Fx.still ? 0 : 400); }; c.onclick = () => { clearTimeout(timer); end(); }; timer = setTimeout(end, 9000);
  };

  // ---------- база ----------
  const api = (q, o = {}) => fetch(`${HELLO.url}/rest/v1/hello${q}`, { ...o, headers: { apikey: HELLO.key, ...(HELLO.key.startsWith('eyJ') ? { Authorization: 'Bearer ' + HELLO.key } : {}), ...o.headers }, cache: 'no-store', signal: AbortSignal.timeout?.(12000) });
  const add = (rows) => rows.filter((r) => r.o in IX && !ids.has(r.id)).map((r) => { ids.add(r.id); return { id: r.id, o: IX[r.o], c: r.c || '', t: r.t }; }).filter((g) => !own.delete(key(g)));
  const load = async (first) => {
    if (HELLO.demo) { if (first) { const s = document.createElement('script'); s.src = 'resursy/pryvit/demo.js'; s.onload = () => { if (dead) return; fill(HELLO_DEMO); tell(); }; document.head.append(s); } return; }
    // Минулі привітання видно одразу, ще до відповіді бази
    const old = first ? store.get('hello-last', []) : []; if (old.length) { fill(old); tell(); }
    const top = Math.max(0, ...ids); let rows = null;
    // Беремо із запасом у сто номерів: привітання, яке чекало на перевірку, може зʼявитися пізніше за новіші
    try { const r = await api(`?select=id,o,c,t&order=id.desc&limit=1000${first ? '' : `&id=gt.${Math.max(0, top - 100)}`}`, first ? { headers: { Prefer: 'count=exact' } } : {}); if (r.ok) { rows = await r.json(); total = first ? +(r.headers.get('content-range') || '').split('/')[1] || 0 : total + rows.filter((x) => !ids.has(x.id)).length; } } catch {}
    if (dead) return; if (first && !rows) return tell(L.length ? 'Немає зв’язку. Показуємо привітання, збережені минулого разу.' : 'Щоб побачити привітання, потрібен інтернет.'); if (!rows) return;
    rows.reverse(); if (first || !L.length) { store.set('hello-last', rows); fill(rows); return tell(); }
    const G = add(rows); G.forEach(put);
  };

  // ---------- вікна ----------
  const back = $('#ha'); let busy = false; dlg.onclick = (e) => { if (e.target === dlg && !busy) dlg.close(); }; dlg.oncancel = (e) => { if (busy) e.preventDefault(); }; // поки листівка летить, форму не закрити: надіслане вже не скасувати
  const list = (i) => { drop(); const G = L.filter((g) => g.o === i).reverse(); dlg.innerHTML = `<div class="paper"><h2>${UA[i].n} вітає Україну</h2>${G.length ? `<ul class="h-list">${G.map((g) => `<li><b>${esc(g.t)}</b><span>${esc(from(g))}</span></li>`).join('')}</ul>` : '<p>Звідси ще ніхто не писав. Твоє привітання буде першим.</p>'}<div class="row"><button id="hc">Закрити</button><button class="big" id="hq">Написати звідси</button></div></div>`; $('#hc').onclick = () => dlg.close(); $('#hq').onclick = () => { draft.o = UA[i].id; draft.c = ''; write(); }; if (!dlg.open) dlg.showModal(); };
  const check = (v) => v.length < 5 ? 'Напиши хоча б кілька слів' : HINT.some((h) => h.trim() === v.replace(/[\s.…!]+$/, '')) ? 'Це лише початок. Допиши своїми словами' : /https?:|www\.|@|[a-z0-9-]+\.[a-z]{2,}/i.test(v) ? 'Без посилань і нікнеймів, будь ласка' : /\d{7,}/.test(v.replace(/[\s()+-]/g, '')) ? 'Без номерів телефонів і карток, будь ласка' : draft.o === '' ? 'Обери область, звідки ти родом' : '';
  const write = () => {
    drop(); const opt = () => { const u = UA[IX[draft.o]]; const one = (c) => `<option ${c === draft.c ? 'selected' : ''}>${c}</option>`, main = u?.c[0][0]; return `<option value="">Лише область</option>${!u || !TOWNS[u.id] ? '' : one(main) + TOWNS[u.id].split('|').map((s, i) => `<optgroup label="${i ? 'Селища' : 'Міста'}">${s.split(',').filter((c) => c !== main).map(one).join('')}</optgroup>`).join('')}`; };
    dlg.innerHTML = `<form class="paper" novalidate><h2>Привітання для всієї України</h2><textarea id="ht" rows="4" maxlength="${LIM}" aria-label="Текст привітання" placeholder="Напиши своїми словами">${esc(draft.t)}</textarea><div class="row"><button type="button" id="hh">Підказати початок</button><span id="hn"></span></div><div class="h-two"><label class="f">Звідки ти родом<select id="ho"><option value="">Обери область</option>${UA.slice().sort((a, b) => a.n.replace('м. ', '').localeCompare(b.n.replace('м. ', ''), 'uk')).map((o) => `<option value="${o.id}" ${o.id === draft.o ? 'selected' : ''}>${o.n}</option>`).join('')}</select></label><label class="f">Місто або селище<select id="hy">${opt()}</select></label></div><p id="he" role="alert"></p><p class="h-sm">Привітання побачать усі приблизно за 15 хвилин, а сумнівне спершу перевірить людина. Не пиши прізвищ, телефонів і адрес. Текст, область і місто зберігаються в нашій базі до 31 січня. Докладніше: <a ${Route.to('privacy')}>Приватність і правила</a></p><div class="row"><button type="button" id="hc">Скасувати</button><button class="big" id="hq">Надіслати листівку</button></div></form>`;
    const t = $('#ht'), er = (m) => { $('#he').textContent = m; }, keep = () => { $('#hn').textContent = `Ще ${LIM - t.value.length}`; store.set('hello-draft', draft); }; keep();
    t.oninput = () => { draft.t = t.value; keep(); er(''); }; $('#ho').onchange = (e) => { draft.o = e.target.value; draft.c = ''; $('#hy').innerHTML = opt(); keep(); er(''); }; $('#hy').onchange = (e) => { draft.c = e.target.value; keep(); };
    $('#hh').onclick = () => { if (t.value.trim() && !HINT.some((h) => h.trim() === t.value.trim())) return er('Спершу очисти поле, щоб не загубити написане'); let h; do h = HINT[Math.floor(Math.random() * HINT.length)]; while (h === t.value); t.value = draft.t = h; keep(); t.focus(); t.setSelectionRange(h.length, h.length); }; $('#hc').onclick = () => dlg.close(); $('.h-sm a').onclick = () => { keep(); dlg.close(); };
    $('form').onsubmit = async (e) => {
      e.preventDefault(); const v = t.value.trim().replace(/\s+/g, ' '), bad = check(v); if (bad) return er(bad); const b = $('#hq'), row = { o: draft.o, c: draft.c || null, t: v }, f = $('form'); busy = f.inert = b.disabled = $('#hc').disabled = true; b.textContent = 'Надсилаємо…'; let st = 0;
      if (HELLO.demo) st = 201; else try { st = (await api('', { method: 'POST', body: JSON.stringify(row), headers: { 'Content-Type': 'application/json', Prefer: 'return=minimal' } })).status; } catch (x) { if (x?.name === 'TimeoutError') st = -1; }
      busy = f.inert = b.disabled = false; if (f.isConnected) $('#hc').disabled = false; b.textContent = 'Надіслати листівку';
      if (st !== 201) { if (dead || !f.isConnected) return; return er(st === -1 ? 'Відповіді немає, але листівка могла дійти. Глянь на мапу за 15 хвилин, перш ніж надсилати знову.' : st === 429 ? 'Сьогодні дуже багато листівок. Текст збережено, спробуй за годину.' : st === 401 || st === 403 ? 'Збір привітань уже завершено. Дякуємо!' : st === 400 ? 'Такий текст надіслати не можна. Спробуй прибрати цифри й посилання.' : 'Немає зв’язку. Текст збережено, спробуй ще раз пізніше.'); }
      window.Stat?.ev('hello_sent'); store.set('hello-mine', row); if (dead) draft = store.get('hello-draft', draft); const same = (draft.t || '').trim().replace(/\s+/g, ' ') === v; if (same) { draft = { t: '', o: '', c: '' }; store.set('hello-draft', draft); } if (dead) return; if (mine) { mine = null; $$('.h-st.me').forEach((x) => x.classList.remove('me')); } mine = { o: IX[row.o], c: row.c || '', t: v }; own.add(key(mine)); clearTimeout(timer); put(mine); if (same) dlg.close(); clearTimeout(timer); tell('Твоя листівка вже на мапі. Решта побачить її приблизно за 15 хвилин або після перевірки.'); if (!dlg.open) show(mine);
    };
    if (!navigator.onLine) er('Зараз немає інтернету. Можна написати, текст збережеться, а надіслати пізніше.'); if (!dlg.open) dlg.showModal(); t.focus();
  };
  back.onclick = write; $$('.h-ob').forEach((p) => { p.onclick = () => list(+p.dataset.o); p.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); p.onclick(); } }; });
  $('#hz').onclick = (e) => { const s = e.target.closest('[data-s]'); if (s) show(L[s.dataset.s]); };
  // Живе оновлення: щопівхвилини й одразу, коли людина повертається на вкладку
  const pull = () => { if (!document.hidden && navigator.onLine) load(false); };
  heads(); load(true); poll = setInterval(pull, 30000); document.addEventListener('visibilitychange', pull); live(() => { dead = true; clearTimeout(timer); clearInterval(poll); document.removeEventListener('visibilitychange', pull); });
};
