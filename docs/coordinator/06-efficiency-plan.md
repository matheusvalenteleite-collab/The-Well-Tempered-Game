# Token efficiency: the audit and the plan (4 Dec 2026)

Sources: measurements in this session (`get_session` usage of test sessions; a local `claude -p /context`), the file audit
(`notes/token-audit-files.md`), the current Claude Code docs (code.claude.com: costs, mcp, skills, settings, cloud-environments,
sub-agents), and docs/audits/CODE-AUDIT-PHASE1.md.

## How tokens are really spent (the model to keep in mind)
Every step a session takes (each tool call, each reply) re-sends the whole conversation so far. The repeat is discounted
(cached) but still paid. So **cost ≈ conversation length × number of steps × model price**. Three levers, in order of size:
1. **Length**: a step in a 400,000-token conversation costs about eight times a step in a 50,000-token one.
2. **Model**: the strongest model costs several times Sonnet, which costs several times Haiku.
3. **Steps and bulk**: every tool call is a full re-read; every big output (a test log, a grep that hits a data file) is
   added to the conversation for good.

## Measured
- **Empty cloud session: ~52,000 tokens** (Sonnet and Haiku alike), not 88,000 (the test coordinator's 88,000 included its
  own reading). Of that, ~27,000 is Claude Code itself in this project (its instructions and core tools ~15,000, the list of
  deferred tools ~15,000 names, CLAUDE.md ~5,100, skills' descriptions ~5,700); the rest is the cloud's own tools and
  connectors. The first ~36,000 tokens are shared and cached across sessions, so a session's start is cheap
  (Sonnet ≈ 7 cents, Haiku ≈ half a cent).
- **Mail, calendar and Drive** are "deferred": only their tool names (~50 names, ~1,500 tokens) and short instructions load.
  Cutting them is worth doing (they are never needed here) but is a small saving.
- **A coordinator thought: ~5 cents** on Sonnet near 100,000 tokens (05-test.md).
- **This setup session** (strongest model, ~150,000 tokens): each step costs several times a coordinator thought.

## Where the waste is (ranked)
1. **Long sessions on the strongest model.** Auto-compaction set near 400,000 means sessions run to 300,000-400,000 tokens
   before anything happens; every step there is expensive, and the compacted summary then loses decisions. SESSIONS.md
   records the result: six strongest-model sessions emptied a 5-hour allowance in 40 minutes; sessions ran to 760,000.
2. **Strongest model by default** for every session and for every helper a session starts (helpers inherit it).
3. **Bulk landing in conversations:** test runs print a line per test (405 test files); `drum-peak-data.ts` (331 KB on 12
   lines) and the other data giants are hit by stray searches (one hit can add ~90,000 tokens at once); decision rows up to
   11,000 characters each.
4. **Big documents read routinely:** BACKLOG 26,000 tokens ("read it before starting"), half of it done or October-era;
   INSTRUMENT-PROJECT 19,600 (8,800 of it old handoffs); CLAUDE.md 5,100 on every session (42% history).
5. **Fixed start:** unused skills' descriptions (~4,500: Word, PowerPoint, Excel, PDF, Google files, browsers, …) and
   connectors (~2,000).
6. **Steps:** sessions polling others, re-checking their own writes, five steps where one does.

## The plan
**A. Now, by me (approved or routine tidying; documentation and configuration only):**
1. CLAUDE.md trimmed to ~2,000 tokens: the release history → `docs/RELEASES.md`; the decision-number blocks →
   `docs/decisions/BLOCKS.md` (CLAUDE.md keeps one rule); add: "read only BACKLOG's top section", "pipe test output through
   `tail -30`", "grep decision rows with `| cut -c1-400`", "one task per session; hand off before 150,000 tokens".
2. `.rgignore` excluding the data giants from searches (they can still be opened on purpose).
3. BACKLOG: done and October-era sections → `docs/BACKLOG-ARCHIVE.md` (about half); INSTRUMENT-PROJECT's old handoffs →
   `docs/instrument/` (one file per topic).
4. `.claude/settings.json` (applies to every session in both accounts): mail, calendar and Drive tools denied; unused skills
   switched off. Measured before and after with an empty session; undone if it saves nothing.
**B. A Sonnet worker:** a quiet test reporter (only failures and a total), checked with the full test tier.
**C. Settings for this account's cloud environment (you approve a prompt that shows the exact change):**
`CLAUDE_CODE_AUTO_COMPACT_WINDOW=200000` (compact at 200,000, not ~400,000), `CLAUDE_CODE_SUBAGENT_MODEL=sonnet` (helpers on
Sonnet unless told otherwise). New sessions stay on the model you pick; the coordinator picks Sonnet for routine work.
**D. Habits (in the coordinator's brief and CLAUDE.md):** one task per session; workers return five lines and write findings
to files; nobody polls; the strongest model only for design and anything you will hear.

## Corrections to the owner's picture
- The start of a session is not the main drain (it is shared and cached); **long conversations on the strongest model are.**
- Auto-compaction near 400,000 works against saving: it lets sessions grow expensive, then forgets details. Fresh sessions
  with a written handoff are cheaper and remember better.
- "One coordinator that has everything under control" is right, provided control comes from **files the workers keep**
  (BACKLOG's top, SESSIONS, five-line reports), not from the coordinator reading everything.

## Results (4 Dec, after A4)
- `.claude/settings.json` (mail, calendar, Drive, Docs tools denied; unused skills off): an empty cloud session fell from
  **53,168 to 45,836 tokens** (−14%); locally the skills' descriptions fell from 5,700 to 1,300 tokens.
- **Auto-compaction is far later than thought:** cloud sessions report a 1,000,000-token window and compact only at
  **784,000**. `CLAUDE_CODE_AUTO_COMPACT_WINDOW` is reserved: neither a session nor the project file can set it. The owner
  sets it: the cloud environment menu in a session's title bar → Edit → Environment variables →
  `CLAUDE_CODE_AUTO_COMPACT_WINDOW=200000`. Until then the 150,000-token fresh-start habit is the only brake.
- **Set on 4 Dec:** the owner added it under Environment variables; a new session now reports a 200,000-token window.
