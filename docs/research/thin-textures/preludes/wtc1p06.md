# wtc1p06: Prelude 6 in D minor (BWV 851/1)

## 1. Identity
4/4, 2 voices, 26 bars. Genre: broken-chord triplet prelude (RH triplet sixteenths) over a LH eighth line, partly a repeated-note drum bass; closing chords b25-26. Affect: urgent, stormy.

## 2. What the sources give
- Early version in the Klavierbüchlein für W. F. Bach (1720) (verified: notebook list, BWV 851); differences not verified.
- Autograph P 415: marks not verified.
- Treatises: C.P.E. Bach, Versuch I, ch. 3 (unmarked notes held about half their value; paraphrase, paragraph not verified); Türk ch. 6 and Marpurg on the ordinary touch (general, not verified by page); Butt, Bach Interpretation (1990): Bach's own slurs fall mostly on stepwise pairs and sigh figures (general, page not verified).

## 3. The figures (checked in the data)
- F1 RH triplet sixteenths whose pitch returns 960 ticks later (repeated broken chord): 185.
- F2 LH repeated eighths (drum bass): 17.
- F3 LH eighths moving to a new note: 139.
- F4 closing chords b25-26.

## 4. The recipe
```json
{
 "id": "wtc1p06",
 "character": "agitato",
 "tempoClass": "allegro",
 "metre": [
  3,
  1,
  2,
  1
 ],
 "rules": [
  {
   "voice": 0,
   "bars": [
    1,
    24
   ],
   "find": {
    "value": 320,
    "anchor": "any",
    "repeatAfter": 960,
    "desc": "RH triplet sixteenths whose pitch returns one beat-half later (the repeated broken chord)"
   },
   "do": "holdOver",
   "why": "hold the chord tone until it is re-struck: the figure is a chord in time",
   "basis": "judgement",
   "touches": 185
  },
  {
   "voice": 1,
   "bars": [
    1,
    24
   ],
   "find": {
    "value": 960,
    "anchor": "eighth",
    "motion": "repeat",
    "desc": "repeated LH eighths (the drum bass, e.g. D3 x8 in bar 1)"
   },
   "do": "half",
   "why": "repeated notes need a clear release; half value keeps the pulse light under the triplets",
   "basis": "treatise",
   "touches": 17
  },
  {
   "voice": 1,
   "bars": [
    1,
    24
   ],
   "find": {
    "value": 960,
    "anchor": "eighth",
    "motion": "notRepeat",
    "desc": "LH eighths that move to a new note"
   },
   "do": "portato",
   "why": "carried",
   "basis": "treatise",
   "touches": 139
  }
 ],
 "subject": "none",
 "breaths": [
  [
   15,
   "cadence (judgement)"
  ],
  [
   22,
   "cadence (judgement)"
  ],
  [
   25,
   "closing chords"
  ]
 ],
 "notes": [
  "Needs holdOver (finding).",
  "Spreading of the final chords: not in the format (finding)."
 ]
}
```

## 5. Per instrument family
- Harpsichord: chord tones held until re-struck; LH repeated notes half value. Organ: no hold-over, crisp.
- Bowed: triplets as bariolage across strings, separate strokes.
- Winds: triple tonguing 'ti-ki-ti'.
- Plucked: let ring; fresh pluck each note.
- Modern piano: half-pedal per half-bar; consort: détaché.

## 6. For the player's gestures
- Spreading the closing chords; the amount of hold-over.

## 7. Confidence and open questions
Counts: high. Rules mostly judgement and general treatise; no source mark verified.
