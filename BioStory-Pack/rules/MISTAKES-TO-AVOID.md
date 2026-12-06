# MISTAKES TO AVOID (append every new one the user or an audit catches; check this list before every delivery)

## From the user (pacemaker project, earlier planning)
- First style attempt (glossy clay-like CGI on a dark navy void) did not match the target. Use bright Blender-render look.
- Heart shown isolated: always show it inside the person.
- Electrode shocking a vessel wall in the leak frame: the exposed electrode never touches a vessel wall.
- Pulse sent to an ambiguous tissue mass: the pulse goes to the real site where the electrodes sit (right ventricle).
- Implant view missing: after the finished device is shown, show it going under the skin.
- A problem or solution without its own figure + animation.

## Engineering lessons (planned guardrails)
- Do not build the engine before the Stage 0 measurements.
- Do not end a turn while a render is running; background jobs die when the VM pauses.
- Do not judge a render without opening it. Do not claim to hear audio.
- Do not paste large files into chat; write to files and summarise.
- Do not re-read rules and skills already loaded in the session.
- Do not hand-time anything that the compile step can derive from `words.json`.
- Do not commit frame sequences; commit chunk MP4s and the final only.

- (2026-12-06, Stage 1) Running several `tesseract` processes in parallel without `OMP_THREAD_LIMIT=1` oversubscribes the 4 vCPUs (100x slower). Always set it for parallel OCR.
