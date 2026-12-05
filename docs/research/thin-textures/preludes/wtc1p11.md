# wtc1p11: Prelude 11 in F major (BWV 856/1)

## 1. Identity
12/8, 2 voices, 18 bars. Genre: two-part invention-like prelude, RH sixteenths over LH eighths, with long held notes carrying the print's trills. Affect: lively, cheerful.

## 2. What the sources give
- Early version in the Klavierbüchlein für W. F. Bach (1720) (verified: notebook list, BWV 856).
- Trill signs on long notes: from the print (data has long notes; the signs themselves: not verified in P 415).
- Treatises: C.P.E. Bach, Versuch I, ch. 3 (unmarked notes held about half their value; paraphrase, paragraph not verified); Türk ch. 6 and Marpurg on the ordinary touch (general, not verified by page); Butt, Bach Interpretation (1990): Bach's own slurs fall mostly on stepwise pairs and sigh figures (general, page not verified).

## 3. The figures (checked in the data)
- F1 sixteenth pairs by step: 152.
- F2 eighths by step: 11; by leap: 92.
- F3 long held notes: 12.

## 4. The recipe
```json
{
 "id": "wtc1p11",
 "character": "giocoso",
 "tempoClass": "allegro",
 "metre": [
  3,
  1,
  1,
  2,
  1,
  1,
  2,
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
    "value": 480,
    "anchor": "eighth",
    "motion": "step",
    "desc": "stepwise sixteenths in pairs from the eighth, either hand"
   },
   "do": "slur2",
   "why": "pairs from the eighth",
   "basis": "treatise",
   "touches": 152
  },
  {
   "voice": "all",
   "bars": null,
   "find": {
    "value": 960,
    "anchor": "any",
    "motion": "step",
    "desc": "eighths by step (mostly LH)"
   },
   "do": "portato",
   "why": "carried",
   "basis": "treatise",
   "touches": 11
  },
  {
   "voice": "all",
   "bars": null,
   "find": {
    "value": 960,
    "anchor": "any",
    "motion": "leap",
    "desc": "eighths by leap"
   },
   "do": "staccato",
   "why": "detached",
   "basis": "treatise",
   "touches": 92
  },
  {
   "voice": "all",
   "bars": null,
   "find": {
    "value": [
     5760,
     17280
    ],
    "anchor": "any",
    "desc": "long held notes (bars 3-4, 9-10, 13, 14) that carry the print's trills"
   },
   "do": "tenuto",
   "why": "full value; the trill comes from the print",
   "basis": "source",
   "touches": 12
  }
 ],
 "subject": "none",
 "breaths": [
  [
   7,
   "cadence"
  ],
  [
   13,
   "cadence"
  ],
  [
   18,
   "end"
  ]
 ],
 "notes": [
  "Trills only where the print has them; the game adds none."
 ]
}
```

## 5. Per instrument family
- Harpsichord/organ: pairs, detached leaping eighths.
- Bowed: pairs in one bow; eighths spiccato.
- Winds: 'ti-ri' pairs.
- Plucked: no slurs (slides): timing only.
- Modern piano / consort: legato.

## 6. For the player's gestures
- Trill speed and length on the long notes.

## 7. Confidence and open questions
Counts: high.
