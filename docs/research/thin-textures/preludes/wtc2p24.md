# wtc2p24: Prelude XXIV in B minor (Book II, BWV 893)

## 1. Identity
id wtc2p24 · 4/4 · 2 voices · 66 bars · galant melody-and-accompaniment prelude ("modern") · affect: poised, melancholy elegance.

## 2. What the sources give
- Bachvereniging: "one of Bach's 'modern' ones"; parts "at times really divided into a main part and an accompaniment". **Medium-high** (secondary).
- A tempo word ("Allegro") is reported by one secondary source; **not verified**.
- Binary with repeats: **not verified** (not in the repo's repeat list).
- In the London autograph. Slurs: **not verified**.

## 3. Figures (counted in the data)
- Treble values: 203 sixteenths, 182 eighths, 112 quarters. Treble sixteenths step 182 / leap 18; stepwise pairs from the eighth 90 (180 notes).
- Treble quarters starting off the beat (syncopated): 52; eighth → syncopated quarter: 16.
- Treble eighths: step 47 / leap 117 / repeat 11. Bass eighths: step 60 / leap 97.
- Bass quarters: step 35 / leap 89. 32nd runs: few (bar 32, 34).
- Sixteenth runs into a longer note: 37 groups, 212 notes.

## 4. Recipe
```json
{ "id": "wtc2p24", "character": "galant, cantabile", "tempoClass": "andante",
  "metre": [3,1,2,1],
  "rules": [
    { "voice": 0, "bars": null, "find": {"value":480,"motion":"step","anchor":"eighth","pairs":true}, "do": "slur2", "why": "as in II/1", "basis": "treatise", "touches": 180 },
    { "voice": 0, "bars": null, "find": {"value":1920,"pos":960}, "do": "tenuto", "why": "galant syncopation held", "basis": "treatise", "touches": 52 },
    { "voice": "all", "bars": null, "find": {"value":960,"motion":"step"}, "do": "portato", "why": "as in II/1", "basis": "judgement", "touches": 107 },
    { "voice": "all", "bars": null, "find": {"value":960,"motion":"leap"}, "do": "staccato", "why": "accompaniment light", "basis": "judgement", "touches": 214 },
    { "voice": 1, "bars": null, "find": {"value":1920,"motion":"leap"}, "do": "portato", "why": "walking bass", "basis": "judgement", "touches": 89 }
  ],
  "subject": null,
  "breaths": [ {"bars":[32],"reason":"midpoint cadence area (judgement)"} ],
  "notes": ["Treble is the melody, bass the accompaniment: keep the bass detached under a singing treble."] }
```

## 5. By family
- **Harpsichord/organ:** as above.
- **Bowed strings:** melody slurred in pairs, bass separate strokes.
- **Winds:** tongue eighths lightly, slur pairs.
- **Plucked:** fresh plucks; no slides.
- **Piano and string consort:** no period rules.

## 6. For the player's gestures (never automatic)
- Melody over accompaniment balance is the game's; the player may shape phrases.

## 7. Confidence and open questions
- **Medium.** Open: tempo word; binary status.
