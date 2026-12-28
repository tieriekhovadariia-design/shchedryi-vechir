// Вставляє намальованих тварин і предмети у sprites.js: node resursy/tvaryny.js
// Бере всі PNG з resursy/tvaryny/ (назва файлу = назва малюнка: dog, cat, owl...), прибирає цятки на фоні,
// snowman.png стає окремим файлом snowman.webp, tree2.png потрібна лише фонам (fony.py),
// обрізає порожні поля, щоб лапи стояли на нижньому краї, і стискає у WebP. Потрібен пакет sharp: npm install sharp
const fs = require('fs'), path = require('path'), sharp = require('sharp');
const DIR = path.join(__dirname, 'tvaryny'), OUT = path.join(__dirname, '..', 'sprites.js'), H = 600, Q = 80;
const S = require('vm').runInNewContext(fs.readFileSync(OUT, 'utf8') + ';SPRITES');
// Лишаємо найбільший суцільний малюнок і все, що не менше 0,2 % від нього
function clean(d, w, h) {
  const id = new Int32Array(w * h), size = [0], q = new Int32Array(w * h);
  for (let s = 0; s < w * h; s++) { if (id[s] || d[s * 4 + 3] < 24) continue; const n = size.length; let a = 0, b = 0; q[b++] = s; id[s] = n; while (a < b) { const k = q[a++], x = k % w; for (let dy = -1; dy < 2; dy++) for (let dx = -1; dx < 2; dx++) { const X = x + dx, z = k + dy * w + dx; if (X < 0 || X >= w || z < 0 || z >= w * h || id[z] || d[z * 4 + 3] < 24) continue; id[z] = n; q[b++] = z; } } size.push(b); }
  const min = size.reduce((a, b) => Math.max(a, b), 0) * .002; let x0 = w, y0 = h, x1 = 0, y1 = 0, cut = 0;
  for (let k = 0; k < w * h; k++) { if (size[id[k]] < min || !id[k]) { if (id[k]) cut++; d[k * 4 + 3] = 0; continue; } const x = k % w, y = Math.floor(k / w); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  return { left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1, cut };
}
// Малюнки, яких не було серед перших
const NEW = ['korovai', 'nota'];
(async () => {
  for (const f of fs.readdirSync(DIR).filter((x) => x.endsWith('.png'))) {
    const n = f.slice(0, -4), file = n === 'snowman'; if (n === 'tree2') continue; if (!file && !S[n] && !NEW.includes(n)) throw new Error(`Немає малюнка з назвою «${n}». Є: ${Object.keys(S).join(', ')}`);
    const { data, info } = await sharp(path.join(DIR, f)).toColourspace('srgb').ensureAlpha().raw().toBuffer({ resolveWithObject: true }), { cut, ...box } = clean(data, info.width, info.height);
    if (box.width === info.width && box.height === info.height) throw new Error(f + ': фон не прозорий');
    const out = await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } }).extract(box).resize({ width: Math.round(H * 1.2), height: file ? 420 : H, fit: 'inside' }).webp({ quality: Q, alphaQuality: 90, effort: 6 }).toBuffer();
    if (file) fs.writeFileSync(path.join(__dirname, '..', 'snowman.webp'), out); else S[n] = 'data:image/webp;base64,' + out.toString('base64'); const m = await sharp(out).metadata(); console.log(n, `${info.width}x${info.height}`, '->', `${m.width}x${m.height}`, Math.round(out.length / 1024) + ' KB', cut ? `прибрано ${cut} px цяток` : '');
  }
  fs.writeFileSync(OUT, '// Малюнки. SVG створено resursy/spr2.py, намальовані тварини вставляє resursy/tvaryny.js\nconst SPRITES = ' + JSON.stringify(S).replace(/<\//g, '<\\/') + ';\n');
})();
