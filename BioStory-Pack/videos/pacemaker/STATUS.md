# STATUS: pacemaker (resume from here)
Current stage: **1 done -> waiting for the user's Stage 1 reply** (decisions below). Next: Stage 2 (style lock), blocked on ZachD Films references.

| Stage | State | Gate |
|---|---|---|
| 0 Environment + renderer | **done** 2026-12-06: `ENV-REPORT.md`. Pick: Three.js (headless Chromium, SwiftShader) for final frames + Blender Cycles for bakes/reference stills. 0.61 s/frame at 1080x1920 (4 workers), so the full render projects to 31 min (test scene) | |
| 1 Intake + fact lock | **done** 2026-12-06: `script_spoken.txt`, `words.json` (pocketsphinx forced alignment, snapped to pause map; raw max drift 0.23 s, mean 0.04 s), `claims.md` (21 claims, 1 source unreachable), `beats.yaml` (13 beats), `PACING.md`, `SCRIPT-FLAGS.md` (15 flags) | |
| 2 Style lock | **blocked**: `inputs/ref-clips/` R1-R8 (+ optional R9) + `INDEX.md`, and `inputs/style-refs/` 20-30 PNG frames incl. the 4 earlier ones, all missing | G1 |
| 3 Parts + rig | not started (seed: `engine/seed/`) | |
| 4 Storyboard | not started | |
| 5 Animatic | not started | G2 |
| 6 Hero frames + audits | not started | |
| 7 Full render | not started | |
| 8 Audio | not started | |
| 9 Package | not started | G3 |

## Decisions so far
- Renderer: Three.js final + Blender bake/reference (pending your OK).
- Engine reference device: 5086MRI lead (2.3 mm, 10 mm tip-to-ring, 1.8 mm helix) + Revo MRI can 45x51x8 mm (both P090013C).
- Defaults unless you object: local pulse glow (no shock); left-side implant; single RV lead; route not labelled.

## Open decisions for the user
See the Stage 1 reply and `SCRIPT-FLAGS.md` (F1 Medtronic link, F2 "stops listening", F4 single lead, F8 left side), plus captions yes/no and how often the Patient returns.

## Blockers
1. **Git push refused (403)**: the Claude GitHub App has no access to AlexanderHirsh/Video-Generation. Commits are local on `claude/keen-galileo-gng5wr` until access is fixed.
2. Stage 2 references missing (above).
3. Medtronic source page bot-blocks automated clients (not fixable by network allow-listing).

## Tools added
`tools/align_words.py` (forced alignment), `tools/snap_words.py` (snap to pause map), `tools/validate_words.py` (drift report). Blender venv is not committed (recreate: `uv venv -p 3.13 && uv pip install bpy`).
