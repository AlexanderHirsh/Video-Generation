// Render frames [f0, f1) of a compiled timeline with N parallel headless-Chromium workers, encode to an H.264 chunk.
// Skips the chunk when its content hash (timeline slice + engine code + part assets) is unchanged.
// usage: node tools/render_chunk.js <videoDir> <timeline.json> <f0> <f1> <out.mp4> [--workers 4] [--w W --h H] [--keep-png dir]
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..');
const a = process.argv.slice(2); const opt = (k, d) => { const i = a.indexOf('--' + k); return i < 0 ? d : a[i + 1]; };
const [vdir, tlName, F0, F1, OUT] = a; const f0 = +F0, f1 = +F1, NW = +opt('workers', 4);
const tlPath = path.join(vdir, tlName); const TL = JSON.parse(fs.readFileSync(tlPath));
const W = +opt('w', TL.width), H = +opt('h', TL.height);
function codeHash() { const h = crypto.createHash('sha1'); const walk = d => { for (const f of fs.readdirSync(d).sort()) { const p = path.join(d, f);
    if (f === 'node_modules') continue; const st = fs.statSync(p); if (st.isDirectory()) walk(p); else h.update(f + (f.endsWith('.glb') ? st.size + ':' + st.mtimeMs : fs.readFileSync(p))); } };
  walk(path.join(ROOT, 'engine/runtime')); walk(path.join(ROOT, 'engine/parts')); return h.digest('hex'); }
const slice = { shots: TL.shots.filter(s => s.f1 > f0 && s.f0 < f1), tracks: TL.tracks, rhythm: TL.rhythm, parts: TL.parts, fps: TL.fps, W, H, f0, f1, flat: TL.flat, burn: TL.burn };
const hash = crypto.createHash('sha1').update(JSON.stringify(slice)).update(codeHash()).digest('hex').slice(0, 16);
const hashFile = OUT.replace(/\.mp4$/, '.hash');
if (fs.existsSync(OUT) && fs.existsSync(hashFile) && fs.readFileSync(hashFile, 'utf8').trim() === hash) { console.log(JSON.stringify({ chunk: OUT, skipped: true, hash })); process.exit(0); }
const TYPES = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.png': 'image/png', '.glb': 'model/gltf-binary' };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); });
(async () => {
  await new Promise(r => srv.listen(0, r)); const port = srv.address().port;
  const tmp = opt('keep-png') || fs.mkdtempSync(path.join(require('os').tmpdir(), 'chunk-')); fs.mkdirSync(tmp, { recursive: true });
  const rel = '/' + path.relative(ROOT, tlPath).split(path.sep).join('/');
  const t0 = Date.now();
  const browsers = await Promise.all([...Array(NW)].map(() => chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })));
  const pages = await Promise.all(browsers.map(async b => { const p = await b.newPage(); p.on('pageerror', e => console.error('pageerror:', e.message));
    await p.goto(`http://localhost:${port}/engine/runtime/render.html?timeline=${encodeURIComponent(rel)}&w=${W}&h=${H}`); await p.waitForFunction('window.ready', null, { timeout: 300000 }); return p; }));
  const tSetup = Date.now();
  await Promise.all(pages.map(async (p, wi) => { for (let f = f0 + wi; f < f1; f += NW) {
    const d = await p.evaluate(ff => renderFrame(ff), f); fs.writeFileSync(path.join(tmp, `${String(f).padStart(5, '0')}.png`), Buffer.from(d.split(',')[1], 'base64')); } }));
  const tRender = Date.now(); await Promise.all(browsers.map(b => b.close())); srv.close();
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(TL.fps), '-start_number', String(f0), '-i', path.join(tmp, '%05d.png'), '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', OUT]);
  fs.writeFileSync(hashFile, hash);
  if (!opt('keep-png')) fs.rmSync(tmp, { recursive: true, force: true });
  const n = f1 - f0; console.log(JSON.stringify({ chunk: OUT, frames: n, W, H, workers: NW, setup_s: (tSetup - t0) / 1000, render_s: (tRender - tSetup) / 1000, s_per_frame: +((tRender - tSetup) / 1000 / n).toFixed(3), encode_s: (Date.now() - tRender) / 1000, hash }));
})().catch(e => { console.error(e); process.exit(1); });
