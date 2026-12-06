# inputs/ — what goes where, and what is still missing

| Folder / file | What | Needed for | Status for pacemaker |
|---|---|---|---|
| `pacemaker/script.md` | the script (links = your sources) | Stage 1 | provided |
| `pacemaker/pacemaker_vo.mp3` | ElevenLabs voiceover, 102.27 s, mono 44.1 kHz, about -22.3 LUFS, true peak -3.0 dBTP | Stage 1, 8 | provided |
| `pacemaker/pauses.json` | silence map of the voiceover (37 pauses >= 0.22 s) | alignment check | provided |
| `pacemaker/alignment.json` | OPTIONAL word or character timestamps exported from ElevenLabs | better sync | not provided |
| `ref-clips/` | ZachD Films recordings R1-R9 + `INDEX.md` (see RECORDING-GUIDE.md) | Stage 2 | **missing, you record** |
| `style-refs/` | PNG frames from ZachD Films (include the 4 earlier ones) | Stage 2 | **missing, you provide** |
| `models/` | OPTIONAL clean meshes (GLB/OBJ: heart, body) with a licence note each | Stage 3 | optional |
| `audio/` | OPTIONAL licensed music track + licence note | Stage 8 | optional |

Rules: never put anything here that you do not have the right to use privately. A model or track without a licence note is not used.
