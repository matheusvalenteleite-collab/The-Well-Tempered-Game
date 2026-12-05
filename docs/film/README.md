# The film archive (D1670, owner, 5 Dec 2026)

Raw material for a future documentary about The Well-Tempered Game, in the spirit of Peter Jackson's "Get Back": the work as it happened, arguments, dead ends and turning points included.

**Branch:** `claude/film-archive` only. It is created from the dev branch and never merged back; the film crew never changes the game and never pushes to the dev or deploy branch.

**What is kept**
- `chronicle/YYYY-MM-DD.md`: one entry per day, written like a film researcher's log. Who (sessions, by composer name) did what; the owner's exact words with file and line; decisions, reversals, what was tried and dropped. Only what the repository files show. "Scene candidates" mark moments a director would want, with a one-line why.
- `footage/YYYY-MM-DD/`: on days a new version went live (`src/bench/version.ts` changed): 2-3 screenshots at 932x430 landscape, a short webm, and `captions.md`. Links to that day's listening pages and what the owner chose.
- `INDEX.md`: one line per day, plus the running list of best scene candidates.
- `owner/`: the owner may drop phone videos, voice notes or anything else here at any time; the crew files it into the index.

**How:** a scheduled task wakes the archivist once a day (Sonnet, no Opus). It reads the dev branch's git log, the decision rows, RELEASES, BACKLOG, SESSIONS and the coordinator's STATE and INBOX, then writes the day's entry, commits and pushes. It reports only when something is broken.
