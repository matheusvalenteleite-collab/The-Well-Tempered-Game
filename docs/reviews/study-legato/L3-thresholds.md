# L3. Thumb thresholds and stray notes (dev branch, 6 Dec)

Written by a Sonnet helper (read-only) and condensed by the lead. Line numbers are approximate. The millimetre figures assume 6.7″ and 4.7″ screens: about 6.0 px/mm at 932×430 and 6.4 px/mm at 667×375.

## Headlines
1. **D1951 (forgive late more than early) is not in the code.** The early and late windows are both 250 ms, scaled to the passage's tempo (`mechanics.ts` `relMs`, reference 360 ms, floor 30 ms). The only late lean is on strong beats and dissonances (D325b). The thumbs have not yet been measured on either phone.
2. **No palm or big-contact rejection.** The play area ignores contact size, pressure and pointer type. Every touch is accepted.
3. **The likeliest source of stray notes is the string-consort buttons** (`ConsortStops.tsx`). They are 13 px (about 2 mm) high with 2 px gaps, against a thumb contact of 10 to 14 mm. Organ and harpsichord pistons are 28 px (about 4.6 mm) with 4 px gaps.
   - A touch that *starts* on a button never plays a note: the button captures it.
   - A touch that lands in a gap or just above a button goes to the play area as a note touch. It sounds, or it is counted as a silent stray (D293) and the score slips.
4. **Fixed-pixel thresholds do not scale with the phone.** Pixel density is almost the same on both phones, but bars are 34 mm wide at 932 against 23 mm at 667, and rows are 13 % lower on the smaller phone. Thresholds set as fractions of a bar or a row shrink with the screen. The fixed-pixel ones stay the same physical size: shake reach floor 3 px, slide minimum 8-10 px, same-thumb 24 px, swoosh 30 px, stroke 6 px.

## Thresholds that bear on legato

| Threshold | Value | Where | Comment |
|---|---|---|---|
| Legato gap (cancelled touch) | max(90 ms scaled, 0.35 × note) | `articulation.ts:34` | not the same as the 25 ms ear gap (`GLENN.joinGapMs`, D376) |
| Takeover, slide or wait | 120 ms | `constants.ts` SLIDE_TAKE_MS; MECH waitTakeMs (D318, D329) | |
| Same-thumb roll | within 24 px (about 4 mm) of a thumb still down | SAME_THUMB_PX (D318) | smaller than a contact; on the smaller phone a nearby hand-over is read as the same thumb more often |
| Prepared landing | 20 ms frame; prepare on, slurNext off | PREP_FRAME_MS (D334, D337) | |
| Double strike | 40 ms (classic 120) | DOUBLE_MS (D290, D329) | fixed, not tempo-scaled |
| Slide share / minimum | 0.5 of the interval / 8-10 px (about 1.5 mm) | `slide-rule.ts`, `mechanics.ts`, `constants.ts` (three copies) | the minimum is under a contact's width: a tap that rolls a little can read as a slide |
| Slide block / far / confirm / settle / too late | 0.25 row / 2 rows / 60 ms / 40 ms / 450 ms | `slide-rule.ts` (D486) | |
| Sideways drift during a slide | 0.75 lane | `touch-input.ts` ~297 | |
| Side assignment | a landing on the half where a thumb is already down goes to the other thumb | `proto-game.ts:1198` (D318) | assumes thumbs come in from the edges |

The other thresholds (shake, bow, stroke, swoosh, sway, timing) are listed in the helper's full report. Shake reach is 3 px against a measured still-thumb jitter of up to 2.3 px (D378): very tight, but the owner chose "very subtle".

## If index fingers replace thumbs
- **Shake:** probably better.
- **Sway:** worse. Sideways range is already 23 mm on the smaller phone and index fingers sway less, so sway needs more gain or smoothing.
- **Hand assignment and same-thumb:** these decisions will misfire more often, because index fingers come from the middle and cross.
- **Contact:** smaller contacts, but in bed knuckles and palms touch the screen.
- So the D1951 measurement should record finger type and contact size.

## Proposed (not done; for the coordinator to schedule after the owner says yes)
1. **Measure first (D1951).** Log every touch's offset from its note, its contact size and whether it was a thumb or an index finger, on both phones, before any window changes.
2. **Consort buttons first (D1954).** At least 7 mm high, gaps folded into the buttons, and a short guard band above the strip where a starting touch is ignored.
3. **Palm and big-contact rejection.**
4. **Owner's choice:** should fixed-pixel thresholds stay physical (mm) or scale to the screen? Should the slide minimum go up to about half a contact (5 mm) so a rolled tap stops reading as a slide?
