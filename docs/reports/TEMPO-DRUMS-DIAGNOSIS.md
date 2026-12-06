# Tempo slider vs drums: diagnosis (read-only, 5 Dec, WTC 3.82)

## Verdict
No path ignores the slider, and no loop sample is pitch-shifted by tempo. Every drum hit is scheduled from the game's own beat length
(step.ts:167 `beatS = timeAt(next+B) - timeAt(next)`, passed to `ch.groove` at step.ts:178), and the game is built with the slider's bpm
(BenchApp.tsx:831; `bpm` at :503). The slider cannot move during a run (`rate` is 1 when `run` is set, :502), so "drums still at the old tempo"
cannot happen. Samples: `playbackRate` in chip/drums.ts:447 and :565 is only timpani pitch retune and GRIDS[style].rate, never tempo.
Score drums, rock, drum-presets and the memo keys use `playedTempo` (score-drums.ts:568/573, rock-drums.ts:113/130, drum-presets.ts:93).
Bossa, pet, latin and brush plans are in ticks, scheduled by `beatS`. The tests (d1480) only grep the source: nothing checks any drum hit at 40% or 200%.

So the owner's complaint is probably about how the drummer REACTS to a tempo change. Likely causes, strongest first:

## 1. The drummer's pattern jumps at thresholds (design, drum-grids.ts:431-443)
`layoutOf` picks the pulse (half-time 0.5, 1, double 2, 4) by the style's bpm range. Probe (this session, drum-grids.ts run under node):
poprock at 50/70/100/140/200 bpm gives r2 r2 r1 r1 r0.5; ballad r1 r1 r0.5; jazz r2 r2 r1 r1 r1.
Moving the slider across a threshold changes the groove's feel in one 5% step (a backbeat suddenly in half-time or double-time),
which sounds like the drums "not following". At 150-200% most pop styles drop to half-time, so the drums sound slower than the piece.
Affects: every GRIDS style (poprock, psych, ballad, shuffle, breakbeat, triphop, jazz, bebop, baiao, machine, house, techno, dnb, linn, lofi, idm,
liebezeit, arcade) = most synth/drum-machine/kit sounds.
Fix (small): either widen the hysteresis (add a bias toward the r the piece has at its centre tempo, e.g. compute r from beatS at centre
and only change it when the played tempo is under 0.6x or over 1.7x), or keep r from the centre tempo and let the existing GRID_STEP_S
thinning (drum-grids.ts:555) handle the fast end. About 10-15 lines in layoutOf plus a `centreBeatS` argument. Needs an A/B listen
(sound change).

## 2. The legacy character presets change DRUMMER with the slider (drum-presets.ts:104-105)
`stylesFor` reads `playedTempo`. acoustic: brushes at a beat of 1.3 s or more, rock under 0.85 s, otherwise jazz; percussion: frame drum
if the piece is compound or a triple under 0.9 s, or the beat is under 0.6 s, else timpani. Anything resolved through
drum-library.ts:472 (readChoice of a stored "acoustic"/"electronic"/"percussion" id) changes kit as the slider crosses a threshold.
Affects: only stored legacy character ids (`tb-lite-drum-preset:<piece>`) and `legacyPresetsFor`; named styles are not affected.
Fix (tiny): in factsOf use `tempoOf(id)` (the piece's centre) for the kit choice, keep `playedTempo` for the clock only
(drum-presets.ts:93 vs a separate `beatS` for style choice). 2 lines.

## 3. Latin pulse is fixed from the NORMAL tempo, not the played one (latin-drums.ts:187)
`pulseOf` uses `TEMPO[f.id].normal`: the grid is 16ths, 8ths or 32nds by the normal tempo only, and `latinPlan` is memoised without tempo
(:194). At 150-200% the 16ths are about 0.09-0.12 s apart with no thinning (the rock and kit paths thin at GRID_STEP_S = 0.085); at 40%
the bar is sparse. Affects: SALSA, CHORINHO and the other latin bands (those with `engine: "latin"`).
Fix (small): add `playedTempo(f.id)` to the key (:194) and to the `qpm` (:187) so the pulse follows the played tempo (the plan then
rebuilds per tempo). 3 lines; sound change, so it needs a listen. (Check it is the same pulse at the centre tempo: `normal` differs from
`tempoOf` on pieces that open FAST.)

## 4. Pre-made sounds (POP CHOIR, CAPELLA RECORDED, DDSP) snap to three steps (tempo-range.ts nearestStep, BenchApp.tsx:500)
The bar looks continuous but only three tempi play; the drums there come with the recording (or the game's drummer at the step bpm).
If the owner tried the bar on those sounds, 5% moves do nothing audible. Not a drum bug; UI cue (TempoBar `steps` prop already exists).

## 5. Memo keys without tempo (low risk, check only)
bossa-drums.ts:70-78, pet-drums.ts:66-71, latin-drums.ts:192 and drum-presets brushMemo (:698) key on `${id}:${beat}:${per}` only. They
store tick positions, so they are correct unless a plan stores seconds. I found none (they only use `beatS` at play time), but the d1480 test
does not cover them.

## Not found
- No playbackRate tied to tempo; no grid re-anchoring on a change (the slider is locked during a run); no fill or bar length computed from
  `tempoOf` (the drum code reads none: tempoOf survives only in lessons.ts, difficulty.ts, HowTo.tsx, material.ts, LabApp.tsx).
- Not run: the full game in a browser (no node_modules here), so the audible effect of 1-3 is inferred from code plus the layoutOf probe.
  Probe file: /tmp/claude-0/s/748765107113/scratchpad/probe.mts (`node --experimental-strip-types`).
