// Serve BioStory-Pack and render frames from an engine page with Playwright + SwiftShader.
// usage: node tools/render_page.js <page path+query> <out.png|outdir> <js expression returning dataURL, or JSON array of expressions>
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const TYPES = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.png': 'image/png', '.glb': 'model/gltf-binary', '.bin': 'application/octet-stream' };
function serve() { return new Promise(res => { const s = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(0, () => res(s)); }); }
async function main() {
  const [pg, out, exprs] = process.argv.slice(2); const list = exprs.trim().startsWith('[') ? JSON.parse(exprs) : [exprs];
  const srv = await serve(); const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage(); p.on('pageerror', e => console.log('pageerror:', e.message)); p.on('console', m => m.type() === 'error' && console.log('console:', m.text()));
  await p.goto(`http://localhost:${srv.address().port}${pg}`); await p.waitForFunction('window.ready', null, { timeout: 180000 });
  if (list.length > 1) fs.mkdirSync(out, { recursive: true });
  for (let i = 0; i < list.length; i++) { const t0 = Date.now(); const d = await p.evaluate(list[i]);
    const f = list.length > 1 ? path.join(out, `v${String(i).padStart(2, '0')}.png`) : out; fs.writeFileSync(f, Buffer.from(d.split(',')[1], 'base64')); console.log(f, Date.now() - t0, 'ms'); }
  await b.close(); srv.close();
}
main().catch(e => { console.error(e); process.exit(1); });
