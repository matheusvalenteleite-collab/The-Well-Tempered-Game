# wtc1p04: Prelude 4 in C♯ minor (BWV 849/1)

## 1. Identity
6/4, 4 voices (data), 39 bars. Genre: lament arioso / slow siciliano-like trio-texture, motif 68-66-64-63-64-61 running to a dotted-quarter goal. Affect: grieving, sustained.

## 2. What the sources give
- Early version in the Klavierbüchlein für W. F. Bach (1720) (verified: notebook list, as BWV 849); differences not verified.
- Autograph P 415: slurs in this prelude not verified.
- Treatises: C.P.E. Bach, Versuch I, ch. 3 (unmarked notes held about half their value; paraphrase, paragraph not verified); Türk ch. 6 and Marpurg on the ordinary touch (general, not verified by page); Butt, Bach Interpretation (1990): Bach's own slurs fall mostly on stepwise pairs and sigh figures (general, page not verified). Stepwise eighth pairs in a slow lament are the classic sigh (Seufzer) figure.

## 3. The figures (checked in the data)
- F1 stepwise eighths paired from the quarter, all voices: 224 notes (112 pairs).
- F2 eighths that leap (not already paired): 117.
- F3 dotted quarters (the motif's goals): 45.

## 4. The recipe
```json
{
 "id": "wtc1p04",
 "character": "lamentoso, cantabile",
 "tempoClass": "adagio",
 "metre": [
  3,
  1,
  1,
  2,
  1,
  1
 ],
 "rules": [
  {
   "voice": "all",
   "bars": null,
   "find": {
    "value": 960,
    "anchor": "quarter",
    "motion": "step",
    "desc": "stepwise eighths in pairs from the quarter, every voice"
   },
   "do": "slur2",
   "why": "sigh pairs (the head motif 68-66, 64-63): first leaned, second lighter and released a little early",
   "basis": "treatise",
   "touches": 224
  },
  {
   "voice": "all",
   "bars": null,
   "find": {
    "value": 960,
    "anchor": "any",
    "motion": "leap",
    "desc": "eighths that leap to the next note (not already in a pair)"
   },
   "do": "portato",
   "why": "carried but separated before a leap",
   "basis": "treatise",
   "touches": 117
  },
  {
   "voice": "all",
   "bars": null,
   "find": {
    "value": 2880,
    "anchor": "quarter",
    "desc": "dotted quarters (the motif's goal notes, e.g. bar 1 C#5 on the fourth quarter)"
   },
   "do": "lean",
   "why": "agogic weight on the motif's goal; a lament leans on its long notes",
   "basis": "judgement",
   "touches": 45
  }
 ],
 "subject": "the head motif 68 66 64 63 64 61 → 73 (dotted quarter)",
 "breaths": [
  [
   14,
   "section boundary (data sections)"
  ],
  [
   20,
   "section boundary"
  ],
  [
   24,
   "section boundary"
  ],
  [
   30,
   "section boundary"
  ]
 ],
 "notes": [
  "The lean on dotted quarters is agogic only (owner's wall: no loudness from the score)."
 ]
}
```

## 5. Per instrument family
- Harpsichord/organ: sigh pairs slurred, second note shortened; organ suits this prelude well (sustained voices).
- Bowed: slurred pairs in one bow, leaps separate; a natural fit for a string trio.
- Winds: 'du-a' slurred pairs; breath at section ends.
- Plucked: pairs as left-hand slurs are a slide (forbidden): play every note plucked, the second softer by length only.
- Modern piano / consort: long legato lines, expressive vibrato; period pairing not applied.

## 6. For the player's gestures
- The lean amount on the goal notes; breaths at the cadences.

## 7. Confidence and open questions
Counts: high. Pairing basis: treatise (Butt's general finding), not a mark in this prelude (not verified).
