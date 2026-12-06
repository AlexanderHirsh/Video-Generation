# START HERE (for you, the channel owner)

BioStory is a pack of instructions, rules and checks that Claude Code (cloud) follows to turn **your script + your voiceover** into an accurate 3D explainer about a biomedical device. First video: the pacemaker (script and ElevenLabs voiceover are already in `inputs/pacemaker/`). The only style reference is **ZachD Films**, which you record for Claude (guide below). Its limits are fixed in `rules/SCOPE-AND-ORIGINALITY.md`: your topics and scripts only, original designs only, true 3D characters, one reference channel.

## What you need
- Claude Pro (cloud sessions are available on Pro, Max, Ultra, Team) and a GitHub account.
- About 15 minutes for one-time setup, about 45 minutes to record the references, a few reviews at the 3 gates.

## One-time setup
1. **Make a private GitHub repo** (e.g. `biostory`) and push this folder to it:
   ```
   cd BioStory-Pack
   git init -b main && git add -A && git commit -m "BioStory pack"
   gh repo create biostory --private --source=. --push
   ```
   (or create the repo on github.com and `git remote add origin ...; git push -u origin main`).
2. Go to **claude.ai/code**, connect GitHub and let it install the Claude GitHub App on that repo (the onboarding prompts you).
3. In the environment selector choose **New environment** and set:
   - Name: `BioStory`
   - Network access: **Limited**, keep **Allow package managers** checked, and add these allowed domains (one per line) so Claude can read your script's sources:
     `*.nih.gov` `*.fda.gov` `www.medtronic.com` `www.bostonscientific.com` `pubmed.ncbi.nlm.nih.gov`
   - Environment variables: `BASH_DEFAULT_TIMEOUT_MS=600000` and `BASH_MAX_TIMEOUT_MS=600000` (lets one render chunk run up to 10 minutes)
   - Setup script: paste the contents of `setup/environment-setup-script.sh` (installs ffmpeg and analysis libraries once; result is cached)
4. Start a new session on your repo, environment `BioStory`, and paste the box from `KICKOFF-PROMPT.md`.

## The workflow
| Stage | What Claude does | You do |
|---|---|---|
| 0 Environment | Measures what the cloud VM can render (no GPU) and recommends a renderer | nothing |
| 1 Intake + facts | Aligns your voiceover word-by-word, checks every source link, splits the script into problem -> solution beats, flags ambiguities | answer 3-5 questions |
| 2 Style lock | Measures your ZachD Films recordings, designs our own character, renders 3 test frames next to the references | **G1:** approve or give notes |
| 3 Parts | Builds heart, lead, pulse generator, person, etc. to the accuracy contracts | nothing |
| 4-5 Storyboard + animatic | Shot list tied to voiceover words, fast low-res preview | **G2:** approve or give notes (shot id or mm:ss) |
| 6 Audits | Automatic checks: sync, framing, anatomy and device logic, readability, pacing | nothing |
| 7 Render | Chunked, resumable, pushed to a `renders/pacemaker` branch | nothing |
| 8 Audio | Loudness-normalised voice, sparse effects tied to on-screen events | nothing |
| 9 Package | MP4, captions, three plain title options, description with sources, cover stills | **G3:** approve or give timestamped notes |

## What you provide
- **Already done:** script, voiceover (`inputs/pacemaker/`).
- **ZachD Films recordings:** 8 short clips + 20-30 frames, how-to in `inputs/ref-clips/RECORDING-GUIDE.md`. Needed before Stage 2, so you can record while Stages 0-1 run. Claude will list exactly what is still missing.
- **Optional:** exact ElevenLabs word timestamps (better sync), clean heart/body meshes with licence notes, a licensed music track.

## Getting your video out
Cloud sessions return work through git: the finished MP4, captions and covers land on the `renders/pacemaker` branch under `deliverables/` (the MP4 is kept under 90 MB). Download them from GitHub, or merge the branch.

## Honest expectations
- The cloud VM has 4 CPU cores, 16 GB RAM and no GPU, so Stage 0 decides how close to a full Blender-render finish is possible within a sane render time and tells you what is dropped.
- Everything counts against your Pro usage limits. The pack keeps chat short, loads rules lazily and stops at gates; the metrics file shows where time went so the next video is cheaper.
- Idle sessions pause and background jobs do not survive, so renders run as foreground chunks and are pushed as they finish.

## Docs this was checked against
Claude Code on the web: https://code.claude.com/docs/en/claude-code-on-the-web · Cloud environments: https://code.claude.com/docs/en/cloud-environments
