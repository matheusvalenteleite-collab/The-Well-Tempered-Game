# wtc2p22: Prelude XXII in B♭ minor (Book II, BWV 891)

## 1. Identity
id wtc2p22 · 4/4 (alla breve feel; an alla breve sign **not verified**) · 3 voices · 83 bars · fugal/imitative prelude in stile antico-like counterpoint · affect: grave, intense, inexorable.

## 2. What the sources give
- In the London autograph. Slurs: **not verified**.
- Imitative: a head motif in all voices, rectus and inversus (counted below).
- Treatise: stile antico counterpoint wants clear, separated quarters and paired eighths (general sense; **not verified** by page).

## 3. Figures (counted in the data)
- Head motif (four stepwise descending eighths, then a rising step and a leap): 14 entries — rectus v0 bars 1, 8, 31, 55; v1 25, 33, 62; v2 25, 42, 47; inversus v2 5, 6, 59, 60.
- Stepwise eighth pairs from the quarter: 79 / 74 / 140 (586 notes). Eighth leaps: 36 / 33 / 71.
- Quarters: step 27 / 33 / 19; leap 55 / 42 / 52; repeated 25 / 19 / 6.
- Syncopations vs the half note: 6 / 12 / 1. Long notes (≥ whole): 24 / 33 / 16.

## 4. Recipe
```json
{ "id": "wtc2p22", "character": "grave, contrapuntal", "tempoClass": "moderato",
  "metre": [3,1,2,1],
  "rules": [
    { "voice": "all", "bars": null, "find": {"value":960,"motion":"step","anchor":"quarter","pairs":true}, "do": "slur2", "why": "eighths paired", "basis": "treatise", "touches": 586 },
    { "voice": "all", "bars": null, "find": {"value":1920,"motion":"step"}, "do": "portato", "why": "separated quarters", "basis": "treatise", "touches": 79 },
    { "voice": "all", "bars": null, "find": {"value":1920,"motion":"leap"}, "do": "portato", "why": "same", "basis": "treatise", "touches": 149 },
    { "voice": "all", "bars": null, "find": {"value":1920,"motion":"rep"}, "do": "half", "why": "repeated notes need a clear gap", "basis": "treatise", "touches": 50 },
    { "voice": "all", "bars": null, "find": {"min":3840}, "do": "tenuto", "why": "long notes hold", "basis": "judgement", "touches": 73 },
    { "voice": "all", "bars": null, "find": {"syncopated":true,"across":3840}, "do": "lean", "why": "suspensions", "basis": "treatise", "touches": 19 }
  ],
  "subject": "head motif: 4 descending stepwise eighths + quarter; 14 entries (bars above)",
  "breaths": [ {"bars":[24,54],"reason":"before entries (judgement)"} ],
  "notes": ["The subject is played the same way at every entry."] }
```

## 5. By family
- **Harpsichord/organ:** as above; organ very suitable.
- **Bowed strings:** separate bows for quarters; pairs slurred.
- **Winds:** tongue quarters, slur pairs.
- **Plucked:** fresh plucks; no slides.
- **Piano and string consort:** no period rules.

## 6. For the player's gestures (never automatic)
- Bringing out entries (the player's own loudness); registration changes at sections.

## 7. Confidence and open questions
- **Medium.** Open: alla breve sign; pairing at 108 ♩.
