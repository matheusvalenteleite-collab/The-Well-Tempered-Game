# wtc1p21: Prelude 21 in B♭ major (BWV 866/1)

## 1. Identity
4/4, 2 voices, 20 bars. Genre: toccata/improvisatory prelude: hands alternate (LH eighth on the beat, RH three thirty-seconds after a thirty-second rest: "bounce" figures, b1–5), then scale runs in thirty-seconds, then dotted chords (bars 11–18) and a free close. Affect: brilliant, extrovert, improvised.

## 2. What the sources give
- Autograph: no tempo word (Henle preface). Marks: not verified.
- Treatises: in toccata style the performer is free in timing (lingering before chords, a breath before a run); runs legato, broken chords between hands light (C.P.E. Bach I/3; Quantz XVII on fantasias: paraphrase, not verified). Dotted chords: the short note late and light (French dotting practice; Quantz: paraphrase).
- Chord spreading (arpeggiation) is timing only, no added notes — allowed by the owner's walls, but not in the format.

## 3. The figures (checked)
- F1 "bounce" groups (3 × 240 after a 240 rest, on the eighth grid): v0 81, v1 47 = 128 groups.
- F2 runs of eight thirty-seconds from a beat-half: stepwise v0 11 + v1 11 = 22; broken-chord runs 19.
- F3 LH eighths (960): by step 29, by leap 38.
- F4 dotted chords (1440 + 480) in bars 11, 13, 15–18: 29 chord notes of 1440.

## 4. The recipe
```json
{ "id": "wtc1p21", "character": "brillante, improvisato", "tempoClass": "allegro",
  "metre": [4,1,2,1],
  "rules": [
    { "voice": "all", "bars": null, "find": {"value":240, "group":3, "anchor":"240 after 960 grid"}, "do": "half", "why": "hand-alternation figures light and detached (repeated outer note: no hold-over)", "basis": "treatise", "touches": 384 },
    { "voice": "all", "bars": null, "find": {"value":240, "group":8, "motion":"step", "anchor":960}, "do": "slurGroup", "why": "scale runs legato", "basis": "treatise", "touches": 176 },
    { "voice": "all", "bars": null, "find": {"value":240, "group":8, "motion":"leap|mixed", "anchor":960}, "do": "holdOver", "why": "broken-chord runs held under the hand", "basis": "judgement", "touches": 152 },
    { "voice": "all", "bars": null, "find": {"value":960, "motion":"step"}, "do": "portato", "why": "bass steps", "basis": "treatise", "touches": 29 },
    { "voice": "all", "bars": null, "find": {"value":960, "motion":"leap"}, "do": "staccato", "why": "bass leaps", "basis": "treatise", "touches": 38 },
    { "voice": "all", "bars": [11,18], "find": {"value":1440, "chord":true}, "do": "lean", "why": "dotted chords: linger, short note late and light", "basis": "treatise", "touches": 29 }
  ],
  "subject": null,
  "breaths": [[6,"before the runs"],[10,"cadence F major"],[16,"before the free close"]],
  "notes": ["needs holdOver and a 'spread' (arpeggiate chord) action: both missing from wtc-reading/2", "toccata timing freedom is the most important thing here and is a tempo, not a length, matter"] }
```

## 5. Per instrument family
Harpsichord: the home ground — spread chords, hold-overs, rubato before runs. Organ: no hold-overs in runs; chords unspread. Bowed: F1 as bariolage between two players; runs in one bow. Winds: runs slurred, F1 tongued lightly. Plucked: F1 natural; chords strummed. Piano/string consort: brilliant even runs, unspread chords, as editions.

## 6. For the player's gestures
Free tempo stretches before the dotted chords; manual change for the runs.

## 7. Confidence
Counts high; source marks not verified. The data's voice split mixes hands in the chord bars (chords in both voices).
