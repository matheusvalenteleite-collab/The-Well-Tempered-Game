# Joker review of docs/assistant/PLAN.md (draft v1, 7 Dec 2026)

Reviewer: fresh Opus read, read-only. Repo facts checked: `.claude/settings.json` denies `mcp__Gmail`, `mcp__Google_Drive`,
`mcp__Claude_Docs`; the remote's default branch (`origin/HEAD`) is `claude/fux-gradus-two-voice-dataset-ouu87h`, not
either branch the plan uses; `/idea` pushes to `claude/wtc-touchscreen-game-pzwxs4`, Concierge to `claude/second-account-batch`;
the filer mutates INBOX lines in place (appends ` · filed`). `create_trigger` takes no `source_url`/branch.

## The joker's four questions

1. **What a professional would do that the plan doesn't.** Separate *capture* from *clarify* (GTD): capture must be
   zero-judgment and near-zero-cost; all classification happens later in batch, with context. Treat the inbox as an
   **immutable event log** (one file or line per event, never edited; state lives in a separate derived ledger), use
   **idempotency keys** and the **transactional-outbox-with-ack** pattern for every hand-off, and close the loop with a
   **reconciliation invariant** ("every captured id has exactly one terminal state") checked by a script, not by a model.
   Measure cost per capture from real sessions before choosing the surface.
2. **Rawest material.** (a) The owner's real traffic: the 50 INBOX lines plus `list_events` of Tureck/Concierge/coordinator
   sessions, to get the actual distribution (burst size, share of "now", non-game share, main-account share, how often he
   says "at reset"). (b) `get_session` usage of a Haiku test session after 1, 10, 30 captures (tokens per capture, not
   estimates). (c) `read_documentation` pages on scheduled tasks/sessions (what checkout a fired session gets, what happens
   when the quota is exhausted at fire time).
3. **Methods/tools.** One-file-per-capture (Maildir style) on a dedicated capture branch; a deterministic `tools/assistant/
   reconcile.mjs` (ids in vs. ids in ledger); `create_trigger` with `CRON_TZ=Europe/Madrid` and `notifications:{push:true}`;
   `fire_trigger` for "sort it now"; `list_triggers` `last_run` as the health check; an iOS Shortcut as a zero-token fallback.
4. **External proof.** A replay harness: a scripted set of ~30 synthetic thoughts (bursts, "now", "at the reset do X then
   Y", non-game, main-account, budget remark), pushed concurrently with filer and `/idea` traffic, then the reconcile script
   must report 0 lost, 0 duplicated, 0 misrouted against an answer key written in advance; token cost read from `get_session`.

## Ranked changes (max 10)

### 1. Scheduled sessions may start with no repo, or the wrong branch (lost everything, silently)
Why: `create_trigger` has no source_url/revision; a fresh fired session inherits the environment, and DELEGATION.md already
records a worker that "started with no files". If it does get a checkout, it is likely the default branch
(`claude/fux-gradus-…`), where no INBOX/QUEUE of the assistant lives. The dispatcher would "find nothing" and exit, every day.
Fix: the dispatcher prompt's first step is an explicit `git clone`/`git fetch` of the exact capture and home branches (one
Bash call), failing loudly if absent. Acceptance: `fire_trigger` once before relying on it and check `last_run` + a pushed
`STATE.md` timestamp. Alternative: bind the trigger to a dedicated persistent dispatcher session (mode 2) that already has
the checkout, and start that session fresh weekly.

