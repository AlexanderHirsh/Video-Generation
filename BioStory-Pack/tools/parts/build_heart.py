#!/usr/bin/env python3
"""Build engine/parts/heart/heart.glb from anatomy.py (mm). Vertex attributes (glTF custom, float):
  _REGION  0 LV,1 RV,2 RA,3 LA,4 vein,5 artery
  _DPACE   distance (mm) from the RV lead target (paced wave origin, C-05)
  _DNAT    activation delay proxy for a natural beat: atria from the SA node, ventricles from the AV node (+ AV delay in shader)
  _CDIR    (vec3) displacement at full contraction (mm): ventricles toward their long axis + base toward apex; atria toward centre
usage: build_heart.py [voxel_mm]"""
import sys, os, json, numpy as np, trimesh, fast_simplification
from skimage.measure import marching_cubes
sys.path.insert(0, os.path.dirname(__file__)); import anatomy as A
VOX = float(sys.argv[1]) if len(sys.argv) > 1 else 0.6
OUT = os.path.join(os.path.dirname(__file__), '../../engine/parts/heart'); os.makedirs(OUT, exist_ok=True)
lo, hi = np.array([-80, -80, -75.]), np.array([85, 105, 65.])
axes = [np.arange(l, h + VOX, VOX) for l, h in zip(lo, hi)]
TARGET = np.array(json.load(open(os.path.join(OUT, 'anchors_in.json')))['RV_target'])
R = json.load(open(os.path.join(OUT, '../lead/route.json')))
rp = np.array(R['points']); rp = rp[(A.cavities(rp) < 0)]                       # route points inside the heart
P0 = rp.mean(0); N = np.linalg.svd(rp - P0)[2][2]; N = N if N[2] > 0 else -N    # plane through the lead path, normal anterior
CUT = {'point': P0.round(3).tolist(), 'normal': N.round(5).tolist()}
SECTION = (0.95, 0.66, 0.60)                                                    # cut-face tone (sRGB placeholder)

def build(sdf, name, cut=None):
    G = np.stack(np.meshgrid(*axes, indexing='ij'), -1)
    vol = np.empty(G.shape[:3], np.float32)
    for i in range(G.shape[0]): vol[i] = sdf(G[i])
    v, f, _, _ = marching_cubes(vol, 0.0, spacing=(VOX,) * 3); v += lo
    v2, f2 = fast_simplification.simplify(v.astype(np.float32), f.astype(np.int64), target_reduction=1 - 260000 / len(f))
    m = trimesh.Trimesh(v2, f2, process=True); m.fix_normals(); P = m.vertices
    reg = A.region_of(P); Wt = A.region_weights(P)
    SA = np.array([-36.0, 34.0, 8.0]); AV = np.array([-20.0, 4.0, 2.0])
    dpace = np.linalg.norm(P - TARGET, axis=1)
    dnat = np.where(reg >= 2, np.linalg.norm(P - SA, axis=1), np.linalg.norm(P - AV, axis=1))
    cdir = np.zeros_like(P)
    for rid, base, apex, k in [(0, A.LV_BASE, A.APEX, 0.16), (1, A.RV_BASE, A.RV_APEX, 0.14)]:
        ax = (apex - base) / np.linalg.norm(apex - base); rel = P - base; along = rel @ ax
        radial = rel - along[:, None] * ax
        cdir += Wt[:, rid:rid + 1] * (-radial * k + ax[None] * (6.0 * (1 - np.clip(along / np.linalg.norm(apex - base), 0, 1)))[:, None])
    for rid, c, k in [(2, A.RA_C, 0.12), (3, A.LA_C, 0.12)]:
        cdir += Wt[:, rid:rid + 1] * (c - P) * k
    COL = np.array([(0.84, 0.34, 0.32), (0.86, 0.38, 0.35), (0.86, 0.44, 0.42), (0.84, 0.40, 0.40), (0.45, 0.52, 0.85), (0.88, 0.36, 0.34)])  # sRGB placeholders until G1
    srgb = Wt @ COL
    if cut is not None:
        sec = np.abs((P - P0) @ N) < VOX * 0.75; srgb[sec] = srgb[sec] * 0.35 + np.array(SECTION) * 0.65
    vc = srgb ** 2.2                                                            # glTF vertex colours are linear
    m.visual = trimesh.visual.ColorVisuals(m, vertex_colors=(np.c_[vc, np.ones(len(vc))] * 255).round().astype(np.uint8))
    for k, val in [('_REGION', reg), ('_DPACE', dpace), ('_DNAT', dnat), ('_CDIR', cdir), ('_WV', Wt[:, 0] + Wt[:, 1]), ('_WA', Wt[:, 2] + Wt[:, 3])]:
        m.vertex_attributes[k] = np.asarray(val, np.float32)
    m.export(os.path.join(OUT, name))
    print(name, len(m.vertices), 'verts', len(m.faces), 'faces; bbox', np.round(m.bounds).tolist())
    return m

m = build(A.heart_solid, 'heart.glb')
build(lambda p: np.maximum(A.heart_solid(p), (p - P0) @ N), 'heart_cut.glb', cut=True)
json.dump(CUT, open(os.path.join(OUT, 'cut_plane.json'), 'w'))
