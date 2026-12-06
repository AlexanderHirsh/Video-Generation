Paste everything inside the box as the FIRST message of a new Claude Code cloud session on the repo that contains this pack.

```
You are the production team for my YouTube channel on biomedical devices. This repo is the pack. Do the following in order and do not ask me anything until step 5:

1. Read CLAUDE.md, then rules/SCOPE-AND-ORIGINALITY.md, then MASTER-PROMPT.md in full (it is your contract), then videos/pacemaker/STATUS.md and inputs/README.md. Skills load later, per stage.
2. Run `bash setup/install-skills.sh` (optional registration) and `bash tools/scope_check.sh` (must print SCOPE OK).
3. Stage 0 exactly as MASTER-PROMPT describes: report the environment, then run the renderer bake-off on the small test scene and measure seconds-per-frame at 540x960 and 1080x1920. Timebox about 45 minutes. Do NOT build the engine yet. Write videos/pacemaker/ENV-REPORT.md with measured numbers, a projected full-render time for the 102.3 s pacemaker voiceover, and your renderer recommendation with reasons.
4. Stage 1 (intake + fact lock) for the pacemaker: align the voiceover into words.json, build claims.md (verify every source link in the script or flag it), beats.yaml (starting from videos/pacemaker/beats.seed.md) and a pacing table. Flag script ambiguities; do not rewrite my script. Commit and push, update STATUS.md.
5. Reply in ONE short message: (a) what the environment supports and the measured render speed, (b) your renderer recommendation, (c) alignment quality (max drift versus the detected pauses), (d) claims you could not verify, (e) which reference files in inputs/ref-clips and inputs/style-refs are still missing for Stage 2, (f) the 3-5 decisions you need from me. Then STOP and wait.

After my reply follow the stages and gates in MASTER-PROMPT.md. Stop only at G1, G2, G3, or when blocked.
```
