// Перевіряє «Для двох»: node test-para.js. Усі коди «Двох половинок» мають розв'язок, і лише один; запрошення відкриваються без втрат
require('./content-para.js'); global.PAIR = require('./content-para.js').PAIR;
const P = require('./para.js'), bad = {}, kinds = {}, add = (k) => { bad[k] = (bad[k] || 0) + 1; }; let n = 0;
for (const a of P.CODE) for (const b of P.CODE) for (const c of P.CODE) { if (a === b || b === c || a === c) continue; n++;
  const code = [a, b, c].join(' '), G = P.gameOf(code); if (P.readCode(code) !== code) add('код');
  for (const p of G.P) { const id = p.kind + G.lvl; kinds[id] = (kinds[id] || 0) + 1;
    if (p.fits) { const f = p.fits(); if (f.length !== 1 || f[0].join() !== p.ans.join()) add(id + ': не одна відповідь'); }
    if (p.split && Math.min(...p.split) < 1) add(id + ': у когось немає підказок');
    if (p.kind === 'trail') { const q = p.path; if (!q || q.length < 5) add(id + ': немає стежки'); else q.forEach((x, i) => { if (p.bad.has(x) || (i && !p.nb(q[i - 1]).includes(x))) add(id + ': стежка перекрита'); }); if (!p.bad.size) add(id + ': без кучугур'); }
    if (p.kind === 'flake') { const s = p.b.map((x) => x.sig); if (p.a.filter((x) => s.includes(x.sig)).length !== 1) add(id + ': кілька спільних'); }
    if (p.kind === 'light' && p.want.size !== (G.lvl > 1 ? 7 : 4)) add(id + ': вікна'); } }
let ev = 0; const few = []; for (const c of 'vgta') for (const m of 'njps') for (const h of [0, 1, 2]) { const E = { c, m, h, a: 'fox', b: 'bear' }; P.ACT.forEach((A, p) => { const L = P.pool(p, E); if (L.length < 3) few.push([c, m, h, A.n, L.length].join(' '));
  for (const i of L) for (let s = 0; s < 40; s++) { const x = { p, i, s: s * 7919 }, t = P.text(x); ev++; if (/undefined|[{}]/.test(t.a + t.b)) add('текст: ' + t.a); const y = P.swap(x, E); if (y.i === x.i || y.i === undefined || JSON.stringify(y) !== JSON.stringify(P.swap(x, E))) add('заміна'); } }); }
const E = { st: [{ p: 0, i: 1, s: 5, lock: 1 }, { p: 5, i: 2, s: 99, own: 'Наше «фото» з’їхало <b>😀' }], c: 'v', m: 'n', h: 0, a: 'fox', b: 'owl', sent: 1 }, z = P.pack(E), u = P.unpack(z);
if (!/^[\w-]+$/.test(z) || u.st[1].own !== E.st[1].own || u.st[0].i !== 1 || u.b !== 'owl') add('запрошення'); if (P.unpack(z.slice(0, -9)) || P.unpack('') || P.unpack(P.pack({ ...E, a: '<img>' })) || P.unpack(P.pack({ ...E, st: [{ p: 9, i: 0, s: 1 }] })) || P.unpack(P.pack({ ...E, a: 'constructor' }))) add('зламане запрошення');
console.log(`Ігор: ${n}, завдань: ${ev}`, kinds, few.length ? 'Мало завдань: ' + few.join('; ') : ''); const L = Object.entries(bad); console.log(L.length ? L : 'Усе гаразд'); process.exit(L.length ? 1 : 0);
