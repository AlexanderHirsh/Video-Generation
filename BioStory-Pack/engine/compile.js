// Compile step: videos/<slug>/shots.yaml + words.json -> timeline.json (frame-indexed; the renderer and audits read only this).
// usage: node engine/compile.js <videoDir> [--shots shots.yaml] [--out timeline.json] [--draft] [--burn] [--fps N] [--w W --h H]
// Time references in shots.yaml: number (seconds) | "w12" (start of word 12) | "w12.end" | "w12+0.3" | "w12.end-0.2".
const fs = require('fs'), path = require('path'), YAML = require('yaml'), crypto = require('crypto');
const args = process.argv.slice(2); const dir = args[0];
const opt = (k, d) => { const i = args.indexOf('--' + k); return i < 0 ? d : (args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : true); };
const SH = YAML.parse(fs.readFileSync(path.join(dir, opt('shots', 'shots.yaml')), 'utf8'));
const W = JSON.parse(fs.readFileSync(path.join(dir, 'words.json')));
const F = { fps: 30, width: 1080, height: 1920, tail_s: 1.0, ...(SH.format || {}) };
if (opt('fps')) F.fps = +opt('fps'); if (opt('w')) F.width = +opt('w'); if (opt('h')) F.height = +opt('h');
const voiceEnd = SH.format?.voice_s ?? 102.269;
function T(x) {
  if (typeof x === 'number') return x; if (x == null) return null;
  const m = String(x).trim().match(/^w(\d+)(\.end)?\s*([+-]\s*[\d.]+)?$/); if (!m) throw new Error('bad time ref ' + x);
  const w = W[+m[1]]; if (!w) throw new Error('no word ' + m[1]); return (m[2] ? w.end : w.start) + (m[3] ? +m[3].replace(/\s/g, '') : 0);
}
const dur = F.duration_s ?? voiceEnd + F.tail_s; const NF = Math.round(dur * F.fps);
// ---- shots (contiguous: each shot ends where the next starts)
const shots = SH.shots.map(s => ({ ...s, tin: typeof s.in === "object" && s.in ? T(s.in.anchor) + (s.in.offset_s || 0) : T(s.in) }));
shots.sort((a, b) => a.tin - b.tin); shots[0].tin = 0;
const out = shots.map((s, i) => {
  const f0 = Math.round(s.tin * F.fps), f1 = i + 1 < shots.length ? Math.round(shots[i + 1].tin * F.fps) : NF;
  const t0 = f0 / F.fps, t1 = f1 / F.fps; const c = s.camera;
  const keys = (c.keys || [{ t: t0, ...c.from }, { t: c.move === 'hold' ? t1 : (T(c.to_at) ?? t1), ...(c.to || c.from), ease: c.ease || 'inOut' }])
    .map(k => ({ ...k, t: typeof k.t === 'string' ? T(k.t) : k.t }));
  if (c.from_at) keys[0].t = T(c.from_at);
  const ui = (s.ui || []).map(u => ({ ...u, alpha: [[t0, 0], [t0 + 0.2, 1, 'out'], [t1 - 0.15, 1], [t1, 0]] }));
  for (const L of s.labels || []) { const a = T(L.in ?? s.tin), b = Math.min(t1, a + (L.max_s || 2.5));
    ui.push({ kind: 'label', text: L.text, anchor: L.anchor, at: L.at || { x: 0.5, y: 0.25 }, alpha: [[a, 0], [a + 0.25, 1, 'out'], [b - 0.25, 1], [b, 0, 'in']] }); }
  return { id: s.id, beat: s.beat, f0, f1, show: s.show, camera: { keys, push: c.push ?? (c.move === 'hold' ? 0.03 : 0), t0, t1 }, ui, transition_out: s.transition_out || 'cut', subject: s.subject };
});
// ---- tracks: per part id, per state key, keyframes [[t, value, ease]]
const tracks = {};
for (const tr of [...(SH.tracks || []), ...SH.shots.flatMap(s => s.tracks || [])]) {
  const p = (tracks[tr.part] ||= {}); const k = (p[tr.key] ||= []);
  for (const [tt, v, e] of tr.keys) k.push([T(tt), v, e || 'inOut']);
}
for (const p of Object.values(tracks)) for (const k of Object.keys(p)) p[k].sort((a, b) => a[0] - b[0]);
// ---- rhythm model (ACCURACY C-05, C-07, C-08, C-09): events generated, not hand-placed
const R = { beats: [], pulses: [], ring: [], resetFlash: [], pulseFlash: [], gate: [[0, 1]], senseFlash: [], log: [] };
const LEAD_L = JSON.parse(fs.readFileSync(path.join(__dirname, 'parts/lead/route.json'))).arc_mm.slice(-1)[0];
const PULSE_SPEED = SH.rhythm?.pulse_speed_mm_s ?? 1600;
const flash = (arr, t, d = 0.35) => arr.push([t - 0.001, 0, 'step'], [t, 1, 'step'], [t + d, 0, 'out']);
for (const seg of SH.rhythm?.segments || []) {
  const a = T(seg.from), b = T(seg.to); const nat = seg.natural; const dev = seg.device;
  // natural beats: explicit list, or bpm with an optional skip pattern (indices to drop) and jitter list
  let N = [];
  if (nat?.times) N = nat.times.map(T);
  else if (nat?.bpm) { const rr = 60 / nat.bpm; let k = 0; for (let t = a + (nat.phase_s || 0); t < b; t += rr * (nat.jitter ? nat.jitter[k % nat.jitter.length] : 1), k++) if (!(nat.skip || []).includes(k % (nat.cycle || 1e9))) N.push(t); }
  for (const t of (seg.paced?.times || []).map(T)) R.beats.push({ t, mode: 'paced' });     // one-off paced beats (B01 demo: no lead yet)
  if (!dev || dev.mode === 'off') { N.forEach(t => R.beats.push({ t, mode: 'natural' })); continue; }
  const SPD = dev.pulse_speed_mm_s ?? PULSE_SPEED;
  const iv = t => dev.interval_keys ? evalLin(dev.interval_keys.map(([x, v]) => [T(x), v]), t) : dev.interval_s;
  let last = a; R.ring.push([a - 0.001, 0, 'step'], [a, 0, 'step']); let ni = 0;
  while (true) {
    const e = last + iv(last); const n = N[ni];
    const inBlank = (x) => dev.blanking_s && R.beats.some(q => q.mode === 'paced' && x >= q.t && x < q.t + dev.blanking_s);
    if (n !== undefined && n < e && n < b) {
      if (dev.sensing === false) { R.beats.push({ t: n, mode: 'natural' }); ni++; R.log.push(['natural_unsensed', n]); continue; }   // B06 problem: device does not know
      R.beats.push({ t: n, mode: 'natural' }); R.pulses.push({ t0: n, dir: -1, speed_mm_s: SPD });
      R.ring.push([n - 0.001, Math.min(1, (n - last) / iv(last)), 'linear'], [n, 0, 'step']); flash(R.resetFlash, n); flash(R.senseFlash, n, 0.3);
      last = n; ni++; R.log.push(['sensed_reset', n]); continue;
    }
    if (e >= b) { R.ring.push([b, Math.min(1, (b - last) / iv(last)), 'linear']); break; }
    // timer ran out: exactly one pulse, ring restarts (C-08)
    // a pulse landing within absorb_s of an unsensed natural beat finds refractory muscle: spike on the ECG, no contraction (B06)
    const refr = dev.sensing === false && R.beats.some(q => q.mode === 'natural' && e > q.t && e - q.t < (dev.absorb_s ?? 0.45));
    R.beats.push({ t: e, mode: refr ? 'nocapture' : 'paced' }); R.pulses.push({ t0: e - LEAD_L / SPD, dir: 1, speed_mm_s: SPD });
    R.ring.push([e - 0.001, 1, 'linear'], [e, 0, 'step']); flash(R.pulseFlash, e, 0.3); R.log.push([refr ? 'nocapture' : 'paced', e]);
    if (dev.blanking_s) R.gate.push([e - 0.06, 1, 'step'], [e - 0.02, 0, 'out'], [e + dev.blanking_s, 0, 'step'], [e + dev.blanking_s + 0.15, 1, 'out']);
    else if (dev.echo_fools_sensor) { const x = e + 0.08; R.pulses.push({ t0: x, dir: -1, speed_mm_s: SPD }); flash(R.resetFlash, x); R.log.push(['false_reset_by_own_pulse', x]);
      R.ring.push([x - 0.001, Math.min(1, 0.08 / iv(e)), 'linear'], [x, 0, 'step']); last = x; }
    if (!dev.echo_fools_sensor || dev.blanking_s) last = e;
    while (N[ni] !== undefined && N[ni] < last + (dev.absorb_s ?? 0.35)) ni++;     // a natural beat right after a paced one is absorbed (refractory heart)
  }
}
function evalLin(k, t) { if (t <= k[0][0]) return k[0][1]; for (let i = 1; i < k.length; i++) if (t <= k[i][0]) return k[i - 1][1] + (k[i][1] - k[i - 1][1]) * (t - k[i - 1][0]) / (k[i][0] - k[i - 1][0]); return k[k.length - 1][1]; }
R.beats.sort((x, y) => x.t - y.t); for (const k of ['ring', 'resetFlash', 'pulseFlash', 'gate', 'senseFlash']) R[k].sort((x, y) => x[0] - y[0]);
const TL = { slug: path.basename(dir), fps: F.fps, width: F.width, height: F.height, duration_s: NF / F.fps, frames: NF, flat: !!opt('draft'), burn: !!opt('burn'),
  parts: SH.parts, shots: out, tracks, rhythm: R };
TL.hash = crypto.createHash('sha1').update(JSON.stringify(TL)).digest('hex').slice(0, 12);
const outFile = path.join(dir, opt('out', 'timeline.json')); fs.writeFileSync(outFile, JSON.stringify(TL));
console.log(`timeline ${outFile}: ${NF} frames @${F.fps} (${(NF / F.fps).toFixed(2)} s), ${out.length} shots, ${R.beats.length} beats (${R.beats.filter(b => b.mode === 'paced').length} paced), hash ${TL.hash}`);
