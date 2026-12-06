---
name: bio-publish
description: Stage 9 — final MP4, captions, plain-language titles, description with sources and disclaimer, cover stills, credits, delivery and gate G3.
---
# Stage 9: package -> G3
Deliver on branch `renders/<slug>` under `deliverables/`:
1. `<slug>.mp4` — 1080x1920, 30 fps, H.264 + AAC, length = voice + 1.0 s, under 90 MB (re-encode with a higher CRF if larger), `-movflags +faststart`.
2. `<slug>.srt` from `words.json` (2-6 words per cue, max 2 lines). Burned-in captions only if the style bible says the references use them; otherwise none.
3. `titles.md` — three plain, accurate title options (what the video explains; no exaggeration, no question-bait, no all-caps shouting).
4. `description.md` — 2-4 sentences of what it explains, the sources from `claims.md` (title + URL), a "Simplifications" note, an educational notice (not medical advice), credits. Chapters only if the user asks.
5. `covers/` — three cover stills (1080x1920 and a centre-cropped 1280x720): chosen from the video's own hero frames, optional short title in the style bible's label font. They are our own composition; do not copy any reference layout.
6. `credits.txt` — tools, fonts and licences, any model files and their licence notes, music if any.
7. `REPORT.md` — audit results, measured loudness, render time, weak spots, what to improve next time.
Send the MP4 and covers with SendUserFile where available; otherwise point to the branch path. STOP and wait for G3. Revisions: change only what was asked (shot id or mm:ss); re-render only affected chunks; add new mistakes to `rules/MISTAKES-TO-AVOID.md`; update `videos/_ledger.md` and `METRICS.md`.
