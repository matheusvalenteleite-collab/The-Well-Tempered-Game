# wtc2p15: Prelude XV in G major (Book II, BWV 884)

## 1. Identity
id wtc2p15 · 3/4 · 2 voices · 48 bars · binary dance-like two-part (24+24, with repeats per the repo's tempi list) built on pedal-note (bariolage) figuration · affect: bright, open, playful.

## 2. What the sources give
- In the London autograph. **High confidence.** Slurs there: **not verified**.
- Bachvereniging names BWV 902a as an earlier prelude once paired with this fugue (considered "too simple"); its relation to this prelude: **not verified**.
- Treatise: pairing stepwise sixteenths from the beat; separating leaping eighths (Quantz/C.P.E. Bach, general sense, pages **not verified**).
- Repeats: listed as binary with repeats in `src/touch/tempi.ts`; data has no repeats expanded.

## 3. Figures (counted in the data)
- Alternating pedal-note figure (x p y p): treble 120, bass 95 (~215 pedal notes, ~215 moving notes).
- Stepwise sixteenth pairs from the eighth: treble 44, bass 22 (132 notes).
- Eighths: bass step 54 / leap 70; treble step 43 / leap 36.
- Beat-groups: treble broken 50 / mixed 18 / scalar 9; bass broken 47 / mixed 12 / scalar 3.
- 32nd runs into a longer note: 14 groups, 54 notes.
- Two very long notes at the opening (17280 and 18720 ticks): probably a data artefact, worth checking.

## 4. Recipe
```json
{ "id": "wtc2p15", "character": "leggiero, dance", "tempoClass": "allegro",
  "metre": [3,1,2],
  "rules": [
    { "voice": "all", "bars": null, "find": {"figure":"alternating pedal","role":"pedal"}, "do": "half", "why": "the pedal note is a light repeated reference", "basis": "judgement", "touches": 215 },
    { "voice": "all", "bars": null, "find": {"figure":"alternating pedal","role":"moving"}, "do": "holdOver", "why": "the moving notes form the real melody (compound melody)", "basis": "judgement", "touches": 215 },
    { "voice": "all", "bars": null, "find": {"value":480,"motion":"step","anchor":"eighth","pairs":true}, "do": "slur2", "why": "as in II/1", "basis": "treatise", "touches": 132 },
    { "voice": "all", "bars": null, "find": {"value":960,"motion":"step"}, "do": "portato", "why": "as in II/1", "basis": "judgement", "touches": 97 },
    { "voice": "all", "bars": null, "find": {"value":960,"motion":"leap"}, "do": "staccato", "why": "dance lightness", "basis": "judgement", "touches": 106 },
    { "voice": "all", "bars": null, "find": {"value":240,"run":true,"into":"longer"}, "do": "slurGroup", "why": "embellishment into its goal", "basis": "judgement", "touches": 54 }
  ],
  "subject": null,
  "breaths": [ {"bars":[24],"reason":"end of first half (binary)"} ],
  "notes": ["Pedal rules override pair rules where they overlap.", "holdOver not in wtc-reading/2: until it is, the moving notes play ordinary."] }
```

## 5. By family
- **Harpsichord/organ:** as above.
- **Bowed strings:** true bariolage: pedal on the open/adjacent string, slurred across strings.
- **Winds:** the pedal figure is awkward; tongue lightly, slur pairs; breathe at bar 24.
- **Plucked:** natural (campanella); let moving notes ring; no slides.
- **Piano and string consort:** no period rules.

## 6. For the player's gestures (never automatic)
- Terraced contrast on the repeat (second time softer or on another manual).

## 7. Confidence and open questions
- **Medium:** pedal figure reading. **Open:** the long opening notes in the data; the BWV 902a link.
