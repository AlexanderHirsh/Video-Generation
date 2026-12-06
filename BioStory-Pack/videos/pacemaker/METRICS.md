# METRICS (append as you go; Phase 2 speed-up work depends on this)

| Date | Stage | Task | Minutes | Notes (s/frame, fix round #, what cost time) |
|---|---|---|---|---|
| 2026-12-06 | 0 | env report + bake-off (A, B, B' EEVEE, C) | ~10 | A 0.163/0.613 s/f, B 7.9/31.2 s/f, C 0.094/0.283 s/f (540/1080, 4 workers). bpy wheel install about 1 min |
| 2026-12-06 | 1 | alignment + validation | ~3 | pocketsphinx align of 102 s audio: 2 s. 2 OOV words (long-lasting, restarts) -> spoken.json |
| 2026-12-06 | 1 | source fetch + claims | ~10 | time sink: P930039 is a 75-page scan -> OCR. First run with 4 x multithreaded tesseract thrashed (6 pages in 10 min); `OMP_THREAD_LIMIT=1` gave all 75 in under 1 min. Medtronic page bot-blocked |
| 2026-12-06 | 1 | beats, pacing, flags | ~5 | |

Render log: chunk | frames | resolution | s/frame | skipped by hash? | pushed?
