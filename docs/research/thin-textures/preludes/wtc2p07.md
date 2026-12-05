# wtc2p07: Prelude VII in E-flat major (Book II)

## 1. Identity
id wtc2p07 · 9/8 · 2 voices · 71 bars · a pastoral duet · affect: warm and singing.

## 2. What the sources give
- Tomita calls it a "klangvollen Duetts, das ausgiebig von ausgeschriebenen Haltetönen Gebrauch macht" (a sonorous duet that makes extensive use of written-out held notes). **High confidence.**
- There is an early five-bar sketch in A2.
- No slurs are reported.

## 3. Figures (counted in the data)
- All eighths: 323 step, 307 leap.
- Eighths in threes per dotted quarter: 71 mixed, 59 broken, 21 scale. Most are in voice 0 (109); voice 1 has 42.
- Held dyads are written out.
- Sixteenth pairs are rare (8).

## 4. Recipe
```json
{ "id": "wtc2p07", "character": "pastoral, singing", "tempoClass": "andante",
  "metre": [3,1,1,2,1,1,2,1,1],
  "rules": [
    { "voice": "all", "bars": null, "find": "three stepwise 8ths in a dotted quarter", "do": "slur3", "why": "compound-metre grouping", "basis": "treatise", "touches": 63 },
    { "voice": "all", "bars": null, "find": "broken-chord 8ths", "do": "tenuto", "why": "Bach writes the held notes; keep each note full rather than detaching it", "basis": "source", "touches": 177 },
    { "voice": "all", "bars": null, "find": "8th then 8th, leap, not in a broken-chord group", "do": "portato", "why": "gentle separation", "basis": "judgement", "touches": null },
    { "voice": "all", "bars": null, "find": "stepwise 16th pair", "do": "slur2", "why": "", "basis": "treatise", "touches": 16 }
  ],
  "subject": null,
  "breaths": [ { "bar": 36, "reason": "middle cadence (judgement; check against data)" } ],
  "notes": ["No holdOver rule: Bach wrote the holds out. This confirms that the hold-over is mostly a notational matter in Bach's keyboard writing.", "The touches count for the portato rule needs a final script."] }
```

## 5. By family
- **Harpsichord/organ:** as above.
- **Bowed strings:** a natural violin and gamba duet, with one bow per dotted quarter.
- **Winds:** good for two oboes or flute and bassoon.
- **Plucked:** pluck fresh and let the written holds ring, with no slides.
- **Piano and string consort:** no period rules.

## 6. For the player's gestures
- Extra overholding of the broken chords.

## 7. Confidence
- **Medium-high.**
