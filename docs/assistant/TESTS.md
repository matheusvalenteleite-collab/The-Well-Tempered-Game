# What was proven (7 Dec 2026), and what it changed

## Local (scratch repos)
- Concurrency: 4 captures at once from 2 checkouts (8 thoughts) → 8 files, 0 lost, 0 duplicated, no conflicts.
- v3 capture: mixed kinds in one call; `context:` carried by the next captures and cleared by `done-context:`; `[now]`
  → POKE with the sorter's id; a second poke within 10 minutes suppressed.

## Live
1. **A fresh scheduled session cannot push** (403: the repo is not in its sources; add_repo is not offered there) and has
   no send_message. → The sorter is ONE long-lived session created with the repo; scheduled fresh sessions are used only
   for the read-only watchdog.
2. **Firing a task bound to an existing session started a NEW session** (on Opus, with no repo) instead of waking it. →
   Nothing relies on session-bound tasks; Tureck and the sorter are woken by send_message; the sorter wakes itself with
   send_later, which **was proven** to deliver into the same session 3 minutes later.
3. **End-to-end chat test** (a real Haiku Kellner, a real Sonnet sorter, a stand-in Opus Tureck), ten thoughts sent in
   four bursts as if the owner was listening to the harp damping page (answer key written before): every thought saved
   once, verbatim, tags right, bursts in one call; Kellner cost **1.5 US cents for ten thoughts**; one sorting run about
   10 cents. Reset release in his order, exactly once; a second reset run released nothing.
   **Routing failed under the v2 rules:** the urgent live-site bug and the listening verdicts went to BACKLOG, a cheap
   question was held for the reset, "listening now" became a junk line, and an order's items got invented ids. Tureck's
   simulated reply confirmed the cost (the live site would have stayed broken). → v3 rules: `now` always to Tureck at
   once; anything about what he heard/played/saw goes to Tureck as VERDICT/BUG with its page; only Opus-size jobs wait
   for budget; `context:` captures; derived ids `<id>.<n>`; digest lines tagged and with page, room and cost.
4. **The usage meter is readable** (get_session → rate_limit_info): status, limit type, exact reset. This account's
   weekly limit resets **Friday 03:00 Madrid** (the owner thought Sunday), and on 7 Dec it was already in the warning
   zone. → The budget gate uses the meter; his words override it for 24 h; the reset run is scheduled from the meter.
5. Any MCP call from Kellner (poke) asks the owner for permission once: one tap, "Always allow".
