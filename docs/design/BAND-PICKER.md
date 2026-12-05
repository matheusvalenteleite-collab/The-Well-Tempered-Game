# Band picker (mock-ups, D1770-D1771)

Owner's wish (5 Dec): choosing PSYCH for a two-part piece opens a second screen, a pixel stage where you pick which two instruments play, as in an SNES or Game Boy character select.

**Mock-ups (clickable, private):** https://claude.ai/artifact/MeG9vwBYaEGdwUzY5JEsh9

## Findings
- PSYCH = preset id `krautrock` in `src/touch/sound/presets.ts`. Roster (`slots`): Mellotron flute (k2Tron), combo organ (k2Synth), clean guitar (k2Clean), fuzz guitar (k2Fuzz), Moog bass (k2Moog). Drums and groove (motorik, rock kit) are always on.
- Today's fixed assignment `by[n]`, high voice first: 2 = organ, Moog; 3 = organ, fuzz, Moog; 4 = Mellotron, organ, fuzz, Moog; 5 = all five.

## Variants (all at 667x375 and 932x430, thumbs on the side bars)
- **A, stage line-up:** five players on a stage, a cursor walks along them; left thumb moves, right thumb picks/undoes, START confirms.
- **B, select grid:** portraits in the centre, one big card per voice at the sides (high left, low right); tap a card then a portrait. "?" = band's choice.
- **C, band room:** players loiter; tap one and they hop onto the lit stage in register order. Drummer dimmed at the back.

## Generalisation
One screen driven by the sound's roster and the piece's voice count. Mock-up strip shows JAZZ QUARTET, SALSA, CHORINHO, ABBEY ROAD with the same sprite kit.

## Open for the owner
1. ~~Which variant~~ Decided (D1772): C, Band room.
2. Register-sorted voices (proposed) or explicit high/low slots.
3. Bands with fewer distinct players than voices: skip the picker, or list the distinct players only.
