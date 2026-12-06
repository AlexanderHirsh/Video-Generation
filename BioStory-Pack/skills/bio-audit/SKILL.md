---
name: bio-audit
description: Stage 6 — automated audits on the compiled timeline and rendered stills (sync, framing, contracts, legibility, pacing, style, audio) plus the contact-sheet review loop.
---
# Stage 6: audits before the full render
Write `tools/audit.mjs` (reads `timeline.json`, queries the scene at sampled frames) and `tools/audit_report.py` -> `videos/<slug>/AUDIT.md` (table: id, result PASS/WARN/FAIL, evidence, frame/shot). Fix FAIL items; WARN needs a one-line decision; max 3 fix rounds per item, then write the blocker in STATUS.md.

| ID | Check | Threshold |
|---|---|---|
| A1 | Sync: every track event frame vs its anchor word start | within +-3 frames |
| A2 | Duration | voice + 1.0 s, +-1 frame |
| A3 | Framing: subject inside the safe area, size, occlusion (raycast) | in frame >= 95 % of shot frames; 12-85 % of frame height (macro declared); occluded < 20 % |
| A4 | Camera clearance | never inside a mesh; >= near plane + 5 mm from any surface |
| A5 | Interpenetration between parts not in a declared contact | overlap <= 0.2 mm on sampled frames |
| A6 | Contracts `C-xx` from ACCURACY-CONTRACTS.md marked [auto] (route in lumen, tip contact, pulse path continuity, timer-ring state machine, blanking window) | exact pass per contract |
| A7 | Label legibility: height at 1080 px width, contrast against local background, count on screen, inside safe area | >= 4 % of frame height; contrast >= 4.5:1; <= 2 labels |
| A8 | Pacing: longest static hold; shot-length histogram vs `style.json` | static <= 2.5 s unless declared; within p10-p90 |
| A9 | Style score on hero stills vs `style.json` (L*, saturation, palette distance, edge density, blur) | all inside range or consciously waived |
| A10 | Temporal stability: frame-to-frame difference spikes outside declared cuts | no flicker or popping |
| A11 | Phone-size read: contact sheet at 360 px wide, every 0.5 s of the riskiest 10 s and every 2 s overall | you LOOK and write what you saw |
| A12 | Audio: integrated loudness, true peak, clipping, SFX list vs visual events | see `bio-audio` |

Review loop: render hero stills at each shot's peak -> contact sheet -> OPEN it -> list issues -> fix -> re-run only the audits that failed. Log rounds and minutes in METRICS.md.
