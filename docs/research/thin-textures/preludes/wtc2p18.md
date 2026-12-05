# wtc2p18: Prelude XVIII in G♯ minor (Book II, BWV 887)

## 1. Identity
id wtc2p18 · 4/4 · 2 voices · 50 bars · binary with repeats, galant two-part with echo effects · affect: elegant, plaintive, sighing.

## 2. What the sources give
- **Bach's own "piano" and "forte"**: the Bachvereniging calls this "the only notation of the dynamic indicators piano and forte" in the WTC and suggests a two-manual harpsichord; it describes "simple leaps in the left hand and elegant little sighs in the right". **High confidence** that the marks exist; their exact bars in the autograph **not verified**.
- In the London autograph, ff. 15r–15v (autograph hand). Slurs: **not verified**.
- Under the owner's wall, the p/f marks go to the player's gestures, never to the automatic reading.

## 3. Figures (counted in the data)
- Iambic sighs: off-beat eighth → quarter on the beat, in sixths, treble: 11 groups, 46 notes.
- Drum / alternating-pedal sixteenths: bass 186, treble 83.
- Stepwise sixteenth pairs from the eighth: treble 72, bass 53 (250 notes).
- Bass eighths: step 48 / leap 64. 32nd runs: 7 groups, 21 notes.

## 4. Recipe
```json
{ "id": "wtc2p18", "character": "grazioso, sighing", "tempoClass": "andante",
  "metre": [3,1,2,1],
  "rules": [
    { "voice": 0, "bars": null, "find": {"value":960,"pos":"offbeat","then":{"value":1920,"anchor":"beat"}}, "do": "slur2", "why": "Bach's 'little sighs': the pair joined, the second released", "basis": "source", "touches": 46 },
    { "voice": "all", "bars": null, "find": {"figure":"alternating pedal","value":480}, "do": "half", "why": "drum bass light", "basis": "judgement", "touches": 269 },
    { "voice": "all", "bars": null, "find": {"value":480,"motion":"step","anchor":"eighth","pairs":true}, "do": "slur2", "why": "as in II/1", "basis": "treatise", "touches": 250 },
    { "voice": 1, "bars": null, "find": {"value":960,"motion":"step"}, "do": "portato", "why": "as in II/1", "basis": "judgement", "touches": 48 },
    { "voice": 1, "bars": null, "find": {"value":960,"motion":"leap"}, "do": "staccato", "why": "Bach's 'simple leaps' light", "basis": "judgement", "touches": 64 },
    { "voice": "all", "bars": null, "find": {"value":240,"run":true,"into":"longer"}, "do": "slurGroup", "why": "embellishment into goal", "basis": "judgement", "touches": 21 }
  ],
  "subject": null,
  "breaths": [ {"bars":[24],"reason":"end of first half (binary; exact bar not verified)"} ],
  "notes": ["The sigh rule overrides the pair rule."] }
```

## 5. By family
- **Harpsichord/organ:** as above; manual changes are the player's.
- **Bowed strings:** sighs slurred with a release; drum bass short on the string.
- **Winds:** sighs slurred, drum bass tongued lightly.
- **Plucked:** sighs as hammer/pull-off only on one string; no slides.
- **Piano and string consort:** no period rules.

## 6. For the player's gestures (never automatic)
- **Bach's own p/f**: echo contrasts by manual change or the player's loudness gesture.

## 7. Confidence and open questions
- **High:** p/f exist. **Open:** exact bars of p/f; first-half bar.
