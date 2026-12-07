# The personal assistant: a cheap ear, a scheduled dispatcher, the strong coordinators (v2, 7 Dec 2026)

v1 was attacked by a fresh joker review (Opus, read-only; its full text: docs/assistant/notes/JOKER-REVIEW-v1.md). v2 adopts
its fixes 1-10, with the choices noted.

## The problem, in the owner's terms
He talks to an assistant at any hour, many times, in short unconnected bursts (ADHD style). That chat must be nearly free.
What he says must reach the right strong coordinator (Tureck on this account, the main-account coordinator, BACKLOG, or
something outside the game) with nothing lost, at the right time, which need not be now. When tokens are short, items wait
and are released in his chosen order after the limit resets ("first thing at the weekly reset: X, then Y"). This account's
weekly limit resets on **Sunday** (owner, 7 Dec; hour not yet known).

## Principles (from the review)
1. **Capture is not sorting.** Capture is verbatim, costs one step, makes no judgement. Sorting happens later, in batch,
   with context, on a stronger model.
2. **Captures never change.** One file per thought, never edited. State lives in a ledger with ONE writer (the dispatcher).
3. **Every hand-off is acknowledged.** Nothing counts as delivered until the receiver marks it taken; unacked items are
   flagged after 3 days.
4. **A script, not a model, checks the books:** every captured id has exactly one state (`tools/assistant/reconcile.mjs`).
5. **Opus is woken only when something needs Opus or him.** Never per thought.

## The bus: branch `claude/assistant-inbox` (dedicated; nobody builds on it)
- `inbox/<id>.md`: one capture each. id = `YYYYMMDD-HHMMSS-<4 hex>` (Madrid time). Body: his words verbatim + only tags he
  SAID (`now`, `at-reset`, `first`/`second`, `for-main`, `not-game`, `continues:<id>`). Written by Kellner, `/idea`, or the
  optional iPhone Shortcut. Never edited.
- `docs/assistant/LEDGER.tsv`: `id  state  owner  release  ref` (state: new → routed → released → taken | done | dropped-dup;
  owner: backlog | tureck | main | elsewhere | reset-queue). Only the dispatcher writes it.
- `docs/assistant/BUDGET.md`: his budget remarks, each with an expiry (5-hour remark +5 h; weekly remark → next Sunday reset;
  default 24 h); the reset order list. Written by capture (as inbox files of kind budget/order) and folded in by the dispatcher.
- `docs/assistant/DIGEST-tureck.md`, `docs/assistant/OUTBOX-main.md`, `docs/assistant/ELSEWHERE.md`: released items per owner.
- `docs/assistant/ACK-tureck.md`, `docs/assistant/ACK-main.md`: receivers append `<id> taken|done`.
- `docs/assistant/STATE.md` (≤30 lines): what Kellner reads for "what's going on".
Captures race only on the branch tip (new files never conflict): capture.sh retries fetch+rebase+push 3 times, then pushes
to `claude/assistant-spill-<id>`; if even that fails, the reply starts "NOT SAVED, please resend:".

## Tier 0: KELLNER, the ear (Haiku 5.5; a Claude Code cloud session on this repo)
J. P. Kellner, Bach's copyist: he writes down, he does not compose. Start: new session on the repo, model Haiku, `/kellner`.
- Every message is a capture unless it is plainly a question to him. ONE Bash call per turn saves ALL messages of the turn
  (bursts that arrive mid-turn included): `tools/assistant/capture.sh idea "<words>" ["<words>" ...]`.
- Reply: "Got it (#id)." / "Got 3." Nothing more unless he wants to talk; talk is allowed (short, plain), never work.
- "now"/"urgent" → the same call with `--now`: capture.sh fires the dispatcher's poke at most once per 10 minutes.
- "What's going on?" → reads only STATE.md on the bus. Questions needing facts → "I'll pass that on" (captured as a question).
- Fresh Kellner session daily or past ~100k tokens; the bus carries everything, no handoff.
- Never: reads other files, edits anything, sends messages to coordinators, starts sessions, decides.

