---
name: bio-style-lock
description: Stage 2 — measure the ZachD Films references, write the style bible and style.json, design our own character, render three test stills and a comparison board for gate G1.
---
# Stage 2: style lock -> G1
Precondition: `inputs/ref-clips/` has clips + `INDEX.md`, and `inputs/style-refs/` has frames. If not, STOP and list what is missing (see `inputs/ref-clips/RECORDING-GUIDE.md`). Never describe the channel's look from memory.

## 1 Inventory and look
- Read `INDEX.md` (what the user says to notice, what not to take). For each clip: `ffmpeg` frames at 2 fps (cap ~300 per clip), scene-cut list (`select='gt(scene,0.3)'`), a 6x4 contact sheet. OPEN every contact sheet and write concrete observations in `rules/STYLE-BIBLE.md` section B (words first, numbers after).

## 2 Measure (write `tools/measure_style.py`; `pip install opencv-python-headless numpy scipy`)
Per frame / per shot, report p10-median-p90 rather than means:
- Colour: mean L*, chroma and saturation, 6-colour palette in Lab (k-means), background-border luminance, highlight clip %.
- Edges: Canny edge density (separates outlined from unoutlined looks). Sharpness map: Laplacian variance centre vs border (depth-of-field strength).
- Camera: shot length from scene cuts; Farneback optical-flow magnitude and zoom (divergence) per shot -> move types and speeds; push-in % per shot.
- Pacing: words per shot change (needs the clip's narration pace; ask if unknown).
- Audio: integrated loudness (ebur128), true peak, SFX event density (events/min from spectral-flux onsets outside speech), music present or not.
Write ranges to `style.json`. Say where numbers are shaky (few frames, compression).

## 3 Character brief (`rules/CHARACTER-BRIEF.md`)
Same design family as the references (proportions, simplification level, colour logic), but our own character: new head shape, hair, clothing, skin tone, expression set. Volumetric 3D, lit by the scene lights; hands, ears, face simplified consistently. Write the brief before modelling. Never reproduce a reference character.

## 4 Test stills (production resolution, 1080x1920)
(a) whole person, torso cutaway hint, heart visible; (b) organ close-up (right-ventricle wall, lead tip, helix) in the heart, soft lit; (c) device macro (pulse generator with header, can seam, tiny lead). Build only what these stills need. Soft light rig first, materials second, set dressing last.

## 5 Comparison board
`videos/<slug>/G1-board.png`: left = reference frame (for your eyes only; it never ships), right = our still, below = metric table (ours vs `style.json` range, pass/fail) + rubric scores (`rules/STYLE-BIBLE.md` D). Max 3 internal iterations; log what changed each round in METRICS.md.

## 6 Gate
Send the board + the three stills + a 5-line summary: what matched, what is different on purpose, what is still weak. STOP and wait for G1. Save approved tokens into `style.json` and section C of the style bible.
