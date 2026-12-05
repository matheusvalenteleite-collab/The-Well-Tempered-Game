# wtc2p06: Prelude VI in D minor (Book II)

## 1. Identity
id wtc2p06 · 3/4 · 2 voices · 61 bars · a toccata-like two-part study with running triplets/sixteenths and a leaping bass · affect: fiery.

## 2. What the sources give
- The early version had 43 bars (Vogler, 1729). Then came a 53-bar version, and then the final version, which added bars 10-17 and 37-38.
- Every mordent except the one in bar 1 is only in A.
- Tomita: the bar 18-25 revisions give **more weight to the first beat.** This is source support for a downbeat lean.
- No slurs are reported.

## 3. Figures (counted in the data)
- Four-sixteenth groups per beat: 81 mixed, **71 broken**, 22 scale, 7 turn. Stepwise sixteenth pairs: 166.
- Bariolage in bars 18-19 (C#4 and A4 alternating).
- Bass eighths: **189 leap** (many octaves).

## 4. Recipe
```json
{ "id": "wtc2p06", "character": "brilliant, driving", "tempoClass": "presto",
  "metre": [3,1,1],
  "rules": [
    { "voice": "all", "bars": null, "find": "downbeat of each bar", "do": "lean", "why": "Bach's revision of bars 18-25 strengthens beat 1 (Tomita); the lean works by timing only", "basis": "source", "touches": 61 },
    { "voice": "all", "bars": null, "find": "stepwise 16th pair from the 8th", "do": "slur2", "why": "pairing inside the running line", "basis": "treatise", "touches": 332 },
    { "voice": "all", "bars": null, "find": "broken-chord 16ths", "do": "half", "why": "at presto, the broken figures are light", "basis": "judgement", "touches": 284 },
    { "voice": 1, "bars": null, "find": "8th then 8th, leap", "do": "staccato", "why": "octave bass", "basis": "treatise", "touches": 189 }
  ],
  "subject": null,
  "breaths": [ { "bar": 30, "reason": "half-way / double bar region (judgement)" } ],
  "notes": ["Bariolage bars 18-19: a candidate for holdOver (let the repeated note sound into the next pair); this is a FINDING, because the format has no holdOver."] }
```

## 5. By family
- **Harpsichord/organ:** as above.
- **Bowed strings:** the bariolage is idiomatic across strings. Play the octave bass spiccato.
- **Winds:** too leaping for one wind. If used, slur the pairs and tongue the leaps.
- **Plucked:** pluck everything fresh, using campanella for the bariolage, with no slides.
- **Piano and string consort:** no period rules.

## 6. For the player's gestures
- Tempo push in the added bars 10-17.

## 7. Confidence
- **Medium-high** on the lean. **Medium** elsewhere.
