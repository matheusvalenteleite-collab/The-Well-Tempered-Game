# Implicit rules: ornaments and note changes

Summary. Ornaments in the print (data/wtc/ornaments.json, 148 in the fugues, 310 in the Inventions/Sinfonias) are realised by Bach's Explication (default; C. P. E. Bach is the alternative) at the playing tempo. The band plays them as written; on a phone the player strikes the main note and shakes the thumb, and a contour reader (ShakeReader) names the ornament (mordent, Pralltriller, Schneller, short trill, trill, turn) from the gesture and the music. Written ornaments and free shakes are unscored: they sound but earn and cost nothing. The game never adds notes except by realising printed signs; the harpsichord's player-added passing notes (coule, port de voix, cheute) are a test under D1493.

| # | behaviour | file:line | decision | effect on play | suspect? |
|---|---|---|---|---|---|
| 1 | Ornaments unscored: shown and played, earn and cost nothing | free-ornament.ts; BenchApp | D338 | a missed trill costs nothing | maybe |
| 2 | Shake recognised by thresholds: reach max(3 px, 0.15 rows); leg time Lm 90-220 ms, Lt 70-160 ms, S 180-500 ms | free-ornament.ts:77-89; mechanics.ts:121 | D314, D378 | what counts as a shake | maybe (many clamps) |
| 3 | Stall 50 ms, frame 17 ms, progress 0.75 px, across-floor 1.5 px | free-ornament.ts (consts) | D378 | sensitivity | maybe |
| 4 | A leg slower than Lm silently resets the reader | free-ornament.ts:280-284 | none | slow shake produces nothing, no feedback | yes: silent gating |
| 5 | Two-leg form read after the first turn-back (early read) | free-ornament.ts; ornament-play.ts:285 | D1396 | ornament sounds sooner | no |
| 6 | Direction names it: down = mordent; up = Pralltriller / Schneller / short trill by the music; blur = Pralltriller or mordent | ornament-play.ts:364-376 | D353 | same gesture sounds different by context | maybe |
| 7 | Trill needs 3+ legs, mean <= Lt, later legs >= half the first two | free-ornament.ts | D314, D353 | trill recognition | no |
| 8 | Printed trill needs "4 legs" to finish | ornament-play.ts:258-265 | D353 | shake demand | no |
| 9 | Nachschlag by rule: on a note of a beat or more, after a leap, before a cadence; not in a falling series; not under 6 trill notes | ornament-play.ts:341-354; mechanics.ts:149 | D353 | trill ending chosen by hidden rule | maybe |
| 10 | LONG_FOR_NACHSCHLAG = a crotchet, "a design choice" | src/music/ornaments.ts | none | threshold | yes |
| 11 | Trill speed 10/s, settle 15% of note | ornaments.ts:79-83; mechanics.ts:171-173 | D319, D1175 | all trills | no |
| 12 | A note too short for 4 trill notes still plays 4 (U N U N) | ornaments.ts:106 | none found | adds notes to a short printed note | yes |
| 13 | Mordent note fixed at 40 ms | ornaments.ts (MORDENT_NOTE_S) | D408 | mordent starts the note | no |
| 14 | Quick forms squeeze into what is left (>=2 x 40 ms), trill/turn need a 32nd; else nothing sounds | ornament-play.ts:285 | D1396 | late/short notes silently get no ornament | maybe |
| 15 | Free ornament skips the part that repeats the already-struck main note | ornament-play.ts:294-297 | D353 | first note shifts | no |
| 16 | Printed signs realised: turn, Doppelt-Cadence, Schleifer, grace notes (note length taken from main note) | ornaments.ts realise | D870, D878 | one printed note sounds as several | no (print) |
| 17 | W short wavy: Pralltriller if previous note 1-2 semitones above, else 4-note short trill | ornaments.ts realise | D353, D408 | choice by context | no |
| 18 | Neighbours diatonic by bar reading, lower-case kern = half step, upper case not trusted | ornament-play.ts:393-421 | D281 | trill upper note | maybe |
| 19 | Subject ornaments carried to every entry (quaver or longer, no own ornament); 3 books-named additions I/12, I/14, II/12 | ornament-play.ts:48-52, 91-116 | D277 | ornaments added to entries where the print lacks them | yes: adds ornaments not in print |
| 20 | Inventions/Sinfonias signs aliased (bwv772-801) | ornament-play.ts:59-64 | D353 | MORE pieces ornamented | no |
| 21 | Written-out concerto trills sound as the edition writes them | ornament-play.ts:135-140 | D367 | band | no |
| 22 | Trill realised over whole note even when articulation shortens it | ornament-play.ts:159-165 | D319 | band | no |
| 23 | Organ trills: five pieces by default, rebuilt shape, long ones slow-start | ornament-play.ts:174-210 | D1164, D1175 | organ only | no |
| 24 | French-manner ornaments off in the game (listening page only) | ornament-play.ts:147 | D1450, D1452 | none in game | no |
| 25 | Player-added passing note (coule) on a keyboard dragged up a third; port de voix / cheute on a step; not on a quick note | slide-sound.ts:300-312; mechanics.ts:255 | D1456, D1457, D1493 | harpsichord test | yes: under test, never marked wrong |
| 26 | Keyboard: coule filled from the key's scale, timed to keep the arrival on time | slides.ts:124-125; held.ts:162 | D426 | notes added by player gesture | maybe |
| 27 | thumb-keys.ts states "the game adds none; the player ornaments" | thumb-keys.ts:11 | D1493 | rule text | no |
| 28 | Ornament mark: TR, ~, ~\|, S, dot shown on the note | ornament-play.ts:119-127 | D870 | symbol only | no |

## Contradictions
- CLAUDE.md "never add notes": row 12 (4 notes on a short note), row 19 (subject trills added to entries) and row 25 (passing notes, explicitly under test, D1493) add notes beyond a plain print reading. Row 19 rests on D277.
- CLAUDE.md "written trills are always played": row 14 returns no notes when too little of the note is left; row 4 means a shaken trill that is too slow plays nothing.
- D338 unscored vs D314's "free ornaments": consistent, but a player cannot be told they got it wrong.

## Open questions
- Whether the band's short-note 4-note trill (row 12) is intended.
- Which MECH values are the shipped defaults for glenn alternate/restStart (not read).
- bench/game/ornaments.ts, piano-trill.ts, ornament-level.ts, chip/trill-shape.ts were not read; the player-side level and piano trill rules are unaudited here.
- Whether D1493's passing-note test is reachable by all players or developer-only.
