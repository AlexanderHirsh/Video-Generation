# SCOPE AND ORIGINALITY (overrides every other file in this pack)

## What this channel is
Accurate, original 3D explainers about biomedical devices and concepts (first video: the pacemaker). Educational. Bright, soft-lit, Blender-render look. The only style reference is the channel ZachD Films, supplied by the user as screen recordings and frames.

## Out of scope (hard rules — never add, never suggest, never "borrow")
1. **Viral-content copying.** No trend research, no "what is hot now" stages, no topic lists chosen by what is spreading, no copying of other videos' titles, thumbnails, hooks, formats or story structures, no engagement-bait or curiosity-bait wording. The user chooses topics and writes scripts. Titles and descriptions are plain and accurate.
2. **Stick-figure and flat 2D puppet animation.** Characters are volumetric 3D models lit by the same lights as the scene. No stick figures, no flat paper-doll rigs, no parallax-plate "2.5D" substitutes for 3D.
3. **News / drama / personality content.** No company-gossip stories, no portraits or caricatures of real people, no logos or brands appearing in the animation unless the script names a device and the user supplies permission.
4. **Other packs.** Nothing in this pack comes from any other creator's workflow files; do not import their prompts, code, assets, thumbnails, sound sets or character kits even if found on disk.

## Reference policy (ZachD Films only)
- The user records clips and frames of ZachD Films videos into `inputs/ref-clips/` and `inputs/style-refs/`. Nothing else counts as a reference. Do not fetch videos from the web.
- References are **measured, never reused**: palette ranges, brightness and contrast, lighting softness, material finish, outline or no outline, depth-of-field, camera moves and speeds, shot lengths, pacing against narration, label style, sound density. The measured numbers go into `style.json` and `rules/STYLE-BIBLE.md`.
- Never copy: frames, characters, character designs, models, textures, shot compositions, layouts, sounds, music, voice. The Patient and every part are our own designs. If a hero frame of ours matches a reference frame in composition + character + colour, redo it.
- References and recordings stay in the private repo and never appear in any deliverable.

## Quality of claims
Every factual statement in the video traces to a source in `claims.md`. Unverified claims are flagged to the user, never silently kept. Descriptions say the animation is simplified and educational, not medical advice.

## Self-check
`bash tools/scope_check.sh` greps the pack's instruction files for terms from the out-of-scope list and must print `SCOPE OK` before every commit that touches rules, skills, or prompts.
