# wtc1p23: Prelude 23 in B major (BWV 868/1)

## 1. Identity
4/4, 3 voices, 19 bars. Genre: three-part invention over a B pedal at the opening; neighbour-note motif B–A♯–B–C♯ in sixteenths passed between voices. In the data v0 holds the long B3 pedal (15840 ticks), so voice index is not hand. Affect: calm, pastoral, luminous.

## 2. What the sources give
- Autograph: no tempo word (Henle preface). Marks: not verified.
- Treatises: in a moderate cantabile piece, stepwise sixteenths are slurred in pairs or small groups, leaps detached; long notes and tied suspensions held (C.P.E. Bach I/3; Quantz XI: paraphrase, not verified).

## 3. The figures (checked)
- F1 sixteenth pairs on the eighth grid: by step 25 + 24 + 35 = 84 pairs; by leap 16 + 11 + 18 = 45 pairs.
- F2 long notes (≥1920) incl. pedal and ties: 34 + 32 + 26 = 92.
- Sections: 1, 7, 13.

## 4. The recipe
```json
{ "id": "wtc1p23", "character": "cantabile, tranquillo", "tempoClass": "andante",
  "metre": [4,1,2,1],
  "rules": [
    { "voice": "all", "bars": null, "find": {"value":480, "pair":"on 960 boundary", "motion":"step"}, "do": "slur2", "why": "neighbour motif sung in pairs", "basis": "treatise", "touches": 168 },
    { "voice": "all", "bars": null, "find": {"value":480, "pair":"on 960 boundary", "motion":"leap"}, "do": "half", "why": "leaps lightly detached", "basis": "treatise", "touches": 90 },
    { "voice": "all", "bars": null, "find": {"value":">=1920"}, "do": "tenuto", "why": "pedal and suspensions held full", "basis": "judgement", "touches": 92 }
  ],
  "subject": "B–A♯–B–C♯: first pair slurred, second pair slurred, so the motif breathes in two",
  "breaths": [[7,"section"],[13,"section"]],
  "notes": ["pedal sits in v0 of the data: voice index is not hand"] }
```

## 5. Per instrument family
Harpsichord/organ: the B pedal suits organ best (sustained). Bowed: pairs in one bow, pedal on a lower string. Winds: pairs slurred, ideal for a wind trio. Plucked: pedal decays, re-pluck is not allowed (adds notes): let it ring. Piano/string consort: legato throughout, as editions.

## 6. For the player's gestures
Pass the motif from thumb to thumb as it moves between voices (legato by handover).

## 7. Confidence
Counts high; source marks not verified. Pair grouping is a period default, not Bach's mark.
