# wtc2p23: Prelude XXIII in B major (Book II, BWV 892)

## 1. Identity
id wtc2p23 · 4/4 · 2 voices · 46 bars · figuration/concerto-like two-part with scale runs (tirate) · affect: radiant, lively.

## 2. What the sources give
- In the London autograph. Slurs: **not verified**.
- Treatise: tirate (scales) as one sweep; paired sixteenths; leaping eighths detached (general sense, **not verified** by page).

## 3. Figures (counted in the data)
- Stepwise sixteenth pairs from the eighth: treble 99, bass 79 (356 notes).
- Scale runs of ≥ 6 sixteenths: treble 14 runs/102 notes, bass 14/106 (opening scale from B3).
- Beat-groups: treble scalar 30 / broken 49 / mixed 26; bass scalar 28 / broken 20 / mixed 11.
- Eighths: bass step 24 / leap 117; treble step 22 / leap 26.
- Alternating pedal figure: treble 68, bass 48. 32nd runs: 10 groups/32 notes.

## 4. Recipe
```json
{ "id": "wtc2p23", "character": "brillante", "tempoClass": "allegro",
  "metre": [3,1,2,1],
  "rules": [
    { "voice": "all", "bars": null, "find": {"value":480,"motion":"scale","minlen":6}, "do": "slurGroup", "why": "tirata as one sweep", "basis": "treatise", "touches": 208 },
    { "voice": "all", "bars": null, "find": {"value":480,"motion":"step","anchor":"eighth","pairs":true}, "do": "slur2", "why": "as in II/1", "basis": "treatise", "touches": 356 },
    { "voice": "all", "bars": null, "find": {"value":480,"motion":"broken","group":"beat"}, "do": "holdOver", "why": "compound melody", "basis": "judgement", "touches": 276 },
    { "voice": "all", "bars": null, "find": {"value":960,"motion":"leap"}, "do": "staccato", "why": "leaping bass light", "basis": "judgement", "touches": 143 },
    { "voice": "all", "bars": null, "find": {"value":960,"motion":"step"}, "do": "portato", "why": "as in II/1", "basis": "judgement", "touches": 46 },
    { "voice": "all", "bars": null, "find": {"value":240,"run":true,"into":"longer"}, "do": "slurGroup", "why": "embellishment into goal", "basis": "judgement", "touches": 32 }
  ],
  "subject": null,
  "breaths": [ {"bars":[23],"reason":"midpoint (judgement)"} ],
  "notes": ["The tirata rule overrides the pair rule inside runs."] }
```

## 5. By family
- **Harpsichord/organ:** as above.
- **Bowed strings:** runs in one bow; bass leaps off the string.
- **Winds:** slur runs; tongue leaps.
- **Plucked:** runs only as campanella or fresh plucks; no slides.
- **Piano and string consort:** no period rules.

## 6. For the player's gestures (never automatic)
- Terraced contrast between episodes.

## 7. Confidence and open questions
- **Medium.** Open: pairs vs longer slurs inside scalar beats.
