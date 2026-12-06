# wtc2p19: Prelude XIX in A major (Book II, BWV 888)

## 1. Identity
id wtc2p19 · 12/8 · 3 voices · 33 bars · pastoral three-part sinfonia · affect: gentle, flowing, rustic calm.

## 2. What the sources give
- In the London autograph. Slurs: **not verified**.
- Pastoral 12/8: the dotted quarter is the beat; legato within the beat is the conventional reading (judgement, supported in general by treatises; page **not verified**).

## 3. Figures (counted in the data)
- Eighths by step: 125 / 122 / 115 (362); by leap: 52 / 37 / 60 (149).
- Quarter + eighth (long-short): 13 / 7 / 32 = 52 pairs, 104 notes.
- Long notes (≥ dotted half): 37 / 41 / 20. Syncopations: 9 / 7 / 2.
- Stepwise three-eighth groups exactly on the beat: only 17 (so slur3 per beat would miss most).

## 4. Recipe
```json
{ "id": "wtc2p19", "character": "pastorale, dolce", "tempoClass": "andante",
  "metre": [3,1,1,2,1,1,2,1,1,2,1,1],
  "rules": [
    { "voice": "all", "bars": null, "find": {"value":960,"motion":"step","within":"beat"}, "do": "slurGroup", "why": "pastoral eighths legato within the dotted-quarter beat", "basis": "judgement", "touches": 362 },
    { "voice": "all", "bars": null, "find": {"value":960,"motion":"leap"}, "do": "portato", "why": "soft separation on leaps", "basis": "judgement", "touches": 149 },
    { "voice": "all", "bars": null, "find": {"value":1920,"then":960}, "do": "tenuto", "why": "siciliano-like lilt: quarter full, eighth light", "basis": "judgement", "touches": 104 },
    { "voice": "all", "bars": null, "find": {"min":2880}, "do": "tenuto", "why": "held notes sing through", "basis": "judgement", "touches": 98 },
    { "voice": "all", "bars": null, "find": {"syncopated":true}, "do": "lean", "why": "tied dissonance leaned on by timing", "basis": "treatise", "touches": 18 }
  ],
  "subject": null,
  "breaths": [ {"bars":[8,16,24],"reason":"phrase ends (judgement)"} ],
  "notes": ["The 'within beat' boundary is a slur-break at each dotted quarter."] }
```

## 5. By family
- **Harpsichord/organ:** as above.
- **Bowed strings:** one bow per dotted-quarter beat.
- **Winds:** ideal; slur per beat, breathe at phrase ends.
- **Plucked:** fresh plucks on leaps; no slides.
- **Piano and string consort:** no period rules.

## 6. For the player's gestures (never automatic)
- Gentle lilt (long-short timing of the beat).

## 7. Confidence and open questions
- **Medium.** Open: per-beat slurs vs longer legato; owner's ear.