### 2. INBOX in-place status edits + `merge=union` = duplicates (items re-filed)
Why: union merge only helps pure appends. The filer rewrites line X to "X · filed" while a capture appends Y after it on
another branch; the hunks are adjacent, git calls it a conflict, union keeps both "X" and "X · filed", and X is unprocessed
again → filed twice. Also: `#HHMM` ids collide in an ADHD burst (5 messages in 2 minutes); GitHub's web merge ignores
custom merge drivers.
Fix: make captures immutable. One file per thought: `inbox/2026-12-07T031204Z-<4 random>.md` (id = filename), on ONE
dedicated branch (e.g. `assistant/inbox`) that nobody builds on. Statuses never edit the capture; they live in
`docs/assistant/LEDGER.tsv` (`id<TAB>state<TAB>target<TAB>ref`) written only by the dispatcher (single writer). Pushes then
can only race on the ref (retry fetch+rebase, trivially clean). Keep the old INBOX.md read-only for history; `/idea` and
Kellner both write inbox files to the same branch. Drop `.gitattributes` union.

### 3. Kellner must not classify; capture verbatim, clarify in batch
Why: Haiku, with no reads, guessing area/priority/WHEN/target is where mis-routing starts, and the guess is then treated as
fact downstream. It also costs output tokens on every message. The owner's "unconnected thoughts at close times" are exactly
the case where context matters.
Fix: Kellner writes his words verbatim + timestamp + only tags he *said* ("now", "at reset", "for main", "not game",
"first/second"). The dispatcher (Sonnet, with BACKLOG top and decisions grep) does area/priority/target. Kellner's reply is a
fixed template ("Got it (#id)."), not a paraphrase. Fewer tokens, fewer errors.

### 4. Kellner on a Claude Code cloud session is not the cheapest or most robust capture surface; add a zero-token path
Why: per message = 2 model steps (Bash + reply), each re-reading ~46k start + the growing chat; plus a git push of 5-15 s.
On Haiku that is cents per day, acceptable, but the real costs are (a) friction on the iPhone (finding the right session,
waiting for the push), (b) a burst of 5 messages arriving while a turn runs: queued messages get folded into one turn and
Haiku may answer instead of capture, or capture one of three. Compared: a claude.ai chat/Project has no tool overhead but
nothing can read it later (dead end); Gmail-to-self is zero-token but Gmail is denied in `.claude/settings.json` and would
need the connector stored on the trigger; an artifact page with a database is zero-token capture, readable by `db_query`,
but whether a fired session gets the artifacts tools is unverified.
Fix: keep Kellner for when he wants to *talk*, but make it batch-safe: one Bash call captures *all* queued messages of the
turn (one file each), reply "Got 3 (#a #b #c)". Add a zero-token fallback for the 03:00 one-liner: an iOS Shortcut
(share sheet / Siri "Tell Kellner") that commits a file to `assistant/inbox` via the GitHub API (fine-grained token on the
phone, repo-scoped, contents:write only), swept by the same dispatcher. Decide by measuring (raw material b), not by guess.

