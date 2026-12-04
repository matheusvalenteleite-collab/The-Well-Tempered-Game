# Token audit: files (read-only; 4 Dec 2026). Tokens = bytes/3.5

## 1. Sizes of what sessions open
| File | KB | ~tokens | Note |
|---|---|---|---|
| CLAUDE.md (read by EVERY session) | 12.6 | 3.6k | see section 7 |
| docs/BACKLOG.md (852 lines, 60 sections) | 91 | 26k | CLAUDE.md says "read it before starting" |
| docs/INSTRUMENT-PROJECT.md (504 lines) | 69 | 19.6k | |
| docs/decisions/*.md (19 files, 2.15 MB total) | 51-234 each | 15k-67k each | nearly all over 15k; never read whole (grep) |
| docs/DECISIONS.md (index) | 2.3 | 0.7k | fine |
| docs/design/LISTEN-MODE.md | 35 | 9.9k | |
| docs/audits/ORNAMENTS-NON-WTC.md | 27 | 7.7k | |
| docs/audits/CODE-AUDIT-PHASE1.md | 22 | 6.3k | |
| docs/MORNING.md | 17 | 4.8k | |
| docs/design/GESTURES-MAP.md | 16 | 4.5k | |
| PROJECT-BRIEF 2.7k, SESSIONS 2.5k, HANDOFF 1.9k, COORDINATOR-HANDOFF 0.9k | | | small, fine |
| docs/research top files | KEYBOARD-SUITES-SOURCES-PASS 60 KB (17k tok), KEYBOARD-SUITES 44 KB (12.5k), -PRINT-READING 34 KB (9.8k), TEMPO-AND-REPEAT 29 KB, ORGELBUECHLEIN 27, ORGAN-FUGUES 25, SCHUEBLER 24, SINGERS-ROUTES 22, CLAVIER-UEBUNG-III 21 (6-8k each) | | open only on that task |

Over ~10k tokens: BACKLOG, INSTRUMENT-PROJECT, every decisions range file (except none), two research files. Only BACKLOG is read routinely, and it is the worst.

## 2. BACKLOG.md
Header says "newest first; move to DECISIONS or delete when done", but this is not done. 60 sections; about 14 headings say DONE/live/released, more are shipped without saying so.
| Block (lines) | bytes | Verdict |
|---|---|---|
| 6-60 live top items (AI SOUNDS, POP CHOIR, BEATLES) | 10k | keep (3k tok); the "DONE 3.78" and "live on Fugue I/1" sections inside are history |
| 332-466 organ/Orgelbüchlein/Schübler, PSYCH tenor, band re-measure, inner voices, French Suite 5, tempo map, REPEAT, strings glide: mostly DONE | 15k | archive (~4.4k tok) |
| 577-852 "Paused 23 Nov", Chorales (Nov), Touch game open items (26 Oct), WTC goal (9 Oct), Study area, "Analysis, scoring and generation" (13k alone), Rules, Basso continuo, Data, Batch 4 | 23k | archive (~6.6k tok); Oct-era plans |
| Instrument gestures by batches (5.8k) + Keyboard suites rulings (3k) | 9k | mostly shipped: shorten |
Estimate: ~47k bytes (~13k tok, half the file) to docs/BACKLOG-ARCHIVE.md; the live file falls to ~12-13k tok.

## 3. INSTRUMENT-PROJECT.md (69 KB, 14 sections)
Lines 1-254 (priority order, per-instrument notes, plan) are standing guidance (~40 KB). Lines 255-475 (~31 KB, ~8.8k tok) are session handoffs and "where things stand" notes (Baroque ensemble handoff, CAPELLA singers and orchestra, ABBEY ROAD analysis, ACCORDION, BEATLES fourth voice, "Where things stood 1 Dec"): dated, mostly superseded by D-rows and BACKLOG. Move to docs/instrument/ (one file per topic) so a session opens only its own. HANDOFF.md, COORDINATOR-HANDOFF.md are small; OVERNIGHT-2026-10-09.md (2.2k) is stale: archive.

## 4. Code audit lessons and big source files
CODE-AUDIT-PHASE1 lessons: (1) a few 5,000+ line files hold many jobs: slow and risky; split gradually (done for sound/stage/chip/proto-game hubs). (2) DECISIONS.md was 1.77 MB, 990 rows, avg 1.8k chars, longest 11k: split by number (done) but rows stay huge. (3) Big data files are "just data" (drum-peak-data.ts 331 KB in 12 lines). (4) Hub modules (fugue.ts has 106 importers) must stay small. (5) Slow tests simulate whole pieces; tiered quick/full (done). Nothing in it addresses session reading cost directly.
Largest src files (bytes): drum-peak-data.ts 331k (12 lines: one grep hit prints a whole 300k line), world-sfx-data.ts 189k, pictures-data.ts 179k, bench/proto-game.ts 177k, content/en.json 172k, BenchApp.tsx 169k, sample-manifest.ts 164k (generated), seats/more-bach.ts 155k, sampled.ts 150k, sound/patches.ts 120k, seats/concertos.ts 115k, chip.ts 100k, study.en.json 96k.

## 5. Tests
`npm test` = tools/run-tests.mjs quick -> `node --test` with stdio inherited and the default reporter; 405 test files. Piped, node's default reporter prints a line per test: very verbose. Not run here. Fix: in run-tests.mjs pass `--test-reporter=dot` (or spec to a file) when not a TTY, print only failures plus a one-line total; and tell sessions in CLAUDE.md to use `npm test 2>&1 | tail -30`.

## 6. Other reading hazards
- No ignore file for search. The huge generated/data files (the *-data.ts, sample-manifest.ts, en.json, study.en.json; public/data JSON: concertos 4.4M, more-bach 2.9M, chorales 2.6M) are hit by stray greps. Add a `.rgignore` (ripgrep and the Grep tool honour it) or a CLAUDE.md line to grep with `--glob '!*-data.ts'`.
- `grep "^| D123 " docs/decisions/*.md` prints a whole row (up to 11k chars): advise `| cut -c1-500`.
- CLAUDE.md has two lines of 1.5k and 3.7k chars (the D-number blocks line and a "Released" paragraph).
- Stale: docs/MORNING.md 4.8k, OVERNIGHT 2.2k, audits/merged-branches.txt 2.2k.

## 7. CLAUDE.md sections (12.6 KB, ~3.6k tok)
| Section | bytes | ~tok | Verdict |
|---|---|---|---|
| Where things are | 3.0k | 860 | shorten: move the D-number blocks list to docs/decisions/BLOCKS.md; keep a "next number: see there" pointer |
| Checks before merge/deploy | 1.2k | 330 | keep |
| Owner's standing rules | 2.2k | 620 | keep (the real value) |
| Working style | 0.65k | 190 | keep |
| Released and pending (labelled 24 Nov; runs to 3.78) | 5.3k | 1500 | move to docs/RELEASES.md; keep 3 lines (live version, top priority, link). 42% of the file, mostly history; its "on dev, not yet deployed" items go stale |
Result: about 1.6k tokens instead of 3.6k; ~2k saved on every session start.

## Three biggest savings
1. Archive BACKLOG's done and Oct-era sections (~13k tok per session that reads it); add a rule to archive on DONE.
2. Cut CLAUDE.md "Released and pending" and the D-block list to pointers (~2k tok on every session).
3. Quiet test reporter plus .rgignore for the data giants (one stray grep or test run costs 10-30k tok); move INSTRUMENT-PROJECT handoffs (~8.8k tok) out.
