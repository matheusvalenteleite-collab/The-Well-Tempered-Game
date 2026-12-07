# Final review of docs/assistant/PLAN.md v2 (read-only, 7 Dec 2026)

Verdict: the core of v2 holds up: verbatim capture, one file per thought, a single writer for the ledger, a script that
checks nothing is lost, and Opus woken only when something needs it. Four of its mechanisms do not work as written, and
about half of it can wait.

## 1. The joker's 10 points
| # | Fixed? | New failure / gap |
|---|---|---|
| 1 checkout | Partly | **update_trigger cannot change persistent_session_id**: the self-rotation "move the tasks with update_trigger" is impossible. It must delete_trigger and create_trigger, and a bug there silently stops every schedule. **Push notifications are rejected for persistent-session tasks** (only fresh-per-fire tasks take them), so step 5's "push notification (the task's own setting)" cannot exist. When the session is archived or its container reclaimed, a fresh container comes up on the session's start branch: step 1 must fetch the bus by explicit ref every run (it says `git fetch`; make it `git fetch origin claude/assistant-inbox` + a worktree). A fire during a running turn should queue until the turn ends (send_later's documented behaviour). Unverified for triggers, so test it. Context grows with every fire, and between daily fires the prompt cache has expired, so each run re-reads everything. |
| 2 in-place edits | On the bus, yes | Reintroduced at step 4: backlog items go to INBOX.md on `claude/second-account-batch`, where the filer edits lines in place (` · filed`) and merges the dev branch. That is the adjacent-hunk conflict again, and BACKLOG lives on dev, so it is also the wrong branch. |
| 3 verbatim capture | Yes | none |
| 4 batch-safe capture | Partly | "Bursts that arrive mid-turn included" is false. A message that arrives after the Bash call has run needs a second call. Allow "one call per batch", and test for it. |
| 5 cross-account + ack | Yes | none (the branch was renamed `claude/…`, which is fine) |
| 6 budget expiry, reset retry | Yes | The 09:43 run may fire before the (unknown) reset hour into an exhausted quota. The 13:43 run covers that; keep it. |
| 7 no Opus per "now" | Partly | **capture.sh cannot fire a trigger**: fire_trigger is an MCP tool, not a shell command. The script can only print POKE after its rate check. Kellner then calls fire_trigger (needs its id in KELLNER.md and the tool allowed) or send_message to the dispatcher session. |
| 8 no guess-merging | Yes | none |
| 9 spill | Half | Nothing in the dispatcher's steps sweeps the spill branches, so a spilled capture is lost until someone looks. |
| 10 one owner | Yes | none |
New gap: **where Kellner starts**. A new session lands on the default (deploy) branch, where `/kellner` and capture.sh do not
exist, and they reach the deploy branch only through a deploy. Fix: keep capture.sh and KELLNER.md on the bus branch. A
one-line starter the owner pins ("Be Kellner: `git fetch origin claude/assistant-inbox` and follow
docs/assistant/KELLNER.md from FETCH_HEAD") works from any branch. The owner having to start a new Haiku session every day
is ADHD friction: make it weekly, or "when Kellner says start a new one".

## 2. Cut for v1 (complexity he must remember is a cost)
- CUT the persistent dispatcher and its rotation. Use a **fresh session per fire** (mode 3) whose prompt starts by
  cloning/fetching the bus. That gives push notifications, no context growth, no archive problem and no rotation. Fallback
  only if step 0 shows a fired session cannot push: a persistent session, rotated by hand weekly, with no self-rotation.
- CUT the spill branch: retry 3 times, then "NOT SAVED, please resend: <text>".
- CUT continuation merging (`continues:`, the 5-minute rule): every capture stays a separate item.
- CUT ACK-main and the 3-day unacked flag for main. For-main items go to OUTBOX-main.md and STATE. Keep ACK-tureck (one
  append).
- CUT ELSEWHERE.md: those items are a ledger owner plus a line in STATE.
- SIMPLIFY BUDGET: a budget-low remark holds Opus items until the next reset run or until he says "budget ok". No 5-hour
  arithmetic.
- SIMPLIFY health: each run writes "last run <time>" in STATE. If STATE is more than 2 days old, Kellner says so.
- DEFER: the iPhone Shortcut (the real zero-token path when the quota is fully spent; note it for later), changes to
  `/idea` (it already reaches the right place), the main-account start line until v1 has worked for a week, and the
  30-thought replay (use 10).
- Minimal v1 = Kellner (Haiku) + capture.sh + bus (inbox/, LEDGER.tsv, STATE.md, DIGEST-tureck.md, OUTBOX-main.md) +
  reconcile.mjs + a dispatcher (Sonnet, fresh per fire: daily 07:13, Sunday 09:43 and 13:43, plus a "now" poke) + one
  paragraph for Tureck.
- Backlog route (fixes the gap in point 2): the dispatcher appends `· from #id` lines to **docs/coordinator/INBOX.md on
  the dev branch, exactly as /idea does today** (append only, a proven path the filer already processes). It never writes
  to second-account-batch.

## 3. Conflicts with standing rules
- Builder cap: the dispatcher's one-line append to dev counts as a "docs-only writer" under CLAUDE.md's letter. /idea does
  the same today. Ask the owner for one line: "captures appended to INBOX are not builders". Otherwise keep its backlog
  items in DIGEST-tureck for Tureck's filer.
- "Coordinator always Opus": the Sonnet dispatcher routes and sets priority, which is close to coordinating. This is
  acceptable because DELEGATION already gives filing to Haiku, but the digest must list what went to BACKLOG so that Tureck
  (Opus) can overrule it. Never call it a coordinator.
- "Opus needs his yes": releasing an Opus item at the reset does not start it. Tureck asks him on a tap card. So "first
  thing at reset" means first in line for his tap, not started unattended. Say this plainly in README.
- Implementation needs no Opus: a Sonnet worker, so no approval needed. Writing the files to the bus branch (not dev) keeps
  it off the builder cap. Only the COORDINATOR.md paragraph touches dev.
- Quiet chat: met ("Got it (#id)", one-line digest).
- Session limits: met. Kellner and the dispatcher are Haiku and Sonnet and do not build.
- Stale, outside v2 but relevant: `.claude/commands/coordinator.md` still says "Sonnet" and "/model sonnet", which
  contradicts the Opus rule. DELEGATION.md row 1 says "Sonnet (its own)".

## 4. Order and acceptance tests (results in docs/assistant/TESTS.md on the bus)
0. Verify (Sonnet, about 30 min): (a) a fresh fired session can fetch AND push `claude/assistant-inbox`; (b) a fire into a
   busy persistent session queues; (c) the starter works from a session on the default branch. (a) decides the
   dispatcher mode.
1. Bus branch with capture.sh, reconcile.mjs, KELLNER.md, DISPATCHER.md, an empty LEDGER and STATE.
   T1 burst: one turn with 5 messages → 5 files, 5 distinct ids, "Got 5". T1b: a message sent mid-turn is captured too.
   T2 race: two clones × 10 concurrent captures → 20 files; reconcile: 0 lost, 0 duplicated.
   T3 push blocked → the reply starts "NOT SAVED" with the text.
   T4 "what's going on" → list_events shows Kellner read only STATE.md.
2. Dispatcher plus the poke.
   T5 fire_trigger with 3 seeded captures (backlog, needs-Opus, for-main) → 3 ledger rows; INBOX line on dev with
   `from #id`; DIGEST and OUTBOX lines; STATE time updated; last_run SUCCEEDED; exactly 1 send_message to Tureck.
   T6 only backlog captures → 0 send_message.
   T7 an empty run exits after its first Bash call; record its usage.
   T8 "now" twice within 10 minutes → 1 fire.
3. Schedules (CRON_TZ=Europe/Madrid).
   T9 budget-low + "at reset first X, second Y" → the daily run holds both; the reset fire releases X then Y; a second
   fire releases nothing; "budget ok" releases at once.
4. The Tureck paragraph in COORDINATOR.md.
   T10 Tureck handles a digest in one turn and appends `<id> taken`.
5. After a week: Kellner usage after about 20 captures and dispatcher usage per run, in README. "Cheap" stands only if
   these numbers bear it out.
