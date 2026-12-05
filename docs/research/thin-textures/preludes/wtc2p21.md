# wtc2p21: Prelude XXI in B♭ major (Book II, BWV 890)

## 1. Identity
id wtc2p21 · 12/16 · 2 voices · 87 bars · binary with repeats, sonata-like, gigue-like lilt with hand crossings · affect: brilliant, buoyant.

## 2. What the sources give
- Bachvereniging: Bach "readily embraced the modern sonata form, in his own way"; notes hand crossings. **Medium-high** (secondary).
- In the London autograph. Slurs: **not verified**. Binary with repeats per `src/touch/tempi.ts`.
- Hand crossings in the data: treble below G3 in bars 14-17, 39-41, 76; bass above C5 in bars 37-38.

## 3. Figures (counted in the data)
- Three-sixteenth groups per dotted-eighth beat, scalar: treble 84, bass 115 (597 notes); with a leap: 78 / 80.
- Eighth + sixteenth (long-short): 24 / 23. Dotted eighth + sixteenth: 3 / 9.
- Syncopations: 15 / 2. 32nd runs: 5 groups/25 notes.

## 4. Recipe
```json
{ "id": "wtc2p21", "character": "brillante, gigue lilt", "tempoClass": "allegro",
  "metre": [3,1,1,2,1,1,2,1,1,2,1,1],
  "rules": [
    { "voice": "all", "bars": null, "find": {"value":480,"motion":"step","group":"beat3"}, "do": "slur3", "why": "one slur per beat of three", "basis": "judgement", "touches": 597 },
    { "voice": "all", "bars": null, "find": {"value":480,"motion":"broken","group":"beat3"}, "do": "holdOver", "why": "broken figures as compound melody", "basis": "judgement", "touches": 474 },
    { "voice": "all", "bars": null, "find": {"value":960,"then":480}, "do": "tenuto", "why": "gigue lilt: long full, short light", "basis": "treatise", "touches": 94 },
    { "voice": "all", "bars": null, "find": {"value":240,"run":true,"into":"longer"}, "do": "slurGroup", "why": "embellishment into goal", "basis": "judgement", "touches": 25 }
  ],
  "subject": null,
  "breaths": [ {"bars":null,"reason":"end of first half: bar not determined in the data"} ],
  "notes": ["holdOver not in wtc-reading/2: until it is, leaping groups play ordinary.", "Hand crossings must stay playable on the thumb layout."] }
```

## 5. By family
- **Harpsichord/organ:** as above.
- **Bowed strings:** slurred triplets per beat; lifted short notes.
- **Winds:** slur three, tongue the leaping groups.
- **Plucked:** fresh plucks on leaps; no slides.
- **Piano and string consort:** no period rules.

## 6. For the player's gestures (never automatic)
- Terraced contrast between sections; register colour in the hand crossings.

## 7. Confidence and open questions
- **Medium.** Open: midpoint bar; per-beat slur3 vs pairs.
