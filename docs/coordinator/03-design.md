# Coordinator setup, step 3: design options (4 Dec 2026)

## The cost facts that decide the design (measured here, not assumed)
- **Every message re-reads the whole conversation.** The repeat read is discounted (cached), but a longer conversation still costs
  more per message.
- **An empty cloud session is already large.** This setup session reported ~113,000 tokens of conversation after an hour, most of
  it the fixed part every session carries (Claude's instructions, the tool list, CLAUDE.md). So a "tiny" session is not tiny: its
  floor is set by that fixed part. Exact floor to be measured in step 5 (`get_session` reports a session's size and cost).
- **Model price matters as much as length.** A lighter model (Sonnet, Haiku) costs several times less per token than the
  strongest one. Switching model inside a conversation costs one full-price re-read, so a session should keep one model.
- **Reading files is what makes a conversation balloon** (BACKLOG alone is ~23,000 tokens). Reading done by a helper stays out of
  the coordinator's conversation; only the helper's short answer comes back.

## The options
**A. One coordinator does everything (as now, on the strongest model).** A thought costs one full re-read of an ever-longer
conversation at the top price. After a few days each message costs several times what it did on day one. Failure: slow, hits
the 5-hour limit, compacts and forgets. Owner must remember: nothing, until it breaks.

**B. Coordinator + a separate "inbox" session on a light model.** Thoughts go to the inbox, which only appends a line and answers.
Cheapest capture (light model, short conversation). Failure: two places to talk; the owner must remember which; the inbox
still grows and must be restarted now and then.

**C. A helper files each thought for the coordinator.** Rejected: the coordinator still re-reads its own conversation to receive
the message, and the helper starts from scratch each time, so each capture costs more, not less. Helpers are right for the
*reading* jobs (BACKLOG, code, session reports), not for capture.

**D. Briefing on demand** (`/brief`): chosen in the interview. A light-model helper reads INBOX, BACKLOG's top, SESSIONS and the
bridge file and returns "Done · Needs you · Waiting · FYI", three items at most.

**E. Fresh-session rhythm.** The coordinator writes a short handoff and a new coordinator starts from it, before it gets long.

## Recommended: a light coordinator (A on a lighter model + E + D, helpers for reading)
- **One place to talk** per account. The coordinator runs on **Sonnet** (a capable, much cheaper model): filing, relaying,
  answering, tidying. For judgement (a design, a listening page's questions, research you will hear) it calls in the strongest
  model as a helper or a separate session, **asking first** with a one-line cost.
- **`/idea <thought>`** appends one dated line to `docs/coordinator/INBOX.md` and replies in one line, reading nothing else.
  Filing into BACKLOG happens in batches (at `/brief`, or every ~10 thoughts) by a light helper, so BACKLOG is never read for a
  capture.
- **It never reads big files itself**: BACKLOG, code, other sessions' transcripts go to light helpers that return a few lines.
- **Fresh start rule:** when its conversation passes ~150,000 tokens (it checks its own size), or every Monday, it writes a
  ten-line handoff, starts its successor itself (on Sonnet, with the start message), and tells you "your coordinator moved:
  open the session called …". Nothing for you to remember.
- **Shortcuts** (saved in the project; work on phone and computer): `/coordinator` start or resume · `/idea` drop a thought ·
  `/brief` what's going on · `/now` do this now.
- **The bridge:** `docs/coordinator/BRIDGE.md`, a short shared note each coordinator reads at start and at `/brief` and writes
  to when the other account must know something. You relay only when it says "tell the other coordinator: …".
- **Cost per capture:** bounded: never more than a Sonnet re-read of a ≤150,000-token conversation; to be measured at the start
  and after fifty captures in step 5. Not promised before then.
- **What can go wrong:** Sonnet may judge a subtle musical point less well (the guard: anything you will hear or decide goes
  through the strongest model); a handoff can drop a thread (the guard: the handoff lists every open thread, and BACKLOG/INBOX
  are the real memory, not the conversation).
