#!/usr/bin/env bash
# Fails if any instruction file mentions out-of-scope material (see rules/SCOPE-AND-ORIGINALITY.md).
# That file and this script are the only places allowed to name the banned terms.
cd "$(dirname "$0")/.." || exit 2
PAT='stick[ -]?(figure|man|men)|stickstory|stick3d|proventube|viral|trending|clickbait|competitor|caricature|\bCEO\b|nvidia|mimic|remotion plate|parallax plate|neon rim|\bhype\b'
HITS=$(grep -rniE "$PAT" --include='*.md' --include='*.sh' --include='*.json' --include='*.yaml' --include='*.yml' . \
  | grep -v '^./rules/SCOPE-AND-ORIGINALITY.md' | grep -v '^./tools/scope_check.sh' | grep -v '^./inputs/pacemaker/script.md')
if [ -n "$HITS" ]; then echo "$HITS"; echo "SCOPE FAIL: out-of-scope terms found above"; exit 1; fi
echo "SCOPE OK"
