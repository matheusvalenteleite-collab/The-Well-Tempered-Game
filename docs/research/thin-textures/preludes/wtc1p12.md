# wtc1p12: Prelude 12 in F minor (BWV 857/1)

## 1. Identity
4/4, 4 voices, 22 bars. Genre: figuration over a walking bass; three sixteenths after a rest, sigh dotted eighths. Affect: sombre, intimate.

## 2. What the sources give
- Early version in the Klavierbüchlein für W. F. Bach (1720) (verified: notebook list, BWV 857).
- Autograph P 415: marks not verified.
- Treatises: C.P.E. Bach, Versuch I, ch. 3 (unmarked notes held about half their value; paraphrase, paragraph not verified); Türk ch. 6 and Marpurg on the ordinary touch (general, not verified by page); Butt, Bach Interpretation (1990): Bach's own slurs fall mostly on stepwise pairs and sigh figures (general, page not verified).

## 3. The figures (checked in the data)
- F1 three sixteenths after a rest: 213.
- F2 dotted eighths: 20.
- F3 bass quarters: 32.
- F4 inner quarters/halves: 67.

## 4. The recipe
```json
{
 "id": "wtc1p12",
 "character": "mesto, cantabile",
 "tempoClass": "andante",
 "metre": [
  3,
  1,
  2,
  1
 ],
 "rules": [
  {
   "voice": "all",
   "bars": null,
   "find": {
    "value": 480,
    "anchor": "quarter",
    "offset": 480,
    "desc": "the three sixteenths after a sixteenth rest (e.g. Ab4-C5-F5 in bar 1)"
   },
   "do": "slur3",
   "why": "the figure is a three-note gesture after the rest; slur it and release at the next rest",
   "basis": "judgement",
   "touches": 213
  },
  {
   "voice": "all",
   "bars": null,
   "find": {
    "value": 1440,
    "anchor": "any",
    "desc": "dotted eighths (the sigh figures, e.g. bar 2)"
   },
   "do": "lean",
   "why": "agogic weight on the dissonant dotted note",
   "basis": "judgement",
   "touches": 20
  },
  {
   "voice": 3,
   "bars": null,
   "find": {
    "value": 1920,
    "anchor": "any",
    "desc": "bass quarters"
   },
   "do": "portato",
   "why": "a walking bass, carried and a little apart",
   "basis": "treatise",
   "touches": 32
  },
  {
   "voice": [
    1,
    2
   ],
   "bars": null,
   "find": {
    "value": [
     1920,
     3840
    ],
    "anchor": "any",
    "desc": "inner-voice quarters and halves"
   },
   "do": "tenuto",
   "why": "held full value: the harmonic cushion under the figure",
   "basis": "judgement",
   "touches": 67
  }
 ],
 "subject": "none",
 "breaths": [
  [
   9,
   "cadence"
  ],
  [
   19,
   "cadence"
  ],
  [
   22,
   "end"
  ]
 ],
 "notes": [
  "The rest before each figure is notated: the articulation is half written."
 ]
}
```

## 5. Per instrument family
- Harpsichord/organ: slurred threes, walking bass portato.
- Bowed: three-note slurs; bass détaché.
- Winds: 'du-a-a'.
- Plucked: timing only.
- Modern piano / consort: legato.

## 6. For the player's gestures
- Lean amount on dotted eighths.

## 7. Confidence and open questions
Counts: high.
