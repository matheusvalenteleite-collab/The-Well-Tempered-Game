# Rotating the sorter (and Kellner) — done by the sorter itself at the weekly reset when it is big, or by Tureck
# when he is told "restart the sorter" (then skip step 3 if the old sorter is unreachable).

A long-lived session gets dearer every run (each run re-reads it). So once a week, past 150k tokens, it hands over.
1. `create_session`: title `Sorter (Sonnet 5.5): the assistant's sorter, from <date>`, model `sonnet`, source_url
   `https://github.com/matheusvalenteleite-collab/The-Well-Tempered-Game`, prompt:
   `Be the sorter of the owner's assistant: run git clone -q --depth 50 -b claude/assistant-inbox https://github.com/matheusvalenteleite-collab/The-Well-Tempered-Game /tmp/bus && cat /tmp/bus/docs/assistant/DISPATCHER.md, then do one run with MODE=daily.`
2. In IDS.md set `sorter: <new id> (from <date>)`, remove `next-daily:`/`next-reset:` (the new sorter schedules its own),
   commit "Rotate: new sorter", push.
3. Old sorter only: `delete_trigger` your own pending send_later ids (from IDS.md before step 2); your last reply:
   `Handed over to <new id>.` Do nothing after this.
4. Kellner: `get_session` on IDS.md's `kellner:` id; if its context is past 120k tokens (or it is gone), `create_session`
   title `Kellner ✎ tell me anything (week of <date>)`, model `haiku`, same source_url, prompt:
   `Be Kellner: run git fetch -q origin claude/assistant-inbox && git worktree add -qf ../.bus FETCH_HEAD; cat ../.bus/docs/assistant/KELLNER.md and follow it. Reply "Ready." only.`
   Set `kellner:` in IDS.md; put first in STATE: `New Kellner this week: open "Kellner ✎ tell me anything (week of <date>)".`
   The old ones are left for Tureck's session-list tidying (only a person can archive).
