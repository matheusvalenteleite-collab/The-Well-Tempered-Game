# wtc1p22: Prelude 22 in B♭ minor (BWV 867/1)

## 1. Identity
4/4, 3 voices in the data (melody, inner chords, bass with chords), 24 bars. Genre: arioso/lament over a tolling accompaniment of repeated eighth chords (b1: B♭ repeated in the bass; melody B♭–C | D♭ D♭ D♭ C–D♭ | E♭…). Affect: grave lament, funeral tread.

## 2. What the sources give
- Autograph: no tempo word (Henle preface). Marks: not verified.
- Treatises: repeated notes are never fully legato; in a slow piece they are carried (portato, "tragen der Töne"), not short (C.P.E. Bach I/3 on "getragen": paraphrase, not verified). Short notes in a slow melody slurred to the following note; sighs (falling step) slurred.

## 3. The figures (checked)
- F1 repeated eighths (960 → same pitch): v0 42 (melody), v1 44, v2 80 = 166.
- F2 sixteenth pairs (480, 480) on eighth boundaries: by step 43 + 39 + 43 = 125; by leap 6.
- F3 eighths by leap in inner voices/bass (chord tones): 65 + 69.
- F4 long notes (≥1920): 23 + 26 + 37 = 86.

## 4. The recipe
```json
{ "id": "wtc1p22", "character": "lamentoso, grave", "tempoClass": "grave",
  "metre": [4,1,2,1],
  "rules": [
    { "voice": "all", "bars": null, "find": {"value":960, "motion":"rep"}, "do": "portato", "why": "the tolling chords carried, each released just before the next", "basis": "treatise", "touches": 166 },
    { "voice": "all", "bars": null, "find": {"value":480, "pair":"on 960 boundary", "motion":"step"}, "do": "slur2", "why": "the melody's short pairs slurred to their goal", "basis": "treatise", "touches": 250 },
    { "voice": "all", "bars": null, "find": {"value":">=1920"}, "do": "tenuto", "why": "long notes held full", "basis": "judgement", "touches": 86 },
    { "voice": 0, "bars": null, "find": {"value":960, "motion":"step down", "anchor":"beat"}, "do": "slur2", "why": "sigh figures", "basis": "treatise", "touches": 42 }
  ],
  "subject": "upbeat pair slurred into the first repeated note; repeated notes carried",
  "breaths": [[10,"cadence"],[14,"cadence E♭ minor"],[19,"cadence B♭ minor"]],
  "notes": ["sigh rule touches = 21 stepwise melody eighth pairs x 2 (upper bound: step up and down both counted)"] }
```

## 5. Per instrument family
Harpsichord/organ: portato chords with a hint of hold-over in the bass; organ: soft 8' (player). Bowed: louré (several notes in one bow, each pulsed) — the ideal model for F1. Winds: "du du du" soft tonguing. Plucked: repeated chords as fresh plucks, damped slightly. Piano/string consort: legato melody over soft pulsing chords.

## 6. For the player's gestures
A long-arc swell to the climax before b19 (player only); bass doubling could enter at b19.

## 7. Confidence
Counts high; source marks not verified. The sigh-rule count is an upper bound.
