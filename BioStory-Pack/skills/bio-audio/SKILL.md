---
name: bio-audio
description: Stage 8 — loudness-normalise the voiceover, generate sparse event-tied SFX from the timeline, mix and measure.
---
# Stage 8: audio
- **Voice** is the clock and stays untouched except: optional high-pass at ~70 Hz, loudness normalisation. Never time-stretch it.
- **Target**: integrated -14 LUFS, true peak <= -1.0 dBTP, mono source -> stereo master. Measure with ffmpeg `ebur128` before and after; write both numbers in the report. You cannot hear it: say so.
- **SFX** are sparse and each is tied to an on-screen event in `timeline.json` (generate `cues.json` from events; do not hand-time): soft electronic tick for a pulse, soft heart thump per beat, light ratchet for the helix, a quiet seal click, a small tone for a label appearing, sparse transitions. Density must stay within the SFX-per-minute range measured from the references (`style.json`); if unmeasured, start at <= 12 events/min and ask the user.
- **Generate with code** (numpy, no downloads): short layered sounds (transient + body + tail), small pitch/level variation on repeats, equal-power pan, light stereo reverb send, declick (4 ms in / 10 ms out).
- **Mix**: SFX bus ducked 8-12 dB under voice (fast attack, ~250 ms release), SFX highpass ~35 Hz, bus limiter. Music only if the user supplies a licensed track in `inputs/audio/`; duck it ~20 dB below voice and record its licence in credits.
- **Check (A12)**: loudness numbers, no clipping, no silence gap > 1.2 s inside the story, table of SFX events vs visual events (same frames), a spectrogram image for the report. Update the credits.
