# ENV-REPORT: Stage 0 (environment + renderer bake-off), pacemaker
Date: 2026-12-06. Wall-clock for Stage 0: about 10 min (timebox 45). All numbers below are measured on this VM unless marked *est.*

## 1. Environment
| Item | Found |
|---|---|
| CPU | 4 vCPU, Intel Xeon @ 2.1 GHz, no GPU (no GPU driver tools present; CUDA/Vulkan device init fails) |
| RAM / disk | 16 GB RAM (15.5 GB free); disk allowance per session about 30 GB (the `df` figures are not the real limit) |
| ffmpeg | 6.1.1 (system) |
| Node | v22.23.5 (`/opt/node22`), also node24 available |
| Python | 3.13.18 system; `uv` present (cpython 3.11.15 installs fine); numpy, scipy, pillow, pyyaml, opencv-headless, pocketsphinx 5.1.1 installed by the setup script |
| Chrome | `$CHROME_PATH=/usr/bin/google-chrome`; Playwright Chromium 1243 in `/opt/pw-browsers`; WebGL2 via **ANGLE -> Vulkan -> SwiftShader** (CPU) |
| Blender | `bpy` 5.3.0 wheel from PyPI (cp313, 427 MB) installs into a venv. Cycles CPU works. EEVEE works only under `xvfb-run` (Mesa llvmpipe); without X it falls back to a broken EGL path (31 s/frame) |
| Xvfb / Mesa | present (`xvfb-run`, llvmpipe, lavapipe, swiftshader) |

### Network (allow-listed)
| Host | Result |
|---|---|
| registry.npmjs.org, pypi.org (+ files.pythonhosted.org), github.com (python-build-standalone via uv) | reachable |
| ncbi.nlm.nih.gov, pubmed.ncbi.nlm.nih.gov, fda.gov, nhlbi.nih.gov | reachable (source checks for Stage 1) |
| download.blender.org | **blocked** (`403 agent proxy: no rule or network setting allows this host`); not needed, the PyPI `bpy` wheel works |
| huggingface.co, openaipublic.azureedge.net | **blocked**: no Whisper / faster-whisper model downloads. Alignment uses pocketsphinx's bundled US-English model instead |
| alphacephei.com | **blocked**: no Vosk models |
| cdn.jsdelivr.net, unpkg.com | **blocked**: three.js comes from npm instead (fine) |
| www.heart.org | **blocked**: matters only if the script cites it (see claims.md) |

**Domains to add if you want them:** `huggingface.co` would allow a Whisper-class aligner (better word timing than pocketsphinx). Nothing else is required.

## 2. Test scene (identical in every candidate)
`engine/seed/spec.json`: a capsule torso (0.34 m wide, 0.74 m tall) with the front cut away, an ellipsoid heart with a 1.2 Hz beat, a titanium can stand-in, a 3.5 mm tube lead along a spline, and an emissive tip with a pulse. Three soft area lights (key, fill, rim), a warm light-grey studio background, shallow depth of field and ambient occlusion. Same camera (32° vertical FOV, 1.5 m), AgX tone mapping. Each frame is a pure function of t.

## 3. Measured speed (3 frames per worker; "throughput" = wall time / frames rendered with 4 workers in parallel; PNG readback included; shader warm-up excluded and listed)
| Candidate | 540x960 s/frame | 1080x1920 s/frame | Warm-up / one-off |
|---|---|---|---|
| **A** Three.js r187, headless Chromium, SwiftShader; GTAO + bokeh DOF + subtle bloom + PCF soft shadows + RectAreaLights + RoomEnvironment IBL | **0.163** (1 worker: 0.62-0.69) | **0.613** (latency 2.45 per worker) | about 1.8 s browser start + 2.5-4.3 s shader compile per worker |
| **B** Blender 5.3 `bpy`, Cycles CPU, 16 spp adaptive + OIDN denoise, 4 bounces | **7.9** (4 threads in 1 process; 4 single-thread processes: 7.9, no gain) | **31.2** | about 2 s scene build |
| B' EEVEE (Xvfb + llvmpipe), 16 TAA samples | 9.9 (single run) | not run (slower than Cycles already) | |
| **C** hybrid: Three.js as A, torso AO baked in Cycles (64 spp, 1024² map) and loaded as `aoMap` via GLB; GTAO pass removed | **0.094** | **0.283** | 35 s bake per static mesh (once) |

