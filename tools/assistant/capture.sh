#!/usr/bin/env bash
# Kellner's one-call capture (docs/assistant/KELLNER.md). Appends the owner's thoughts to INBOX (or a budget/order note
# to BUDGET.md), commits, merges the home branch and pushes, with retries. Prints ONE line for the reply.
# Usage:
#   capture.sh idea  "<when>|<area>|<priority>|<target>|<his words>" ["<another line>" ...]
#   capture.sh budget "<his words about tokens/limits>"
#   capture.sh order  "<his words about what goes first at the reset>"
# when: now | soon | reset | someday   target: tureck | main | backlog | other | ?
set -u
HOME_BRANCH="${ASSISTANT_BRANCH:-claude/second-account-batch}"
ROOT="$(git rev-parse --show-toplevel 2>/dev/null)" || { echo "NOT SAVED: not in the repo"; exit 1; }
cd "$ROOT" || exit 1
kind="${1:-}"; shift || true
[ $# -ge 1 ] || { echo "NOT SAVED: nothing to save"; exit 1; }
TZ_NAME="${ASSISTANT_TZ:-Europe/Madrid}"
stamp="$(TZ=$TZ_NAME date '+%Y-%m-%d %H:%M')"
idbase="$(TZ=$TZ_NAME date '+%m%d%H%M')$(printf %03x $((RANDOM % 4096)))"
clean() { printf '%s' "$1" | tr '\n\r' '  ' | sed 's/  */ /g; s/^ //; s/ $//'; }
files=(); n=0; summary=""
case "$kind" in
  idea)
    f=docs/coordinator/INBOX.md
    for raw in "$@"; do
      n=$((n+1)); IFS='|' read -r when area prio target words <<<"$raw"
      [ -n "${words:-}" ] || { words="$raw"; when=soon; area=?; prio=?; target=?; }
      line="- ${stamp} · $(clean "$area") · $(clean "$prio") · when:$(clean "$when") · to:$(clean "$target") · #k${idbase}-${n} · $(clean "$words")"
      printf '%s\n' "$line" >> "$f"; summary="$(clean "$area")/$(clean "$when")"
    done
    files+=("$f"); msg="INBOX: $n thought(s) via Kellner";;
  budget|order)
    f=docs/assistant/BUDGET.md
    for raw in "$@"; do printf '%s\n' "- ${stamp} · ${kind} · $(clean "$raw")" >> "$f"; n=$((n+1)); done
    files+=("$f"); msg="BUDGET: owner's ${kind} note"; summary="$kind";;
  *) echo "NOT SAVED: unknown kind '$kind' (idea|budget|order)"; exit 1;;
esac
git add "${files[@]}" && git commit -qm "$msg" -m "${ASSISTANT_ATTRIBUTION:-Captured by Kellner (docs/assistant/KELLNER.md)}" >/dev/null 2>&1 \
  || { echo "NOT SAVED: commit failed (line is in the file, uncommitted)"; exit 1; }
for try in 1 2 3; do
  if git fetch -q origin "$HOME_BRANCH" 2>/dev/null && git merge -q --no-edit FETCH_HEAD >/dev/null 2>&1 \
     && git push -q origin "HEAD:$HOME_BRANCH" 2>/dev/null; then
    echo "SAVED ($n, $summary)"; exit 0
  fi
  git merge --abort >/dev/null 2>&1; sleep $((try*3))
done
echo "SAVED LOCALLY ONLY ($n): push failed 3 times; it will go with the next capture"; exit 2
