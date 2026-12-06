# STYLE BIBLE (seeded with what the user has already decided; the measured part is filled at Stage 2)

## A. Locked by the user (already decided, do not reopen)
- Look: bright, soft-lit, Blender-render finish. Rejected: glossy clay-like CGI on a dark navy void.
- The heart is always shown inside a person (a recurring character designed in the same family as the references: simplified, approachable, our own design), not floating alone.
- Opening idea: whole person -> zoom into the skipping heart -> zoom back out -> the device's pulse makes the heart contract (shown as a small local pulse, see ACCURACY C-04).
- After the finished device is shown, it is also shown going under the skin like after implantation.
- Every problem gets its own figure + animation; every solution gets its own figure + animation.
- Electrodes never touch a vessel wall in the leak shot; the pulse goes to the real site where the electrodes sit.
- (2026-12-06, Stage 1 reply) Renderer: Three.js final frames + Blender offline (bakes, reference stills).
- (2026-12-06) One lead in the right ventricle, implanted on the patient's left. The pulse/glow is minor and only illustrates the pulse being generated and delivered; never a shock.
- (2026-12-06) No burned-in captions in the render. Captions and other on-the-fly edits are decided after the raw video exists; keep such things as data/flags, not baked into frames.
- (2026-12-06) The Patient is an **elderly person**: context and realism, not the focus. Fully on screen at the start and sometimes later; we see their face/body reactions on zoom-outs and scene changes.
- (2026-12-06) Camera grammar: many fast zooms into the device/heart and back out where needed, with seamless camera switches between scales (as in the ZachD Films shorts; exact speeds measured at Stage 2).

## B. To be measured from the ZachD Films recordings (fill with numbers + a sentence each; Stage 2)
| Aspect | Measured / observed | Target range for us |
|---|---|---|
| Background treatment (colour, brightness, gradient, floor, props) | | |
| Overall brightness (mean L*), contrast, highlight clipping % | | |
| Palette (6 dominant colours in Lab, saturation range) | | |
| Lighting (key direction, softness, rim/backlight, shadow softness, AO) | | |
| Material finish (matte / satin / glossy; subsurface-like skin; bevels) | | |
| Outlines (none / thin / thick) and edge density | | |
| Depth of field (where focus sits, how strong) | | |
| Character design family (head:body ratio, face detail, hands, clothing, expression range) | | |
| Organ / device rendering (cutaways, transparency, colour coding) | | |
| Labels / callouts (font style, size, position, enter/exit motion, count at once) | | |
| Camera grammar (move types, speeds, push-in %, whip/cut usage, dutch/roll) | | |
| Shot length (median, p10-p90) and words per shot change | | |
| Transitions (types, duration, what matches across the cut) | | |
| Intro / outro structure (first 3 s, last 5 s) | | |
| Sound design (SFX events per minute, loudness, music yes/no) | | |
| Captions (burned-in yes/no, style) | | |

## C. Tokens (set at G1; saved in `style.json`)
Palette hex values, light rig (positions, intensities, colours), material presets, font(s) and sizes for labels, camera defaults (fov, push %), motion curves (spring/ease values), label timings, SFX palette.

## D. Rubric used for every test still (0 = miss, 1 = close, 2 = match; Claude scores, user decides)
Brightness and background · lighting softness · material finish · character readability at 360 px · colour palette · depth of field · composition and hero focus · label clarity · anatomical correctness. Pass = no 0, total >= 15 of 18.