Raw logs: `stage0/timings_AC.jsonl`, `stage0/timings_B.txt`.

## 4. Projected full render, pacemaker (102.3 s x 30 fps = 3,069 frames; final = voice + 1 s = 3,099 frames)
| Candidate | 540x960 | 720x1280 *est.* (x1.78 px) | 1080x1920 | With a x3-5 margin for the real scene *est.* (1080) |
|---|---|---|---|---|
| A | 8.4 min | 15 min | **31 min** | 1.6-2.6 h ✅ under 4 h |
| B Cycles | 6.7 h | 12 h | **26.6 h** | 80+ h ❌ |
| B' EEVEE | 8.4 h | | | ❌ |
| C | 4.8 min | 9 min | **14.5 min** | 0.7-1.2 h ✅ |

The x3-5 margin is a guess: the real scenes add a Patient, a four-chamber heart, a vein route, labels and more lights. Stage 3 will re-measure on the real parts.

## 5. Look (evidence: `stage0/bakeoff_A_B_C_eevee_1080.png`, `stage0/bakeoff_crop_A_B_C.png`, order A | B Cycles | C | EEVEE)
- **B Cycles** is closest to the target "bright, soft-lit Blender render": soft broad highlights, real colour bleed (red bounce from the heart onto the skin), soft contact shadow, gentle SSS. It is 50x too slow for this VM.
- **A** is clean, soft and correctly framed, but a little muddy and flat. GTAO is weak, the heart does not "seat" against the back wall, there is no colour bleed, and the tip glow reads well (bloom).
- **C** shows what baking buys: real contact occlusion on static geometry. It also shows the trap: the bake froze the heart's rest-pose shadow and the faceted cut edge into the texture, so baking is for static parts only (torso shell, body, room), never for moving parts.
- **EEVEE** is bright but flat, and slower than Cycles on this CPU.

## 6. Recommendation: **A + C techniques (Three.js final renderer, Blender as a bake/reference tool)**
1. **Final frames: Three.js in headless Chromium**, with 4 parallel browser workers, chunked and deterministic. Measured 0.61 s/frame at 1080x1920, so there is about 7x headroom inside the 4 h budget for the real scene's extra geometry and passes.
2. **Blender (Cycles) is used offline** for (a) AO/light-map bakes of static parts, loaded as `aoMap`/`lightMap` (C halved frame time and looked better than GTAO alone), and (b) one reference still per hero shot, so the Three.js look can be tuned towards the path-traced target at G1 (30 s per still is affordable).
3. Why not B: 26.6 h at 1080 for the trivial scene. Even 720 drafts (about 12 h) blow the 1.5 h draft budget.

**Effects dropped or approximated to stay in budget:** path-traced GI and colour bleed (faked with baked light maps plus hemisphere and tinted fill lights); true area-light shadows (PCF soft shadows from a matched directional light plus baked contact AO); subsurface scattering (sheen + a warm rim term); physically correct DOF (screen-space bokeh, which may halo at silhouette edges, so keep DOF mild and check every shot); motion blur only on fast moves (2-4 sub-frames). Screen-space GTAO stays only for moving parts.

**Weak spots I can already see:** A's skin reads browner than B's under the same light values, so exposure and white balance need tuning at G1 against references. The capsule cut edge is faceted in the Blender mesh. The torso is a placeholder; the Patient's silhouette is Stage 3 work.

## 7. Seed kept for Stage 3
`engine/seed/` holds `scene.html` (Three.js scene, modes A and C), `render_frames.js` (parallel Playwright frame renderer), `blender_scene.py` (same scene in Cycles, plus the AO bake and GLB export) and `spec.json`. `engine/package.json` pins three 0.187.0. The Blender venv is not committed; recreate it with `uv venv -p 3.13 && uv pip install bpy`.
