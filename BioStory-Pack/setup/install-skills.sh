#!/usr/bin/env bash
# Optional: registers skills/ as Claude Code skills (.claude/skills/). The pack works without it,
# because each stage names the skill file to read. Safe to re-run.
cd "$(dirname "$0")/.." || exit 1
mkdir -p .claude/skills
for d in skills/*/; do n=$(basename "$d"); mkdir -p ".claude/skills/$n"; cp -f "$d/SKILL.md" ".claude/skills/$n/SKILL.md"; done
echo "skills registered: $(ls .claude/skills | tr '\n' ' ')"