### 5. Cross-account hand-off has no branch and no ack (main account never sees it)
Why: `OUTBOX-main.md` lives on `claude/second-account-batch`; the main coordinator works from the dev branch and reads "at
start" only. A long-running main coordinator never re-reads; an unmerged branch is never seen. No ack → no one knows.
Fix: the main coordinator's start instruction reads it by explicit ref (`git fetch origin assistant/inbox && git show
FETCH_HEAD:docs/assistant/OUTBOX-main.md`), and acknowledges by writing `id taken` lines to its own `ACK-main` file on that
branch. The dispatcher re-flags unacked items older than 3 days in STATE.md and in the push notification. Ditto for Tureck.

### 6. The budget gate relies on stale self-reports and can hold items forever
Why: no tool reads the meter; "budget low" said on Monday stays true until someone unsays it. Weekly reset times differ per
account and may not be fixed clock times. Also the dispatcher spends the same account's quota: a reset-run that fires a
minute early, or into an exhausted window, fails, and nothing retries.
Fix: every budget remark carries an automatic expiry (5-hour remark → +5 h; weekly remark → next known weekly reset; default
24 h); the dispatcher ignores expired remarks. The reset run is idempotent and retried: fire at reset+15 min and again at
reset+3 h; each run releases only ledger rows not yet `released`. Cron with `CRON_TZ=Europe/Madrid` (DST). Health check:
`list_triggers` `last_run` not SUCCEEDED → shown in STATE.md / next Kellner "what's going on".

### 7. "Now" pokes from Kellner wake Opus per thought; the digest can wake a huge, dead session
Why: ADHD bursts of "now" = several send_messages, each a full Opus turn on Tureck's long conversation (100k+); if Tureck's
session is archived, send_message may resurrect a very large context. The dispatcher's daily send_message also wakes Opus
even when nothing needs a decision.
Fix: Kellner never send_messages; for "now" it `fire_trigger`s the poke-only dispatcher (Sonnet, fresh, cheap), at most once
per 10 minutes (a timestamp file check inside capture.sh). The dispatcher writes `DIGEST-tureck.md` always, and
send_messages Tureck (priority `later`, one line: "digest ready, N need you") only when an item needs Opus or a decision.
Resolve Tureck by a fixed session id stored in a file, and skip (flag in STATE) if that session is archived.

### 8. Burst-merging will merge thoughts he says are unconnected
Why: "consecutive fragments on one matter become one item" is a judgment call on a corpus he describes as unconnected and
close in time; a wrong merge hides one thought inside another (effectively lost).
Fix: merge only on explicit continuation markers ("also", "and", "I mean", "correction:", same quoted subject) within 5 min;
otherwise separate. Never delete sources; the ledger maps each source id → item id, so every source still reconciles.

### 9. The spill file dies with the container
Why: a cloud container is ephemeral; "keeps the line in a local spill file" is a loss path.
Fix: on push failure after retries, push the capture to a unique branch `assistant/spill/<id>` (cannot conflict); if even
that fails, Kellner's reply starts "NOT SAVED, please resend:" followed by the text. The dispatcher sweeps spill branches.

### 10. Double ownership of one item (filed by filer AND sent to Tureck AND in BACKLOG again by Tureck)
Why: the plan routes the same item through filer → BACKLOG and digest → Tureck; Tureck's own habit is "one line into INBOX"
→ the item comes back round and is filed again.
Fix: one owner per item in the ledger (target = backlog | tureck | main | elsewhere | reset-queue). Digest lines carry the
ledger id and "already in BACKLOG as <title>"; coordinators mark done by id, never re-capture.

Open question 2 answered: yes, use the scheduled task's own `notifications: {push: true}` (only fresh-session-per-fire
tasks take it); push only when something needs him or the reconcile check fails.

## Minimal acceptance tests (run before calling it done; results in a file, not in chat)
1. **Burst:** 5 Kellner messages within 2 minutes (one sent mid-turn) → 5 inbox files, 5 distinct ids, reply lists all 5.
2. **Race:** a capture, an `/idea`, and a filer run pushed within the same minute from three sessions → reconcile: 0 lost,
   0 duplicated.
3. **Fired-session checkout:** `fire_trigger` on the dispatcher with a seeded capture → STATE.md updated on the home branch,
   `last_run` SUCCEEDED, ledger row present.
4. **Reset order:** mark budget low + "at reset: 1. X 2. Y", fire the reset task → X then Y released in that order, exactly
   once; fire it again → nothing released twice.
5. **Expiry:** a budget-low remark older than its expiry is ignored by the next sweep.
6. **Cross-account:** a "for main" capture → visible to a fresh main-account session by the documented one-liner; its ACK
   clears the item; an un-ACKed item is flagged after 3 days.
7. **Push failure:** block the network on push → capture lands on `assistant/spill/<id>` or the reply says NOT SAVED.
8. **No Opus waste:** a day with only backlog-type captures produces zero send_messages to Tureck.
9. **Cost:** `get_session` usage of Kellner after 30 captures, and of one empty dispatcher run, recorded in
   docs/assistant/README.md; the plan's "cheap" claims stand only if they match.
10. **Replay key:** the 30-thought synthetic script with a pre-written answer key (target, release time) → reconcile reports
    100% match; any miss is a bug, not a judgment call.
