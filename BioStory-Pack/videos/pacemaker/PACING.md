# PACING: pacemaker (from words.json; a beat window runs from its first word to the next beat's first word)
Voice 0.06-102.10 s, 290 words, average 2.84 words/s (171 wpm). Final video length = 102.27 + 1.0 = **103.27 s (3,099 frames @ 30 fps)**.

| Beat | Kind | Start (s) | End (s) | Dur (s) | Words | Words/s (spoken) | Figures | Notes |
|---|---|---|---|---|---|---|---|---|
| B01 | hook | 0.00 | 10.91 | 10.9 | 30 | 2.93 | 2 | hook: must move within 1.5 s (first word at 0.06 s). 3 ideas in 10 s (slow/skipping, pulse -> contraction, battery): dense, but S03 is a question, so it can ride on one image. |
| B02 | problem | 10.91 | 20.83 | 9.9 | 31 | 3.37 | 2 | S05 is the longest sentence (23 words, 6.7 s, no pause until "pulses,"): circuit + lead route in one breath. Lead route needs >= 3 s of travel. |
| B03 | problem | 20.83 | 30.98 | 10.2 | 28 | 2.90 | 2 | clear problem -> fix; "electrodes" lands alone after a 0.5 s pause (good reveal). |
| B04 | problem | 30.98 | 38.75 | 7.8 | 25 | 3.44 | 2 | S09 "pulse reaches the muscle" is a 1.6 s bridge; the slip must read in 1.6 s (S10). |
| B05 | payoff | 38.75 | 40.43 | 1.7 | 3 | 2.50 | 1 | only 1.2 s of voice + 0.48 s pause after it: the contraction wave needs about 1.7 s; let it spill into the pause. |
| B06 | problem | 40.43 | 47.24 | 6.8 | 24 | 3.82 | 1 | **fastest beat** (3.8 words/s): the collision must be visible before "Your circuit…" (w131), so keep it to one simple image. |
| B07 | solution | 47.24 | 53.23 | 6.0 | 17 | 3.15 | 1 | sensing signal travels back for about 3.3 s (S16). |
| B08 | solution | 53.23 | 61.02 | 7.8 | 21 | 2.87 | 1 | 3 timer events in 21 words / 7.8 s; each ring event about 2-2.5 s. Fine if the ring is the only element. |
| B09 | problem | 61.02 | 70.26 | 9.2 | 25 | 2.90 | 2 | S21 is long (17 words, 6.2 s); the gate close/open can loop once or twice. |
| B10 | problem | 70.26 | 80.48 | 10.2 | 31 | 3.21 | 2 | scale change (person on stairs -> chip in can -> ring). Two cuts are likely. |
| B11 | problem | 80.48 | 93.35 | 12.9 | 33 | 2.69 | 2 | densest beat: 3 ideas (fluids, sealed can + battery, under the skin) in about 12 s. S26 is 23 words, 7.8 s, one breath, so the implant view gets about 2.6 s (w260-267). |
| B12 | recap | 93.35 | 99.51 | 6.2 | 17 | 3.04 | 1 | rhythmic recap: three short sentences with long pauses (0.45 s, 0.41 s); cut on each. |
| B13 | end | 99.51 | 102.10 | 2.6 | 5 | 1.93 | 1 | end card hold: 2.6 s of voice + 1.0 s tail. |

Flags: words/s above 3.1 = fast; beat under 2.5 s = needs a single, simple image; more than 2 figures in under 12 s = dense.
Fastest spoken rates: B06 3.82, B04 3.44, B02 3.37.
Sentence-level detail (S01-S30 with word ranges) is in `words.validation.json` (pause map) and `claims.md` (claims per sentence).
