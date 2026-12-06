"""Shared anatomy SDFs (millimetres). Body frame: +x = patient's LEFT (viewer's right in a front view),
+y = up, +z = anterior (toward a camera in front of the patient). Origin = heart centre.
Simplified but topologically correct: RA/RV/LA/LV with walls, tricuspid + mitral openings, SVC/IVC, aorta, pulmonary trunk,
and the venous route from the left subclavian vein. Every distance is in mm; negative = inside.
ACCURACY: C-01 (route), C-13 (orientation). Sources: claims.md (P090013C p.92 route wording); proportions are a declared
simplification (no source gives chamber geometry)."""
import numpy as np

def _n(v): v = np.asarray(v, float); return v / np.linalg.norm(v)

def ellipsoid(p, c, axes, radii):
    """Oriented ellipsoid SDF (Quilez bound). axes = 3 orthonormal row vectors, radii = 3 semi-axes."""
    q = (p - c) @ np.asarray(axes).T
    r = np.asarray(radii, float)
    k0 = np.linalg.norm(q / r, axis=-1); k1 = np.linalg.norm(q / r**2, axis=-1)
    out = k0 * (k0 - 1.0) / np.maximum(k1, 1e-9)                     # good outside / near the surface
    return np.where(k0 < 1.0, (k0 - 1.0) * r.min(), out)            # inside: conservative bound (shell >= (1-k0)*r_min)

def capsule_chain(p, pts, r):
    """Union of capsules along a polyline. r may be a scalar or per-point radius (linearly interpolated)."""
    pts = np.asarray(pts, float); rr = np.broadcast_to(np.asarray(r, float), (len(pts),))
    d = np.full(p.shape[:-1], np.inf)
    for a, b, ra, rb in zip(pts[:-1], pts[1:], rr[:-1], rr[1:]):
        ba = b - a; pa = p - a
        h = np.clip((pa @ ba) / (ba @ ba), 0, 1)
        d = np.minimum(d, np.linalg.norm(pa - h[..., None] * ba, axis=-1) - (ra + (rb - ra) * h))
    return d

def smin(a, b, k):
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1)
    return b * (1 - h) + a * h - k * h * (1 - h)

def frame(long_axis, hint=(0, 0, 1)):
    u = _n(long_axis); v = _n(np.cross(hint, u)); w = np.cross(u, v)
    return np.stack([u, v, w])            # rows: long, lateral, depth

# ---------------- anatomy constants (mm) ----------------
APEX = np.array([42.0, -48.0, 18.0])                  # LV apex: patient's left, down, anterior (C-13)
LV_BASE = np.array([-2.0, 22.0, -20.0])
LV_AX = frame(APEX - LV_BASE)
LV_C = (APEX + LV_BASE) / 2
RV_BASE = np.array([-14.0, 18.0, 14.0]); RV_APEX = np.array([30.0, -40.0, 30.0])
RV_AX = frame(RV_APEX - RV_BASE, hint=(0, 0, 1))
RV_C = (RV_BASE + RV_APEX) / 2 + np.array([0, 0, 0.0])
RA_C = np.array([-42.0, 16.0, 2.0]); LA_C = np.array([4.0, 30.0, -32.0])
I3 = np.eye(3)
SVC = [[-40.0, 96.0, -4.0], [-41.0, 60.0, -2.0], [-42.0, 32.0, 0.0]]
IVC = [[-38.0, -26.0, -10.0], [-40.0, -8.0, -5.0], [-42.0, 4.0, -2.0]]
AORTA = [[2.0, 16.0, -6.0], [0.0, 45.0, -2.0], [8.0, 72.0, -8.0], [28.0, 78.0, -28.0], [34.0, 55.0, -46.0], [32.0, 20.0, -50.0]]
PULM = [[16.0, 16.0, 26.0], [20.0, 40.0, 18.0], [22.0, 56.0, 0.0]]
PULM_L = [[22.0, 56.0, 0.0], [48.0, 58.0, -16.0]]
PULM_R = [[22.0, 56.0, 0.0], [0.0, 52.0, -22.0], [-30.0, 52.0, -24.0]]
TRICUSPID = [[-32.0, 6.0, 8.0], [-14.0, -2.0, 16.0]]     # RA cavity -> RV cavity channel (valve orifice)
MITRAL = [[0.0, 26.0, -26.0], [8.0, 12.0, -12.0]]
# venous route outside the heart (lumen centreline): left subclavian -> left brachiocephalic -> SVC (C-01)
VEIN_L = [[110.0, 152.0, 6.0], [70.0, 146.0, 10.0], [35.0, 132.0, 9.0], [0.0, 120.0, 6.0], [-30.0, 110.0, 0.0], [-40.0, 100.0, -4.0]]
VEIN_R = [[-110.0, 150.0, 6.0], [-70.0, 140.0, 6.0], [-46.0, 112.0, 0.0], [-40.0, 100.0, -4.0]]
VEIN_R_LUMEN, VEIN_WALL = 6.0, 1.2

