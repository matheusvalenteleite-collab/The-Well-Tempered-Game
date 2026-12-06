# Gesture recognition (implicit-rules audit)

## Summary
The play area is one pointer surface (`touch-action: none`); each finger is a pointer, and its side is fixed by where it lands: left of half the width is the left thumb (`sideOf`, thumbs.ts:23). A landing is a tap that strikes the nearest pending note inside that note's timing window (`windowOf`/`strike`, lanes.ts:223, 245); the window is no wider than halfway to the neighbours. A thumb that stays down and moves vertically past a small distance is a slide (pitch change toward the next note), and rapid back-and-forth vertical legs of a held thumb are a shake (a free ornament: mordent, trill, turn). Sideways travel along the bar is "sway" and shapes loudness or tone by instrument. A second landing close to a thumb already down is read as the same thumb rolling (a slur), and a thumb can be silently reassigned to the other hand in some cases. Bow, tilt and strike strength come from the held thumb's travel or the motion sensors and shape sound only, never judging. There is no cap on simultaneous touches and no palm rejection beyond the thumb rules below. Sizes are in CSS px, so the same drawn row is the same px at 932x430 and 667x375; only the rows' counts and the width-share rules (EDGE_SHARE, bar shares) scale.

## Table
| # | Behaviour | file:line | Decision | Effect on play | Suspect? |
|---|---|---|---|---|---|
| 1 | Hand by position: x < width/2 is the left thumb, else right; fixed at touch-down | thumbs.ts:23-25 | none found | A thumb that lands over the midline plays the other hand's voice | yes: nothing tells the player; at 667 wide the midline is 333 px |
| 2 | `thumbSide` reassigns a landing to the other hand when every thumb down is on the same side (single-track ladder only, MECH.thumbCross) | proto-game.ts:1198-1202; mechanics.ts:196 | D318 (thumb crossing; exact row not re-read) | A second thumb on the same side plays the other hand's note | yes: silent reassignment |
| 3 | A landing within SAME_THUMB_PX (24 px) of a thumb still down, in both x and y, is that thumb rolling, not a new thumb | proto-game.ts:1204-1210; constants.ts:34 | D318 | Slur / roll is allowed; a close second finger cannot strike | no |
| 4 | Tap window: a note's early/late window, capped at halfway to the previous and next struck note; chord struck whole; nearest in time wins | lanes.ts:223-262 | D290, D325b | Cluster of fast notes: a tap goes to the nearest; a tap outside every window is lost | no |
| 5 | A landing near a note already struck goes on to the next note if early enough (stray rule) | lanes.ts:~264 (D331 comment) | D331 | A thumb landing ~100-135 ms early is not lost | no |
| 6 | Double contact: a second contact within `doubleMs` after a strike is ignored (rolling thumb): MECH default 40 ms, but constants.ts DOUBLE_MS is 120 and CLASSIC 120 | mechanics.ts:48, 431; constants.ts:15; touch-input.ts:112 | D337 (base config 2.16) | Two defaults of the same rule: 40 versus 120 | yes: the code carries two values; which one wins in play.html not settled |
| 7 | `slurNext` default false in MECH although D318 introduced it as on (constants default true at mechanics.ts:429) | mechanics.ts:198, 429; touch-input.ts:85 | D318 then D337 turned it off | The slur's second thumb is not struck early unless a mode turns it on | yes: D318 says "more accepting of slurs"; D337 reversed |
| 8 | A held thumb slides when it has travelled at least `max(SLIDE.minPx, share x drawn interval)`; SLIDE.minPx is 8 while MECH.slideMinPx and SLIDE_MIN_PX are 10 | slide-rule.ts:26-30, 100; mechanics.ts:110; constants.ts:17 | D486 | Slide threshold 8 or 10 px depending on which path reads it | yes: two numbers |
| 9 | A slide also counts if the thumb is within `blockRows` of the next note's drawn height having moved at least half minPx | slide-rule.ts:103 | D486 | Short slide to a close note | no |
| 10 | Slide taken over by a landing for the next note within SLIDE_TAKE_MS (120 ms) | constants.ts:36 | D329 | A late second thumb takes the note | no |
| 11 | Shake legs: a leg ends after STALL_MS 50 ms with less than 0.75 px progress; frames at 17 ms | free-ornament.ts:35-41 | D378 | The reader needs touches to keep arriving; a still thumb ends a leg | no |
| 12 | Shake reach: max(3 px, 0.15 rows); steepness 1.5 over the whole leg; leg timings scale with the piece's beat (clamped min/max) | mechanics.ts:119-125; free-ornament.ts:78-90 | D314, D353, D378 | A small vertical wobble (3 px) can start an ornament; tempo changes how fast a shake must be | yes: 3 px is small for a resting thumb |
| 13 | With Glenn's mechanics the legs must alternate and a first leg after rest counts; a slide vs a shake is told by this | free-ornament.ts:87-93 | D376, D378 | Same-way move after a pause continues a leg, not a new shake | no |
| 14 | Shake ornament only in the first share of a beat from the landing; later, a two-leg shake is "the turn after the note" | mechanics.ts:138-144 | D353 | Late shakes change ornament name | no |
| 15 | Keys start an ornament only if the thumb covers the shake's reach within a time (D1453) | mechanics.ts:383 | D1453 | A slow drift stays plain | no |
| 16 | Swoosh: an upward flick of at least 30 px at 0.7 px/ms | types.ts:71-72; touch-input.ts:411 | none found | Triggers the flick/swoosh effect | yes: no row found |
| 17 | Double-hit guard: a re-strike needs REARM_MS 60 ms (120 ms for a trill) | constants.ts:65-66 | none found | Faster repeated touches do not strike | yes: no row found |
| 18 | Free leg minimum 50 ms | constants.ts:67 | none found | Short legs ignored | yes |
| 19 | Travel threshold TRAVEL_MIN 0.25 of a row and EDGE_SHARE 0.12 of the width as the edge zone | constants.ts:40-42; mechanics.ts:73-75 | none found | Edge touches (near the screen edge) are treated differently: a thumb within 12% of the side edge counts as the edge zone | yes: 12% of 667 is 80 px; of 932 is 112 px, a different physical zone |
| 20 | OWN_FRESH_S 3 s: a thumb's own note stays "fresh" for 3 s | constants.ts:38 | none found | Affects the wait/slur take | yes: no row found |
| 21 | Judging band: PERFECT_MS 70 ms; split floor 60 ms; ladder row at least 18 px | constants.ts:45, 13, 9 | D445 | Narrowest rows are 18 px, so small phones draw fewer rows | no |
| 22 | PAD_SPLIT 136 px and PHONE_LINE 216 px: a screen taller than ~216 px gets the phone layout | scoring.ts:129, 146 | none found | Sets how the pad is split | yes: both phones are 375/430 high; unexplained numbers |
| 23 | Vertical sweep step 0.4 | scoring.ts:142 | none found | Sweep scoring | yes |
| 24 | Pointer capture on touch-down; a failed capture is ignored | PlayArea.tsx:76-80 | none | The lift still arrives | no |
| 25 | `pointercancel` (the system took the touch) stops its note unjudged: no early-let-go penalty | BenchApp.tsx:1768-1769; thumbs.ts:42 | D249 | Palm or system cancel is forgiven | no |
| 26 | A new touch with an id already held first ends the old one | touch-input.ts:30 | none found | Missed lifts do not leave stuck notes | no |
| 27 | A paused game ignores all touches | touch-input.ts:28 | none found | Silent | no |
| 28 | Movement of a touch not in the map is ignored | PlayArea.tsx:89 | none | None | no |
| 29 | No limit on simultaneous touches; a third finger gets a side and is judged like the others | PlayArea.tsx:73-100 (no cap found) | none found | A resting palm or third finger can strike notes | yes: no palm rejection |
| 30 | Strike strength read from the motion sensor shortly after touchdown; absent sensor = no strength | touch-input.ts:55-62 | D425 | Loudness of a touch only | no |
| 31 | Tilt: dead zone 6 degrees, full at 30; steer stops on at 30, off at 10; lean only one way (away) | tilt.ts:19-25 | D1065 | Guitar amp only; judging untouched; no sensor = neutral | no |
| 32 | Bow, guitar, synth hands start from the landing's place across the bar (the "land" across value) | touch-input.ts:41-50 | D1055, D1061, D1158 | The touch position across the bar picks tone/level | no |
| 33 | Sway sets loudness/tone: neutral at 0.5 across; strong zone from 2/3; tau 60 ms | touch-expr.ts:105-125 | D311, D1383 | Loudness is free (the player's own gestures) | no |
| 34 | Pedal take on the road (highway) mode: a landing in a pedal lane takes the pedal and returns | touch-input.ts:33 | none found | Highway only | no |

## Contradictions
- CLAUDE.md "Live hit-tests at 932x430 and 667x375": all px thresholds above are fixed in CSS px and not tested per size in the code I read; EDGE_SHARE is a width share (differs by size).
- D318 ("more accepting of slurs") versus `MECH.slurNext` false (mechanics.ts:198) after D337.
- D486 sets slide minimum 10 px (`slideMinPx`, SLIDE_MIN_PX) but `SLIDE.minPx` is 8 (slide-rule.ts:30).
- CLAUDE.md "Legato = passing a note from thumb to thumb": the code also permits a roll by the same thumb (rule row 3), which is not named in the rule.

## Open questions
- Which of the two doubleMs values (40 and 120) the live play.html uses after `applyNewMech`/`lockMech`; not settled from the code alone.
- Whether the physical-size claim for 667x375 versus 932x430 holds: the code works in CSS px but the thumb-reach tests were not run.
- bow.ts and held.ts thresholds were not read in detail; bow rows above come from the hand constructor only.
- Whether a third simultaneous touch is intended to count.
