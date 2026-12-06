#!/usr/bin/env python3
"""Vein + torso placeholder meshes from anatomy.py.
vein.glb / vein_cut.glb  -> engine/parts/vein/
torso.glb (closed), torso_window.glb (chest window over heart + route), torso_pocket.glb (window over the generator pocket) -> engine/parts/torso/
Layer colours on cut faces come from depth below the skin (skin / fat / muscle / deep), ACCURACY C-12 (simplified layers)."""
import sys, os, json, numpy as np, trimesh, fast_simplification
from skimage.measure import marching_cubes
sys.path.insert(0, os.path.dirname(__file__)); import anatomy as A
ROOT = os.path.join(os.path.dirname(__file__), '../..')
def mesh(sdf, lo, hi, vox, faces):
    axes = [np.arange(l, h + vox, vox) for l, h in zip(lo, hi)]; G = np.stack(np.meshgrid(*axes, indexing='ij'), -1)
    vol = np.empty(G.shape[:3], np.float32)
    for i in range(G.shape[0]): vol[i] = sdf(G[i])
    v, f, _, _ = marching_cubes(vol, 0.0, spacing=(vox,) * 3); v += np.asarray(lo, float)
    if len(f) > faces: v, f = fast_simplification.simplify(v.astype(np.float32), f.astype(np.int64), target_reduction=1 - faces / len(f))
    m = trimesh.Trimesh(v, f, process=True); m.fix_normals(); return m
def paint(m, srgb):
    vc = np.clip(srgb, 0, 1) ** 2.2; m.visual = trimesh.visual.ColorVisuals(m, vertex_colors=(np.c_[vc, np.ones(len(vc))] * 255).round().astype(np.uint8))
# ---- vein
os.makedirs(f'{ROOT}/engine/parts/vein', exist_ok=True)
vp = np.array(A.VEIN_L + A.VEIN_R); P0 = vp.mean(0); N = np.linalg.svd(vp - P0)[2][2]; N = N if N[2] > 0 else -N
lo, hi = (-125, 90, -20), (125, 170, 30)
for name, sdf in [('vein.glb', A.vein_solid), ('vein_cut.glb', lambda p: np.maximum(A.vein_solid(p), (p - P0) @ N))]:
    m = mesh(sdf, lo, hi, 0.4, 120000); col = np.tile([0.45, 0.52, 0.85], (len(m.vertices), 1))
    if 'cut' in name: sec = np.abs((m.vertices - P0) @ N) < 0.3; col[sec] = [0.70, 0.74, 0.95]
    paint(m, col); m.export(f'{ROOT}/engine/parts/vein/{name}'); print(name, len(m.faces))
json.dump({'point': P0.round(3).tolist(), 'normal': N.round(5).tolist()}, open(f'{ROOT}/engine/parts/vein/cut_plane.json', 'w'))
# ---- torso
os.makedirs(f'{ROOT}/engine/parts/torso', exist_ok=True)
GM = json.load(open(f'{ROOT}/engine/parts/generator/meta.json')); GC, GR = GM['placement']['centre'], GM['placement']['rot_deg'][2]
def solid(p):   # body tissue: inside skin, outside thorax cavity, outside clavicle volume (bone is its own mesh), outside the pocket
    d = np.maximum(A.torso_outer(p), -A.thorax_cavity(p))
    d = np.maximum(d, -A.clavicles(p)); d = np.maximum(d, -(A.generator_pocket(p, GC, GR) - 0.4)); return d
WIN = lambda p: A.rbox(p, (A.MIDLINE_X - 2, 5, 75), (78, 90, 60), 25)            # chest window over heart + route
POCKET_WIN = lambda p: np.maximum(A.rbox(p, (GC[0] + 4, GC[1] + 6, 80), (46, 38, 80 - GC[2]), 10), -(p[..., 2] - GC[2]) )  # anterior of the device mid-plane
COLS = {'skin': (0.90, 0.70, 0.60), 'fat': (0.98, 0.86, 0.55), 'muscle': (0.80, 0.36, 0.34), 'deep': (0.90, 0.64, 0.60), 'bone': (0.95, 0.92, 0.84)}
def layer_colour(P):
    dep = -A.torso_outer(P); c = np.empty((len(P), 3))
    c[:] = COLS['deep']; c[dep < A.LAYERS_MM['muscle']] = COLS['muscle']; c[dep < A.LAYERS_MM['fat']] = COLS['fat']; c[dep < A.LAYERS_MM['skin']] = COLS['skin']
    c[np.abs(A.generator_pocket(P, GC, GR) - 0.4) < 0.9] = COLS['fat']             # pocket wall sits in fat
    return c
lo, hi = (-215, -185, -135), (205, 390, 72)
for name, sdf in [('torso.glb', solid), ('torso_window.glb', lambda p: np.maximum(solid(p), -WIN(p))), ('torso_pocket.glb', lambda p: np.maximum(solid(p), -POCKET_WIN(p)))]:
    m = mesh(sdf, lo, hi, 1.1, 300000); paint(m, layer_colour(m.vertices)); m.export(f'{ROOT}/engine/parts/torso/{name}'); print(name, len(m.faces))
c = mesh(A.clavicles, (-185, 160, -10), (175, 200, 60), 0.6, 30000); paint(c, np.tile(COLS['bone'], (len(c.vertices), 1))); c.export(f'{ROOT}/engine/parts/torso/clavicles.glb'); print('clavicles', len(c.faces))
