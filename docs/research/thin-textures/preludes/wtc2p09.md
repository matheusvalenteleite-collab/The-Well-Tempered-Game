# wtc2p09: Prelude IX in E major (Book II)

## 1. Identity
id wtc2p09 · 3/4 (per data) · 3 voices · 54 bars · a pastoral, cantabile binary piece over an opening pedal · affect: serene.

## 2. What the sources give
- The soprano tie in bar 39 is uncertain.
- The texture thickens toward the end.
- The ornaments in bars 40 and 43 are late additions.
- No slurs are reported.

## 3. Figures (counted in the data)
- Stepwise sixteenth pairs: 140.
- Four-sixteenth groups on the beat: 23 mixed, 16 turn, 12 scale, 9 broken.
- Eighths: 115 step, 99 leap, 40 repeated.

## 4. Recipe
```json
{ "id": "wtc2p09", "character": "serene, cantabile", "tempoClass": "andante",
  "metre": [3,1,2],
  "rules": [
    { "voice": "all", "bars": null, "find": "4 16ths on the beat forming a turn", "do": "slur4", "why": "turn figures are ornamental", "basis": "treatise", "touches": 64 },
    { "voice": "all", "bars": null, "find": "other stepwise 16th pairs", "do": "slur2", "why": "", "basis": "treatise", "touches": 280 },
    { "voice": "all", "bars": null, "find": "8th then 8th, step", "do": "portato", "why": "cantabile walking", "basis": "judgement", "touches": 115 },
    { "voice": "all", "bars": null, "find": "repeated 8ths", "do": "portato", "why": "re-strike", "basis": "treatise", "touches": 40 }
  ],
  "subject": null,
  "breaths": [ { "bar": 24, "reason": "double bar region (check in data)" } ],
  "notes": ["The pedal notes at the opening are written long; do not shorten them."] }
```

## 5. By family
- **Harpsichord/organ:** as above. The organ suits the pedal.
- **Bowed strings:** a gamba consort style.
- **Winds:** flute and oboe.
- **Plucked:** pluck fresh, with no slides.
- **Piano and string consort:** no period rules.

## 6. For the player's gestures
- Overholding the pedal.

## 7. Confidence
- **Medium.**
- **Open:** the bar 39 tie.
