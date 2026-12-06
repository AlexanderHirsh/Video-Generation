#!/usr/bin/env python3
"""Lead route + RV target (ACCURACY C-01, C-02). Writes engine/parts/lead/route.json and engine/parts/heart/anchors_in.json.
Audit: centreline stays inside blood lumens with >= 0.5 mm clearance from any wall (lead radius 1.15 mm, P090013C p.46),
except the final FIX_MM where the tip seats on the RV wall; the tip ends <= 0.5 mm from the wall target."""
import sys, os, json, numpy as np
sys.path.insert(0, os.path.dirname(__file__)); import anatomy as A
ROOT = os.path.join(os.path.dirname(__file__), '../..')
LEAD_R, CLEAR, FIX_MM = 1.15, 0.5, 6.0
# RV target: on the RV cavity wall toward the RV apex (apical region, inner wall). March from the RV cavity centre.
rvc = A.RV_C + A.RV_AX[2] * 7
d = A.RV_APEX - rvc; d /= np.linalg.norm(d)
s = np.linspace(0, 80, 8001); pts = rvc + s[:, None] * d; c = A.cavities(pts)
target = pts[np.argmax(c > 0)]                   # first point leaving the lumen = inner wall surface
inward = -d                                       # tip approach direction (from inside the cavity)
# generator pocket + vein entry (left side below the collarbone, C-12): port position comes from the generator part's meta
GM = json.load(open(f'{ROOT}/engine/parts/generator/meta.json'))
GEN = np.array(GM['placement']['centre']); rz = np.radians(GM['placement']['rot_deg'][2])
Rz = np.array([[np.cos(rz), -np.sin(rz), 0], [np.sin(rz), np.cos(rz), 0], [0, 0, 1]])
PORT = GEN + Rz @ np.array(GM['anchors']['port']); PDIR = Rz @ np.array(GM['anchors']['port_dir_local'], float)
ENTRY = np.array(A.VEIN_L[0]) + np.array([-8.0, -1.0, 0.0])
ctrl = [PORT, PORT + PDIR * 10, np.array([50.0, 160.0, 40.0]), np.array([80.0, 163.0, 30.0]), np.array([104.0, 158.0, 20.0]), np.array([110.0, 154.0, 12.0]), ENTRY,  # slack loop in the pocket, then into the vein
        *[np.array(p) for p in A.VEIN_L[1:]],                                 # subclavian -> brachiocephalic -> SVC top
        np.array([-41.0, 70.0, -2.0]), np.array([-42.0, 40.0, 0.0]),            # SVC
        np.array([-40.0, 18.0, 4.0]),                                           # RA
        np.array([-30.0, 6.0, 9.0]), np.array([-16.0, -2.0, 15.0]),             # across the tricuspid orifice
        rvc + (target - rvc) * 0.45, target - inward * -0.0 + d * -9.0, target]  # into the RV toward the apex
ctrl = np.array(ctrl, float)
def catmull(P, step=0.5):
    P = np.vstack([P[0] * 2 - P[1], P, P[-1] * 2 - P[-2]]); out = []
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = P[i - 1:i + 3]; n = max(2, int(np.linalg.norm(p2 - p1) / step))
        for t in np.linspace(0, 1, n, endpoint=False):
            t2, t3 = t * t, t * t * t
            out.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3))
    out.append(P[-2]); return np.array(out)
path = catmull(ctrl)
# relax: push the centreline toward the lumen centre where clearance is thin, then smooth (keeps endpoints fixed)
def grad(f, P, h=0.25):
    return np.stack([(f(P + e) - f(P - e)) / (2 * h) for e in np.eye(3) * h], -1)
i_entry0 = int(np.argmin(np.linalg.norm(path - ENTRY, axis=1)))
arc0 = np.r_[0, np.cumsum(np.linalg.norm(np.diff(path, axis=0), axis=1))]
free = (np.arange(len(path)) > i_entry0 + 4) & (arc0 < arc0[-1] - FIX_MM)
for it in range(300):
    lum = A.all_lumens(path); need = free & (-(lum + LEAD_R) < CLEAR + 1.0)
    if not need.any(): break
    g = grad(A.all_lumens, path[need]); path[need] -= 0.3 * g / np.maximum(np.linalg.norm(g, axis=1, keepdims=True), 1e-6)
    sm = path.copy(); sm[1:-1] = 0.25 * path[:-2] + 0.5 * path[1:-1] + 0.25 * path[2:]; path[free] = sm[free]
seg = np.linalg.norm(np.diff(path, axis=0), axis=1); arc = np.r_[0, np.cumsum(seg)]; L = arc[-1]
lum = A.all_lumens(path)
i_entry = int(np.argmin(np.linalg.norm(path - ENTRY, axis=1)))
check = (arc >= arc[i_entry] + 4) & (arc <= L - FIX_MM)          # inside the vascular system, before the fixation zone
margin = -(lum + LEAD_R)                                         # wall clearance of the lead surface
worst = int(np.argmin(np.where(check, margin, np.inf)))
tip_err = float(np.linalg.norm(path[-1] - target))
ok = bool(margin[check].min() >= CLEAR and tip_err <= 0.5)
report = {'length_mm': round(float(L), 1), 'min_clearance_mm': round(float(margin[check].min()), 2), 'worst_at': np.round(path[worst], 1).tolist(),
          'tip_to_target_mm': round(tip_err, 3), 'pass': ok, 'lead_radius_mm': LEAD_R, 'required_clearance_mm': CLEAR,
          'fraction_outside_lumen_checked': float((lum[check] > -LEAD_R).mean())}
os.makedirs(f'{ROOT}/engine/parts/lead', exist_ok=True)
json.dump({'units': 'mm', 'points': np.round(path, 3).tolist(), 'arc_mm': np.round(arc, 3).tolist(), 'entry_index': i_entry,
           'generator_header': PORT.tolist(), 'generator_centre': GEN.tolist(), 'vein_entry': ENTRY.tolist(),
           'RV_target': target.tolist(), 'tip_dir': d.tolist(), 'audit': report}, open(f'{ROOT}/engine/parts/lead/route.json', 'w'))
json.dump({'RV_target': target.tolist()}, open(f'{ROOT}/engine/parts/heart/anchors_in.json', 'w'))
print(json.dumps(report))
sys.exit(0 if ok else 1)
