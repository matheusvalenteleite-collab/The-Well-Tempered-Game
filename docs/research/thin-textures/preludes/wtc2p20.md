# wtc2p20: Prelude XX in A minor (Book II, BWV 889)

## 1. Identity
id wtc2p20 · 4/4 · 2 voices · 32 bars · binary with repeats (16+16, second half inverts the first), chromatic two-part invention · affect: tortured, chromatic, angular.

## 2. What the sources give
- In the London autograph. Slurs: **not verified**.
- Binary with repeats per `src/touch/tempi.ts`. Second half in inversion: visible in the data.
- Treatise: chromatic descending lines (passus duriusculus) are a rhetorical figure; legato for chromatic semitones is the common reading (judgement).

## 3. Figures (counted in the data)
- Cross-beat semitone sixteenth pairs (first note off the beat): treble 38, bass 34 = 72 pairs, 144 notes.
- Sixteenth leaps (between pairs): 105 / 84.
- 32nd anacrusis runs into a longer note: treble 31 groups/127 notes, bass 26/110.
- Eighth lines: semitone steps 73 / 76 (all steps 102 / 116; leaps 15 / 24).
- Syncopations: 40 / 25.

## 4. Recipe
```json
{ "id": "wtc2p20", "character": "chromatic, severe", "tempoClass": "andante",
  "metre": [3,1,2,1],
  "rules": [
    { "voice": "all", "bars": null, "find": {"value":480,"motion":"semitone","pos":"offbeat","pairs":true}, "do": "slur2", "why": "the sighing semitone pairs cross the beat: slur as written in the figure, not from the beat", "basis": "judgement", "touches": 144 },
    { "voice": "all", "bars": null, "find": {"value":240,"run":true,"into":"longer"}, "do": "slurGroup", "why": "anacrusis run into its goal", "basis": "judgement", "touches": 237 },
    { "voice": "all", "bars": null, "find": {"value":960,"motion":"semitone"}, "do": "tenuto", "why": "chromatic line held (passus duriusculus)", "basis": "treatise", "touches": 149 },
    { "voice": "all", "bars": null, "find": {"syncopated":true}, "do": "lean", "why": "tied dissonances", "basis": "treatise", "touches": 65 }
  ],
  "subject": null,
  "breaths": [ {"bars":[16],"reason":"end of first half (binary)"} ],
  "notes": ["Leaps between the semitone pairs stay detached: the slurs make that happen."] }
```

## 5. By family
- **Harpsichord/organ:** as above.
- **Bowed strings:** slurred pairs across the beat (syncopated bowing).
- **Winds:** slur pairs, tongue leaps; breathe at bar 16.
- **Plucked:** semitone pairs as hammer/pull-off on one string; no slides.
- **Piano and string consort:** no period rules.

## 6. For the player's gestures (never automatic)
- Contrast between halves (registration).

## 7. Confidence and open questions
- **Medium.** Open: pairing against the beat is a judgement; owner's ear.
