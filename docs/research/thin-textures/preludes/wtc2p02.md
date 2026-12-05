# wtc2p02: Prelude II in C minor (Book II)

## 1. Identity
id wtc2p02 · 4/4 · 2 voices · 28 bars · two-part binary invention · affect: grave and restless, a minor-key allemande.

## 2. What the sources give
- Bach's autograph [B] is lost. A has the piece. There is no early version. Tomita suggests it may first have been notated in Dorian.
- The report mentions **no slurs or articulation marks.** Bach left it unmarked, so everything below is treatise or judgement.
- Ledbetter's genre label for this prelude: **not verified.**

## 3. Figures (counted in the data)
- The head motif is a 16th rest followed by three sixteenths (a suspirans): **8** whole cases. The rest of the line runs in continuous sixteenths.
- Sixteenth pairs from the eighth: **131 pairs (262 notes).**
- Four-sixteenth groups on the beat: 82 mixed, 12 scale, 12 broken, 6 turn.
- Bass eighths: **106 leap**, 48 step. Many leaps are octaves or fifths.

## 4. Recipe
```json
{ "id": "wtc2p02", "character": "serious, articulate", "tempoClass": "moderato",
  "metre": [3,1,2,1],
  "rules": [
    { "voice": "all", "bars": null, "find": "16th rest then three 16ths (suspirans head)", "do": "slur3", "why": "the figure starts after the rest and runs to the next beat; pairing it from the beat would cut it", "basis": "judgement", "touches": 24 },
    { "voice": "all", "bars": null, "find": "other stepwise 16th pairs from the 8th", "do": "slur2", "why": "default keyboard pairing (Couperin/C.P.E. Bach practice)", "basis": "treatise", "touches": 262 },
    { "voice": 1, "bars": null, "find": "8th then 8th, leap of a 4th or more", "do": "half", "why": "unmarked leaping bass is detached (C.P.E. Bach, about half value)", "basis": "treatise", "touches": 106 },
    { "voice": 1, "bars": null, "find": "8th then 8th, step", "do": "portato", "why": "a walking bass", "basis": "judgement", "touches": 48 }
  ],
  "subject": "16th rest + 3 16ths, so the suspirans grouping comes first",
  "breaths": [ { "bar": 14, "reason": "central double bar (end of first half)" } ],
  "notes": ["The pair rule must skip notes already inside a suspirans group.", "The 'touches' counts for slur2 are upper bounds before that skip."] }
```

## 5. By family
- **Harpsichord/organ:** as above.
- **Bowed strings:** the suspirans goes in one up-bow. The bass is played spiccato-light.
- **Winds:** slur the three-note head and tongue the leaps.
- **Plucked:** plucks in pairs, with no slides.
- **Piano and string consort:** no period rules.

## 6. For the player's gestures
- Overholding the bass at the cadences (bars 14 and 28).

## 7. Confidence
- **Medium.** There are no source marks.
- **Open:** whether to pair the suspirans or let it run on. This needs the owner's ear.
