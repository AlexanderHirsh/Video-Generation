// Audit: frame = pure function of time. Renders the given frames in a fresh page, in REVERSE order, and compares them
// byte-for-byte with PNGs from a previous (parallel) render.  usage: node tools/check_determinism.js <timeline.json> <png_dir> <W> <H> <f,f,...> [f0]
const { chromium } = require('/opt/node-tools/node_modules/playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'); const [tl, dir, W, H, list, F0 = '0'] = process.argv.slice(2);
const frames = list.split(',').map(Number).reverse();
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': f.endsWith('.js') ? 'text/javascript' : f.endsWith('.html') ? 'text/html' : 'application/octet-stream' }); r.end(d); }); });
(async () => { await new Promise(r => srv.listen(0, r)); const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const p = await b.newPage();
  await p.goto(`http://localhost:${srv.address().port}/engine/runtime/render.html?timeline=${encodeURIComponent('/' + path.relative(ROOT, path.resolve(tl)))}&w=${W}&h=${H}`); await p.waitForFunction('window.ready');
  let bad = 0; for (const f of frames) { const d = Buffer.from((await p.evaluate(ff => renderFrame(ff), f)).split(',')[1], 'base64');
    const ref = fs.readFileSync(path.join(dir, String(f - +F0).padStart(5, '0') + '.png')); const same = Buffer.compare(d, ref) === 0; if (!same) bad++;
    if (!same) fs.writeFileSync(path.join(require('os').tmpdir(), 'det_' + f + '.png'), d); console.log(`frame ${f}: ${same ? 'identical' : 'DIFFERENT'}`); }
  await b.close(); srv.close(); console.log(bad ? `DETERMINISM FAIL (${bad})` : 'DETERMINISM OK'); process.exit(bad ? 1 : 0); })();
