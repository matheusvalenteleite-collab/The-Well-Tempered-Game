# Lift study: how the five versions are made

Passages (fugues.json): WTC II/18 bars 1-14, I/2 bars 10-18, I/6 bars 1-9 (the player is the middle voice), I/1 bars 1-7, I/20 bars 10-18 (the player is the tenor). Harpsichord (sampled). The same passage and the same player voice in all five versions. The player's line is scripted (render.cjs `PLAYLINE`): every written note of that voice, through the game's own player path (touch, balance, entry lift).

| | entry lift (player / band) | what changes |
|---|---|---|
| A no lift | 0 / 0 dB | nothing |
| B as now | +2 / +1 dB | the game's defaults |
| C your voice only | +2 / 0 dB | the player's own entries only |
| D performer's lift | 0 / 0 dB | time and touch only (below) |
| E engineer's lift | 0 / 0 dB | offline carve (below) |

Defaults are unchanged: `ENTRY` and `PERF` in `src/touch/player-lift.ts` start at the game's values (2 / 1, PERF off); only render.cjs's `LIFT_MODE` changes them.

## D, in `src/touch/lift-perf.ts` (used by `src/bench/game/step.ts`, band voices only; the player's entries get rules i and ii)
1. A note of another voice still sounding at an entry's first onset ends 40 ms early (at most 25% of its length).
2. In the entry's first bar, the other voices' notes are shortened by 10% of their length (at most 50 ms).
3. The entering band voice's first note starts 25 ms early.
No note is added or dropped, no level moves; ornamented notes are left alone.

## E, in `carve.cjs`
Each voice is rendered alone (stems, entries at 0 dB). For every subject note, every other voice except the lowest gets a peaking cut of 2 dB, half an octave wide (RBJ biquad, Q = 2.87), centred on the subject note's pitch, faded in and out over 80 ms (40 ms where two subject notes join), only while the subject note sounds. The subject's own voice and the bass are never cut. The clip is **A's mix plus the change the cut makes to each stem** (not a sum of the cut stems): the sum of the solo stems differs from the full mix by 19 to 49 dB below it (the mix is rendered with its own chain; the cause is unexplained and stable), so building E from the stems would change more than the carve. Outside the carve windows E is sample-for-sample A (checked).

## Loudness in the clips
One gain per fugue (A at -22 dBFS RMS, no peak above -1 dBFS in any version), the same for A-E, so the 1-2 dB steps are kept. Mono, 32 kHz, 64 kbps mp3, 20 ms fade in, 400 ms fade out.

Files: `render-all.cjs` (renders), `carve.cjs` (E), `lift-check.cjs` (checks, writes CHECK.md and CHECK.json), `build-page.cjs` (mp3 and page), `common.cjs` (shared).
