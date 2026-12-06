# Scoring and results: implicit-rules review

Read from code only (no code changed). Line numbers are in src/ and were checked on 6 Dec.

## 1. Summary

Stars are gone from play (D445). A run yields three numbers: a score in points, a PERFORMANCE percentage, and a letter grade (S, A, B, C, D). PERFORMANCE is weighted notes 60, timing 15, touch 15, entries 10 (a part with nothing to judge is left out and the others scale up). The final score is points times performance. A crowd meter rises and falls with right and wrong notes over about 10 seconds; if it empties in a failable run the run ends. The result card shows the score, the four parts and the grade. The best grade and score are saved only for whole, unfailed runs, with tempo-reduced fugues kept apart.

## 2. Table

| # | behaviour | file:line | decision | effect on play | suspect? |
|---|---|---|---|---|---|
| 1 | Performance weights: notes 60, timing 15, touch 15, entries 10; empty parts are dropped and the rest scaled | bench/scoring.ts:27 | D445 | Notes dominate | no |
| 2 | NOTES = right / (notes + strays/2) | bench/scoring.ts; score-sheet.ts | D445 | Two strays cost like one wrong note | no |
| 3 | TIMING = (perfects + 0.75 x goods) / (perfects + goods) | bench/scoring.ts:29 | D445 | GOOD is worth three quarters | no |
| 4 | TOUCH = joins + held + rests + reading signs | bench/score-sheet.ts | D445, D325 | Legato feeds touch, not points | no |
| 5 | ENTRIES = mean share of each entry's notes right | bench/score-sheet.ts | D445 | Only pieces with entries | no |
| 6 | A failed run's performance is multiplied by progress (0..1) | bench/score-sheet.ts | D445 | Failing late costs less than early | no |
| 7 | Grade: S 95, A 90, B 80, C 70, else D; rounded once | bench/scoring.ts:32 | D445 | B at 80 percent | no |
| 8 | Points per note: 2 if PERFECT, 1 if GOOD, times a multiplier; relative lane halves | game/play.ts:481 | D445 | See timing file row 26 | yes |
| 9 | Streak: +10 percent per 16 right notes, up to +50 percent | bench/scoring.ts:19-24; play.ts:474-475 | D445 | Slow to build | no |
| 10 | A slip takes one streak level off, resets the run, and loses a quarter of the streak (at least 4) | proto-game.ts:~1982-1989 | D445 | One slip loses a lot | no |
| 11 | Cadence bonus 10 x mult needs streak 4 and 4 notes since a slip; stretto 40 x mult; entries 20 x share x mult | proto-game.ts; game/constants.ts | D445 | Small extra points | no |
| 12 | Crowd: memory 10 s, starts at 0.8, full 0.92, leaves at 0.5 (prelude 0.42), no emptying in the first 3 s | bench/scoring.ts:51-63,92 | D860 | Patience is in seconds, not notes | no |
| 13 | Crowd worths: GOOD 0.9, wrong 0.2, stray 0.3 (0.15 s), revoked 0.25 s, miss 0; a fault always cools to at most half the level | bench/scoring.ts:60-62,54-55 | D445, D860 | One fault always shows | no |
| 14 | A run fails when the crowd is at 0 and failing is on | game/step.ts:432 | D445 | Ends the run; lessons never fail | no |
| 15 | A repeat's failure in the second pass takes the first pass's grade | game/step.ts (repeatSettle) | none found | Repeat scores follow the first pass | yes: would surprise a player |
| 16 | Live bar shows PERFORMANCE from paid entries and hit-or-miss notes only; it can differ from the final | proto-game.ts:~2817 | none | Number moves at the end | yes |
| 17 | Results count right, wrong or missed per non-ride, non-duplicate-chord note, up to the failure point | game/verdict.ts:358 | D445 | Chords count once | no |
| 18 | Result card: score, "POINTS x PERFORMANCE", NEW BEST or FIRST SCORE or BEST, four parts, grade colour (S gold ... D red) | bench/SheetCard.tsx | D445 | What the player sees | no |
| 19 | Advice on a failed run names the worst of missed, wrong, stray/2; otherwise "THE CROWD WANTED MORE" | bench/score-sheet.ts | none | Fixed text | no |
| 20 | Best grade saved only if run not failed, graded, and the rank improves | bench/lite.ts:381-384 | D337 | A lower grade never overwrites | no |
| 21 | A piece counts as beaten on any finish, whatever the grade | bench/lite.ts:381 | none found | Beaten means finished | yes |
| 22 | Best score saved only for whole runs (no failed bar, from bar 0, not Glenn mode) and only if higher | bench/BenchApp.tsx:~1144-1148; lite.ts | none found by number | Practice from the middle never counts | no |
| 23 | WTC fugue played under 85 percent tempo keeps its grade and score apart; no change to best or tempo unlock | bench/lite.ts (recordLiteSlow) | D356, D1480 | Slow practice is separate | no |
| 24 | Bests are stamped with JUDGING "2.16"; older ones kept as "BEFORE 2.16" | bench/lite.ts:228-229,266-267 | D337 | A scoring change resets best | no |
| 25 | SOUND_UNLOCK_GRADES S, A, B still exists | bench/lite.ts:241-245 | D417 (B), D863 (no locks) | Sounds open to all | yes: gate remains in code |
| 26 | Lessons pass by accuracy | bench/lessons.ts; lite.ts | none | Lesson passing is separate | no |
| 27 | Preludes unlock their fugue when finished | bench/BenchApp.tsx | none found | Different rule from grades | no |

## 3. Contradictions

- D445's row: crowd over "about the last 12 notes". Code (scoring.ts:51) uses 10 seconds, set by D860. The D445 text is stale.
- D445 names JUDGING 2.13; code has "2.16" (lite.ts:228).
- D863 "no lock unlock progression" against SOUND_UNLOCK_GRADES (lite.ts:241) and soundEarnedOld (lite.ts:245), still defined.
- game/constants.ts:57 CROWD_START 0.6 against CROWD_START_LEVEL 0.8 (scoring.ts:59).
- SLIP_CROWD 0.045 and SLIP_CROWD_PRELUDE 0.03 (game/scoring.ts:84-85) are only re-exported (proto-game.ts:102); I found no use. They look left over from before the D445 crowd.
- CLAUDE.md "Loudness is never tied to the score": nothing in scoring changes loudness; no contradiction found.

## 4. Open questions

- Whether "beaten" (row 21) is meant to mean finished or finished well.
- Whether the live PERFORMANCE bar differing from the final is wanted.
- D860 text was only read in part (the cause and the first lines); other changes in it were not checked.
- A repeat's second pass (row 15) was not traced to the saved best.
