#!/usr/bin/env bash
# Kellner's one-call capture (docs/assistant/KELLNER.md). Each thought becomes ONE new file inbox/<id>.md on the bus branch
# (claude/assistant-inbox-test). Files are never edited afterwards. Commits, rebases on the bus and pushes, with retries.
# Prints ONE line: "SAVED n: #ids" (+ " · POKE" when --now and no poke in the last 10 min: the session then fires the
# dispatcher), or "NOT SAVED, please resend: <text>".
#   capture.sh [--now] idea   "<his words>" ["<more words>" ...]
#   capture.sh budget "<his words about tokens / limits>"
#   capture.sh order  "<his words about what goes first at the reset>"
# Tags he SAID may be written at the start of the words in brackets: "[now] [at-reset] [first] [for-main] [not-game]
# the thought". Kellner adds no tags he did not say.
set -u
BUS="${ASSISTANT_BUS:-claude/assistant-inbox-test}"
TZ_NAME="${ASSISTANT_TZ:-Europe/Madrid}"
now=0; [ "${1:-}" = "--now" ] && { now=1; shift; }
kind="${1:-}"; shift || true
case "$kind" in idea|budget|order|question) ;; *) echo "NOT SAVED: unknown kind '$kind' (idea|budget|order|question)"; exit 1;; esac
[ $# -ge 1 ] || { echo "NOT SAVED: nothing to save"; exit 1; }

# The script lives on the bus itself: work in the bus checkout it sits in (Kellner fetched it to ../.assistant-bus).
cd "$(dirname "$0")/../.." && [ "$(git rev-parse --show-toplevel 2>/dev/null)" = "$(pwd -P)" ] \
  || { echo "NOT SAVED, please resend: capture.sh must run from the bus checkout"; exit 1; }
exec 9>"$(git rev-parse --git-dir)/assistant-capture.lock"; flock -w 60 9 || { echo "NOT SAVED, please resend: busy"; exit 1; }
git fetch -q origin "$BUS" 2>/dev/null && git reset -q --hard FETCH_HEAD 2>/dev/null

stamp="$(TZ=$TZ_NAME date '+%Y-%m-%d %H:%M:%S')"
mkdir -p inbox; ids=(); n=0
for words in "$@"; do
  n=$((n+1))
  id="$(TZ=$TZ_NAME date '+%Y%m%d-%H%M%S')-$(od -An -N2 -tx1 /dev/urandom | tr -d ' \n')"
  while [ -e "inbox/$id.md" ]; do id="${id%-*}-$(od -An -N2 -tx1 /dev/urandom | tr -d ' \n')"; done
  {
    printf 'id: %s\nkind: %s\nat: %s (%s)\nvia: %s\n' "$id" "$kind" "$stamp" "$TZ_NAME" "${ASSISTANT_VIA:-kellner}"
    [ $now = 1 ] && printf 'now: yes\n'
    printf -- '---\n%s\n' "$words"
  } > "inbox/$id.md"
  ids+=("$id")
done
git add inbox && git commit -qm "Capture: $n ${kind}(s) via ${ASSISTANT_VIA:-kellner}" -m "${ASSISTANT_ATTRIBUTION:-Captured by tools/assistant/capture.sh}" >/dev/null 2>&1 \
  || { echo "NOT SAVED, please resend: commit failed"; exit 1; }
short="$(printf '#%s ' "${ids[@]##*-}")"
for try in 1 2 3; do
  if git push -q origin "HEAD:$BUS" 2>/dev/null; then
    out="SAVED $n: ${short% }"
    if [ $now = 1 ]; then
      pf="$(git rev-parse --git-dir)/assistant-last-poke"; last=$(cat "$pf" 2>/dev/null || echo 0); t=$(date +%s)
      if [ $((t-last)) -ge 600 ]; then echo "$t" > "$pf"; out="$out · POKE"; else out="$out · NOW (dispatcher already poked $(( (t-last)/60 )) min ago)"; fi
    fi
    echo "$out"; exit 0
  fi
  sleep $((try*2)); git fetch -q origin "$BUS" 2>/dev/null && git rebase -q FETCH_HEAD >/dev/null 2>&1 || git rebase --abort >/dev/null 2>&1
done
printf 'NOT SAVED, please resend: %s\n' "$*"; exit 2
