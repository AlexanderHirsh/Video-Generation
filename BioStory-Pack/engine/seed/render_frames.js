// usage: node run_a.js <W> <H> <workers> <mode A|C> <outdir>
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const [W, H, NW, MODE, OUT] = [+process.argv[2], +process.argv[3], +process.argv[4], process.argv[5] || 'A', process.argv[6] || 'out'];
const ROOT = __dirname, THREE_DIR = path.join(__dirname, '../node_modules/three');
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]);
  const f = u.startsWith('/three/') ? path.join(THREE_DIR, u.slice(7)) : path.join(ROOT, u);
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': f.endsWith('.js') ? 'text/javascript' : f.endsWith('.html') ? 'text/html' : f.endsWith('.json') ? 'application/json' : 'image/png' }); r.end(d); });
}).listen(0);
(async () => {
  const port = srv.address().port; fs.mkdirSync(OUT, { recursive: true });
  const S = JSON.parse(fs.readFileSync(path.join(ROOT, 'spec.json')));
  const t0 = Date.now();
  const browsers = await Promise.all([...Array(NW)].map(() => chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl'] })));
  const setup = [];
  const pages = await Promise.all(browsers.map(async b => { const p = await b.newPage({ viewport: { width: 400, height: 400 } });
    p.on('console', m => m.type() === 'error' && console.log('console:', m.text()));
    p.on('pageerror', e => console.log('pageerror:', e.message));
    const s = Date.now(); await p.goto(`http://localhost:${port}/scene.html?w=${W}&h=${H}&mode=${MODE}`); await p.waitForFunction('window.ready', null, { timeout: 120000 });
    setup.push(Date.now() - s); return p; }));
  const renderer = await pages[0].evaluate(() => { const gl = document.querySelector('canvas').getContext('webgl2'); const d = gl.getExtension('WEBGL_debug_renderer_info'); return gl.getParameter(d.UNMASKED_RENDERER_WEBGL); });
  // warm-up frame per worker (shader compile), excluded from s/frame but reported
  const w0 = Date.now(); await Promise.all(pages.map(p => p.evaluate(() => renderAt(0)))); const warm = Date.now() - w0;
  const r0 = Date.now(); let n = 0;
  await Promise.all(pages.map(async (p, wi) => { for (let k = 0; k < S.frames_t.length; k++) {
    const t = S.frames_t[k] + wi * 1.0; const png = await p.evaluate(tt => renderAt(tt), t);
    fs.writeFileSync(`${OUT}/w${wi}_f${k}.png`, Buffer.from(png.split(',')[1], 'base64')); n++; } }));
  const wall = (Date.now() - r0) / 1000;
  console.log(JSON.stringify({ cand: MODE, W, H, workers: NW, gl: renderer, setup_ms: setup, warmup_ms: warm, frames: n, wall_s: wall, s_per_frame_throughput: +(wall / n).toFixed(3), s_per_frame_latency: +(wall / S.frames_t.length).toFixed(3) }));
  await Promise.all(browsers.map(b => b.close())); srv.close();
})();
