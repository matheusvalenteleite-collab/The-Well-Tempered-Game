# Implicit rules: tempo and rubato

Summary. The player picks a tempo with a slider (only in the lite app) as a share of the piece's centre tempo: 40% to a load-based ceiling (150-200%), 5% steps, never under 20 bpm. Pre-made sounds snap to three steps SLOW/DEFAULT/FAST instead. The game does not wait for the player: the audio clock runs on, except the chorales' band, which waits up to 400 ms at fermatas. A count-in of 2 beats to one bar (aim 2.5 s, max 4 s) precedes play, none in demonstrations or LISTEN. Every piece slows evenly to 78% over its last two bars. Band notes get small timing nudges (about 20 ms at most) from the touch tables and the rubato band. Below 85% of NORMAL a fugue run is "kept apart" and graded nowhere.

| # | behaviour | file:line | decision | effect on play | suspect? |
|---|---|---|---|---|---|
| 1 | Slider floor 40% of centre, never under 20 bpm | src/bench/tempo-range.ts:15-16, 48-60 | D1480, D1460 | slowest tempo | no |
| 2 | Ceiling = min(2, max(1.5, 10/busiest-load)) | tempo-range.ts:17-20, 48-60 | D1480 | dense pieces cannot be sped much | no |
| 3 | I/15 ceiling hand-set to 200% | tempo-range.ts:25 | D1601 | one piece exempt from the load rule | yes: one-piece override |
| 4 | Slider step 5% | tempo-range.ts:21 | D1480 | granularity | no |
| 5 | bpm = max(20, round(centre x rate)) | tempo-range.ts:85 | D1480 | floor applies even to saved rates | no |
| 6 | Saved rate accepted if 0<v<=4, later clamped by range; rate 1 deletes the entry | tempo-range.ts:141-170 | none | stale saved rate silently clamped | maybe |
| 7 | Pre-made sounds snap to the nearest of 3 steps, not the slider | BenchApp.tsx:502-506; tempo-range.ts:116-123 | D351, D356, D481 | slider ignored for those sounds | maybe |
| 8 | Slider shown only when APP.lite | BenchApp.tsx:499 | none found | full app has no slider | yes: surprising |
| 9 | A lesson or test run forces rate 1 | BenchApp.tsx:502-506 | none found | slider ignored in lessons | maybe |
| 10 | "Kept apart" below 85% of NORMAL, WTC fugues only; run records no grade | tempo-range.ts:30,126,133-136; BenchApp.tsx:1142 | D356, D1494 | slow play not graded; other pieces never kept apart | maybe |
| 11 | Centre tempo: fugues and MORE pieces that open FAST play the fast tempo; slowOnly preludes play slow | src/touch/tempi.ts:63-72 | D594, D710, D733, D980 | per-piece defaults | no |
| 12 | Fallback centre 46 bpm for an unknown piece | tempi.ts:71 | none | unlisted pieces get 46 | yes: magic number |
| 13 | Tutorial invention 60 bpm | tempi.ts:62 | D270 | tutorial | no |
| 14 | FAST = 1.4 x (min 1.3, load 7.5) | tempi.ts:78-88 | D481 | fast step | no |
| 15 | tempo-steps.ts header says FAST 1.25 (D351); code uses 1.4 | tempo-steps.ts header vs tempi.ts:78 | D351 vs D481 | none (comment only) | yes: stale comment |
| 16 | SLOW share 0.75, chorales 48/60 and 76/60 bpm | tempo-steps.ts:34-39 | D863 (no locks) | slow step | no |
| 17 | NORMAL is the 15th percentile (4.5 notes/s cap; preludes 35th, 5.5) but difficulty/stars use the median | tempi.ts doc comment, :126 | D285, D861, D312 | grade vs play tempo differ | maybe |
| 18 | Ritard: last 2 bars slow evenly to 78%, every piece | phrasing.ts:568-621; proto-game.ts:346 | D181 | all endings slow | maybe (predates readings) |
| 19 | No ritard for bwv1080-14; edition's own ending replaces it | tempi.ts:135; proto-game.ts:346 | D385 | exceptions | no |
| 20 | Fermata holds x1.8 where all voices hold | whole-reading.ts:141, 616; proto-game.ts:347 | D385 | pause | no |
| 21 | Tempo map applied for own maps (everyone), other maps developer-only; SLOW never under 40 bpm in a map | tempo-map.ts; tempo-map-flag.ts; proto-game.ts:350-355 | D1083, D1129, D1147 | tempo varies inside a piece | no |
| 22 | Band is "fixed" by default; only the chorales "wait" at fermatas, max 400 ms | proto-game.ts:553-571; mechanics.ts:351-353; data/touch/chorales.json | D328, D340 | game runs on for all but chorales | maybe |
| 23 | Wait mode exists but is not offered | engine.ts:105 | D169 | the game never waits for the player | no |
| 24 | KIMIKO clock follows recorded timing | her-clock.ts | D216 | that sound only | no |
| 25 | Count-in by time: 2 beats minimum, one bar, 4 s max, aim 2.5 s | fugue.ts:361-399 | D338 | count length varies by tempo | no |
| 26 | No count-in in demos (lead 0.6 s) and LISTEN | proto-game.ts:524; constants.ts:59 | D413, D1291 | start | no |
| 27 | After a pause: up to 3 counts, min 0.45 s each | constants.ts:61-62; proto-game.ts:862-872 | D491 | resume | no |
| 28 | Touch tables: harpsichord spread 4 ms, agogic 8 ms, jitter 4 ms, cap 20 ms; piano lead 3 ms, cap 20 ms | phrasing.ts:48-53 | D294 | tiny timing humanisation | no |
| 29 | Rubato band offset capped at +/-18 ms, total nudge clamped to +/-20 ms | phrasing.ts:73-102, ~335-338 | D339 | rubato cannot exceed 20 ms | maybe |
| 30 | Organ ensemble spread 50 ms, rubato x0.5 | phrasing.ts:191 | D349 | organ sounds loose | no |
| 31 | Plain phrasing: weights 1.12 / 1.04 / 0.94, arch 0.92-1.08, fixed +/-6 ms hash nudge | phrasing.ts:~543-551 | none found | band levels shaped by hidden numbers | maybe |
| 32 | Prelude arc: tempo rises | proto-game.ts:362-364 | D250 | prelude shape | no |

## Contradictions
- tempo-steps.ts header: "FAST 1.25 (D351)" vs code 1.4 (tempi.ts:78, D481). Comment only.
- D1494 says kept-apart counts against NORMAL; keptApart (tempo-range.ts:126) applies to WTC fugues only, so other pieces slow-played are graded.
- CLAUDE.md "loudness never tied to the score" is untouched here; D1383 not violated by anything in this area found.

## Open questions
- Why the slider is lite-only (BenchApp.tsx:499): no decision row found.
- Whether the 78% ritard (D181) was meant to survive later readings (D385, tempo maps).
- Origin of the 46 bpm fallback.
- Row 31 hash nudge and weights: whether a decision row covers them (not found).
