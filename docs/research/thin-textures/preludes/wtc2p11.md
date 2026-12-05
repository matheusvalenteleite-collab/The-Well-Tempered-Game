# wtc2p11: Prelude XI in F major (Book II)

## 1. Identity
id wtc2p11 · 3/2 · 4 voices in the data (up to 5 in the score) · 72 bars · a flowing, pastoral, lute-like polyphony · affect: tender, gently flowing.

## 2. What the sources give
- Tomita: "Bei der Vier-Noten-Figur … sind in A viele Bögen nachträglich ergänzt worden, ein Hinweis darauf, dass Bach diese Handschrift im Unterricht benutzte" (in A many slurs on the four-note figure were added later, a sign that Bach used this manuscript for teaching). **High confidence.**

## 3. Figures (counted in the data)
- Four eighths per half note: **66 scale**, 15 mixed, 2 turn, 1 repeated.
- Eighth pairs per quarter: 293 scale.
- Eighths overall: 731 step, 33 leap.

## 4. Recipe
```json
{ "id": "wtc2p11", "character": "flowing, tender", "tempoClass": "andante",
  "metre": [3,1,2,1,2,1],
  "rules": [
    { "voice": "all", "bars": null, "find": "4 stepwise 8ths from the minim beat", "do": "slur4", "why": "Bach added these slurs in A while teaching (Tomita)", "basis": "source", "touches": 264 },
    { "voice": "all", "bars": null, "find": "other stepwise 8th pairs", "do": "slur2", "why": "", "basis": "treatise", "touches": null },
    { "voice": "all", "bars": null, "find": "8th leap", "do": "portato", "why": "", "basis": "judgement", "touches": 33 }
  ],
  "subject": "the four-eighth figure: slurred",
  "breaths": [ { "bar": 36, "reason": "double bar region (check in data)" } ],
  "notes": ["This is the clearest source evidence for slurring in Book II preludes 1-12."] }
```

## 5. By family
- **Harpsichord/organ:** as above.
- **Bowed strings:** one bow per four-note figure (viol consort).
- **Winds:** slur each four, tonguing at the minim.
- **Plucked:** lute-like slurs only on one string, otherwise fresh plucks, with no slides.
- **Piano and string consort:** no period rules.

## 6. For the player's gestures
- Varying the length of the slur.

## 7. Confidence
- **High.**
