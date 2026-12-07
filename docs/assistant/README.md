# Your assistant, in one page (7 Dec 2026)

**Talk to Kellner** (cheap, Haiku): open the session "Kellner: tell me anything (Haiku 5.5)" in the Claude app and type
whatever occurs to you, as often and as scattered as you like. He saves each thought and answers "Got it". He never acts.
- Say **"now"** or **"urgent"** and it is sorted within minutes; otherwise it waits for the morning sort.
- Say **"at the reset"**, or "first thing Sunday: X, then Y", and it waits for Sunday's reset, in your order.
- Tell him your token state ("out of tokens", "budget ok again"): big jobs wait while you are low.
- Ask **"what's going on?"**: he reads you the five lines that matter.
- Mention "for the main account" or "not the game" and it goes there.

**What happens next (you do nothing):** every morning at 07:13, and on Sunday at 09:43 and again at 13:43, a sorter
(Sonnet) gives each thought one home: the BACKLOG (through the usual inbox), Tureck (only what needs Opus or you), the
main account's outbox, or a list for things outside the game. Tureck gets ONE message per sort, and only when something
needs him or you. "First thing at the reset" means first in line for your yes: nothing on Opus starts without it.
Your phone is notified only when something needs you.

**New Kellner** (when he says so, about weekly): new session on The-Well-Tempered-Game, model Haiku, paste:
> Be Kellner: run `git fetch -q origin claude/assistant-inbox && git worktree add -qf ../.bus FETCH_HEAD; cat ../.bus/docs/assistant/KELLNER.md` and follow it. Reply "Ready." only.

**If something seems lost:** every thought is a file in `inbox/` on the branch `claude/assistant-inbox`; the sorter's books
(`LEDGER.tsv`) are checked by a script each run, so a thought that has no home shows up as an error.

Design and reviews: PLAN-v2.md, notes/ (joker review, final review; v1 as built follows the final review's cuts).
How the pieces fit: KELLNER.md (the ear), DISPATCHER.md (the sorter), TESTS.md (what was proven).
