> **Stage 3 built (5 Dec 2026).** `node tools/catalogue/build.cjs` writes catalogue.json + catalogue.html; `node tools/catalogue/check.cjs` runs the page checks (all pass). Provenance is provisional per collection (stage 3b, tracing each fact, not done). Bach Digital pending on every check. Published as a private artifact.

# Project Schmieder, Stage 2: the plan

*Schmieder, 5 Dec 2026. Built on Kirnberger's inventory (712 pieces, game WTC 3.82). Mock-up: `docs/catalogue/mockup.html` (open it on the phone, sideways).*

## For the owner (read this part)

**What the catalogue will show.** One page, three views.
- **PIECES:** all 712 pieces in the game, plus the ones under way. Tap chips to narrow: status, kind of music, collection, form, voices, what we know, score licence. Every chip shows its count, so "4-voice fugues" or "chorales with doubtful data" are one tap. Tap a piece and its box unfolds: BWV, game name, form, status on the coordinator's 0-100 scale, what we know about it (with who says so and how sure), and the score's edition and licence.
- **HOLES (your suspicion, confirmed):** what we know is very uneven. Every piece gets a *completeness profile*: seven fundamental facts (form; key, metre and voices; subject entries; countersubject; sections; cadences; edition and licence), each marked as checked by hand, guessed by a script, or missing. One screen shows collections against facts, with a count of the holes; tap a hole to see the pieces. Today, on the provisional reading in the mock-up: **386 of 712 pieces have no holes** (the 370 chorales and **16 WTC fugues**), **none is fully checked by hand**, and the big holes are sections (246 pieces), countersubjects (72: for 32 WTC fugues we can't tell "none" from "never looked") and cadences (63, all the preludes). Outside the WTC every piece is filed as a "fugue", so its form is a guess.
- **The listening rule (proposed):** a listening page may use **any piece with no holes**, as long as the facts its clips rely on are held and not guessed. Today that is 16 WTC fugues, not just the C minor: Book I nos. 2, 3, 7, 9, 12, 13, 14, 16, 18, 21, 23; Book II nos. 1, 5, 8, 13, 16. Every hole filled adds a piece.
- **ALL BACH:** the whole catalogue BWV 1-1128 in Bach's own chapters (cantatas, organ, keyboard, lute, chamber, orchestra, canons and late counterpoint). A bar per chapter shows how much of it is in the game. This answers "what's missing?" at a glance: today a good share of the keyboard music, a corner of the organ, none of the chamber music.
- **What it never does:** invent facts. Every claim about the music says its source (the score, the game's finder, a scholar, the edition, you, or a session) and its confidence. The page is written by a script from the game's own files, so it cannot drift from the game.

**Stages and cost.**
| | who | cost |
|---|---|---|
| 1. Inventory | Kirnberger (Sonnet) | done |
| 2. Plan, data shape, mock-up | Schmieder (Opus) | done (this) |
| 3. Build the real page from the script; whole-Bach list work by work (~1,100 rows) | one Sonnet builder | about 2 hours, one builder slot |
| 3b. Trace every fact to its source (hand or script), so the profiles stop being provisional | the same builder | about 1 more hour |
| 4. Musical audit of the "what we know" column on ~24 pieces | Opus (your yes needed) | about 1 hour; optional |
| 5. Filling holes, collection by collection (countersubjects of the WTC first) | Sonnet, with an Opus check | an hour or two per collection; your call which first |
| Refresh | any session, one command | minutes |

**Checks that prove it right** (seven; each a test the builder writes; the page will not be published if one fails):
1. Every game piece appears exactly once; nothing appears that the game lacks (Kirnberger's count already proves 712 = 712).
2. Every status has evidence (a decision number, commit or BACKLOG line); none is typed from memory.
3. 30 BWV numbers and titles spot-checked against Bach Digital (or Wikipedia's BWV list if that site stays out of reach).
4. Duplicates flagged, not hidden: the 370 chorales hold known repeats of the same melody and harmonisation.
5. Profiles honest: no fact marked "checked by hand" without a name and a date, and a zero that may mean "none" or "never looked" is shown as a hole, never as "none".
6. Your questions answered in three taps or fewer, tested on the nine in the mock-up's "Quick questions".
7. Fits both phone sizes (932×430, 667×375), no sideways scroll, tap targets at least 32 px: already true of the mock-up.

**Three questions for you** (my recommendation first):
1. **Where does it live, and may it name the WTC fugues both ways?** *Recommend:* a private page (an artifact link) for you and the sessions first, not inside the game; and yes to showing the invented name in grey beside the real title, exactly as the game's play pop-up already does ("BWV 847 · Fugue in C minor" with "The Imp"). If you'd rather keep the two apart outside the game, the box shows only the invented name.
2. **Let sessions reach bach-digital.de** (Leipzig Bach Archive's catalogue; blocked here today) for check 3? *Recommend:* yes. It is one added website in the environment's settings, and it is the authority; Wikipedia is a stand-in.
3. **The musical audit (stage 4): Opus for about an hour, or skip?** *Recommend:* yes, after stage 3. The machine's subject and countersubject finds are good but not certain; an hour on a sample of 24 pieces tells us how far to trust the "what we know" column, and marks the doubtful ones honestly.

## Three things I noticed (for Tureck)
- **Licences.** 372 pieces come from non-commercial scores (CC BY-NC-SA / BY-NC). Already settled (Tureck's handoff: the game stays free, so these are fine); the catalogue keeps them a one-tap list in case that ever changes. *Cost:* nil.
- **No per-piece status exists** (Kirnberger). Live and developer-view come from the game; "under way / approved / parked" must come from a small hand-kept list (`docs/catalogue/underway.json`) the coordinator updates, each line with its D-number. *Who:* the coordinator, a line per change. *Cost:* minutes a week.
- **Mass in B minor has no no. 25** (Kirnberger's find; probably the Osanna repeat). One line from the owner or the stage-3 builder checks the print. *Cost:* a minute.

---

## For the builder (stage 3)

**Files.**
- `schema.json`: the record shape. Facts (from files) and judgements (`knowledge`, each with value, confidence, source, cite) are kept apart. `status.pct` uses the coordinator's scale. `inventedName` only for the 48 WTC fugues.
- `bach-map.json`: the 49 chapters of BWV 1-1128 (contiguous, sums to 1128), from the BWV²ᵃ chapter structure via Wikipedia, read 5 Dec 2026. Stage 3 replaces the chapter totals with a work-by-work list, then checks it against Bach Digital.
- `tools/catalogue/build-mockup.cjs`: fills the mock-up's data block from `inventory.json` (falls back to `data/touch/` if it is missing). Stage 3 grows it into `build.cjs`, writing `catalogue.json` (valid against the schema) and the page.
- `mockup.html`: the design to build. Plain HTML, no libraries, light and dark themes.

**Defaults I chose (change with a reason).**
- Two panes when sideways (chips left, list right), stacked when upright: the list stays visible while you narrow it.
- OR within a chip group, AND across groups: the usual faceted-search rule; counts update live.
- One `texture` value per piece (fugue, canon, chorale-prelude …); mixed cases say the other in `knowledge.form`. Keeps the chips honest and the counts summing.
- Chapter-level map first, work-level in stage 3: chapters are certain today; work lists need the Bach Digital check.
- Chorale BWV numbers (e.g. 153/1) map to the cantata they come from, shown as "some movements" (gold), not "whole work" (green).
- "Sections" read from the piece data count as *scholar, certain* (they were entered from editions); the finder's subject entries as *machine, likely*, and only one or two entries as *machine, doubtful*. The audit (question 3) is what moves these.
- Underway pieces carry id `u:<proposed id>` so they can never collide with a game id.

## The four added facts (ruling from the main account: this is THE official catalogue)

Every piece carries four more facts, each with the files it rests on (page: the "Four facts" row; data: `facts.json` and `catalogue.json`). **Where no source exists the fact says "unknown". Nothing is guessed.**

1. **Articulation status.** "Reading approved by ear" = `docs/wtc/readings/period/<id>-period.json` (owner-approved). "Whole-piece or book reading" = a Busoni or print/mass reading in `docs/wtc/readings/` or an author in `data/touch/readings.json`. "Researched profile, not in the game" = a file in `docs/research/thin-textures/{preludes,inventions,sinfonias,two-part}`. "By the music (band)" = articulation switched on in the inventory (`src/touch/music-articulation.ts`). Otherwise "generic tables only".
2. **Performance status** (CPE Bach's ruling, 5 Dec): how far the piece has got through the stages of `docs/reports/ALL-BACH-PLAN.md` §3 on dev. One column: stage name plus colour; each piece sits at the **furthest stage with evidence**. Evidence: **1 Imported** = it is in the game's registry. **2 Repaired** = no machine record exists anywhere, so no piece is shown as repaired (the batch-1 report says repeats/upbeats are still open for the suites). **3 Print-checked** = a `data/sources/bach-NNN/SOURCE.md` with a "Checked against…" / "How checked" / "differences read from the Bach-Gesellschaft print" heading. **4 Dressed** = tempo/character set (`src/touch/character.ts`, the earlier 56-piece check) AND articulation in the game (owner-approved reading, or "by the music"); sound (default sound) and voices split (prelude plan) are listed as parts but not required. **5 Heard** = a reading approved by the owner by ear (`docs/wtc/readings/period/`). **6 Playable** = out of developer view and not provisional (inventory visibility). **A stage means "passed everything up to here" (Tureck, 5 Dec):** the piece sits at the furthest stage with every earlier stage on record, and **"open to players" is a separate mark next to the stage, not a stage** (it means the piece is in the game). Since no piece has a Repaired record, all sit at 1 Imported; stages recorded out of sequence (e.g. print check) are listed in the source line. Where a lower stage has no record the source line says "no record for: …" and nothing is guessed. Differences from the ruling's list: §3 also has stage 0 Source (not shown: every game piece has a source file or note) and calls stage 3 "Print check" (ornaments and doubtful bars), stage 4 "Dressing", stage 6 "Playable".
3. **Ornament check.** Count of ornament marks from `data/touch` (inventory). The check itself is "pending" only where a `data/sources/bach-NNN/SOURCE.md` says PROVISIONAL UNTIL ORNAMENT CHECK (D1540: BWV 806-815, 817, 825-830); for every other piece it is "unknown" (no record of a check). No piece is shown as checked.
4. **Playable or provisional.** "Provisional" = a PROVISIONAL marker in SOURCE.md, or a `reconstruction` flag; "developer view only" = developer-only visibility; else "playable".

Decision logs D1500-D1599 and `more-bach.json` feed the inventory these read. Dev is only ever read (detached worktree), never checked out.

**New files** (all in `docs/catalogue/`): `facts.json` (the four facts), `holes.json` (the HOLES data, one record per piece, machine-readable, for the voice-separation and fugal-prelude jobs), `more-bach-groups.json` (MORE BACH pieces by collection/genre, for the main account's menu redesign). `ADD-A-PIECE.md` is deliberately not here: the main account writes it.

**One re-runnable refresh:** `bash tools/catalogue/refresh.sh` (fetch dev, extract, facts, build, validate, check). Run it again whenever dev changes, e.g. when the 121 suite movements land (MORE BACH 203 → 324).
