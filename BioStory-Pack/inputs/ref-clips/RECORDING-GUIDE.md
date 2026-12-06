# How to record the ZachD Films references (for you, the user)

**When**: not needed for Stage 0 or Stage 1. Needed before Stage 2 (look-dev). You can record while Stages 0-1 run.
**Why**: Claude cannot download YouTube from the cloud VM and has no other way to see the channel. Your recordings are measured (colours, brightness, lighting, camera moves, shot lengths, pacing, sound density) to build our own style numbers. They are never reused in our video.

## What to capture (about 4-6 minutes of clips in total + 20-30 still frames)
Pick the ZachD Films videos you think match our target best (2-3 videos is enough). Record these 8 clip types, 15-45 s each:
| Clip | What to record | What it tells us |
|---|---|---|
| R1 Opening | The first 10-15 s of a video | how the hook looks, first camera move |
| R2 Scale travel | Camera moving from the whole body into an organ or device | zoom grammar, transitions between scales |
| R3 Mechanism | An organ or device doing its job, with cause and effect | closest to our problem -> solution beats |
| R4 Character | The recurring character acting, ideally from several angles | proportions, face simplicity, expressions |
| R5 Labels | On-screen text, arrows, callouts, numbers | font style, size, position, timing |
| R6 Transitions | 3-4 examples of moving between scenes | cut types, durations, what matches |
| R7 Macro | Close-ups of mechanical or biological objects | materials, lighting, depth of field |
| R8 Ending | The last 10-15 s | outro structure |
Optional R9: 30 s where the sound design is most noticeable (record with sound on).

**Frames (PNG)**: 3 each of wide, medium, close, macro, character close-up and label shots. Pause, full screen, quality 1080p or higher, use your OS screenshot tool. Name: `F01_<topic>_mmss.png`. Put them in `inputs/style-refs/`.
Re-upload the 4 reference frames you showed in the earlier chat too.

## How to record
- YouTube quality set to the highest (1080p or better), full screen, speed 1x, captions off, cursor hidden, no overlays or extensions.
- Record with the system audio on. macOS: Shift+Cmd+5. Windows: Win+G (Xbox Game Bar) or OBS. 30 or 60 fps.
- Do not record more than you need; short clips are better than whole videos.
- Compress (optional but recommended): `ffmpeg -i in.mp4 -vf scale=-2:1080 -c:v libx264 -crf 23 -preset slow -c:a aac -b:a 128k R1_opening.mp4`. HandBrake "Fast 1080p30" is fine too.
- Size: GitHub's browser upload accepts files up to 25 MB; the git command line accepts up to 100 MB per file. Keep each clip under 25 MB if you upload in the browser.

## Name and describe
Files: `R1_opening.mp4`, `R2_scale_travel.mp4`, ... Copy `INDEX.template.md` to `INDEX.md` and fill one block per clip: video title and URL, timestamp range, **what to notice** (1-2 lines) and **what not to take** (e.g. their specific character, specific scene layouts).

## Rules
Keep the repo private. These recordings are for private analysis only and never appear in any deliverable. You are responsible for how you record and store them under the platform's terms.
