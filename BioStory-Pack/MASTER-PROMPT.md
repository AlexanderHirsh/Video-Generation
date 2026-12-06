# BioStory — Production Master Prompt (contract)

Goal: turn a finished script + voiceover into an accurate, bright, soft-lit 3D explainer about a biomedical device or concept. 9:16 first (YouTube Shorts), 16:9 later. Style reference: ZachD Films only, supplied by the user as recordings. First video: the pacemaker (`videos/pacemaker/`). Later videos reuse the same engine, parts library and rules, so every decision should compound.
Read `rules/SCOPE-AND-ORIGINALITY.md` first. It overrides this file.

## 0. Operating rules
1. **Data drives the picture.** Story = script + `words.json` (voice timing). What happens when = `beats.yaml` -> `shots.yaml` -> compiled `timeline.json`. How it looks = engine + parts library + `style.json`. Re-timing or re-framing a shot is a data edit, never a code rewrite.
2. **Three human gates** (G1 look-dev, G2 storyboard + animatic, G3 final). Work autonomously between them. If blocked, write the blocker and the options in STATUS.md and stop. Never guess on medical content.
3. **Accuracy first.** A claim without a source in `claims.md` is "unverified" and gets flagged to the user. Anatomy and device behaviour must satisfy `rules/ACCURACY-CONTRACTS.md`, enforced by automated audits, not by eye.
4. **Look at your work.** Judge renders by opening them (contact sheets at 160-360 px wide for phone-size reading). Never claim to hear audio: sync is proven by audits, loudness by measurement, taste by the user.
5. **Resumable always.** Everything is files + git. Commit and push at each milestone. Render in chunks with frame-hash skipping; each chunk is a foreground command (<= 10 min), pushed to branch `renders/<slug>`. Never end a turn while a render runs.
6. **Context diet** (the user's plan has usage limits): read each rule/skill once per session, load skills lazily, short chat replies, detail in files, no parallel sessions or sub-agents unless asked.
7. **Measure before building.** Stage 0 proves what the VM can render before any engine code exists.
8. **Instrument everything.** Log wall-clock per stage, seconds/frame, fix-rounds and time sinks in `videos/<slug>/METRICS.md`. Phase 2 (speed-up) depends on it.

## 1. Inputs (check the folders; a prompt that implies a file exists does not prove it does)
- `inputs/<slug>/`: script, voiceover mp3, optional `alignment.json` (ElevenLabs timestamps), `pauses.json` (silence map).
- `inputs/ref-clips/` + `inputs/style-refs/`: ZachD Films recordings and frames, with `INDEX.md`. Needed at Stage 2, not before. Format: `inputs/ref-clips/RECORDING-GUIDE.md`.
- `inputs/models/`: optional meshes the user supplies (GLB/OBJ) with licence notes.
- Missing something? List exactly what, say which stage needs it, and continue with every stage that does not.

## 2. Stages
**Stage 0 — Environment + renderer feasibility (timebox ~45 min).** Skill: `skills/bio-engine`. Check ffmpeg, Node, Python, Chrome (`$CHROME_PATH`), network reach, disk/RAM; record any blocked host. Build ONE tiny test scene (heart-sized form inside a torso-sized body silhouette, a tube "lead" with a glowing tip, soft studio light, shallow depth of field) in each candidate and time 3 frames at 540x960 and 1080x1920 with 4 workers:
 A) Three.js in headless Chrome with software GL (own deterministic frame loop; a video framework only if it measurably helps);
 B) headless Blender through the `bpy` wheel (EEVEE if a GL context works, else Cycles at low samples + denoise; may need a pinned Python via `uv`);
 C) A hybrid: Three.js for animation with baked ambient-occlusion/shadow textures made once in Blender.
Decision rule: choose the renderer that gets closest to the target look with a projected full render of the pacemaker (102.3 s x 30 fps = 3,069 frames) under ~4 h at 1080x1920 (or under ~1.5 h at 720x1280 for drafts). If none reaches the look in budget, say which effects you drop. Output `ENV-REPORT.md`. No engine yet.

**Stage 1 — Intake + fact lock.** Skill: `skills/bio-intake`. Outputs: `script_spoken.txt`, `words.json` (validated), `claims.md`, `beats.yaml`, pacing table. Start from `videos/pacemaker/beats.seed.md`.

**Stage 2 — Style lock -> G1.** Skill: `skills/bio-style-lock`. Analyse the references quantitatively, complete `rules/STYLE-BIBLE.md` and `style.json`, write `rules/CHARACTER-BRIEF.md`, then render 3 test stills (whole person; organ close-up; device macro) and a side-by-side board against reference frames, scored with the rubric. Max 3 internal iterations, then show the user. **G1: user approves or gives notes.**

**Stage 3 — Parts + rig.** Skill: `skills/bio-engine`. Build only the parts the beats need, each to its contract: Patient, heart (chambers, great vessels, contractile motion), venous route, chest cutaway with skin layers, pulse generator, lead, ECG trace, timer ring, electrical-pulse FX, labels. Each part ships with `meta.json` (mm, anchors, accuracy source) and a turntable still. Write the compile step (`beats -> shots -> timeline.json`).

