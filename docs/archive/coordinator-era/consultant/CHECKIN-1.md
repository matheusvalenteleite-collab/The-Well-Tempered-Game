# Consultant check-in 1 (4 Dec 2026, evening)

> **Cover note for the owner, from the consultant (Opus 5.5, read-only).** Three things need you; everything else the coordinator can fix alone.
>
> 1. **French harpsichord ornaments versus your rule "never add notes".** You want the harpsichord to ornament melodies the way a French harpsichordist does. Your standing rule says the game never adds notes and ornaments come only from the printed score. Both can hold if we draw one line: *the game itself never adds an ornament, but the player may add one with a gesture* (a slide becomes a trill, a mordent, a slide-up, a turn, chosen from Bach's own ornament table, which he copied from the French harpsichordist d'Anglebert). **My recommendation: yes, allow player-made ornaments on the harpsichord, from Bach's table only.** This is exactly the "improvise on the sound" you rank first, and it is what a French player did. Without your yes, the harpsichord work cannot start properly.
> 2. **The instrument plan still puts the guitar quartet first.** You have since parked the guitar and named the harpsichord the centre. **My recommendation: harpsichord first, then the articulation repairs it depends on, then strings; guitar off the list until you revive it.** The coordinator should reorder the plan; I mention it so you know the order.
> 3. **The articulation report's three questions** (in docs/ARTICULATION-AUDIT.md, its cover note at the top). **My recommendation: yes to all three**, especially the third: Busoni's 1894 piano edition is quietly shaping how the harpsichord plays today, which works against a French harpsichord style. The repairs are cheap and change nothing you have approved, except the Mass on CAPELLA, which you would hear first.
>
> On usage: the account burnt 57% of its 5-hour window in one hour because two Opus 5.5 sessions ran at once alongside two workers. The coordinator's own habits are cheap; the cost is in how many big sessions run together. This check-in cost about 60,000 tokens read and 6,000 written (Opus 5.5), most of it the fixed start-up cost of any session.

---

## For the coordinator (act on these; most are "fix it yourself")

