// Знімає всі *.html з теки у PNG з прозорим фоном: node znimok.js <тека> [масштаб], звичайно 675x1100
const { spawn } = require('child_process'), fs = require('fs'), D = process.argv[2], W = (ms) => new Promise((r) => setTimeout(r, ms));
const exe = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(fs.existsSync);
const p = spawn(exe, ['--headless=new', '--remote-debugging-port=9395', '--user-data-dir=' + D + '/prof', '--no-first-run', 'about:blank'], { stdio: 'ignore' });
(async () => {
  let up = false; for (let i = 0; i < 40 && !up; i++) { await W(250); up = await fetch('http://127.0.0.1:9395/json').then(() => true, () => false); }
  await Promise.all(fs.readdirSync(D).filter((f) => f.endsWith('.html')).map(async (f) => {
    const t = await (await fetch('http://127.0.0.1:9395/json/new?about:blank', { method: 'PUT' })).json(), ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => { ws.onopen = r; }); let id = 0; const cb = {}; ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) cb[d.id](d.result || d.error); else if (d.method === 'Page.loadEventFired') cb.load?.(); }; const cmd = (method, params = {}) => new Promise((r) => { cb[++id] = r; ws.send(JSON.stringify({ id, method, params })); });
    await cmd('Page.enable'); const [w, h, k] = (fs.readFileSync(D + '/' + f, 'utf8').slice(0, 300).match(/name="shot" content="([\d. ]+)"/)?.[1] || '540 880 ' + (process.argv[3] || 1.25)).split(' ').map(Number); await cmd('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: k, mobile: false }); await cmd('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } });
    const load = new Promise((r) => { cb.load = r; }); await cmd('Page.navigate', { url: 'file:///' + D + '/' + f }); await load; await W(600); const s = await cmd('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(D + '/' + f.replace('.html', '.png'), Buffer.from(s.data, 'base64')); ws.close();
  })); p.kill(); process.exit();
})();
