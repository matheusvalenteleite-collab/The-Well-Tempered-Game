# wtc2p08: Prelude VIII in D-sharp minor (Book II)

## 1. Identity
id wtc2p08 · 4/4 · 2 voices · 36 bars · a two-part invention in binary form · affect: earnest and searching.

## 2. What the sources give
- [B] is earlier than A.
- In bar 20 (beats 2-3) the slurs are imprecisely placed. **A slur exists there, but its exact span is not verified.**
- The mordents in bars 21-23 are only in A.

## 3. Figures (counted in the data)
- Stepwise sixteenth pairs: 115.
- Four-sixteenth groups on the beat: 73 mixed, **37 scale**, 35 broken, 2 turn.
- 32nd groups into a longer note: **47 groups, 177 notes.**
- Eighths: 108 leap, 36 step.

## 4. Recipe
```json
{ "id": "wtc2p08", "character": "earnest, invention", "tempoClass": "moderato",
  "metre": [3,1,2,1],
  "rules": [
    { "voice": "all", "bars": null, "find": "32nd group into a longer note", "do": "slurGroup", "why": "ornamental figure; consistent with Bach's slurring of such figures in Book II", "basis": "treatise", "touches": 177 },
    { "voice": "all", "bars": [20,20], "find": "beats 2-3", "do": "slurGroup", "why": "a slur is in the source (span uncertain)", "basis": "source", "touches": null },
    { "voice": "all", "bars": null, "find": "4 stepwise 16ths on the beat (scale)", "do": "slur4", "why": "", "basis": "judgement", "touches": 148 },
    { "voice": "all", "bars": null, "find": "other stepwise 16th pairs", "do": "slur2", "why": "", "basis": "treatise", "touches": 230 },
    { "voice": "all", "bars": null, "find": "8th then 8th, leap", "do": "half", "why": "", "basis": "treatise", "touches": 108 }
  ],
  "subject": null,
  "breaths": [ { "bar": 16, "reason": "double bar (check exact bar in data)" } ],
  "notes": ["Order of priority: 32nd groups, then scale fours, then pairs.", "The bar 20 rule needs the exact span from a facsimile."] }
```

## 5. By family
- **Harpsichord/organ:** as above.
- **Bowed strings:** a natural violin and cello duet.
- **Winds:** slur the 32nd groups and tongue the leaps.
- **Plucked:** pluck fresh, with slurs only on one string, and no slides.
- **Piano and string consort:** no period rules.

## 6. For the player's gestures
- Lingering on the bar 20 slur.

## 7. Confidence
- **Medium.**
- **Open:** the span of the bar 20 slur (needs the London autograph facsimile).
