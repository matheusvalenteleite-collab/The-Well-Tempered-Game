# Lift family study, second page: how it was made, and where it stopped

Same method, scripts and thresholds as `../lift-family/` (see its METHOD.md), for four more sounds. Families are in `families2.json`; the hooks are in `src/touch/lift-family.ts` (`plucked`, `voices`, `brass`, `chip`; default OFF, the five first-page families unchanged). Re-make: vite on 5300, `PORT=5300 node render-family.cjs <dir>`, `node calibrate.cjs <dir> write` (twice, delete B, C and sB renders between), `node lift-family-check.cjs <dir>`, then `node build-family-page.cjs <dir>` (refuses unless CHECK.json is ok). **No page was built: three of four families fail a check. Thresholds were not changed.**

## What B does (colour only; never level, never the player's timing)
- **Plucked (guitar quartet, WTC I A minor):** subject +5 dB shelf and a crisp head (rest stroke, nearer the bridge); others -5 dB shelf, and a note ringing into an entry is stopped just before it.
- **Voices (WTC I C major):** subject +6 dB shelf, crisp onset, vibrato on long notes; others -6 dB, no vibrato, a short breath before an entry.
- **Brass (WTC I D minor):** subject +6 dB shelf and a firm attack; others -6 dB and a breath before an entry.
- **Chip (WTC II G-sharp minor):** subject +5 dB shelf, sharper start, vibrato on long notes; others -5 dB.
The first run used +3/+3/+2/+3 dB; the centroid checks failed, so the means were made stronger (the means, not the thresholds).

## Substitutions (the sound's own control cannot do it)
- Voices: the vowel (`open`) is read only by the synthesized fallback, not the recorded singers: a brighter / rounder shelf stands in.
- Brass: `softTongue` needs a `wind` patch (brass has none): others get a rounder shelf and a breath cut instead.
- Chip: the pulse width is not a per-note field of the plain chip voice: brightness (shelf) stands in.
- Plucked: "nearer the bridge" (`pick`) is landing-only: a shelf stands in.
Level: the colour's side effect was undone with `lv.json` per class of note (remainder under 0.1 dB in the last run).

## Result (CHECK.md, CHECK.json)
- **Chip (WTC II g-sharp minor): all checks pass.**
- **Plucked:** check 6 fails on the A stem itself: voice 1 alone is 39/50 clear (needs 90 percent); the first fugue tried (WTC I C major) gave 42/48. The sound's own alto does not show a clear fundamental at the written pitches by this test, with or without the lift.
- **Voices:** check 6 and 7 fail in A itself on three voices (recorded singers: 9 to 22 of 25 to 53 notes clear) and the bass is not audible by the test. A property of the recordings, not of the means. With the stronger means the means checks all pass.
- **Brass:** check 7 (masking) fails in A itself for the bass voice (13 of 45 notes masked); the breath check found no note to cut in this excerpt (the first excerpt, WTC I c minor, gave one note, and had 5 silent notes in check 6).
Only five excerpts exist in `../lift-study/fugues.json` and each family needs its own, so there was no further fugue to try for plucked, voices or brass.
