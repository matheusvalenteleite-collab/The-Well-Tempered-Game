#!/usr/bin/env bash
# Project SCHMIEDER: ONE step that refreshes the whole catalogue from the dev branch.
#   bash tools/catalogue/refresh.sh        (from a checkout of claude/second-account-batch; needs Node 22)
# It never checks dev out here: it reads dev in a throw-away detached worktree in /tmp, then removes it.
set -euo pipefail
cd "$(dirname "$0")/../.."
DEV=claude/wtc-touchscreen-game-pzwxs4
WT=${TMPDIR:-/tmp}/schmieder-dev-wt
git fetch -q origin "$DEV"
git worktree remove --force "$WT" 2>/dev/null || true
git worktree add -q --detach -f "$WT" "origin/$DEV"
trap 'git worktree remove --force "$WT" 2>/dev/null || true' EXIT
node tools/catalogue/extract.cjs --root "$WT"                 # docs/catalogue/inventory.json
node tools/catalogue/repair-pass.cjs --root "$WT"                # docs/catalogue/repair.json, FAULTS.md (read-only checks)
node tools/catalogue/print-check.cjs --root "$WT"             # docs/catalogue/print-checks.json, FAULTS.md print section
node tools/catalogue/facts.cjs --root "$WT"                   # docs/catalogue/facts.json
node tools/catalogue/build.cjs                                # catalogue.json, catalogue.html, holes.json, more-bach-groups.json
node tools/catalogue/validate.cjs                             # schema
node tools/catalogue/check.cjs                                # all checks; exit 1 on any failure
