---
name: bio-engine
description: Stages 0 and 3 — environment check, renderer bake-off, then the data-driven 3D engine, parts library and chunked deterministic render.
---
# Stage 0: environment + renderer bake-off
1. Report: `nproc`, RAM, disk, `ffmpeg -version`, Node versions (`/opt/node22`), Python, `$CHROME_PATH`, GPU (expect none), and which hosts are reachable (npm, PyPI, GitHub: yes; others: test and record `x-deny-reason`).
2. Test scene: a torso-sized body form, a heart-sized form, a tube lead with a glowing tip, soft area-light rig, shallow depth of field, ambient occlusion. Same camera and framing in every candidate.
3. Time 3 frames per candidate at 540x960 and 1080x1920 with 4 workers (A Three.js software GL; B headless Blender via `bpy`; C hybrid with baked AO). Candidate hints:
   - Three.js: `RoomEnvironment` for image-based light (no downloads), `RectAreaLight`, soft shadows, AgX or ACES tone mapping, GTAO/SAO, bokeh DOF, bloom kept subtle.
   - Blender: pip wheel `bpy` needs a specific Python (try `uv python install 3.11`); Cycles on CPU with 16-32 samples + denoise; EEVEE only if a GL context exists.
4. Output `ENV-REPORT.md`: table of seconds/frame, projected full-render time for 3,069 frames, a screenshot per candidate, the recommendation and the effects you would drop to hit the budget. Save the winner's test scene as the seed of the engine. Timebox ~45 min.

# Stage 3: engine
## Repo layout
`engine/` (renderer, camera, compile step), `engine/parts/<name>/{meta.json,build.js}`, `videos/<slug>/` (data + outputs), `tools/` (audits, contact sheets, measure_style.py, chunk render).
## Principles
- **Everything is data**: `timeline.json` is the only input to the renderer; frame = pure function of time. No random numbers without a seed; no wall-clock.
- **Parts with contracts**: each part declares units (mm), anchor points and animation clips. Shots reference anchors (`lead.tip`, `heart.RV_target`, `vein.route`) so camera framing follows the part, not a coordinate.
- **Patient**: volumetric 3D, simplified, rigged for idle breathing and a small expression set; torso cutaway shows heart + route. If the user supplies a mesh in `inputs/models/`, check its licence note first.
- **Heart**: four chambers, great vessels, a beat clip (contraction wave from a chosen site, speed set by bpm), a "skipping" clip (irregular), a "paced" clip (steady, starts at the lead tip).
- **Lead**: spline-following tube (insulation) with exposed electrodes, a helix clip (extend/screw), and a conductor channel for the pulse FX to travel inside.
- **Pulse generator**: titanium can, header, battery, circuit board, accelerometer chip; opens for cutaway; seals.
- **Timer ring, ECG strip, labels**: screen-space UI components with timelines.
- 9:16 framing math: horizontal coverage = vertical coverage x 9/16. A medium shot of one subject needs distance such that the subject fills ~35-55 % of frame height; two subjects 2 m apart need much more distance than in 16:9. Use per-aspect framing, never fixed pixel coordinates.
## Performance ladder (apply in order, only if the budget needs it)
Instanced geometry and low-poly smooth shading -> baked AO/shadow textures -> fewer lights -> half-resolution internal render + upscale for drafts -> 15 fps animatic -> frame-hash skipping on re-renders. Motion blur only on fast moves (2-4 sub-frames).
## Render
Chunks of <= 20 s; each chunk is a foreground command (<= 10 min) writing `chunks/part_###.mp4` with a content hash of the timeline slice; unchanged chunks are skipped. Commit finished chunks to `renders/<slug>`. Join losslessly with ffmpeg concat, then mux the audio mix once at the end. Log s/frame per chunk in METRICS.md.
