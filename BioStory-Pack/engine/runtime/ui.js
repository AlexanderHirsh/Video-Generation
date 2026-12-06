// Screen-space UI components drawn on a 2D canvas over the WebGL frame. Every function is a pure function of its inputs
// (no wall-clock). Sizes are fractions of frame WIDTH so 9:16 and 16:9 share code. Look tokens are placeholders until G1.
export const UI_STYLE = { font: '"DejaVu Sans", "Liberation Sans", sans-serif', ink: '#1f2430', paper: 'rgba(255,255,255,0.92)',
  pace: '#1aa6ff', sense: '#ff9f1a', ring_bg: 'rgba(40,48,60,0.18)', ring_fg: '#2f3a4a', ok: '#3fb37f' };
const ease = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);

// Timer ring (ACCURACY C-08): progress = elapsed/interval (0 just reset -> 1 runs out). resetFlash/pulseFlash 0..1.
export function timerRing(ctx, W, { x, y, r, progress, resetFlash = 0, pulseFlash = 0, alpha = 1, label }) {
  const cx = x * W, cy = y * W, R = r * W, lw = R * 0.22; ctx.save(); ctx.globalAlpha = alpha;
  ctx.lineCap = 'round'; ctx.lineWidth = lw; ctx.strokeStyle = UI_STYLE.ring_bg; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
  const rem = 1 - Math.min(1, Math.max(0, progress));               // remaining time drains clockwise from 12 o'clock
  ctx.strokeStyle = UI_STYLE.ring_fg; ctx.beginPath(); ctx.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + rem * Math.PI * 2 * 0.9999); if (rem > 0.002) ctx.stroke();
  if (resetFlash > 0) { ctx.strokeStyle = UI_STYLE.sense; ctx.globalAlpha = alpha * resetFlash; ctx.lineWidth = lw * 1.6; ctx.beginPath(); ctx.arc(cx, cy, R * (1 + 0.15 * (1 - resetFlash)), 0, Math.PI * 2); ctx.stroke(); }
  if (pulseFlash > 0) { ctx.fillStyle = UI_STYLE.pace; ctx.globalAlpha = alpha * pulseFlash; ctx.beginPath(); ctx.arc(cx, cy, R * 0.55, 0, Math.PI * 2); ctx.fill(); }
  if (label) { ctx.globalAlpha = alpha; ctx.fillStyle = UI_STYLE.ink; ctx.font = `600 ${Math.round(R * 0.42)}px ${UI_STYLE.font}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, cx, cy + R + lw * 2.2); }
  ctx.restore();
}

// ECG strip (C-05): events [{t, kind:'natural'|'paced'}]; shows the last `span` seconds ending at t. No numbers on screen.
export function ecg(ctx, W, { x, y, w, h, t, events, span = 4, alpha = 1 }) {
  const X = x * W, Y = y * W, Wd = w * W, Hd = h * W; ctx.save(); ctx.globalAlpha = alpha;
  ctx.fillStyle = UI_STYLE.paper; roundRect(ctx, X, Y, Wd, Hd, Hd * 0.18); ctx.fill();
  const g = (u, m, s) => Math.exp(-0.5 * ((u - m) / s) ** 2);
  const v = (tt) => { let s = 0; for (const e of events) { const u = tt - e.t; if (u < -0.3 || u > 0.7) continue;
      if (e.kind === 'paced') s += (u >= 0 && u < 0.014 ? 1.3 : 0) + 0.9 * g(u, 0.06, 0.03) - 0.35 * g(u, 0.13, 0.035) + 0.22 * g(u, 0.36, 0.06);
      else if (e.kind === 'nocapture') s += (u >= 0 && u < 0.014 ? 1.3 : 0);
      else s += 0.12 * g(u, -0.16, 0.025) - 0.12 * g(u, -0.01, 0.008) + 1.0 * g(u, 0.0, 0.010) - 0.25 * g(u, 0.02, 0.01) + 0.25 * g(u, 0.25, 0.05); }
    return s; };
  ctx.save(); ctx.beginPath(); ctx.rect(X, Y, Wd, Hd); ctx.clip();
  ctx.beginPath(); const N = Math.round(Wd); ctx.lineWidth = Math.max(2, Hd * 0.035); ctx.lineJoin = 'round'; ctx.strokeStyle = UI_STYLE.ink;
  for (let i = 0; i <= N; i++) { const tt = t - span + span * i / N; const yy = Y + Hd * 0.62 - v(tt) * Hd * 0.4; i ? ctx.lineTo(X + i, yy) : ctx.moveTo(X + i, yy); }
  ctx.stroke(); ctx.restore();
  for (const e of events) if (e.kind === 'paced' || e.kind === 'nocapture') { const px = X + Wd * (1 - (t - e.t) / span); if (px > X && px < X + Wd) { ctx.fillStyle = UI_STYLE.pace; ctx.beginPath(); ctx.arc(px, Y + Hd * 0.12, Hd * 0.05, 0, 7); ctx.fill(); } }
  ctx.restore();
}

// Label pill with an optional leader line to a projected 3D anchor (px). enter/exit 0..1 fades + slides.
export function label(ctx, W, { text, x, y, anchorPx, enter = 1, size = 0.042 }) {
  const a = ease(enter); if (a <= 0) return; ctx.save(); ctx.globalAlpha = a;
  const fs = size * W; ctx.font = `600 ${Math.round(fs)}px ${UI_STYLE.font}`; const tw = ctx.measureText(text).width;
  const px = x * W, py = y * W + (1 - a) * fs * 0.6, pw = tw + fs * 1.1, ph = fs * 1.7;
  if (anchorPx) { ctx.strokeStyle = UI_STYLE.ink; ctx.lineWidth = Math.max(2, fs * 0.08); ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(anchorPx[0], anchorPx[1]); ctx.stroke();
    ctx.fillStyle = UI_STYLE.ink; ctx.beginPath(); ctx.arc(anchorPx[0], anchorPx[1], fs * 0.16, 0, 7); ctx.fill(); }
  ctx.fillStyle = UI_STYLE.paper; ctx.shadowColor = 'rgba(0,0,0,0.12)'; ctx.shadowBlur = fs * 0.4; roundRect(ctx, px - pw / 2, py - ph / 2, pw, ph, ph / 2); ctx.fill();
  ctx.shadowBlur = 0; ctx.fillStyle = UI_STYLE.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, px, py + fs * 0.04); ctx.restore();
}

// Sensing gate (C-09): open 1 = listening (arcs lit), 0 = closed (shutter across, arcs grey). Simplified: no durations shown.
export function gate(ctx, W, { x, y, r, open, alpha = 1, active = 0 }) {
  const cx = x * W, cy = y * W, R = r * W; ctx.save(); ctx.globalAlpha = alpha; ctx.lineCap = 'round';
  for (let k = 1; k <= 3; k++) { ctx.lineWidth = R * 0.12; ctx.strokeStyle = open > 0.5 ? (active ? UI_STYLE.sense : UI_STYLE.ring_fg) : UI_STYLE.ring_bg;
    ctx.beginPath(); ctx.arc(cx - R * 0.6, cy, R * 0.3 * k, -0.7, 0.7); ctx.stroke(); }
  const sh = 1 - ease(open); if (sh > 0) { ctx.fillStyle = UI_STYLE.ring_fg; roundRect(ctx, cx - R * 0.15, cy - R * sh, R * 0.3, 2 * R * sh, R * 0.1); ctx.fill(); }
  ctx.restore();
}

function roundRect(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