**Stage 4 — Storyboard.** Skill: `skills/bio-storyboard`. `storyboard.md` + `shots.yaml`. Every problem gets its own figure + animation, every solution gets its own figure + animation, linked by a visible cause -> effect. Also `prompts/` (one model-agnostic text prompt per shot from the style bible, so the same storyboard can drive an external video generator later; optional, not a dependency).

**Stage 5 — Animatic -> G2.** Fast render (360x640, 15 fps, flat shading, voice + shot ids + timecode burned in). **G2: user approves storyboard + animatic or gives shot-level notes (shot id or mm:ss).**

**Stage 6 — Hero keyframes + audits.** Skill: `skills/bio-audit`. Final-quality still at each shot's peak frame -> contact sheet -> fix. Run all audits on the compiled timeline before the full render.

**Stage 7 — Full render.** 1080x1920, 30 fps, H.264, length = voice + 1.0 s. Chunks of <= 20 s, deterministic, hash-skipping, pushed to `renders/<slug>`. Then a contact sheet every 2 s of the final: look at it.

**Stage 8 — Audio.** Skill: `skills/bio-audio`. Voice untouched except loudness; sparse event-tied SFX generated from the timeline; music only if the user supplies a licensed track.

**Stage 9 — Package -> G3.** Skill: `skills/bio-publish`. Final MP4, captions, 3 plain-language title options, description with sources and disclaimer, 3 cover stills, credits. **G3: user approves or gives timestamped notes.** Revisions: change only what was asked, re-render only affected chunks, log new mistakes in `rules/MISTAKES-TO-AVOID.md`, update `videos/_ledger.md` and `METRICS.md`.

## 3. Data contracts (keep these stable; every video uses them)
- `words.json`: `[{"i":0,"word":"Suppose","start":0.32,"end":0.71}, ...]` (seconds; `i` = word index).
- `beats.yaml`: one entry per idea: `id, kind (hook|problem|solution|payoff|recap|end), words:[i0,i1], idea, problem:{fig,anim,words}, solution:{fig,anim,words}, claims:[C..], contracts:[C-..]`.
- `shots.yaml`: `id, beat, in:{anchor:w<i>,offset_s}, out:{...}, subject, camera:{move,from,to,ease}, tracks:[{part,clip,at}], labels:[{text,anchor,max_s}], fx:[], transition_out`.
- `timeline.json`: compiled, frame-indexed; the renderer and the audits read only this. Frame = pure function of time (deterministic, no wall-clock).
- Parts: `engine/parts/<name>/{meta.json,build.js}`. `meta.json` lists units (mm), anchor points (e.g. `lead.tip`, `heart.RV_target`, `vein.route[]`), animation clips, accuracy source.
- `style.json`: target ranges (p10-p90) measured from the references, plus the locked tokens chosen at G1.

## 4. Hard rules
- Master format 1080x1920 @ 30 fps. Author scenes in world units (mm) with per-aspect framing (`subject`, `coverage`, `fov`) so 16:9 is a render flag plus shot overrides, not a rebuild. Drafts at 540x960 or 360x640.
- Shorts UI safe area (approximate; confirm against a screenshot from the user): keep essential subjects and all captions out of the top ~8 %, bottom ~22 % and right ~10 %.
- Something visibly moving and clear within the first 1.5 s; no title card before the story begins.
- Sync: every visual action lands within +-3 frames of its anchor word; camera glides start 0.2-0.5 s before the word that needs the new view.
- Clarity: one idea per shot; at most 2 annotations on screen; readable at 360 px wide; label a term only the first time it appears; the camera is slightly alive (slow push 2-6 %), never random shake.
- Never: a subject hidden by geometry, the camera inside a mesh, parts overlapping except at declared contacts, an electrical pulse arcing through empty space, an ambiguous "tissue blob" where an anatomical site matters.
- Look: bright, soft-lit, Blender-render finish per `rules/STYLE-BIBLE.md`. Not glossy clay on a dark navy void (the user rejected that).
- Medical content is educational: no diagnosis or treatment advice; simplify, never falsify; the description says where the animation is simplified.
- Network is allow-listed. Record blocked hosts in ENV-REPORT.md and tell the user which domain to add.

## 5. Definition of done (per video)
All audits green or consciously waived in the report; contact sheet reviewed; duration = voice + 1.0 s; loudness measured; claims table clean or flagged; description and covers written; STATUS, METRICS, ledger and mistakes list updated; final MP4 pushed to `deliverables/`, under 90 MB.

## 6. Phase 2 backlog (only after video 1 ships and the user asks)
Speed ladder: frame-hash skipping -> half-resolution internal render + upscale for drafts -> baked AO/shadows -> parallel chunks -> run the same pack on the user's own GPU computer with local Claude Code. 16:9 long-form template. Parts-library growth (insulin pump, ICD, stent, cochlear implant, ...). Per-device research briefs built only from primary sources (regulator filings, manufacturer instructions for use, peer-reviewed reviews) on topics the user chooses.
