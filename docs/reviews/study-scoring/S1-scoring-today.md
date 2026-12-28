# S1. How scoring works today (read-only audit, 6 Dec)

Code read as on the dev branch. Items marked (unverified) were recalled, not re-read in the last pass.

## 1. The shape in one paragraph
Three layered numbers (D445, WTC 2.13):
- PERFORMANCE (0-100): quality, from four weighted shares.
- POINTS: a running tally with a streak bonus up to +50%.
- FINAL = round(points x performance / 100). This is the "score" that is saved as the best.
The letter grade (S/A/B/C/D) comes from performance alone. The crowd is a fourth, momentary mood meter, and it can still end a run.

## 2. Every input
| Input | Effect | Where | D-row |
|---|---|---|---|
| Right note, PERFECT | 2 points x mult | game/play.ts ~395-560 (`h.pts`) | D445 |
| Right note, GOOD | 1 point x mult | same | D445 |
| PERFECT window | within perfMs of the note's own gap (49-140 ms, floor 60), or an expressive-time grace (agogic, breath, broaden), appoggiatura, `leant` | mechanics.ts:38-53, play.ts | D329 |
| GOOD window | +-250 ms scaled by median gap; Bluetooth +20/25 ms | mechanics.ts:38-53 | D329 |
| Agogic note not followed back on the pulse | revoked PERFECT to GOOD, half points taken back ("-n") | play.ts | D332 |
| Wrong note | crowd hit (WRONG_WORTH 0.2), chain 0, streak and combo lose max(4, ceil(n/4)), streak level -1, `sinceSlip` 0; counts against NOTES | proto-game.ts `slip` ~1986, game/scoring.ts `slipLoss` | D445, D860 |
| Stray tap | crowd hit (STRAY_WORTH 0.3), counts as half a miss in NOTES | verdict.ts ~316 | D445 |
| Streak bonus | +10% per 16 right notes in a row, max +50% (mult = 1+0.1*level) | scoring.ts (STREAK_STEP_NOTES 16, STREAK_STEPS 5); play.ts | D445 |
| Combo / chain | `combo` and `chain` only drive banners (NOTE STREAK every 50, LEGATO xn, CON FUOCO at 24); no points | play.ts | D218 |
| Legato chain | joined note struck over previous one: `art.legato++`, flash only. A slide breaks it (unless MECH.glenn) | play.ts | D218 |
| artChain / SAME TOUCH | touch-ok notes add bonus points, capped at 0.3 of score (ART_CAP); "SAME TOUCH xn" pop; a fail resets artChain | play.ts, intention.ts:44, 132-137 | D325 |
| HELD (end of note) | holdBonus(beats)*mult, 2/beat, 1-8 | verdict.ts judgeEnd | D445 |
| CLEAN release | +mult | verdict.ts | D445 |
| TOO SOON release | no cost in points | verdict.ts | D445 |
| REST! (held through a rest) | crowd hit 0.5, chain 0, `cleanOf++` | verdict.ts | D445 |
| Entries | each pays round(20 x paid x mult) once all its notes are judged; "captured" burst and banner if all hit | verdict.ts judgeEntries | D445 |
| Cadences | 10 x mult if streak >=4 and sinceSlip >=4 | proto-game.ts judgeCadences | D268 |
| Strettos | 40 x mult, subject only | proto-game.ts judgeStrettos | D268 |
| Reading (styled, SHORT, ACCENT) | `earn("reading", mult)` | proto-game.ts ~2972 | D268 |
| Balance, shakes, slides, ornaments | no points. Shakes {hit, of} and a free-ornament tally are reported on the sheet only | verdict.ts results() | D1383 |
| Crowd | time-weighted average over 10 s, start 0.8, leaves at 0.5 (prelude 0.42); 3 s grace; fails the run | scoring.ts, proto-game.ts:281, step.ts:432 | D445, D860 |

