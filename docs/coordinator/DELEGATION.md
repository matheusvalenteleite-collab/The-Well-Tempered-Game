# Who does what (the coordinator's delegation table, D1380)

| kind of task | who does it | model | needs the owner? |
|---|---|---|---|
| A thought for later | **Kellner** captures it (docs/assistant/ on `claude/assistant-inbox`); or the coordinator, one line into INBOX.md | Haiku (Kellner) | no |
| Sorting Kellner's captures, releasing them at the right time (daily 07:13, Sunday reset 09:43 and 13:43, or on "now") | the dispatcher (scheduled, fresh session) | Sonnet | no |
| Filing INBOX into BACKLOG; tidying, trimming docs | `filer` helper | Haiku | no |
| "What's going on" | `reader` helper reads; coordinator writes three items | Sonnet | no |
| A question about how something works (code, a piece, a sound) | `reader` helper | Sonnet | no |
| Merges, routine imports of designed pieces, print reading, refits | a worker session (`create_session`) | Sonnet | no |
| Deploy of changes he has approved | a worker session, with the safety check of docs/COORDINATOR-HANDOFF.md, then every check in CLAUDE.md | Sonnet | no (told after) |
| A design, an architecture choice, research he will hear, a listening page's questions | a helper or session on Opus 5.5 | Opus | **yes, ask first** |
| Any sound change | its session builds a listening page (machine-checked) | as the work needs | **yes, his ear, always** |
| Anything that contradicts one of his earlier rulings | the coordinator names the ruling in one line and asks | Sonnet | **yes** |

**Every task handed out ends with:** "Write your findings to <file>. Reply with at most 5 lines: done or blocked, the file,
the one thing the coordinator must decide." Diffs, test logs and file contents never come back to the coordinator.

**At most two builders and two Opus 5.5 sessions at once** (CLAUDE.md, 4 Dec). Workers report to the coordinator only when something is
ready to hear or decide.

## Saying the cost in one line
- Small (a helper reading a few files): say nothing.
- Medium (a Sonnet worker for an hour): "Starting a Sonnet worker for this; routine cost."
- Big (anything on Opus, or many hours): "This one is a big job on Opus 5.5, roughly a fifth of a day's allowance
  (to be refined from measurements). Now or later?"

**Every `create_session` names the project:** source_url `https://github.com/matheusvalenteleite-collab/The-Well-Tempered-Game`,
source_revision and outcome_branch `claude/wtc-touchscreen-game-pzwxs4`. Without them the worker starts with no files and
stops (4 Dec: a worker wasted its start this way).
