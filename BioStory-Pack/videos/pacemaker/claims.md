# claims.md: pacemaker (fact lock, Stage 1)
Checked 2026-12-06. Every claim is tied to the script's own links. Where a sentence carries no link, the support comes from one of those same documents (marked *cross*). Page numbers are PDF page numbers.

## Sources (the 5 links in `inputs/pacemaker/script.md`)
| Key | URL | Fetched | What it is |
|---|---|---|---|
| NHLBI | https://www.nhlbi.nih.gov/health/pacemakers/how-it-works | ✅ 200, HTML | NIH patient page "Pacemakers: How They Work" |
| P930039 | https://www.accessdata.fda.gov/cdrh_docs/pdf/p930039.pdf | ✅ 200, 75-page **scanned** PDF, read by OCR (tesseract), so quotes may contain OCR typos | FDA PMA approval package + Summary of Safety and Effectiveness, **Medtronic CapSureFix Model 4068** screw-in pacing lead (1996) |
| MDT | https://www.medtronic.com/en-ca/l/your-health/treatments-therapies/pacemakers.html | ❌ **unreachable**: the site answers automated clients with an "Incorrect Browser" bot-block page (HTTP 200, 1 KB). Not a network allow-list problem; the content was never read | Medtronic Canada patient page |
| BSC | https://www.bostonscientific.com/content/dam/elabeling/crm/92390662-001_Pacemaker_RG_en_S.pdf | ✅ 200, 164 pages, text | Boston Scientific Pacemaker Reference Guide (Accolade / Essentio / Vitalio / Ingenio families) |
| P090013C | https://www.accessdata.fda.gov/cdrh_docs/pdf9/P090013C.pdf | ✅ 200, 128 pages, text | FDA file for **Medtronic Revo MRI SureScan RVDR01**: implant manual + CapSureFix MRI 5086MRI lead manual + patient manual |

## Claims
Status key: **verified** = the source says it; **partly** = the source supports the mechanism but not the exact wording or the reasoning step; **unverified** = no source found; **unreachable** = linked source could not be read.

