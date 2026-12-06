# STATUS: pacemaker (resume from here)
Current stage: **3 (parts + rig) done 2026-12-06; Stage 4 next** while Stage 2 waits for the ZachD Films references (MASTER-PROMPT 1: continue with every stage that does not need them). Style tokens stay placeholders until G1.

| Stage | State | Gate |
|---|---|---|
| 0 Environment + renderer | **done** 2026-12-06: `ENV-REPORT.md`. Pick: Three.js (headless Chromium, SwiftShader) for final frames + Blender Cycles for bakes/reference stills. 0.61 s/frame at 1080x1920 (4 workers), so the full render projects to 31 min (test scene) | |
| 1 Intake + fact lock | **done** 2026-12-06: `script_spoken.txt`, `words.json` (pocketsphinx forced alignment, snapped to pause map; raw max drift 0.23 s, mean 0.04 s), `claims.md` (21 claims, 1 source unreachable), `beats.yaml` (13 beats), `PACING.md`, `SCRIPT-FLAGS.md` (15 flags) | |
| 2 Style lock | **blocked**: `inputs/ref-clips/` R1-R8 (+ optional R9) + `INDEX.md`, and `inputs/style-refs/` 20-30 PNG frames incl. the 4 earlier ones, all missing | G1 |
| 3 Parts + rig | **done** 2026-12-06 (look = placeholder until G1). Parts: heart (+cut), lead (audited route, C-01/C-02), generator (opens), vein, torso (PLACEHOLDER), fx, UI (timer ring, ECG, gate, label). Runtime `engine/runtime/render.html`, `engine/compile.js`, `tools/render_chunk.js` (hash-skip chunks), `tools/check_determinism.js` (OK). 9 s test: 0.236 s/f at 540, **0.629 s/f at 1080** -> full 3,099 frames about 33 min. Stills: `stage3/` | |
| 4 Storyboard | not started | |
| 5 Animatic | not started | G2 |
| 6 Hero frames + audits | not started | |
| 7 Full render | not started | |
| 8 Audio | not started | |
| 9 Package | not started | G3 |

## Decisions so far
- Renderer: Three.js final + Blender bake/reference (approved).
- Engine reference device: 5086MRI lead (2.3 mm, 10 mm tip-to-ring, 1.8 mm helix) + Revo MRI can 45x51x8 mm (both P090013C).
- Defaults unless you object: local pulse glow (no shock); left-side implant; single RV lead; route not labelled.

## User decisions (2026-12-06)
Renderer A+C approved; one RV lead, left side, minor local pulse glow; sensing sentence cites P930039; no burned-in captions (post-edits decided after the raw video); Patient = elderly person, context not focus, on screen at start and on zoom-outs; fast zooms in/out with seamless camera switches. Recorded in `rules/STYLE-BIBLE.md` A.

## Blockers
1. Stage 2 references missing (above).
2. Medtronic source page bot-blocks automated clients (not fixable by network allow-listing).

## Weak spots (Stage 3)
Stair-stepped heart cut faces; schematic tube vessels; wall faceting in macro; fluid droplets read as bubbles; torso is a placeholder (the Patient waits for G1); seam glow faint.

## Tools added
`tools/align_words.py` (forced alignment), `tools/snap_words.py` (snap to pause map), `tools/validate_words.py` (drift report). Blender venv is not committed (recreate: `uv venv -p 3.13 && uv pip install bpy`).
Stage 3: `tools/parts/build_all.sh` (rebuild GLBs, about 4 min; GLBs are gitignored), `engine/compile.js <videoDir> [--shots f]`, `tools/render_chunk.js`, `tools/contact_sheet.py`, `tools/check_determinism.js`.
