# METRICS (append as you go; Phase 2 speed-up work depends on this)

| Date | Stage | Task | Minutes | Notes (s/frame, fix round #, what cost time) |
|---|---|---|---|---|
| 2026-12-06 | 0 | env report + bake-off (A, B, B' EEVEE, C) | ~10 | A 0.163/0.613 s/f, B 7.9/31.2 s/f, C 0.094/0.283 s/f (540/1080, 4 workers). bpy wheel install about 1 min |
| 2026-12-06 | 1 | alignment + validation | ~3 | pocketsphinx align of 102 s audio: 2 s. 2 OOV words (long-lasting, restarts) -> spoken.json |
| 2026-12-06 | 1 | source fetch + claims | ~10 | time sink: P930039 is a 75-page scan -> OCR. First run with 4 x multithreaded tesseract thrashed (6 pages in 10 min); `OMP_THREAD_LIMIT=1` gave all 75 in under 1 min. Medtronic page bot-blocked |
| 2026-12-06 | 1 | beats, pacing, flags | ~5 | |
| 2026-12-06 | 3 | parts + runtime + compile + chunk renderer | ~120 | real-parts test (9 s, 3 shots): 0.236 s/f at 540, 0.629 s/f at 1080 (4 workers). Fix rounds: lead route clearance (3), generator shells (2), arc-length crash (1), GTAO determinism (1: seed Math.random), ECG clip bug (1) |
| 2026-12-06 | 4-5 | shots.yaml v0 + compile + animatic v0 | ~45 | animatic 1,549 frames at 360x640 draft: 0.15-0.17 s/f, 2 chunks about 4.3 min. Fix rounds: 1 (x-ray wash, S02 framing, battery off-frame, stairs contrast). Bugs: String.prototype.anchor shadowing `in.anchor`; PNG names restarting per chunk |

Render log: chunk | frames | resolution | s/frame | skipped by hash? | pushed?
| test 0-270 | 270 | 540x960 | 0.236 | no | no (test) |
| test 0-270 | 270 | 1080x1920 | 0.629 | no | no (test) |
| animatic v0 0-775, 775-1549 | 1549 | 360x640 @15 | 0.15/0.17 | no | in git (5.3 MB) |
