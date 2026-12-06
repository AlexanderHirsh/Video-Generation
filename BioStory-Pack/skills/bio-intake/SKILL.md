---
name: bio-intake
description: Stage 1 — read the user's script and voiceover, align words to audio, lock sources into claims.md, split the script into problem/solution beats.
---
# Stage 1: intake + fact lock (no creative work, no rewriting)
1. **Read inputs** in `inputs/<slug>/`. The script keeps its own wording; markdown links in it are the user's sources. Never edit the script. Flag problems in `videos/<slug>/SCRIPT-FLAGS.md` (ambiguity a viewer could misread, claim without a source, wording that conflicts with `rules/ACCURACY-CONTRACTS.md`) and let the user decide.
2. **Spoken text**: write `script_spoken.txt` = exactly what the voice says (strip markdown, spell numbers as spoken). Check the word count against the voice length (the pacemaker voice is ~170 wpm).
3. **Word timing** (`words.json`):
   - Best source: `inputs/<slug>/alignment.json` if the user exports ElevenLabs timestamps (character or word level). Convert it.
   - Otherwise forced alignment: `pip install pocketsphinx`, resample to 16 kHz mono, align with the spoken text; unknown words go in a `spoken.json` of phonetic overrides.
   - Fallback: distribute words across speech segments between silences (proportional to letters).
   - **Validate**: compare sentence ends with `pauses.json` (silence map). Report max drift in seconds and how many words moved. Anything above 0.25 s drift at a sentence start must be fixed or reported. Say which method was used.
4. **claims.md**: one row per claim: `C#, sentence, source URL (from the script's links), what the source supports, status (verified / partly / unverified / unreachable), simplification note`. Try to fetch each source; if a host is blocked, write the domain for the user to allow and mark `unreachable`, never "verified". Add a "Simplifications" section.
5. **beats.yaml** from `videos/<slug>/beats.seed.md`: one beat per idea. Problem/solution units each get `problem:{fig,anim}` and `solution:{fig,anim}` with words indices. Add `contracts` that must be audited for the beat.
6. **Pacing table** in `videos/<slug>/PACING.md`: beat, start, end, words, words-per-second, notes (e.g. "dense: 3 ideas in 8 s").
7. Commit, push, update STATUS.md. Then continue to Stage 2 only if references exist; otherwise report what is missing and stop at the Stage 1 message.
