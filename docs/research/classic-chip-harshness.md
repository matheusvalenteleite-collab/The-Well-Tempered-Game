# Why CLASSIC CHIP sounds harsh (item C3, 7 Dec 2026)

Measured with tools/touch/listening-session/classic-chip-diagnose.cjs on three pieces (BWV 772, WTC I fugues in C minor and C major, bars 1-9, each voice rendered alone, drums off), against GAME BOY as a reference.

**Not the cause.** Hiss (none: the waves are band-limited, no aliasing), the click at the start of a note (attack click ratio 0.3-0.8, about the same as GAME BOY), and off-harmonic buzz (2.7-8.7%, about the same as GAME BOY).

**The cause.** The top voice is a thin 12.5% pulse wave, played loud, through a lowpass that opens to 9 kHz at each attack and closes to 2.5-4.5 kHz. So 22-36% of the top voice's energy sits above 2 kHz, mostly 2-4 kHz (the range the ear is most sensitive to). Above 4 kHz it is only 1-4%, above 6 kHz under 0.6%.

**The fix.** Two new picker sounds (GAME CONSOLES, right after CLASSIC CHIP), both with the same console idea and no new notes:
- CLASSIC CHIP (SOFT): 25% pulse lead, 50% pulse harmony, filter lowered. Centroid is lower, the bite is gone, the character stays.
- CLASSIC CHIP (SOFTER): 50% pulse plus triangle in every voice, filter lower still. Warm and quiet, a little dull (centroid about 400-500 Hz).

The original CLASSIC CHIP is untouched. Drums are not attached to the new sounds (the chip-presets test allows drums only on the original).

Levels are matched to the original within about 1-3 dB on the kit-off mix. The A/B page clips are level-matched at -20 LUFS.
