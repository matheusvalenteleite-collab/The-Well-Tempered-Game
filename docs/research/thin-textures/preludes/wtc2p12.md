# wtc2p12: Prelude XII in F minor (Book II)

## 1. Identity
id wtc2p12 · 2/4 · 2 voices plus dyads · 70 bars · eighth upbeat · a binary piece in galant style with sighs · affect: plaintive.

## 2. What the sources give
- The early version survives only in the Kirnberger circle. P 591 calls it "Fantasia".
- B1 adds ornaments in bars 1-2 and 13f, and **slurs in bars 11 and 57f** (plus an alto tie).
- **The slur in bar 60** is in A2 and B2. **High confidence that the slurred sighs are Bach's.**

## 3. Figures (counted in the data)
- Sigh pairs (a downbeat eighth, single or in thirds, falling a step to the next eighth; counted by the upper note): **16**, nearly all in the right hand: bars 3, 4, 9, 10, 15, 16, 29-32, 37, 38, 42, 44, 57 and the left hand's 70. Bar 57 is A♭/F to G/E. *Corrected 5 Dec after REVIEW-1: the first count missed the thirds, and the bar 11 example was wrong.*
- **Bar 11, where Bach's own slur stands, is a rising step** (A♭/C to B♭/D♭), as is bar 12. Rising downbeat pairs: 6 (bars 11, 12, 28, 40, 47, 70). So the source slur covers the downbeat pair as such, not only the falling sigh.
- 32nd and turn groups: 9 groups, 45 notes.
- Stepwise sixteenth pairs: 49.
- Eighths: 50 step, 63 leap, 17 repeated.

## 4. Recipe
```json
{ "id": "wtc2p12", "character": "plaintive, galant", "tempoClass": "andante",
  "metre": [2,1],
  "rules": [
    { "voice": "all", "bars": null, "find": "downbeat 8th (or third) moving a step to the next 8th, either direction", "do": "slur2", "why": "Bach slurs the downbeat pair in bars 11 (rising) and 57f (falling), and bar 60", "basis": "source", "touches": 44 },
    { "voice": "all", "bars": null, "find": "32nd/turn group into a longer note", "do": "slurGroup", "why": "ornament", "basis": "treatise", "touches": 45 },
    { "voice": "all", "bars": null, "find": "stepwise 16th pair", "do": "slur2", "why": "quick stepwise pairs slurred from the beat, the second short (C.P.E. Bach, Türk); keeps the sixteenths from sounding like a run of equal taps", "basis": "treatise", "touches": 98 },
    { "voice": "all", "bars": null, "find": "8th then 8th, leap", "do": "half", "why": "quick leaps detached, so the left hand's octave figures speak against the slurred right hand", "basis": "treatise", "touches": 63 }
  ],
  "subject": null,
  "breaths": [ { "bar": 28, "reason": "the double bar: the first half closes in A♭ major (checked in the data's sections)" }, { "bar": 35, "reason": "cadence in E♭ minor" }, { "bar": 55, "reason": "cadence in F minor before the return" } ],
  "notes": ["The sigh's second note is played short (lastShort)."] }
```

## 5. By family
- **Harpsichord/organ:** as above.
- **Bowed strings:** one bow per sigh.
- **Winds:** slur the sighs.
- **Plucked:** fresh plucks, with no slides.
- **Piano and string consort:** no period rules.

## 6. For the player's gestures
- Leaning on the sigh's first note.

## 7. Confidence
- **High** for the sighs.
