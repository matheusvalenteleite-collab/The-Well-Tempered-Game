# wtc2p04: Prelude IV in C# minor (Book II)

## 1. Identity
id wtc2p04 · 9/8 · 3 voices · 62 bars · an ornate trio in pastoral/siciliano style · affect: tender lament.

## 2. What the sources give
- A lacks this piece (A has no C#-minor pair).
- Tomita: **from bar 16, Bach wrote out many of the ornament figures as three notes with a slur**, "obwohl er bei den Bögen nicht konsequent verfuhr; daher werden sie an den fehlenden Stellen in Klammern ergänzt" (though he was inconsistent with the slurs; Henle adds the missing ones in brackets). **High confidence: the slurred three-note ornament is Bach's own mark.**
- There is a slur in bar 61 (alto). There are many variants among the ornaments, and the Vorschlag (appoggiatura) is a core motif.

## 3. Figures (counted in the data)
- Written-out 32nd ornaments (for example C#5 B4 C#5) that run into a longer note: **44 groups, 134 notes.**
- Stepwise sixteenth pairs: 108 scale pairs (most of them in the bass, voice 2: 68).
- Eighths in threes per dotted quarter: 41 scale, 26 mixed, 7 broken, 5 turn. Eighths overall: 274 step, 153 leap, 61 repeated.

## 4. Recipe
```json
{ "id": "wtc2p04", "character": "cantabile, tender", "tempoClass": "adagio",
  "metre": [3,1,1,2,1,1,2,1,1],
  "rules": [
    { "voice": "all", "bars": null, "find": "written-out 32nd ornament into a longer note", "do": "slurGroup", "why": "Bach slurs these three-note figures from bar 16 (Tomita)", "basis": "source", "touches": 134 },
    { "voice": "all", "bars": null, "find": "stepwise 16th pair", "do": "slur2", "why": "cantabile pairing", "basis": "treatise", "touches": 216 },
    { "voice": "all", "bars": null, "find": "three stepwise 8ths in a dotted quarter", "do": "slur3", "why": "the siciliano groups by the dotted beat", "basis": "judgement", "touches": 123 },
    { "voice": "all", "bars": null, "find": "repeated 8ths", "do": "portato", "why": "re-strike", "basis": "treatise", "touches": 61 }
  ],
  "subject": "the appoggiatura (Vorschlag) motif: lean on the dissonance and slur it to the resolution",
  "breaths": [ { "bar": 16, "reason": "Bach's slurring starts here; a new phrase" } ],
  "notes": ["Rule 1 takes priority over the others.", "The slurs before bar 16 are an editorial extension of Bach's habit (Henle brackets them)."] }
```

## 5. By family
- **Harpsichord/organ:** as above.
- **Bowed strings:** one bow per ornament and resolution.
- **Winds:** a natural fit. Slur the ornaments and breathe at the dotted-quarter cadences.
- **Plucked:** ornaments as slurs (hammer-on/pull-off) on one string, with no slides.
- **Piano and string consort:** no period rules.

## 6. For the player's gestures
- Lingering on the appoggiatura is a timing gesture.

## 7. Confidence
- **High** for the ornament slurs.
- **Medium** for the threes.
