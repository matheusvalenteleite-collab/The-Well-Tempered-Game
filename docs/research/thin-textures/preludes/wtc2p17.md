# wtc2p17: Prelude XVII in A♭ major (Book II, BWV 886)

## 1. Identity
id wtc2p17 · 3/4 · 3 voices · 77 bars · concerto-style ritornello prelude (tutti repeated chords vs. solo figuration) · affect: festive, broad, sunny.

## 2. What the sources give
- In the London autograph. Slurs: **not verified**.
- The concerto reading (ritornello/episode) is a standard analytical view; Ledbetter's wording **not verified**.
- Treatise: repeated chords detached; dotted + 32nd figures in the bass as one gesture with a fresh attack after (general sense, **not verified** by page).

## 3. Figures (counted in the data)
- Repeated-note chords: treble 25, inner 25 (50).
- Bass dotted + 32nds: 1440+240 ×25; 1200+240+240+240 ×55 (inner 7, treble 11). 15 leaps after the last 32nd.
- 32nd runs into a longer note: treble 35 groups/137 notes; inner 7/28; bass 90/343.
- Stepwise sixteenth pairs from the eighth: treble 154 (308 notes), bass 38 (76 notes).
- Bass sixteenths step 106 / leap 57. Beat-groups treble scalar 27 / broken 55 / mixed 28.
- Syncopations: 36 / 30 / 8. Ritornello chords at bars 1-2, 17, 19 (and returns).

## 4. Recipe
```json
{ "id": "wtc2p17", "character": "festive, concerto", "tempoClass": "allegretto",
  "metre": [3,1,2],
  "rules": [
    { "voice": "all", "bars": null, "find": {"figure":"repeated chord"}, "do": "half", "why": "tutti chords detached", "basis": "treatise", "touches": 50 },
    { "voice": "all", "bars": null, "find": {"value":240,"run":true,"into":"longer"}, "do": "slurGroup", "why": "dotted note + 32nds, or 32nd flourishes, as one gesture; fresh attack after", "basis": "judgement", "touches": 508 },
    { "voice": "all", "bars": null, "find": {"value":480,"motion":"step","anchor":"eighth","pairs":true}, "do": "slur2", "why": "as in II/1", "basis": "treatise", "touches": 384 },
    { "voice": "all", "bars": null, "find": {"value":480,"motion":"broken","group":"beat"}, "do": "holdOver", "why": "compound melody", "basis": "judgement", "touches": 220 },
    { "voice": "all", "bars": null, "find": {"syncopated":true}, "do": "tenuto", "why": "syncopations held through", "basis": "judgement", "touches": 74 }
  ],
  "subject": null,
  "breaths": [ {"bars":[16,18],"reason":"before ritornello returns (judgement)"} ],
  "notes": ["slurGroup overrides slur2 where they overlap.", "holdOver not in wtc-reading/2."] }
```

## 5. By family
- **Harpsichord/organ:** as above.
- **Bowed strings:** short strokes for chords; dotted + 32nds in one bow, retake.
- **Winds:** tongue chords, slur flourishes; breathe before ritornelli.
- **Plucked:** chords strummed/plucked; no slides.
- **Piano and string consort:** no period rules.

## 6. For the player's gestures (never automatic)
- **Tutti/solo terracing:** ritornello on the full manual (or with doubled bass), episodes lighter.

## 7. Confidence and open questions
- **Medium:** concerto reading. **Open:** tempo (♩ 56 in data is slow for a concerto movement).
