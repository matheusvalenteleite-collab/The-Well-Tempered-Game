# wtc2p10: Prelude X in E minor (Book II)

## 1. Identity
id wtc2p10 · 3/8 · 2 voices · 108 bars (data) · a binary two-part piece in the manner of a gigue or corrente · affect: lively, angular.

## 2. What the sources give
- A is a fair copy with many added ornaments.
- B1 adds a 32nd passing note in the figure at bars 3, 4, 12 and 22.
- B1 also adds "ein Bogen und Triller in T 52" (a slur and a trill in bar 52). **High confidence: a source slur exists.**

## 3. Figures (counted in the data)
- Sixteenth pairs per eighth: 162 scale, 184 broken.
- 32nd groups into a longer note: **26 groups, 98 notes.**
- Dotted figures: 20. Eighths: 65 step, 54 leap.
- Data quirk: bar 48 appears twice.

## 4. Recipe
```json
{ "id": "wtc2p10", "character": "lively, angular", "tempoClass": "allegro",
  "metre": [3,1,1],
  "rules": [
    { "voice": "all", "bars": null, "find": "32nd figure into a longer note", "do": "slurGroup", "why": "B1's 32nd additions are ornaments; a slur in bar 52 is in the source", "basis": "source", "touches": 98 },
    { "voice": "all", "bars": null, "find": "stepwise 16th pair", "do": "slur2", "why": "", "basis": "treatise", "touches": 324 },
    { "voice": "all", "bars": null, "find": "broken-chord 16th pairs", "do": "half", "why": "angular figures are detached", "basis": "judgement", "touches": 368 },
    { "voice": "all", "bars": null, "find": "8th then 8th, leap", "do": "staccato", "why": "", "basis": "treatise", "touches": 54 }
  ],
  "subject": null,
  "breaths": [ { "bar": 54, "reason": "double bar (approximate)" } ],
  "notes": ["Bar 48 is duplicated in the data: check before applying bar-ranged rules."] }
```

## 5. By family
- **Harpsichord/organ:** as above.
- **Bowed strings:** violin duet, with the broken figures played spiccato.
- **Winds:** slur the 32nds and tongue the rest.
- **Plucked:** pluck fresh, with no slides.
- **Piano and string consort:** no period rules.

## 6. For the player's gestures
- None in particular.

## 7. Confidence
- **Medium-high.**