| C# | Sentence (words) | Source | What the source supports | Status | Simplification note |
|---|---|---|---|---|---|
| C1 | S01 "Suppose your heartbeat is slow and keeps skipping beats." (w0-8) | *cross* P090013C p.85; NHLBI | P090013C p.85: "The pacemaker paces the heart when the heart's own rhythm is interrupted, irregular, or too slow." NHLBI: "When your heartbeat is slower than normal, the electrodes deliver electrical impulses…" | verified (no link on this sentence) | "Skipping beats" is lay wording for pauses or dropped beats. |
| C2 | S02 "A tiny electrical pulse can make heart muscle contract." (w9-17) | NHLBI (linked) | "Pacemakers use low-energy electrical pulses to control the rate and rhythm of your heartbeat… deliver electrical impulses to your heart to make it beat normally." Also P090013C p.85: "This pacing pulse starts a heartbeat." | verified | "Tiny" = low-energy (no number on screen). |
| C3 | S03 "…if the heart's timing fails, why not give it a battery?" (w18-29) | n/a | Framing question, no factual claim. | n/a | |
| C4 | S04-S05a "the battery can't time the next beat. So you add a circuit that releases short pulses" (w30-49) | *cross* NHLBI; P090013C p.83 | NHLBI: "A pulse generator creates the electrical pulses." P090013C p.83: "very small computer that is powered by a tiny lithium battery… outer case, battery, circuitry, connector block". | partly | The "battery alone can't time" step is the script's reasoning, not a source sentence. It is physically sound. |
| C5 | S05b "send them down a flexible wire threaded through a vein to the heart" (w50-60) | *cross* NHLBI; P090013C p.92 | NHLBI: "Wires (also called leads) are implanted inside the veins and carry the pulses to your heart." P090013C p.92: "incision, just below your collarbone, on the left or right side… threading the lead through the vein into your heart. The tip… touches the inside wall of your heart." | verified | Route chambers (SVC -> RA -> tricuspid -> RV) are shown per ACCURACY C-01 but not named in the script. |
| C6 | S06 "But bare metal would leak current along the way." (w61-69) | none | No source sentence. P090013C p.16 supports "insulation damage… may cause… loss of sensing or pacing therapy". | **partly (inferred)** | Physics reasoning: an uninsulated conductor in conductive blood/tissue would spread current. Flagged in SCRIPT-FLAGS F3. |
| C7 | S07-S08 "cover the wire in insulation, leaving small metal contacts exposed at the end. These are your electrodes." (w70-88) | P930039 (linked) p.10 | "This pacing lead consists of a helical screw electrode, ring electrode, conductor coils, polyurethane insulation… The outer insulation is 80A polyurethane and the inner insulation is 55D polyurethane." p.11: distance between electrodes 17.8 mm. | verified | Bipolar lead: two exposed electrodes (tip helix + ring) near the end. |
| C8 | S09-S10 "the pulse reaches the muscle. But the heart moves with every beat." (w89-101) | none direct | Implied by P930039 p.10 "positive fixation with the myocardium". | partly | Common knowledge, low risk. |
| C9 | S11 "So the tip gets a tiny screw that anchors it in place." (w102-113) | P930039 (linked) p.10-11 | "The helical screw electrode provides the electrical contact and positive fixation with the myocardium." Helix length 1.8 mm (4068, p.11; also 5086MRI, P090013C p.47). Helix "can be extended or retracted by rotating the lead connector pin" (P090013C p.38). | verified | Not all leads screw in: passive-fixation leads use tines. The script shows the active type. |
| C10 | S12 "The muscle contracts." (w114-116) | *cross* P090013C p.85 | "This pacing pulse starts a heartbeat." | verified | Contraction spreads from the tip (ACCURACY C-05). |
| C11 | S13-S14 "what if the heart beats on its own just before your next pulse? Your circuit would be sending a signal it doesn't need." (w117-140) | *cross* P090013C p.85 | "When the pacemaker senses a natural heartbeat, it will not deliver a pacing pulse." | verified (motivation) | |
| C12 | S15-S16 "add a sensing circuit. The same wire carries the heart's electrical signals back to it." (w141-157) | MDT (linked): **unreachable**. *cross* P930039 p.10; NHLBI; P090013C p.5 | P930039: the lead is "designed to transmit stimuli from the pulse generator to the tissues of the heart and to deliver signals from the heart to the sense amplifier in the pulse generator." P090013C p.5: "senses the electrical activity of the patient's heart using the sensing electrodes of the implanted leads." | verified via other script sources; **linked source unreachable** | Suggest relinking this sentence to P930039 (user decision, F7). |
| C13 | S17-S19 "Each beat restarts a timer. If another beat arrives, it resets. If the timer runs out, the circuit sends a pulse." (w158-178) | BSC (linked) p.41, p.38 | p.41: "LRL is the number of pulses per minute at which the pulse generator paces in the absence of sensed intrinsic activity… the interval is timed from one ventricular event to the next." p.38 (VVI): "In the absence of sensed events, pacing pulses will be delivered… A sensed R-wave or a paced ventricular event will determine the timing of the next ventricular pace." | verified | Single-chamber (VVI-style) timing. Dual-chamber timing is more complex and not shown. |
| C14 | S20-S21 "its own pulse could fool the sensor… briefly stops listening during and just after each pulse, then switches back on." (w179-203) | BSC (linked) p.101, p.104, p.106 | p.101: "Refractory periods are the intervals following paced or sensed events during which the pulse generator is not inhibited or triggered by detected electrical activity." p.104: RV refractory "following an RV pace event during which RV sensed events do not impact the timing of pacing delivery." p.106 discusses blanking periods to avoid oversensing pacing artifacts. | **partly** | Real devices have a short *blanking* period (truly not sensing) plus a longer *refractory* period (still sensing, but ignored). "Stops listening" merges the two. Durations are not shown (ACCURACY C-09). |
| C15 | S22 "when you climb stairs, that waiting time may be too long." (w204-215) | BSC p.64 | "Rate adaptive pacing is intended for patients who exhibit chronotropic incompetence and who would benefit from increased pacing rates that are concurrent with increased activity level". Stairs are not mentioned. | partly | Stairs is an everyday example of activity. |
| C16 | S23 "a motion sensor that detects activity and tells the circuit to shorten the gap between pulses." (w216-234) | BSC (linked) p.64; *cross* P090013C p.20 | BSC p.64: "Motion-Based Pacing uses an accelerometer to detect motion that is associated with a patient's physical activity…"; "sensors are used to detect changes in the patient's activity level… and increase the pacing rate accordingly." P090013C p.20: "varies the pacing rate in response to the patient's physical motion as detected by the activity sensor". | verified | BSC devices can also use a minute-ventilation sensor; the video shows motion only. |
| C17 | S25 "Body fluids would damage the electronics." (w239-244) | none direct | P090013C p.83 supports the sealing ("All electronic components… are sealed inside a metal case made of titanium") but gives no reason. | **partly (inferred)** | Reasoning step, low risk. Flagged in F3. |
| C18 | S26a "seal the circuit and add a long-lasting lithium battery inside a titanium case" (w245-259) | P090013C (linked) p.83, p.21, p.110 | p.83: "powered by a tiny lithium battery. All electronic components of your pacemaker are sealed inside a metal case made of titanium." p.21: materials "Titanium, polyurethane, silicone rubber"; battery "Lithium silver vanadium oxide hybrid". p.110: "The average pacemaker battery lasts 7 to 12 years." | verified | "Long-lasting" = years (no number on screen unless you want "7-12 years"). |
| C19 | S26b "all small enough to sit beneath the skin." (w260-267) | P090013C p.93, p.21 | p.93: "The pacemaker is then implanted under the skin". p.21: 45 mm x 51 mm x 8 mm, 12.7 cm³, 21.5 g (Revo MRI). | verified | |
| C20 | S27-S29 "Now the system listens. Waits. And sends a pulse when the next beat doesn't arrive in time." (w268-284) | = C12 + C13 | Recap of sensing + timer. | verified | |
| C21 | S30 "Congratulations, you've built a pacemaker." (w285-289) | n/a | No claim. | n/a | The viewer did not literally build one; this is framing. |

