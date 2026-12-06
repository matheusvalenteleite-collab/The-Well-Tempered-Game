# wtc1p10: Prelude 10 in E minor (BWV 855/1)

## 1. Identity
4/4, 3 voices, 41 bars. Genre: arioso (1-22: ornamented melody with 32nd runs, alto eighth chords, bass sixteenths) then Presto toccata (23-41). Affect: plaintive, then fierce.

## 2. What the sources give
- Early version BWV 855a in the Klavierbüchlein für W. F. Bach (1720) (verified: notebook list). That it lacks the ornate melody (a texture of chords and bass only): reported, not verified.
- Presto at bar 23: in all editions; in the autograph: not verified.
- Treatises: C.P.E. Bach, Versuch I, ch. 3 (unmarked notes held about half their value; paraphrase, paragraph not verified); Türk ch. 6 and Marpurg on the ordinary touch (general, not verified by page); Butt, Bach Interpretation (1990): Bach's own slurs fall mostly on stepwise pairs and sigh figures (general, page not verified).

## 3. The figures (checked in the data)
- F1 melody 32nd runs, 1-22: 52.
- F2 melody sixteenth pairs: 32.
- F3 bass sixteenth pairs: 276.
- F4 Presto leaps of a minor sixth or more: 26; half-bar leans: 52.

## 4. The recipe
```json
{
 "id": "wtc1p10",
 "character": "arioso, then presto furioso",
 "tempoClass": "adagio",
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
    22
   ],
   "find": {
    "value": [
     120,
     240
    ],
    "anchor": "any",
    "desc": "the melody's 32nd-note runs (arioso, bars 1-22)"
   },
   "do": "slurGroup",
   "why": "ornamental runs slurred into their goal note",
   "basis": "treatise",
   "touches": 52
  },
  {
   "voice": 0,
   "bars": [
    1,
    22
   ],
   "find": {
    "value": 480,
    "anchor": "eighth",
    "motion": "step",
    "desc": "stepwise sixteenth pairs in the melody"
   },
   "do": "slur2",
   "why": "sigh pairs",
   "basis": "treatise",
   "touches": 32
  },
  {
   "voice": 2,
   "bars": [
    1,
    22
   ],
   "find": {
    "value": 480,
    "anchor": "eighth",
    "motion": "step",
    "desc": "stepwise sixteenth pairs in the bass figure (e.g. 57-59, 57-55)"
   },
   "do": "slur2",
   "why": "the bass line in pairs, under the arioso",
   "basis": "treatise",
   "touches": 276
  },
  {
   "voice": [
    0,
    1,
    2
   ],
   "bars": [
    23,
    41
   ],
   "find": {
    "value": 480,
    "anchor": "any",
    "motion": "bigLeap",
    "desc": "Presto sixteenths that leap a minor sixth or more"
   },
   "do": "staccato",
   "why": "the Presto is a toccata: leaps detached, the rest ordinary touch (no pairs)",
   "basis": "judgement",
   "touches": 26
  },
  {
   "voice": [
    0,
    2
   ],
   "bars": [
    23,
    41
   ],
   "find": {
    "value": 480,
    "anchor": "half",
    "desc": "Presto sixteenths on the half-bar"
   },
   "do": "lean",
   "why": "two pulses per bar, by timing only",
   "basis": "judgement",
   "touches": 52
  }
 ],
 "subject": "none",
 "breaths": [
  [
   23,
   "Presto"
  ],
  [
   41,
   "end"
  ]
 ],
 "notes": [
  "tempoClass applies to the arioso; the Presto is a tempo change from the print."
 ]
}
```

## 5. Per instrument family
- Harpsichord: runs slurred into goal; bass pairs. Organ: lighter.
- Bowed: melody to violin, bass to cello in pairs.
- Winds: melody to flute/oboe, runs slurred.
- Plucked: no slurred runs (slides): pluck each.
- Modern piano / consort: legato arioso with pedal.

## 6. For the player's gestures
- Rubato in the arioso runs; the transition to the Presto.

## 7. Confidence and open questions
Counts: high. 855a texture: not verified.
