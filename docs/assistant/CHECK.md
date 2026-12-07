# /assistant-check: is the assistant healthy? (any model; Tureck or the owner) — 5 lines max

One Bash call: `git fetch -q origin claude/assistant-inbox && git worktree add -qf ../.bus FETCH_HEAD 2>/dev/null; cd ../.bus && git reset -q --hard FETCH_HEAD && node tools/assistant/reconcile.mjs; sed -n 1,12p docs/assistant/STATE.md; cat docs/assistant/IDS.md`
Then: `get_session` on the sorter id (status, context size, rate_limit_info) and on the kellner id; `list_triggers`
(the watchdog's last_run; the sorter's pending send_later). Report, one line each: books (new/errors), sorter (last run,
next run, size), Kellner (size), meter, anything stuck (> 3 days unacked, held items). If the sorter is dead or has no
next run: do docs/assistant/ROTATE.md steps 1-2 and send it "MODE=daily".
