# wtc2p05: Prelude V in D major (Book II)

## 1. Identity
id wtc2p05 · encoded as 2/2 with triplet values (sounding as 12/8) · 3 voices · 56 bars · a festive, concerto-like sonata form · affect: radiant, trumpet-like.

## 2. What the sources give
- A lacks this piece.
- Tomita: "Die rhythmischen Figuren dieses Präludiums [dotted] sind als [triplet] auszuführen". The dotted figures are to be played as triplets. **High confidence.** The preface makes an exception at bar 18 (middle-voice duplets).
- Wikipedia cites a double time signature (cut time and 12/8) and Ledbetter p.255 on this question. I did not check that page: **not verified.**

## 3. Figures (counted in the data)
- Dotted figures (1440+480) on the beat, to be assimilated: **52** (voice 0: 11, voice 1: 5, voice 2: 36).
- Four triplet sixteenths (320) from the second eighth of a beat, leading into the next beat (tirata): **135 groups**, 107 of them scales.
- Triplet eighths in threes: 92 broken, 9 scale. Overall: 319 leap, 92 step.
- There is an odd low D2 at the start of voice 0 (a data quirk to check).

## 4. Recipe
```json
{ "id": "wtc2p05", "character": "festive, trumpet-like", "tempoClass": "allegro",
  "metre": [3,1],
  "rules": [
    { "voice": "all", "bars": null, "find": "4 triplet-16ths from the 2nd 8th into the beat", "do": "slurGroup", "why": "a tirata runs to its goal", "basis": "treatise", "touches": 540 },
    { "voice": "all", "bars": null, "find": "triplet 8th then 8th, leap", "do": "staccato", "why": "a trumpet-like broken chord", "basis": "judgement", "touches": 319 },
    { "voice": "all", "bars": null, "find": "triplet 8th then 8th, step", "do": "portato", "why": "", "basis": "judgement", "touches": 92 }
  ],
  "subject": "the head is a fanfare of broken-chord triplet 8ths followed by a tirata",
  "breaths": [ { "bar": 16, "reason": "first-half cadence (judgement)" }, { "bar": 28, "reason": "double bar" } ],
  "notes": ["FINDING: the 52 dotted figures (1440+480) must be played as 1280+640 (Tomita). This is a timing change, not an articulation, and the reading format cannot express it. It needs a rhythm-assimilation mark or a corrected note file. It is not an added note.", "Bar 18 middle-voice duplets stay as written."] }
```

## 5. By family
- **Harpsichord/organ:** as above.
- **Bowed strings:** the tirata in one bow, with the leaps played off the string.
- **Winds:** trumpet and oboe style. Tongue the fanfares and slur the tiratas.
- **Plucked:** pluck the fanfares fresh. The tiratas go as slurs where they lie on one string, with no slides.
- **Piano and string consort:** no period rules, but rhythmic assimilation still applies. It is a matter of the text, not of articulation.

## 6. For the player's gestures
- A dynamic terrace (echo) between phrases is a gesture, not automatic.

## 7. Confidence
- **High:** the assimilation. **Medium:** the slurs.
- **Open:** whether the owner wants the assimilation at all (it changes the rhythm he hears now).
