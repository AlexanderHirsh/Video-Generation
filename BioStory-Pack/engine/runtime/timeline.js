// Pure evaluation helpers shared by the runtime and the audits (no DOM, no THREE import needed except via callers).
export const EASE = {
  linear: x => x, in: x => x * x * x, out: x => 1 - (1 - x) ** 3, inOut: x => x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2,
  expoInOut: x => x <= 0 ? 0 : x >= 1 ? 1 : x < 0.5 ? 2 ** (20 * x - 10) / 2 : (2 - 2 ** (-20 * x + 10)) / 2, step: x => x < 1 ? 0 : 1,
};
// keys: [[t, value, ease?], ...] sorted by t; value numbers or arrays; ease applies to the segment ENDING at that key.
export function evalKeys(keys, t) {
  if (!keys || !keys.length) return 0;
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) { const [t1, v1, e = 'inOut'] = keys[i]; const [t0, v0] = keys[i - 1];
    if (t <= t1) { if (t1 === t0) return v1; const u = (EASE[e] || EASE.inOut)((t - t0) / (t1 - t0));
      return Array.isArray(v0) ? v0.map((a, j) => a + (v1[j] - a) * u) : (typeof v0 === 'number' ? v0 + (v1 - v0) * u : (u < 1 ? v0 : v1)); } }
  return keys[keys.length - 1][1];
}
// camera: {keys:[{t, target, dist, yaw, elev, fov, ease}], aspect overrides handled in compile}. Distance interpolates in log space
// (seamless scale travel); a 'push' (alive factor) shrinks distance linearly over the shot.
export function evalCamera(cam, t, aspect, anchor) {
  const K = cam.keys; let a = K[0], b = K[0], u = 0;
  for (let i = 1; i < K.length; i++) { if (t <= K[i].t) { a = K[i - 1]; b = K[i]; u = (EASE[b.ease || 'inOut'])((t - a.t) / Math.max(1e-6, b.t - a.t)); break; } a = b = K[i]; u = 0; }
  if (t <= K[0].t) { a = b = K[0]; u = 0; }
  const ta = anchor(a.target), tb = anchor(b.target); const target = ta.clone().lerp(tb, u);
  if (a.offset || b.offset) { const oa = a.offset || [0, 0, 0], ob = b.offset || [0, 0, 0]; target.x += oa[0] + (ob[0] - oa[0]) * u; target.y += oa[1] + (ob[1] - oa[1]) * u; target.z += oa[2] + (ob[2] - oa[2]) * u; }
  let dist = Math.exp(Math.log(a.dist) + (Math.log(b.dist) - Math.log(a.dist)) * u);
  if (cam.push) { const s = (t - cam.t0) / Math.max(1e-6, cam.t1 - cam.t0); dist *= 1 - cam.push * Math.min(1, Math.max(0, s)); }
  const yaw = (a.yaw + (b.yaw - a.yaw) * u) * Math.PI / 180, elev = (a.elev + (b.elev - a.elev) * u) * Math.PI / 180;
  const fov = a.fov + (b.fov - a.fov) * u;
  const pos = target.clone(); pos.x += dist * Math.sin(yaw) * Math.cos(elev); pos.y += dist * Math.sin(elev); pos.z += dist * Math.cos(yaw) * Math.cos(elev);
  return { target, pos, dist, fov };
}
