# The personal assistant: a cheap ear, a scheduled dispatcher, the strong coordinators (DRAFT v1, 7 Dec 2026)

## The problem, in the owner's terms
He wants to talk to an assistant at any hour, many times, in short unconnected bursts (ADHD style), to drop ideas, backlog
items, wishes, verdicts. That chat must be nearly free. What he says must still reach the right strong coordinator
(Tureck on this account, the main-account coordinator, BACKLOG, or another project) with nothing lost, at the right
time: not necessarily now. When tokens are short (5-hour window or weekly limit spent), items wait and are released in
his chosen order when the limit resets ("first thing at the weekly reset: X, then Y").

## What exists already (keep, don't duplicate)
- `docs/coordinator/INBOX.md` (append-only, one line per thought; statuses `· filed` etc.), `/idea` (one-Bash capture),
  `/now`, `/brief`, the Haiku `filer` (INBOX → BACKLOG), the Sonnet `reader`.
- `docs/coordinator/CONCIERGE.md` (Tureck, 7 Dec): a cheap chat partner that writes INBOX lines and pokes Tureck.
- Tureck: the Opus coordinator of this account (session "Tureck: coordinator, second account (Opus 5.5)").
## Gaps found
1. Nothing runs on a schedule: an idea dropped at 03:00 waits until he next opens a coordinator. No "release at reset".
2. Every hand-off to Tureck wakes an Opus session; per-thought pokes are the expensive path.
3. Two branches for one INBOX (`/idea` pushes to dev, Concierge to claude/second-account-batch); appends at the file's
   end from two branches CONFLICT in git. Concurrent pushes can be rejected and the thought silently lost.
4. No place records his budget state ("uned at 90%", "main maxed till 23:00") or the order he wants at the reset.
5. Cross-account: the main-account coordinator cannot receive send_message from this account; only the repo is shared.
6. Non-game thoughts have no home.

## Design: three tiers, one bus (the repo)
**Tier 0, KELLNER (the ear; Haiku 5.5, a Claude Code cloud session on this repo).** J. P. Kellner, Bach's copyist: he
writes down, he does not compose. Every message is a capture unless it is plainly a question. Per message: ONE Bash call
to `tools/assistant/capture.sh` (date, tags, append, commit, fetch/merge, push with retry), then a one-line reply. No
file reads by default. Tags chosen at capture with no reads: area, priority, WHEN (now | soon | reset | someday),
target hint (tureck | main | backlog | other). He may also record budget remarks (`capture.sh budget "..."`) and the reset
order (`capture.sh order "..."`). "What's going on?" → reads only `docs/assistant/STATE.md` (≤30 lines). "Now/urgent" →
also send_message ONE line to Tureck. Fresh Kellner session daily or past ~120k tokens; INBOX carries everything, no handoff.
**Tier 1, the DISPATCHER (Sonnet 5.5, headless, fresh session per fire, from scheduled tasks).** Not a chat. Each run:
(a) exits at once if INBOX has no unprocessed line and nothing in QUEUE is due (cost: one session start);
(b) merges bursts: consecutive fragments on one matter become one item (keeps his words, lists the source lines);
(c) files via the `filer` (Haiku) as today; (d) routes each item to a target with a release condition into
`docs/assistant/QUEUE.md`; (e) releases due items as ONE digest per target: Tureck by send_message (one message per run,
not per thought), the main account by `docs/assistant/OUTBOX-main.md` (read by that coordinator at start), BACKLOG-only
items need nothing more, non-game items to `docs/assistant/ELSEWHERE.md`; (f) rewrites `docs/assistant/STATE.md` for
Kellner; (g) pushes. Never builds, never starts workers, never decides for him; Opus work is only ever queued for the
coordinator to propose with its cost.
**Tier 2, the COORDINATORS (Opus).** Unchanged, plus one rule: a dispatcher digest is handled in one turn.

## Timing and budget gate
- `docs/assistant/BUDGET.md`: his last stated readings per account, the known reset times (5-hour window, weekly reset),
  and the ordered list "at the reset: 1. … 2. …".
- Release rules: now → Kellner pokes Tureck at once; soon + cheap → next daily sweep; anything needing Opus or a big
  job → held until (budget not marked low) AND (next sweep, or the weekly-reset run if marked low); at the reset run
  release in his stated order, then by priority; someday → filed only.
- Scheduled tasks (this account): DAILY SWEEP once a day (Sonnet, fresh session; early morning Madrid, outside 06-09 PT
  rush); WEEKLY RESET run just after the weekly reset; a POKE-ONLY dispatcher task Kellner (or he) can fire for "sort it now".
## Sync safeguards
- `.gitattributes`: `docs/coordinator/INBOX.md merge=union` so appends from any branch never conflict.
- One home branch for the assistant files: claude/second-account-batch (Tureck's); `/idea` keeps working (union merge).
- capture.sh retries fetch/merge/push 3×; on failure keeps the line in a local spill file and says so in the reply.
- Each INBOX line gets a short id (`#HHMM`-based) so QUEUE/STATE can point at it.

## Files to add or change
add: docs/assistant/{README.md, KELLNER.md, DISPATCHER.md, QUEUE.md, BUDGET.md, STATE.md, OUTBOX-main.md, ELSEWHERE.md},
tools/assistant/capture.sh, .claude/commands/{kellner.md, dispatch.md}, .gitattributes line.
change: `.claude/commands/idea.md` (use capture.sh), CONCIERGE.md → superseded by KELLNER.md, DELEGATION.md row,
SESSIONS.md rows, CLAUDE.md one line, COORDINATOR.md one line (digest rule).
create: the scheduled tasks (after he gives the weekly reset day/time).

## Open questions for the owner
1. Weekly reset day and time of this account (and the main account's, if known).
2. Should the dispatcher also send a phone notification when something needs him? (default: yes, only then).
