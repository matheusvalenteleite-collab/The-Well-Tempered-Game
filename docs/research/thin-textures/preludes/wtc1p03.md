# wtc1p03: Prelude 3 in C♯ major (BWV 848/1)

## 1. Identity
3/8, 2 voices, 104 bars. Genre: two-part invention-like figuration prelude; the hands exchange the sixteenth figure every 8 bars, then a pedal section (63-96) and alternating runs (97-102). Affect: bright, playful, one-in-a-bar.

## 2. What the sources give
- Early version in the Klavierbüchlein für W. F. Bach (1720) (verified: notebook list, as BWV 848); its differences: not verified.
- Autograph P 415: marks in this prelude not verified.
- Treatises: C.P.E. Bach, Versuch I, ch. 3 (unmarked notes held about half their value; paraphrase, paragraph not verified); Türk ch. 6 and Marpurg on the ordinary touch (general, not verified by page); Butt, Bach Interpretation (1990): Bach's own slurs fall mostly on stepwise pairs and sigh figures (general, page not verified). A 3/8 metre is light and fast (Kirnberger on metre, general, not verified).

## 3. The figures (checked in the data)
- F1 the broken-chord sixteenth figure, bars 1-62: first sixteenth of each bar 62.
- F2 the accompanying eighth on the third eighth (octave upbeat): 46.
- F3 bars 62-96: RH off-beat pedal sixteenths with rests, LH running eighths: by step 8, by leap 96.
- F4 bars 97-102: alternating runs; 103-104 close.

## 4. The recipe
```json
{
 "id": "wtc1p03",
 "character": "leggiero, giocoso, one-in-a-bar",
 "tempoClass": "allegro",
 "metre": [
  3,
  1,
  1
 ],
 "rules": [
  {
   "voice": "all",
   "bars": [
    1,
    62
   ],
   "find": {
    "value": 480,
    "anchor": "bar",
    "desc": "the first sixteenth of the bar in whichever hand has the figure"
   },
   "do": "holdOver",
   "why": "hold the bar's first note for an eighth (960): the top of the broken chord sounds through the pivot notes; keeps one-in-a-bar weight without loudness",
   "basis": "judgement",
   "touches": 62
  },
  {
   "voice": "all",
   "bars": [
    1,
    62
   ],
   "find": {
    "value": 960,
    "anchor": "beat",
    "offset": 1920,
    "desc": "the accompanying eighth on the third eighth of the bar (after a quarter)"
   },
   "do": "half",
   "why": "a light, detached upbeat (the octave leap into the next bar): C.P.E. Bach's half-value for unmarked notes",
   "basis": "treatise",
   "touches": 46
  },
  {
   "voice": "all",
   "bars": [
    62,
    96
   ],
   "find": {
    "value": 960,
    "anchor": "eighth",
    "motion": "step",
    "desc": "running eighths in the accompanying hand, by step (bars 62-96)"
   },
   "do": "portato",
   "why": "carried, a little apart",
   "basis": "treatise",
   "touches": 8
  },
  {
   "voice": "all",
   "bars": [
    62,
    96
   ],
   "find": {
    "value": 960,
    "anchor": "eighth",
    "motion": "leap",
    "desc": "running eighths, by leap (bars 62-96)"
   },
   "do": "staccato",
   "why": "leaps detached",
   "basis": "treatise",
   "touches": 96
  }
 ],
 "subject": "the figure exchanged every 8 bars",
 "breaths": [
  [
   97,
   "runs begin"
  ],
  [
   103,
   "cadence"
  ]
 ],
 "notes": [
  "Needs holdOver (finding).",
  "Metre weight is per bar; the 3/8 'beat' is the dotted quarter."
 ]
}
```

## 5. Per instrument family
- Harpsichord: hold the bar's first note through the figure; accompanying eighths half value. Organ: lighter, no hold-over.
- Bowed: figure on one string where possible, separate light strokes; eighths spiccato.
- Winds: 'ti-ri' tonguing; staccato leaps.
- Plucked: let the bar's first note ring; no slides.
- Modern piano: light non-legato with little pedal; consort: spiccato.

## 6. For the player's gestures
- Echo-like contrast where the figure changes hands (every 8 bars) is the player's choice, by touch and timing.

## 7. Confidence and open questions
Counts: high (the portato rule touches only 8 because the pedal section's eighths mostly leap). Source marks: not verified.