def cavities(p):
    """Blood-filled lumens (negative inside). Used for meshing and for the lead clearance audit."""
    lv = ellipsoid(p, LV_C + LV_AX[0] * -4 - RV_AX[2] * 3, LV_AX, (39, 19, 17))
    rv = ellipsoid(p, RV_C + RV_AX[2] * 7, RV_AX, (35, 28, 9.5))
    ra = ellipsoid(p, RA_C, I3, (21.5, 21.5, 19))
    la = ellipsoid(p, LA_C, I3, (22, 14, 14))
    d = np.minimum.reduce([lv, rv, ra, la,
        capsule_chain(p, TRICUSPID, 11.0), capsule_chain(p, MITRAL, 10.0),
        capsule_chain(p, SVC, 9.0), capsule_chain(p, IVC, 11.0),
        capsule_chain(p, AORTA, 11.5), capsule_chain(p, PULM, 11.0), capsule_chain(p, PULM_L, 8.0), capsule_chain(p, PULM_R, 8.0)])
    return d

def outer(p):
    lv = ellipsoid(p, LV_C, LV_AX, (52, 35, 31))
    rv = ellipsoid(p, RV_C, RV_AX, (44, 37, 19))
    ra = ellipsoid(p, RA_C, I3, (25, 25, 22))
    la = ellipsoid(p, LA_C, I3, (26, 18, 18))
    d = smin(lv, rv, 10); d = smin(d, ra, 14); d = smin(d, la, 12)
    d = smin(d, np.minimum(capsule_chain(p, TRICUSPID, 14.5), capsule_chain(p, MITRAL, 13.5)), 6)
    ves = np.minimum.reduce([capsule_chain(p, SVC, 10.5), capsule_chain(p, IVC, 12.5), capsule_chain(p, AORTA, 13.5),
                             capsule_chain(p, PULM, 13.0), capsule_chain(p, PULM_L, 9.5), capsule_chain(p, PULM_R, 9.5)])
    return smin(d, ves, 7)

def heart_solid(p):
    """Myocardium + vessel walls: inside outer, outside the lumens."""
    return np.maximum(outer(p), -cavities(p))

def vein_lumen(p):
    return np.minimum(capsule_chain(p, VEIN_L, VEIN_R_LUMEN), capsule_chain(p, VEIN_R, VEIN_R_LUMEN))

def vein_solid(p):
    return np.maximum(np.minimum(capsule_chain(p, VEIN_L, VEIN_R_LUMEN + VEIN_WALL), capsule_chain(p, VEIN_R, VEIN_R_LUMEN + VEIN_WALL)), -vein_lumen(p))

def all_lumens(p):
    """Every blood space the lead may travel in (C-01 audit)."""
    return np.minimum(cavities(p), vein_lumen(p))

