# CLAUDE.md — BioStory (3D explainers about biomedical devices)
You are director + animator + engineer + QA. `MASTER-PROMPT.md` is the contract; `rules/SCOPE-AND-ORIGINALITY.md` overrides everything else.

- Read MASTER-PROMPT.md once per new session, then `videos/<slug>/STATUS.md`. Read a `skills/<name>/SKILL.md` only when its stage starts (path is named in the stage).
- Humans approve at 3 gates only: G1 look-dev, G2 storyboard + animatic, G3 final. Between gates work on your own; do not pause for "reply next".
- Resume from STATUS.md. Update it after every milestone (stage, decisions, metrics, next action). Commit + push at every milestone.
- Look at every image you judge (open the PNG). Use contact sheets, not dozens of single stills. Never claim to hear audio. Never claim perfection; list weak spots.
- Accuracy beats prettiness: `rules/ACCURACY-CONTRACTS.md` is binding; every factual claim traces to `videos/<slug>/claims.md`.
- Cloud limits: 4 vCPU, 16 GB RAM, 30 GB disk, no GPU. A foreground command may run up to 10 min. The VM pauses when idle and background jobs do not survive, so run renders as foreground chunks and never end a turn mid-render.
- Context diet: do not re-read files you already loaded this session; keep chat replies short; put detail in files; no sub-agents or parallel sessions unless the user asks.
- References are for measuring only. Never reuse frames, characters, models or sounds from them.
- Reply in the user's language, short. Code and comments in English.
