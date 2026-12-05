# wtc1p15: Prelude 15 in G major (BWV 860/1)

## 1. Identity
Printed metre 24/16, 2 voices, 19 bars. Genre: figuration prelude, broken chords in fast notes over a bass in octave leaps (toccata/étude type). Affect: bright, brilliant, playful.

## 2. What the sources give
- Autograph: no tempo word (Henle preface). Slurs/dots: not verified.
- **Data encoding to check:** the notes file gives the fast notes 320 ticks each, three per 960-tick LH pulse, 36 per bar — that does not match a plain 24/16 sixteenth reading (24 per bar). Whether this is the print's grouping or an import artefact must be settled before a builder anchors slurs on beats.
- Treatises: broken-chord figures (Harfenmässig) on the harpsichord are held under the hand (C.P.E. Bach I/3 on "notes held over": paraphrase, not verified); light, leggiero touch for fast figuration (Quantz XII on Allegro: paraphrase).

## 3. The figures (checked)
- F1 three-note fast groups (3 × 320, on the 960 grid) all by leap (arpeggios): v0 65, v1 47.
- F2 the same groups by step (runs, scale links at bar ends): v0 15, v1 2; mixed 15 + 21.
- F3 LH and RH 960 notes: by leap (octave G3–G2 etc.) v0 10 + v1 34; by step 18 + 15; repeated 7 + 5.

## 4. The recipe
```json
{ "id": "wtc1p15", "character": "leggiero, brillante", "tempoClass": "allegro",
  "metre": [4,1,1,2,1,1,3,1,1,2,1,1],
  "rules": [
    { "voice": "all", "bars": null, "find": {"value":320, "group":3, "motion":"leap", "anchor":960}, "do": "holdOver", "why": "broken chords held under the hand (else 'slur3')", "basis": "treatise", "touches": 336 },
    { "voice": "all", "bars": null, "find": {"value":320, "group":3, "motion":"step", "anchor":960}, "do": "slur3", "why": "scale links legato", "basis": "treatise", "touches": 51 },
    { "voice": "all", "bars": null, "find": {"value":960, "motion":"leap"}, "do": "staccato", "why": "octave leaps in the bass light and short", "basis": "treatise", "touches": 44 },
    { "voice": "all", "bars": null, "find": {"value":960, "motion":"step"}, "do": "portato", "why": "bass steps", "basis": "judgement", "touches": 33 }
  ],
  "subject": null,
  "breaths": [[7,"section end"],[12,"cadence D major"]],
  "notes": ["holdOver needed (not in wtc-reading/2)", "verify the 320-tick grouping against the print before anchoring"] }
```

## 5. Per instrument family
Harpsichord: finger-pedal hold-overs, crisp bass; organ: no hold-over on a reed stop (mud) — slur3 instead. Bowed: bariolage-like across strings, separate light strokes. Winds: double-tonguing ("ti-ki"), the arpeggios slurred in threes. Plucked: natural ring (campanella); no slides. Piano/string consort: even legato with a light pedal touch, as modern editions.

## 6. For the player's gestures
Terrace the D major middle section; the bass octave could be thinned to one note or doubled by the player.

## 7. Confidence
Medium: counts are reliable for the data as encoded, but the 320-tick grouping is an open question.
