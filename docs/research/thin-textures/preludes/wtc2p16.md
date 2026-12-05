# wtc2p16: Prelude XVI in G minor (Book II, BWV 885)

## 1. Identity
id wtc2p16 · 4/4 · 4 voices · 21 bars · French-overture style (dotted rhythms with 32nd upbeats), marked Largo · affect: grave, majestic.

## 2. What the sources give
- **"Largo"** is Bach's tempo word (Bachvereniging; a second secondary source lists the G minor prelude of Book II among the few WTC movements with a tempo word). **High confidence** that the marking exists; its exact source placement **not verified**.
- In the London autograph. Slurs: **not verified**.
- Treatise: the French manner of sharpening dotted rhythms and playing upbeat 32nds late and together (Quantz's *Versuch*, chapter **not verified**). Modern editors and players disagree how far to over-dot in Bach; this is a judgement area.

## 3. Figures (counted in the data)
- 32nd upbeats on the last 32nd of an eighth (position 720 of 960): treble 74, alto 54, tenor 35, bass 20 = 183.
- Dotted eighth + 32nd (720+240): 40 / 31 / 23 / 14 (108); 2640+240: 18 / 4 / 3 / 2.
- Dotted eighths (720) held: 41 / 32 / 24 / 14 = 111.
- Runs of four 32nds in a 720 space (180-tick values) into the next note: 4 groups, 20 notes.

## 4. Recipe
```json
{ "id": "wtc2p16", "character": "grave, ouverture", "tempoClass": "largo",
  "metre": [3,1,2,1],
  "rules": [
    { "voice": "all", "bars": null, "find": {"value":240,"pos":720,"of":960}, "do": "half", "why": "short upbeat 32nds crisp, falling onto the next note", "basis": "treatise", "touches": 183 },
    { "voice": "all", "bars": null, "find": {"value":720,"then":240}, "do": "tenuto", "why": "dotted note held its full value", "basis": "treatise", "touches": 111 },
    { "voice": "all", "bars": null, "find": {"value":180,"run":true,"into":"next"}, "do": "slurGroup", "why": "tirata swept into its goal", "basis": "treatise", "touches": 20 }
  ],
  "subject": null,
  "breaths": [ {"bars":[4,8,12,16],"reason":"phrase ends (judgement)"} ],
  "notes": ["Format gap: the upbeat 32nds want to be LATE and synchronised across voices (over-dotting). wtc-reading/2 has no timing field; this is the piece where it matters most.", "Four voices: not strictly thin, but the dotted texture is."] }
```

## 5. By family
- **Harpsichord/organ:** as above; organ suits it well (full value on dotted notes).
- **Bowed strings:** French bowing: lift and re-take for the upbeat, hooked dotted pairs.
- **Winds:** double-tongue-free: "tu-ru" on dotted pairs; breathe before upbeats at phrase ends.
- **Plucked:** fresh plucks; no slides; tiratas plucked unless on one string.
- **Piano and string consort:** no period rules.

## 6. For the player's gestures (never automatic)
- Amount of over-dotting; spreading the big chords.

## 7. Confidence and open questions
- **High:** Largo and the overture idiom. **Open:** how much over-dotting; needs a timing field.
