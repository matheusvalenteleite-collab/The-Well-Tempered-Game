# wtc2p14: Prelude XIV in F♯ minor (Book II, BWV 883)

## 1. Identity
id wtc2p14 · 3/4 · 3 voices · 43 bars · arioso: an ornamented solo line over walking inner voice and bass (trio-sonata-like slow movement) · affect: tender, sighing, expressive.

## 2. What the sources give
- In the London autograph (BL Add MS 35021). **High confidence.** Autograph slurs on the triplets: **not verified**.
- The sixteenth-triplet ornamentation is written out by Bach (it is in the notes); nothing is added.
- Treatise: slurs over stepwise ornamental figures and sighs (appoggiatura-like syncopations leaned on and released) are the standard reading in C.P.E. Bach's *Versuch*; general sense, page **not verified**.
- Ledbetter's discussion of this prelude: **not verified**.

## 3. Figures (counted in the data)
- Stepwise sixteenth-triplet groups (320 ×3 on an eighth): treble 52, inner 12, bass 3 (201 notes).
- Stepwise sixteenth pairs from the eighth: treble 38 (76 notes); leaping pairs 43 (left ordinary).
- Eighths in inner voice: step 62 / leap 47 / repeat 7; bass: step 62 / leap 49 / repeat 6.
- 32nd runs into a longer note: 10 groups, 32 notes.
- Syncopations across the beat: treble 13, inner 14, bass 2. Opening: F♯5 eighth, then C♯5 held across the beat.

## 4. Recipe
```json
{ "id": "wtc2p14", "character": "cantabile, sighing", "tempoClass": "adagio",
  "metre": [3,1,2],
  "rules": [
    { "voice": "all", "bars": null, "find": {"value":320,"motion":"step","group":"eighth"}, "do": "slur3", "why": "ornamental triplets are one gesture", "basis": "treatise", "touches": 201 },
    { "voice": "all", "bars": null, "find": {"value":480,"motion":"step","anchor":"eighth","pairs":true}, "do": "slur2", "why": "paired from the eighth, as in II/1", "basis": "treatise", "touches": 76 },
    { "voice": "all", "bars": null, "find": {"value":240,"run":true,"into":"longer"}, "do": "slurGroup", "why": "embellishment into its goal", "basis": "judgement", "touches": 32 },
    { "voice": [1,2], "bars": null, "find": {"value":960,"motion":"step"}, "do": "portato", "why": "walking accompaniment, singing but separated", "basis": "judgement", "touches": 124 },
    { "voice": [1,2], "bars": null, "find": {"value":960,"motion":"leap"}, "do": "staccato", "why": "light by leap (soft staccato, not short-short)", "basis": "judgement", "touches": 96 },
    { "voice": "all", "bars": null, "find": {"syncopated":true,"across":1920}, "do": "lean", "why": "the tied dissonance is leaned on by timing and released", "basis": "treatise", "touches": 29 }
  ],
  "subject": null,
  "breaths": [ {"bars":[8,16,24,32],"reason":"phrase ends (judgement; not cross-checked to cadences)"} ],
  "notes": ["The triplet and pair rules never overlap (different values)."] }
```

## 5. By family
- **Harpsichord/organ:** as above; lean = a slight delay/lengthening, not loudness.
- **Bowed strings:** one bow per triplet group; portato inner parts; sighs with a release of bow speed.
- **Winds:** slur triplets, tongue pairs softly ("du-ru"); breathe at phrase ends.
- **Plucked:** triplets slurred only on one string; otherwise fresh plucks; no slides.
- **Piano and string consort:** no period rules.

## 6. For the player's gestures (never automatic)
- Rubato on the syncopations; swelling a held note (the player's own loudness).

## 7. Confidence and open questions
- **Medium:** triplet slurs (standard, not checked against autograph). **Open:** inner voice portato or legato; owner's ear.
