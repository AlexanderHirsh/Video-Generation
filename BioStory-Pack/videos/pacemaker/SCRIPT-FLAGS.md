# SCRIPT-FLAGS: pacemaker (Stage 1). The script is not edited; you decide.
Severity: **A** = accuracy or source issue; **B** = viewer could misread; **C** = production note.

| # | Sev | Where | Flag | Proposed handling (default if you say nothing) |
|---|---|---|---|---|
| F1 | A | S15-S16 (w141-157) "sensing circuit" | The linked Medtronic page could not be read: the site serves automated clients an "Incorrect Browser" block page. The claim itself is fully supported by two other script sources: P930039 p.10 ("deliver signals from the heart to the sense amplifier") and NHLBI ("Electrodes sense your natural heartbeat"). | Cite P930039 + NHLBI for this sentence in the description. Optional: change the link in script.md to P930039. |
| F2 | A | S20-S21 (w179-203) "stops listening during and just after each pulse" | The source (BSC p.101, 104, 106) describes a short *blanking* period (no sensing) plus a *refractory* period (signals sensed but ignored for timing). "Stops listening" merges the two. | Keep the wording; show a gate that closes and reopens; list it under Simplifications. No durations on screen. |
| F3 | A | S04, S06, S25 | Three reasoning steps have no source sentence: "the battery can't time the next beat", "bare metal would leak current", "body fluids would damage the electronics". All three are physically sound, and the fixes they lead to (circuit, insulation, sealed titanium case) are sourced. | Keep them; mark them "illustrative reasoning" in the description. |
| F4 | A | Device model | The sources describe a **dual-chamber** pacemaker (Revo MRI) with two leads. The script and seed show **one lead in the right ventricle** (single-chamber timing, BSC "VVI"). This is not false, but it is simplified. | Show one RV lead; Simplification #1 in claims.md. |
| F5 | A | C-11 contract "heart about fist-sized" | Not in any of the 5 sources. | Use it only as a relative scale, never on screen, or add a source. |
| F6 | B | S01 "keeps skipping beats" | No link on the sentence; supported by P090013C p.85 ("interrupted, irregular, or too slow"). "Skipping" is lay wording. | Show irregular, slow beats with a visible gap. |
| F7 | B | S02 "A tiny electrical pulse" (seed flag 1) | The earlier plan showed a body-wide "shock". That would picture a defibrillator, which ACCURACY C-04 forbids. | Small local glow at the lead tip / one site; confirm at G1. |
| F8 | B | S05 "threaded through a vein to the heart" (seed flag 2) | The route (vein near the collarbone -> SVC -> right atrium -> tricuspid -> right ventricle) is not named in the script. P090013C p.92 says "left or right side". | Show the route on the patient's **left** side (common), no chamber labels unless you want them. |
| F9 | B | S17-S18 "Each beat restarts a timer. If another beat arrives, it resets." | A viewer could take "another beat" to mean a paced beat. It means the heart's own beat arriving before the timer runs out. | Visual makes it explicit: a natural beat (heart's own wave) arrives mid-ring -> ring snaps back. |
| F10 | B | S22 "that waiting time" (seed flag 4) | It refers to the timer interval, so the ring must be on screen before S22. It first appears in B08 (53 s), which is fine. | Keep the ring visible in B10. |
| F11 | C | S30 "**Congratulations, y\*\*\*\*ou've built a pacemaker.**" | The markdown has a broken bold marker inside "you've". The voice is fine; it only matters for captions/description. | Captions use "Congratulations, you've built a pacemaker." |
| F12 | C | Word count | The seed says 291 words; the spoken text has 290 (the broken "y\*\*\*\*ou've" was probably counted twice). | 290 is used everywhere. |
| F13 | C | B05 "The muscle contracts." (seed flag 3) | 1.2 s of voice. | The contraction wave runs about 1.7 s into the following 0.48 s pause. |
| F14 | C | B11 (seed flag 5) and B06 | B11 is the densest beat (3 ideas, 12.9 s; the implant view gets about 2.6 s). B06 is the fastest (3.8 words/s). | One image per idea; B06 keeps a single image. |
| F15 | C | Seed flag 7, "builder" framing | The script speaks to the viewer as the builder ("you add…"). | Optional bench/assembly motif between shots: a G2 storyboard choice. |

## Numbers now verified for on-screen scale (optional on-screen use)
Lead 2.3 mm across; electrodes 10 mm apart; helix 1.8 mm long; generator 45 x 51 x 8 mm, 21.5 g; battery lasts 7-12 years on average. All from P090013C / P930039; see claims.md.

## Resolved by the user (2026-12-06)
- F1: cite **P930039** for the sensing sentence (S15-S16) in place of the Medtronic link; NHLBI may be cited too. script.md itself is left unchanged.
- F4 / F7 / F8: one RV lead, patient's left side; pulse glow minor and local (illustrates pulse generation only).
- Captions: none burned in (F11 only matters for the description/caption file).
- F2, F3, F5, F6, F9, F10, F12-F15: defaults stand.