## 3. Performance (the % and the grade)
`PERFORMANCE_WEIGHTS = {notes 60, timing 15, touch 15, entries 10}` (scoring.ts). Shares (score-sheet.ts):
- NOTES: right / (of + stray/2).
- TIMING: (perfects + 0.75 goods) / (perfects + goods).
- TOUCH: touch-ok or legato, held, clean, reading hits, over their totals.
- ENTRIES: mean of per-entry shares.
A part with nothing to judge is dropped and weights renormalised. A failed run's performance is scaled by progress. Grade bands: S >=95, A >=90, B >=80, C >=70, else D.

## 4. In play (HUD)
Points total, streak multiplier, banners (NOTE STREAK, CON FUOCO, LEGATO, SAME TOUCH, grade words on notes), the crowd meter, and `livePerformance()` (proto-game.ts ~2817). Paint files not re-read in this pass (unverified).

## 5. At the end
- SheetCard.tsx: big grade letter (BenchApp.tsx:2019/2032), "{points} POINTS x {p}% PERFORMANCE", final, then NEW BEST / WAS n / FIRST SCORE / BEST n, "BEFORE 2.16" for old bests; four quality bars; points by source (notes, articulation, held, subjects, cadences, bonus, reading); free-ornament line.
- A failed run shows "THE CROWD LEFT", the bar reached, share of piece, and advice (`adviceOf`).
- No stars on the sheet (D445). RateStars.tsx and ratings.ts (D1740) are an experience rating, not a score.

## 6. What is saved
| Key | Holds |
|---|---|
| `tb-lite-v1` (lite.ts:196) | beaten, seen, volume, best (grade per piece), bestV, scores (final per `piece@voice`), scoresV, bestOld, scoresOld, slowBest, slowScores |
| `tb-lite-platform`, `tb-voice-by-piece-v1`, `tb-lite-tempo-v1` | platform, last voice, tempo (D356) |
| `tb-best-v1` (cards.ts) | bench-side best per card |
| `wtg.stars` | old Fux-era stars (D18) |
Recording: BenchApp.tsx:1145 `recordLite` (keeps best grade, marks beaten on any finished run), :1149 `recordLiteBest` (final score per voice, returns before / fresh / old) or `recordLiteSlow` (SLOW kept apart, D356).

## 7. Expression the score ignores or penalises
- Loudness, sway, dynamics: ignored by design and free (D325, D338, D1383, D1957). Nothing rewards them either.
- Free ornaments (the player's own): tallied, no points.
- Rubato: judged against written time. Forgiven only in narrow graces (agogic, breath, broaden); a stretched note elsewhere falls to GOOD or a miss. TIMING (15%) reads it.
- Overholding through a rest (REST!): cools the crowd and breaks the chain, so a lingering legato is punished.
- Slides: break the legato chain; no credit.
- Added passing notes (D1493, under test): would read as stray or wrong (unverified).

## 8. Dead or contradictory
1. The crowd still fails runs: `fail` defaults true in the main game (BenchApp.tsx:835, step.ts:432). This contradicts accepted D1955 ("a run never fails early") and the backlog "remove the crowd completely". Not built.
2. The accepted whole-number % against your best, in 1% steps, is not built. The saved best is the points final; the grade is a letter. A final mixes points and performance and is not comparable across pieces (about 10x points per note, INVENTORY).
3. `SLIP_CROWD`, `SLIP_CROWD_PRELUDE` (game/scoring.ts) look unused since D445/D860. `PERFECT_MS` read only by tests. `void artParts` in score-sheet.ts.
4. Banners with no points: CON FUOCO, ORGANO PLENO.
5. Bonus sources (ECHO, LINE, SWEEP, PEDAL, HOME, BOTH HANDS), LANE half-points and the BOSS / KIMIKO branches belong to non-LADDER modes, unreachable on phone fugues.
6. Live vs final performance: `livePerformance` uses `entries.paid`, the sheet uses `entryShares()`; the two can differ slightly.
7. Stale comments: lite.ts ~155 "A or S" and BenchApp ~418 "A or better"; D417 unlocks at B, and D863 opened all sounds anyway (`soundUnlocked` always true), so the grade unlocks nothing.
8. docs/scoring/INVENTORY.md and AUDIT.html predate D445 and are partly stale.
