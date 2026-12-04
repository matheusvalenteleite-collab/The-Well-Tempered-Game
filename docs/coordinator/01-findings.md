# Coordinator setup, step 1: findings (4 Dec 2026)

Written by the coordinator-setup session (prompt: docs/prompts/3-COORDINATOR-SETUP.md). No changes made yet.

## What exists
- **Two Claude accounts.** The sessions in docs/SESSIONS.md with ids `session_01G74UP…` belong to the main account; the
  `session_01BWv9X…` ids (POP CHOIR, this setup session) to the second ("the other account"). A session can list, create and
  message only sessions of **its own account**. From here, `get_session` on Coordinator 2 (session_01G74UPBET4xbNjRoGZ89ijU)
  answers "not found".
- **Coordinator 2** (main account) runs from docs/COORDINATOR-HANDOFF.md (2 Dec). Its handoff says all main-account work is
  paused for tokens.
- **No project tooling for Claude yet:** no `.claude/` folder in the repository (no slash commands, skills, subagents or hooks).
  No scheduled tasks on this account.
- **CLAUDE.md** is about 12,500 characters (≈3,100 tokens) and is loaded into every session. Its "Released and pending" history
  alone is ≈1,300 tokens (40%) and is stale (it says "as of 24 Nov"; live is now WTC 3.78).
- **BACKLOG.md** is 91 KB (≈23,000 tokens): too big for anyone to read whole on a routine capture.
- **The repository is public** (`private: false`): anything committed is world-readable.
- **Context limit** of this session: 400,000 tokens (auto-compaction near there, as the owner set).

## Tools a coordinator really has (checked in this session)
- Remote sessions: `create_session` (with a chosen `model`, e.g. Sonnet or Haiku, and effort), `send_message`, `list_sessions`,
  `get_session`, `list_events`, `archive_session`, `interrupt_session`. Same account only.
- Scheduled tasks: `create_trigger` (a recurring or one-off message into this session, another session, or a fresh session each
  time), `send_later`.
- Subagents (the `Agent` tool) with a chosen `model`; only their final report enters the caller's context.
- Artifacts (private pages, e.g. the waiting page) and the `gh` API for merges.

## Claude Code features, checked against the current docs (code.claude.com, 4 Dec 2026)
- **Repository `.claude/` works in cloud sessions:** slash commands, skills, subagents and hooks committed there load in every
  cloud session (anything in `~/.claude/` is lost with the container). Skills and subagents can name a cheaper `model:`; a skill
  can run as a separate helper (`context: fork`) so its reading stays out of the main conversation.
- **Model switching:** `/model sonnet` works in a running cloud session; each switch costs one full-price turn (the cache is per
  model). A scheduled task can start a fresh session on a chosen model.
- **Memory:** only files in the repository (and artifacts) persist across cloud sessions. CLAUDE.md is loaded whole into every
  session; a CLAUDE.md inside a subfolder loads only when files there are touched (a cheap way to keep coordinator-only notes
  out of other sessions).
- **Caching:** the steady parts (instructions, CLAUDE.md, earlier conversation) are re-read at a reduced rate for an hour; a long
  conversation still costs more per message. How the 5-hour and weekly limits weigh cached tokens is not documented.
- **Compaction:** `/compact` and `/clear` work in cloud sessions; compaction happens automatically near the limit.
- **Scheduled tasks** (research preview) can open a fresh session on a schedule with a chosen model: usable for a briefing.

## What cannot be done (and why)
- **One coordinator for both accounts.** Sessions cannot see or message the other account's sessions. The owner (or a file in
  the repository both read) is the only bridge.
- **Truly free capture inside one long conversation.** Every message a session answers re-sends its whole conversation so far;
  caching makes the repeat cheaper but not free. Cheapness comes from keeping the capturing conversation short, not from the
  model alone.
- **Memory outside the repository.** Cloud containers are thrown away; what lasts is the repository, artifacts, and session
  transcripts. A private place for personal notes needs something not public (see Privacy).

## Unknown
- The exact token price of a capture: to be measured in step 5, not promised.