## Tier 1: the DISPATCHER (Sonnet 5.5, one persistent session with the checkout; scheduled tasks fire into it)
A fired fresh session gets no repo or the default branch (review fix 1), so the dispatcher is ONE session created with the
repo (session title "Dispatcher: the assistant's sorter (Sonnet 5.5)"); scheduled tasks fire into it (persistent_session_id).
When it passes ~100k tokens it creates its successor with create_session, moves the scheduled tasks to it (update_trigger),
writes the new id into `docs/assistant/IDS.md` and stops.
Each run (`/dispatch`), in order, stopping early when nothing is to do:
1. `git fetch` the bus; run reconcile (lists new ids, unacked > 3 days, expired budget remarks). Nothing new and nothing due → exit.
2. Sort each new capture: area, priority, owner, release. Uses BACKLOG's top and `grep` of decisions (never whole files).
   Merges a capture into another ONLY on explicit continuation (`continues:` tag, or "also/and/I mean/correction" within
   5 minutes on the same subject); both ids stay in the ledger. Duplicate of an existing BACKLOG item → owner backlog,
   noted "already in BACKLOG as <title>".
3. Release rule: `now` → release this run; cheap (backlog filing, a Sonnet job) → this run; needs Opus or a big job →
   held while an unexpired budget-low remark stands, released at the reset run; at the reset run release `first`, `second`, …
   in his order, then by priority; someday/thought-only → backlog, no message.
4. Release: append to the owner's file with the id; backlog-owned items are appended to docs/coordinator/INBOX.md on
   `claude/second-account-batch` in the existing format with `· from #<id>`, where the existing filer files them.
   **send_message to Tureck only when a released item needs Opus or the owner** (priority `later`, one line:
   "Digest: N items, M need you, see docs/assistant/DIGEST-tureck.md on claude/assistant-inbox"). Tureck's id is in IDS.md;
   if that session is archived, skip and flag in STATE.
5. Rewrite STATE.md; commit ledger + files; push (retry). Push notification to the owner (the task's own setting) only when
   something needs him or reconcile failed.
Never builds, never starts workers, never decides for him: Opus work is only ever queued for the coordinator to propose
with its cost.

## Tier 2: the coordinators (Opus), two small additions
- Tureck: on a digest message, read DIGEST-tureck.md, handle all items in one turn, append `<id> taken` to ACK-tureck.md.
  Tureck's own notes still go to INBOX.md as before; never re-capture a digest item.
- Main account: its coordinator's start runs `git fetch origin claude/assistant-inbox && git show
  FETCH_HEAD:docs/assistant/OUTBOX-main.md | tail -40`, acks in ACK-main.md on the bus.

## Schedules (this account; `CRON_TZ=Europe/Madrid`)
- DAILY SWEEP: 07:13 every day except Sunday (before his day; outside the 06-09 Pacific rush).
- WEEKLY RESET: Sunday 09:43 and again Sunday 13:43 (idempotent: releases only rows not yet released). Moved to reset+15 min
  and +3 h when he gives the hour.
- POKE: no schedule; fired by capture.sh `--now` (rate-limited) or by him ("sort it now").
- Health: STATE.md shows each task's last_run; not SUCCEEDED → first line of STATE.

## Optional, zero-token capture (later, only if he wants it)
An iPhone Shortcut ("Tell Kellner") that writes `inbox/<id>.md` to the bus through the GitHub API with a fine-grained token
(this repo, contents: write only). Instructions in README; nothing built until he says so.

## Tests (results in docs/assistant/TESTS.md, before calling it done)
1. Burst: 5 thoughts in one turn → 5 files, 5 ids. 2. Race: captures from two clones at once → reconcile 0 lost 0 dup.
3. Push failure → spill branch, then sweep. 4. Reset order released exactly once on two reset fires (simulated).
5. Budget expiry honoured. 6. Replay: 30 scripted thoughts with a pre-written answer key → reconcile 100%.
7. Live: fire_trigger once into the dispatcher with one seeded capture → STATE.md updated, last_run SUCCEEDED.
8. Cost: get_session usage of a Kellner session after N captures and of one empty dispatcher run, recorded in README.

## Files
add: tools/assistant/{capture.sh, reconcile.mjs, replay-test.sh}, docs/assistant/{README.md, KELLNER.md, DISPATCHER.md,
IDS.md, TESTS.md}, .claude/commands/{kellner.md, dispatch.md}; on the bus: inbox/, LEDGER.tsv, BUDGET.md, STATE.md,
DIGEST-tureck.md, OUTBOX-main.md, ELSEWHERE.md, ACK-*.md.
change: `.claude/commands/idea.md` (capture.sh), CONCIERGE.md (superseded by KELLNER.md), DELEGATION.md (two rows),
COORDINATOR.md (digest + ack rule), SESSIONS.md (Kellner, Dispatcher), CLAUDE.md (one line).
