# Timing and judging: implicit-rules review

Read from code only (no code changed). Line numbers are in src/ and were checked on 6 Dec.

## 1. Summary

When a note comes due, the player gets a window around its time: by default 250 ms early and 250 ms late, but in the default "relative" timing the window shrinks and grows with the gap between notes (about 174 ms in fast passages, up to 500 ms in slow ones). A touch inside a window strikes the pending note nearest in time (a chord is struck whole). The touch is then judged for direction or key (ladder, piano, lanes) and becomes a right note (PERFECT within 70 ms scaled, else GOOD) or a wrong note, which sounds at the wrong pitch. A touch that strikes nothing is a "stray": it costs the crowd a little, and sounds only on keyboard-style protos. A note nobody struck turns to "miss" shortly after its late window closes and is silent; the band goes on. Held notes are judged on release (held, short, or held into a rest). Legato counts only if a thumb hands over from the previous hit note.

## 2. Table

| # | behaviour | file:line | decision | effect on play | suspect? |
|---|---|---|---|---|---|
| 1 | Default window 250 ms early, 250 ms late | bench/mechanics.ts:38,40 | none found for the number (tunable in MECH) | A touch up to a quarter second off still strikes | no |
| 2 | "Relative" timing: windows scale with the gap to the neighbours: from relFloor 30 ms to a ceiling of twice the reference gap (360 ms), knee at 250 ms | bench/mechanics.ts:29-31 (relMs ~318-330) | D329 (relative timing units) | Fast passages get a tighter window (~174 ms), slow ones up to 500 ms | no |
| 3 | Passage window uses the median gap between struck notes, so one long note does not widen the rest | bench/proto-game.ts:~536-548 | none | Window shifts with the piece's own density | no |
| 4 | Ladder only: a window stops halfway to the neighbouring note (floor 60 ms) | bench/mechanics.ts:42,44; touch/lanes.ts:223 | D290 | On the ladder two close notes never share a touch; other protos use the full window and may overlap | yes: other protos behave differently from the ladder |
| 5 | A touch strikes the nearest pending, non-ride note inside its window | touch/lanes.ts:245-262 | none | Nearest in time wins, not the first due | no |
| 6 | A chord is struck as a whole by one touch | touch/lanes.ts:~203 | none | No partial chords | no |
| 7 | Landing on the near side of the halfway line goes to the next note (strikeNext) | touch/lanes.ts:265 | D290 | A slightly early touch can be given to the next note | no |
| 8 | Tutorial widens windows (o.widen) | bench/proto-game.ts window setup | none | Lessons are easier | no |
| 9 | Bluetooth mode widens windows by 20 ms early, 25 ms late (not while waiting) | bench/mechanics.ts:52-53 | D494 (wired 0 ms default, no automatic compensation) | Only if the player turns it on | no |
| 10 | PERFECT within 70 ms (scaled by the note's nearer neighbour); otherwise GOOD | bench/mechanics.ts:46; proto-game.ts ~2165-2180 | D445 | GOOD scores 1 point instead of 2, timing 0.75, crowd 0.9 | no |
| 11 | Graces make a late strike PERFECT: agogic 0.15 beat on a strong beat or dissonance, breath 120 ms after a rest or cadence, broadening 0.2 beat near the end | bench/intention.ts ~192; game/play.ts ~100-150 | none found by number | Late strikes are forgiven only on musical grounds; an early strike gets no grace | yes: late-only forgiveness would surprise a player |
| 12 | An agogic grace is revoked (PERFECT becomes GOOD, half the points refunded) if the next strike in that voice is not back on the pulse | game/play.ts ~100-150 | none | A result can change after the fact | yes: accidental-looking |
| 13 | A pending note whose late window plus 35 ms has passed becomes "miss" (a chord counts once) | game/step.ts:455-490; game/types.ts:69 | none for 0.035 | The grade shows MISS; crowd takes a slip | no |
| 14 | A missed note is silent; the player's voice sounds only from touches; the band plays on | game/play.ts (no schedule); step.ts | D494 | A hole in the player's line | no |
| 15 | A paused note keeps a late window; prepared and held-over notes are not swept | game/step.ts ~456-490 | D491, D334, D364 | No miss from a pause | no |
| 16 | A touch that strikes nothing is a stray: counts, costs the crowd 0.3 for 0.15 s, shows a cross | game/touch-input.ts:139-155 | D860 (span) | Any tap in a rest costs a little | no |
| 17 | A stray is silent on touch protos but sounds on keyboard protos (a pitched key, piano) | game/touch-input.ts ~139-155 | none | The two input styles differ in what a wrong tap sounds like | yes: inconsistent between protos |
| 18 | Strays not counted: double contact by the same thumb within 40 ms, slide-in, re-land, prepared rest, slur wait, slide taken | game/touch-input.ts | D290, D329, D488, D1396, D334, D318 | Forgiving of sloppy contacts | no |
| 19 | The double-contact window is 40 ms in MECH, while constants.ts still says 120 | bench/mechanics.ts:48 vs game/constants.ts:15 | D329 | The constant looks live but the engine reads MECH | yes: stale constant |
| 20 | A wrong note: the note turns "miss" with wrong set, the crowd takes 0.2, a cross shows | game/play.ts ~92-98 | D445 | Counts as wrong in the results | no |
| 21 | A wrong note sounds at the wrong pitch, as struck, not muffled | game/play.ts:190 | D293 (no loudness tied to right or wrong) | The mistake is audible, at normal level | no |
| 22 | Ladder judges direction relative to the previous note, not absolute row; first touch, touch after a pause, slides and old touches are free | game/verdict.ts | D296, D414, D332, D369, D318 | A player can be right from any height | no |
| 23 | A run (RUN) of lenient notes is re-judged as wrong at its end if the run fails, with a minus-n pop | game/verdict.ts:27 (runEnd) | none by number found | Notes first judged right can be revoked | yes: late revocation would surprise |
| 24 | Piano proto: the key must equal a chord note | game/verdict.ts | none | Exact pitch required | no |
| 25 | Highway/subject lanes have easy levels: timing (any touch on time), exact, default relative | game/verdict.ts | none by number found | Easy levels accept any pitch | no |
| 26 | A relative lane scores half the points | game/play.ts:481; game/scoring.ts:14 | none found | Same note, half score | yes |
| 27 | Stretto: a note struck on the wrong row is wrong ("hand") | game/touch-input.ts | none | Row matters in stretto only | no |
| 28 | Held notes: held if released within len minus max(80 ms, len x (1-low)) to len plus max(80 ms, 10 percent); bounds 0.75/0.5 legato, 0.6/0.4 ordinary, 0.45/0.3 detached; short below len x short | game/verdict.ts:277 (judgeEnd); bench/intention.ts ~148 | D325 | Release length is judged on notes of at least 250 ms (HELD_MIN_MS) | no |
| 29 | Releasing too soon costs nothing and does not touch the crowd | game/verdict.ts:277 | D445 | Only the touch part drops | no |
| 30 | Holding into a rest past len plus max(80 ms, 25 percent of rest) gives REST! and a crowd cost, no slip, chain 0 | game/verdict.ts:~290-340 | none by number found | Over-holding is punished but not as a slip | yes: costs the crowd yet is not a slip |
| 31 | Preludes: a tap under 400 ms is not judged on release | bench/game/scoring.ts (PRELUDE_TAP_MS) | none | Preludes ignore short taps | no |
| 32 | Legato counts only if the note before was a hit and a thumb handed over; gap up to 90 ms or 0.35 of the note | game/play.ts:46-58; bench/mechanics.ts:103,105 | D325 (no extra points, feeds TOUCH), D318 | Legato feeds only the TOUCH part | no |
| 33 | Hold-and-lift is never taught; legato is a thumb-to-thumb hand-off | game/play.ts:46-58 | CLAUDE.md rule | As the owner wants | no |
| 34 | A run fails when the crowd empties, only with the fail option; lessons and BASICS do not fail | game/step.ts:432 | D445 | Lessons are safe | no |

## 3. Contradictions

- D445's row says the crowd counts "the last 12 notes"; code (scoring.ts:51 CROWD_MEMORY_S = 10 seconds) follows D860, which says "THE CROWD LISTENS IN SECONDS, NOT NOTES". The code is right; the D445 row is stale text.
- game/constants.ts:15 `DOUBLE_MS = 120` against MECH doubleMs 40 (mechanics.ts:48; D329 refit). Only the constant is stale.
- game/constants.ts:45 PERFECT_MS 70 and :47 STEP_NOTES 8 duplicate or outdate the MECH and scoring values (STREAK_STEP_NOTES is 16).
- CLAUDE.md: "Loudness is never tied to the score". A wrong note sounds at normal level (D293), consistent; no contradiction found.

## 4. Open questions

- No decision row was found for the 35 ms sweep grace (types.ts:69); a second, unrelated SWEEP_GRACE_S = 1.5 exists in touch/chip/envelopes.ts:25 under the same name.
- Whether the lanes' "relative" half score (row 26) was ever chosen by number.
- Whether the revoked grace (row 12) and the run revocation (row 23) are shown to the player at the time.
- The tempo-map path passes a grace function to sweep; I did not follow whether it differs for tempo changes.