def region_dists(p):
    return np.stack([ellipsoid(p, LV_C, LV_AX, (52, 35, 31)), ellipsoid(p, RV_C, RV_AX, (44, 37, 19)),
                  ellipsoid(p, RA_C, I3, (25, 25, 22)), ellipsoid(p, LA_C, I3, (26, 18, 18)),
                  np.minimum(capsule_chain(p, SVC, 10.5), capsule_chain(p, IVC, 12.5)) + 3,
                  np.minimum.reduce([capsule_chain(p, AORTA, 13.5), capsule_chain(p, PULM, 13.0), capsule_chain(p, PULM_L, 9.5), capsule_chain(p, PULM_R, 9.5)]) + 3], -1)

def region_weights(p, tau=4.0):
    """Soft region membership (softmax over -distance/tau): smooth colours and crack-free contraction."""
    d = region_dists(p); e = np.exp(-(d - d.min(-1, keepdims=True)) / tau); return e / e.sum(-1, keepdims=True)

REGIONS = ['LV', 'RV', 'RA', 'LA', 'vessel_vein', 'vessel_artery']
def region_of(p):
    """Per-point region id from nearest chamber/vessel (for colour + beat weights)."""
    d = np.stack([ellipsoid(p, LV_C, LV_AX, (52, 35, 31)), ellipsoid(p, RV_C, RV_AX, (44, 37, 19)),
                  ellipsoid(p, RA_C, I3, (25, 25, 22)), ellipsoid(p, LA_C, I3, (26, 18, 18)),
                  np.minimum(capsule_chain(p, SVC, 10.5), capsule_chain(p, IVC, 12.5)) + 3,
                  np.minimum.reduce([capsule_chain(p, AORTA, 13.5), capsule_chain(p, PULM, 13.0), capsule_chain(p, PULM_L, 9.5), capsule_chain(p, PULM_R, 9.5)]) + 3], -1)
    return np.argmin(d, -1)

# ---------------- body (placeholder torso until the Patient is designed at G1) ----------------
MIDLINE_X = -8.0
def rbox(p, c, half, r):
    q = np.abs(p - c) - (np.asarray(half, float) - r)
    return np.linalg.norm(np.maximum(q, 0), axis=-1) + np.minimum(np.max(q, axis=-1), 0) - r

def torso_outer(p):
    chest = rbox(p, (MIDLINE_X, 40, -35), (150, 220, 95), 60)
    shoulders = capsule_chain(p, [[MIDLINE_X - 165, 200, -45], [MIDLINE_X + 165, 200, -45]], 62)
    neck = capsule_chain(p, [[MIDLINE_X, 200, -40], [MIDLINE_X, 330, -48]], 52)
    return smin(smin(chest, shoulders, 45), neck, 35)

CLAV_L = [[MIDLINE_X + 12, 172, 50], [60, 176, 50], [115, 182, 38], [158, 190, 5]]
CLAV_R = [[2 * MIDLINE_X - x, y, z] for x, y, z in CLAV_L]
def clavicles(p):
    return np.minimum(capsule_chain(p, CLAV_L, 6.5), capsule_chain(p, CLAV_R, 6.5))

def thorax_cavity(p):
    return rbox(p, (MIDLINE_X, 25, -40), (122, 150, 72), 48)

def generator_pocket(p, centre, rot_z_deg, half=(27.5, 20.0, 4.6), r=4.0):
    c = np.cos(np.radians(-rot_z_deg)); s = np.sin(np.radians(-rot_z_deg)); q = p - np.asarray(centre)
    q = np.stack([q[..., 0] * c - q[..., 1] * s, q[..., 0] * s + q[..., 1] * c, q[..., 2]], -1)
    return rbox(q, (0, 3.0, 0), half, r)          # covers can + header (header sits above the can)

LAYERS_MM = {'skin': 2.5, 'fat': 11.0, 'muscle': 24.0}   # depth below the skin surface (simplified, C-12)
