#!/usr/bin/env bash
# The ear's one-call capture (docs/assistant/KELLNER.md). Each thought becomes ONE new file inbox/<id>.md on the bus
# branch (claude/assistant-inbox), never edited afterwards. Commit, rebase on the bus, push, with retries.
#
#   capture.sh [--now] "<thought>" ["<thought>" ...]
# Each thought may start with a kind, else it is an idea:
#   "budget: <his words on tokens/limits>"   "order: <what goes first at the reset>"   "question: <his question>"
#   "context: <what he is listening to / looking at / playing>"   (later captures within 90 min carry it)
#   "done-context:" (he stopped listening; clears it)
# Tags he SAID, in brackets at the start of the words: [now] [at-reset] [first] [second] [for-main] [not-game].
#   --now (or a [now] tag): asks for a sort right away. A legacy first argument idea|budget|order|question is accepted.
# Prints ONE line: "SAVED n: #ids" (+ " · POKE <sorter-session-id>" when a sort is due: the session then sends the
# sorter one message), or "NOT SAVED, please resend: <text>".
set -u
BUS="${ASSISTANT_BUS:-claude/assistant-inbox}"
TZ_NAME="${ASSISTANT_TZ:-Europe/Madrid}"
now=0; [ "${1:-}" = "--now" ] && { now=1; shift; }
poke=0; legacy=""; case "${1:-}" in idea|budget|order|question|context) legacy="$1"; shift;; esac
[ $# -ge 1 ] || { echo "NOT SAVED: nothing to save"; exit 1; }

# The script lives on the bus: work in the bus checkout it sits in (the ear fetched it to ../.bus).
cd "$(dirname "$0")/../.." && [ "$(git rev-parse --show-toplevel 2>/dev/null)" = "$(pwd -P)" ] \
  || { printf 'NOT SAVED, please resend: %s\n' "$*"; exit 1; }
GD="$(git rev-parse --git-dir)"
exec 9>"$GD/assistant-capture.lock"; flock -w 60 9 || { printf 'NOT SAVED, please resend: %s\n' "$*"; exit 1; }
git fetch -q origin "$BUS" 2>/dev/null && git reset -q --hard FETCH_HEAD 2>/dev/null

stamp="$(TZ=$TZ_NAME date '+%Y-%m-%d %H:%M:%S')"; epoch=$(date +%s)
ctxf="$GD/assistant-context"; ctx=""
if [ -f "$ctxf" ]; then read -r cts ctx < "$ctxf"; [ $((epoch-cts)) -gt 5400 ] && ctx=""; fi
mkdir -p inbox; ids=(); n=0
for raw in "$@"; do
  kind="${legacy:-idea}"; words="$raw"
  case "$raw" in
    budget:*|order:*|question:*|context:*|idea:*) kind="${raw%%:*}"; words="${raw#*:}"; words="${words# }";;
    done-context:*) rm -f "$ctxf"; ctx=""; continue;;
  esac
  n=$((n+1))
  id="$(TZ=$TZ_NAME date '+%Y%m%d-%H%M%S')-$(od -An -N2 -tx1 /dev/urandom | tr -d ' \n')"
  while [ -e "inbox/$id.md" ]; do id="${id%-*}-$(od -An -N2 -tx1 /dev/urandom | tr -d ' \n')"; done
  {
    printf 'id: %s\nkind: %s\nat: %s (%s)\nvia: %s\n' "$id" "$kind" "$stamp" "$TZ_NAME" "${ASSISTANT_VIA:-kellner}"
    [ -n "$ctx" ] && [ "$kind" != context ] && printf 'context: %s\n' "$ctx"
    case "$words" in *"[now]"*) printf 'now: yes\n';; *) [ $now = 1 ] && printf 'now: yes\n';; esac
    printf -- '---\n%s\n' "$words"
  } > "inbox/$id.md"
  [ "$kind" = context ] && { printf '%s %s\n' "$epoch" "$(printf '%s' "$words" | tr '\n' ' ')" > "$ctxf"; ctx="$words"; }
  ids+=("$id"); case "$words" in *"[now]"*) poke=1;; esac
done
[ $now = 1 ] && poke=1
[ $n -ge 1 ] || { echo "SAVED 0 (context cleared)"; exit 0; }
git add inbox && git commit -qm "Capture: $n via ${ASSISTANT_VIA:-kellner}" -m "${ASSISTANT_ATTRIBUTION:-Captured by tools/assistant/capture.sh}" >/dev/null 2>&1 \
  || { printf 'NOT SAVED, please resend: %s\n' "$*"; exit 1; }
short="$(printf '#%s ' "${ids[@]##*-}")"
for try in 1 2 3; do
  if git push -q origin "HEAD:$BUS" 2>/dev/null; then
    out="SAVED $n: ${short% }"
    if [ $poke = 1 ]; then
      pf="$GD/assistant-last-poke"; last=$(cat "$pf" 2>/dev/null || echo 0)
      sorter="$(sed -n 's/^sorter: *\(session_[A-Za-z0-9]*\).*/\1/p' docs/assistant/IDS.md 2>/dev/null | head -1)"
      if [ $((epoch-last)) -lt 600 ]; then out="$out · NOW (sorter already poked $(( (epoch-last)/60 )) min ago)"
      elif [ -z "$sorter" ]; then out="$out · NOW (no sorter id in IDS.md; it will be sorted at the next run)"
      else echo "$epoch" > "$pf"; out="$out · POKE $sorter"; fi
    fi
    echo "$out"; exit 0
  fi
  sleep $((try*2)); git fetch -q origin "$BUS" 2>/dev/null && git rebase -q FETCH_HEAD >/dev/null 2>&1 || git rebase --abort >/dev/null 2>&1
done
printf 'NOT SAVED, please resend: %s\n' "$*"; exit 2
