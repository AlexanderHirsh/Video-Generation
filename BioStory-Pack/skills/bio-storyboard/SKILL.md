---
name: bio-storyboard
description: Stages 4-5 — turn beats into shots (shots.yaml), a readable storyboard, optional per-shot text prompts, and a fast animatic for gate G2.
---
# Stages 4-5: storyboard + animatic -> G2
## Shot design rules
- Each beat becomes 1-4 shots. A `problem` and its `solution` never share a single shot unless the solution is a small change on the same figure; each has a distinct, visible figure + animation and a visible cause -> effect (e.g. contraction pulls the tip off the wall -> the helix anchors it so the tip stays).
- One idea per shot. State it as one sentence in `purpose`. If you cannot, split the shot.
- Anchors, not seconds: `in/out` reference word indices (`w<i>`) with small offsets. Actions start on their word; camera glides begin 0.2-0.5 s before the word that needs the new view.
- Scale logic: alternate wide (person) -> medium (chest/heart) -> macro (device/tip) in a clear rhythm so the viewer always knows where they are; always return to the person after a deep dive (the user wants the whole person to anchor the story).
- Camera: moves are named and come from the measured grammar in `style.json` (push-in, orbit, pull-back reveal, match-cut, whip). No move without a purpose. Subject remains unobstructed; framing is defined per aspect ratio (`subject`, `coverage`).
- Labels: only the first time a term appears, max 2 on screen, anchored to its word.
- Required shots for the pacemaker (user rules): whole person -> zoom into the skipping heart -> back out; leak shot where the electrode never touches a vessel wall; pulse arriving at the real site in the right ventricle; the finished device going under the skin; a recap loop (listens -> waits -> pulse).

## Deliverables
1. `storyboard.md`: a table per beat: shot id, purpose, words (text), duration, camera, what moves, labels, contracts to audit, notes. Readable by a non-engineer.
2. `shots.yaml` (schema in MASTER-PROMPT section 3) and `timeline.json` from the compile step.
3. `prompts/<shot>.txt` (optional): subject, setting, action, camera, lighting, style tokens from the style bible, duration, and a short "must not" list from the contracts. Model-agnostic plain text so the same board can drive an outside video tool later.

## Animatic (Stage 5)
360x640, 15 fps, flat-shaded proxies of the real parts and the real camera, voice mixed, burned-in shot id + timecode + word. Render in one chunk if possible. Check the sync audit (A1) before sending. Send the MP4 + `storyboard.md`. STOP and wait for G2. Notes arrive as shot id or mm:ss.