## Numbers locked for the parts library (ACCURACY [verify] items)
| Contract item | Value | Source |
|---|---|---|
| C-03 electrode spacing (tip to ring) | 10 mm (5086MRI) / 17.8 mm (4068) | P090013C p.46; P930039 p.11 |
| C-06 helix length, extended | 1.8 mm (both leads) | P930039 p.11; P090013C p.47 |
| C-11 lead body diameter | 2.3 mm (5086MRI) | P090013C p.46 |
| C-11 generator size | 45 x 51 x 8 mm, 21.5 g (Revo MRI RVDR01) | P090013C p.21 |
| C-11 battery chemistry | lithium silver vanadium oxide hybrid | P090013C p.21 |
| C-12 implant site | small incision just below the collarbone, left or right | P090013C p.92 |
| C-10 sensor type | accelerometer ("activity sensor") | BSC p.64; P090013C p.20 |
| C-11 heart "about fist-sized" | **unverified**, not in any of the 5 sources | use only as relative scale, or add a source |

Proposed engine reference: use the 5086MRI lead (2.3 mm, 10 mm spacing, 1.8 mm helix) with the Revo MRI can (45x51x8 mm). Both come from P090013C, so the device is self-consistent. The 4068 is the same family and only differs in electrode spacing.

## Simplifications (go into the video description)
1. One lead in the right ventricle (single-chamber pacing). Many real systems use two leads (atrium + ventricle); the Revo MRI in P090013C is dual-chamber.
2. "Timer" = lower-rate interval; dual-chamber timing (AV delay, atrial timing) is left out.
3. "Stops listening" = blanking + refractory periods, merged; no durations shown.
4. Motion sensor only; other rate sensors (minute ventilation) are left out.
5. Active-fixation (screw-in) lead only; passive tined leads exist.
6. Implant surgery is skipped (no incision, tools or pocket formation); the device appears in place.
7. Tissue layers (skin, fat, muscle) and the vein route are simplified.
8. The "leak" and "fluid damage" problems are illustrative reasoning, not quotes from a source.
