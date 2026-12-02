# Instrument gestures: what is next (handoff, 1 Dec 2026, late evening)

Read this, then `CLAUDE.md`, `docs/SESSIONS.md` (report to the owner only through the COORDINATOR session; the coordinator keeps the
waiting page), `docs/BACKLOG.md` ("Gestures: standing principles", "Instrument gestures, by batches"), `docs/design/GESTURES-MAP.md`
(its two standing principles at the top), and rows D1199, D1240-D1241 (and D1152-D1153, D1178, D1190, D1197 for Batch 3).
Decision numbers: the gesture block D1240-D1249 (D1240, D1241 used; next D1242).

## Done (live in WTC 3.64)
- **PSYCH's guitar plain at the tap, effects by gesture** (D1199, D1240, D1241): on the player's fuzz guitar with the guitarist's
  hands, a tap is today's crunch without the echo; the hold grows a tape echo (rings after the lift); the push steps on a real fuzz
  (latched for the note, the bend kept); the shake rocks a bold wah (after the pedals, a bandpass swept 320-2400 Hz by the thumb's
  swing, a modest shake the whole pedal, the echo ducked while it talks). `PSYCH_FX.on` at play.html's load (new-mech.ts
  `applyGuitarTilt`; GUITAR HANDS off turns it off). Code: `src/touch/psych-fx.ts`, `src/touch/chip/psych-fx-note.ts`; lane
  `guitarFx` in band-fx.ts; test d1199. Page: https://claude.ai/artifact/LGkwWeeV5GhQVmVA29Kt7m (round 2 = the bold wah; the owner
  approved the guitar, and has not yet heard the bold wah: the coordinator's waiting page carries it).
- **Standing principles (D1240, the owner):** (1) the shake gives the most noticeable effect of the three gestures on every
  instrument (it is the hardest to do); (2) "hold grows an echo" is a reusable idea for instruments the owner finds lacking.
- Tools: `tools/touch/gesture/psych-showcase.cjs` (held notes through the game's own thumb reader; `labFx` to change numbers per
  job), `render-hands.cjs` new fields `psychFx`, `shakeReach`, gesture `pushshake`. Measures used: the brightness (1.2-3.5 kHz
  against 0.2-0.7 kHz) and its swing at the shake's rate; loudness by ebur128 windows. Restart vite after editing src.

## Next, in this order
1. **DONE (D1242, WTC 3.66; the owner said yes on 1 Dec). The released shakes' reach (D1240's audit).** On SWITCHED-ON, GAME BOY and TOMITA the
   big stages need a firm, sustained shake: a modest shake (±0.02-0.03 of the bar at 3-5 Hz) on a half-second note reaches only the
   first, mildest stage (measured: energy 0.26 at 0.5 s, 0.4 at 1.5 s). `SHAKE_REACH.gain` (src/touch/synth-hands.ts, 1 = as before)
   multiplies the shake's energy; 2.2 proposed (0.6 by 0.5 s). A/B page: https://claude.ai/artifact/9yybZKNGX4vmStkARHSHwK (send it to
   the coordinator for the owner). On a yes: set the gain to 2.2, a D-row (D1242), test, deploy. Measured: loudness unchanged within
   0.2 LU; timbre motion +31 % on SWITCHED-ON, the level motion +18 % GAME BOY, +25 % TOMITA (whole passages, ungestured notes included).
2. **"Hold grows an echo" elsewhere (proposal, not built; the owner approved the idea).** Fits, from the owner's own notes
   (docs/INSTRUMENT-PROJECT.md): **TOMITA**'s unfinished-fugue voice (his words: "let the gameplay control how present the echo is":
   its always-on slapback becomes the hold's echo); **BERLIN SCHOOL** (the dub he liked: the hold's echo as the dub throw);
   **SUPER 16-BIT** (the SNES's echo buffer, D1153 (4); its sparse trios fuller); **ABBEY ROAD**'s guitars (the tape echo of 1969).
   Not the classical acoustic instruments (D1108). The sounds themselves are the instrument project's: coordinate before changing a
   preset; the echo on the player's note only (as psych-fx-note.ts). A showcase and an A/B page before shipping.
3. Then the earlier order: BERLIN SCHOOL (dub or improve: the owner decides), SUPER 16-BIT, JAZZ QUARTET's piano (a design first),
   Batch 4 after the instrument project's voice engine, the USER'S MANUAL (players are not told the gestures exist).
4. Still open: TOMITA's throw and SWITCHED-ON's ladder not measured on a phone for frame cost; PSYCH's pedalboard adds two 4×
   waveshapers and two delays per held note (a tap's echo nodes freed 0.3 s after the lift; a held note's after 5 s): include it.
