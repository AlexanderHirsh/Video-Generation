#!/usr/bin/env bash
# Rebuild every generated part asset (GLBs + route) from the SDF scripts. Deterministic; about 4 minutes on 4 vCPU.
set -euo pipefail
cd "$(dirname "$0")/../.."
pip install -q --break-system-packages scikit-image trimesh fast-simplification 2>/dev/null || true
python3 tools/parts/build_route.py          # route + RV target (needs generator meta)
python3 tools/parts/build_heart.py 0.6      # heart.glb, heart_cut.glb, cut_plane.json
python3 tools/parts/build_body.py           # vein, torso variants, clavicles
(cd engine && npm i -q --no-audit --no-fund)