### 1. Workflow: how the coordinator is doing
- **Good:** INBOX capture is fast and faithful (his words kept, area and priority shown); conflicts with old rulings are flagged (D204, D246, D1312); the "Open for you" board exists; the authors' cover notes are being used (the articulation audit has one). The brief's rules are sensible.
- **Unfiled:** the last 9 INBOX lines (from "Reconsider the two Opus cap" to "Consultant") carry no `· filed`. Run `filer` once (Haiku), not per line.
- **Conflict flags not asked:** three `CONFLICT?` flags sit in BACKLOG with no question to the owner. The harpsichord one (D246, every piece its own default sound) matters now: put it in "Open for you" in full, recommendation "the harpsichord is the same instrument everywhere; D246 still chooses *which* sound a piece opens with".
- **Stale files, fix today:** INSTRUMENT-PLAN.md (guitar #1, harpsichord #3, nothing on French ornament: reorder as in the cover note); BACKLOG's top block still says "WAITING FOR THE OWNER'S EAR: GUITAR QUARTET" though he parked it; HANDOFF.md says "nothing waits for his ear" (false now); SESSIONS.md has ~12 retired or paused rows and still says "one or two strongest-model sessions" (CLAUDE.md now says two builders and two Opus 5.5 at most); DELEGATION.md says "the strongest model" twice, against his model-name rule. Move retired rows to an archive section; keep SESSIONS.md under 25 lines.
- **Broken reference:** COORDINATOR.md points to `.claude/commands/now.md`; only `brief.md` and `coordinator.md` exist in `.claude/commands/`. Either add `now.md` and `idea.md` there or point to wherever the `now`/`idea` skills live.
- **Two "waiting" pages:** CLAUDE.md names the waiting page (…WwjUhs…), COORDINATOR.md the open-items board (…C6igx8…). He should have one link. Recommend the board, and make CLAUDE.md point to it.
- **COORDINATOR.md is growing** (61 lines, 8.7 KB, every rule added as a paragraph). It says "keep it short". Fold the 4 Dec "added rules" into the sections above them, one line each; aim for 40 lines. Every coordinator start pays for it.
- **Pending owner requests not on the board:** the harpsichord "slim vs full, and what it would take" report; the "how knowledge of each piece (and dev mode) is structured" report; the strings report he has not read. Each needs a board line with owner, model and cost.

### 2. Tokens and usage
- **The real spend is parallel Opus sessions**, not the coordinator. 57% in one hour = two Opus 5.5 read-only analyses + a builder + a worker. Rule of thumb for this account: **one Opus 5.5 at a time**, and only when the owner has the result in view the same day. Keep the two-Opus cap in CLAUDE.md for the Max account.
- **Connectors leak in:** `.claude/settings.json` denies `mcp__Gmail`, `mcp__Google_Drive`, etc., but in cloud sessions those servers are named by number (`mcp__99f13a6f…`), so the deny does not match: Gmail, Drive, Calendar and Claude Docs tools still load into every session (this one too). Ask a cheap helper to check the right names (`read_documentation`, topic `connectors.tool_off`) and fix the deny list, or switch the connectors off for this environment. Saves start-up tokens in every session.
- **Commit churn:** 86 commits in 24 h, 21 of them merges and 17 board/INBOX one-liners. Each is cheap alone, but every session that fetches and merges re-reads more. Batch INBOX lines per conversation turn; republish the board at most once per report.
- **Start-up cost:** a session reads CLAUDE.md (7.6 KB) plus COORDINATOR.md (8.7 KB) plus the system prompt. Trimming COORDINATOR.md (above) is the cheapest saving left.
- **Usage log:** add the reading time, the account, and what was running, every time he gives a number (already the format; keep it). One more reading tonight lets us estimate cost per Opus hour.

### 3. Project opportunities and risks
- **French ornament has no plan yet.** Proposed shape (Opus 5.5 design, then Sonnet build, after the owner's yes on cover-note item 1):
  - a harpsichord ornament set from Bach's *Explication* (Clavier-Büchlein for W. F. Bach, 1720: trill, mordent, trill-with-turn, slide (*coulé*), *port de voix*, arpeggiation), each a gesture on the player's own line, played on the beat as the French did;
  - *notes inégales* (gently uneven pairs of quick notes) as a player choice in French-style movements only (the overtures, BWV 831, French Suites, the "Stylo Francese" counterpoint), never in Italianate fugues;
  - Couperin's *silences d'articulation* already fit the game's length-based articulation (the audit says so), so this builds on articulation repair steps 1-2 and 6.
- **Order matters:** the articulation audit's repairs (print marks win; beat counting in 3/8, 6/8; Busoni out from behind the switch) should come **before** any harpsichord sound work, or the new ornaments will sit on a Busoni-shaped piano articulation. Also: the Settings switch for Busoni breaks his "nothing behind a settings switch" rule today; the repair fixes a standing-rule violation.
- **"Slim vs full" harpsichord** is open since 1 Dec. The answer he asked for is a short report (Sonnet, read-only): what each sample set is, size on the phone, what full would cost. Cheap; do it before the ornament design.
- **Vocal analysis is consistent with the plan** (the singers need new samples; cheap fixes are small). It is a big job and rightly behind the harpsichord; keep it parked with its cost stated.
- **Risk:** the guitar session (session_01BWv9XC4UvhSPJSwX2fbgmc) is still listed as active; make sure it is ended so it spends nothing.

### 4. Automation and repository improvements he would not think of
- **A listening-page check as a command**, not prose: CLAUDE.md lists four machine checks for listening pages (note counts, part alone sounds as notes, variants differ, no masking). If they are not one script (`tools/touch/listening-session/check.*`), make one and require its output line in every page's report. Three pages failed on 2 Dec; a script stops a fourth.
- **A pre-push hook for the dev branch** (`.claude/settings.json` hook on `git push` to `claude/wtc-touchscreen-game-pzwxs4`): refuse if `src/`, `public/` or `test/` changed and no `test:full` pass is recorded in the last hour. CLAUDE.md asks for this in words; on 1 Dec a push broke every deploy.
- **A stale-docs check** (cheap Haiku helper, weekly or at each milestone): flag any SESSIONS row for a session that is archived, any BACKLOG "WAITING FOR THE OWNER'S EAR" whose INBOX says parked, and any `CONFLICT?` older than a day without a board line.
- **A usage reading prompt:** at each report, ask him for the 5-hour reading in one short line when a big session ran; it builds the cost table he wants.
- **Next consultant check-in:** after the owner answers cover-note item 1, or in two days, whichever first; same read-only scope, ~60k tokens.
