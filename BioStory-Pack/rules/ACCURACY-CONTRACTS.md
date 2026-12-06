# ACCURACY CONTRACTS (binding; audited automatically where marked [auto])
Items tagged [verify] must be checked against `claims.md` sources before use; if a source cannot be reached, flag it to the user and use a relative description instead of a number.

## Global
- G-1 Units are millimetres; every part has a real size. Relative scale must be right (generator vs lead vs heart vs torso) even when the camera exaggerates for clarity.
- G-2 Anatomy is shown in context (inside a person), not as isolated floating organs, unless a shot is a declared close-up of a person already established.
- G-3 No ambiguous blobs where a site matters: the structure being touched is labelled by shape (a chamber wall looks like a chamber wall).
- G-4 Simplified is fine, false is not. Anything simplified is listed in `claims.md` under "Simplifications" and in the video description.
- G-5 Consistent terms on screen: pulse generator, lead, electrode, helix (use the script's words; do not introduce synonyms).

## Pacemaker
- C-01 Route [auto]: the lead enters a vein near the collarbone (left side is common), runs through the superior vena cava into the right atrium, crosses the tricuspid valve into the right ventricle. It never passes through a heart wall or an artery. Lead centreline stays inside vessel/chamber lumen with >= 0.5 mm clearance except at the fixation point.
- C-02 Tip contact [auto]: the tip rests against the inner wall of the right ventricle (apex or septum). On "contact" frames, tip-to-target distance <= 0.5 mm. The exposed electrode never touches a vessel wall in the "leak" illustration; leak droplets leave the bare conductor into blood/tissue, not through a wall.
- C-03 Electrodes [auto]: insulated lead with exposed metal only at the electrodes (tip electrode and a ring electrode a short distance behind it on a bipolar lead). [verify: dimensions and spacing]
- C-04 Pulse path [auto]: the pulse starts at the generator's lead-connector terminal, travels along the conductor inside the insulation, and exits at the electrode into adjacent heart muscle. It is a small, brief, local event (a soft glow at the tip). No whole-body shock, jolt or convulsion acting: that is how a defibrillator looks, which is a different device.
- C-05 Capture [auto]: contraction begins at the tip site and spreads across the ventricle (a wave, not an instant flash). An ECG strip may show a pacing spike followed by a wide complex; no numbers on screen unless sourced. Slow/skipped beats in the problem state are visibly irregular; paced beats are visibly steady.
- C-06 Fixation: an active-fixation lead has an extendable helix at the tip; it screws into the muscle (about 1.5-2 mm, [verify]). Show the screwing motion, then the tip holding while the heart beats.
- C-07 Sensing [auto]: the heart's own electrical signal travels back along the same lead to the generator (opposite direction to pacing pulses).
- C-08 Timer [auto]: the lower-rate timer is a visible ring. A natural beat arrives -> ring resets. Ring runs out -> exactly one pulse is sent and the ring restarts. Ring state must match events frame-for-frame.
- C-09 Blanking [auto]: the sensing "gate" visibly closes during and just after each pulse, then reopens, so the device's own pulse is not mistaken for a beat. Durations are simplified (flag it).
- C-10 Rate response: an accelerometer detects activity (stairs); the timer interval visibly shortens; heart rate rises. [verify: sensor type wording against manufacturer manual]
- C-11 Generator: titanium can, header with lead connector, lithium battery, circuit board, all inside a sealed can. Typical size: a few centimetres across and under about 1 cm thick; lead about 2 mm diameter [verify all three]. Heart about fist-sized for scale.
- C-12 Implant view (requested by the user): after the device is assembled, show the generator sitting in a shallow pocket under the skin below the collarbone, lead entering the vein; layers simplified (skin, fat, muscle). No surgical gore, no tools.
- C-13 Orientation: heart centre-left in the chest, apex pointing toward the patient's left and downward; right atrium and right ventricle on the patient's right side of the heart. In a front view the patient's left is on the viewer's right.
- C-14 Mechanisms stay in the order of the script; an "explainer shortcut" (e.g. skipping the surgical steps) is a declared simplification, not a silent one.
