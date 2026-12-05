# wtc2p12: Prelude XII in F minor (Book II)

## 1. Identity
id wtc2p12 · 2/4 · 2 voices plus dyads · 70 bars · eighth upbeat · a binary piece in galant style with sighs · affect: plaintive.

## 2. What the sources give
- The early version survives only in the Kirnberger circle. P 591 calls it "Fantasia".
- B1 adds ornaments in bars 1-2 and 13f, and **slurs in bars 11 and 57f** (plus an alto tie).
- **The slur in bar 60** is in A2 and B2. **High confidence that the slurred sighs are Bach's.**

## 3. Figures (counted in the data)
- Sigh pairs (a downbeat eighth falling a step to the next eighth): **17.** For example bar 11 (A♭/C to B♭/D♭) and bars 57-58 (F/A♭ to E/G).
- 32nd and turn groups: 9 groups, 45 notes.
- Stepwise sixteenth pairs: 49.
- Eighths: 50 step, 63 leap, 17 repeated.

## 4. Recipe
```json
{ "id": "wtc2p12", "character": "plaintive, galant", "tempoClass": "andante",
  "metre": [2,1],
  "rules": [
    { "voice": "all", "bars": null, "find": "downbeat 8th falling a step to the next 8th (sigh)", "do": "slur2", "why": "Bach slurs sighs in bars 11, 57f and 60", "basis": "source", "touches": 34 },
    { "voice": "all", "bars": null, "find": "32nd/turn group into a longer note", "do": "slurGroup", "why": "ornament", "basis": "treatise", "touches": 45 },
    { "voice": "all", "bars": null, "find": "stepwise 16th pair", "do": "slur2", "why": "", "basis": "treatise", "touches": 98 },
    { "voice": "all", "bars": null, "find": "8th then 8th, leap", "do": "half", "why": "", "basis": "treatise", "touches": 63 }
  ],
  "subject": null,
  "breaths": [ { "bar": 28, "reason": "double bar region (check in data)" } ],
  "notes": ["The sigh's second note is played short (lastShort)."] }
```

## 5. By family
- **Harpsichord/organ:** as above.
- **Bowed strings:** one bow per sigh.
- **Winds:** slur the sighs.
- **Plucked:** fresh plucks, with no slides.
- **Piano and string consort:** no period rules.

## 6. For the player's gestures
- Leaning on the sigh's first note.

## 7. Confidence
- **High** for the sighs.
