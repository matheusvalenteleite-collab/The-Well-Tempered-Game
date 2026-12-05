# wtc1p07: Prelude 7 in E♭ major (BWV 852/1)

## 1. Identity
4/4, up to 4 voices, 70 bars. Genre: three-part form: toccata (1-9), stile-antico chorale/fugato (10-24), double fugue (25-70; theme I sixteenths, theme II long notes). Affect: grand, sober, organ-like.

## 2. What the sources give
- Not in the Klavierbüchlein (verified: absent from the notebook list).
- Sections 1-10 toccata, 10-25 chorale, 25-end double fugue: as given on Wikipedia (verified), which cites Ledbetter (2002, p. 174, page as quoted there; not checked in the book): an earlier version has fewer bass sixteenths in the second section, which suggests organ origin.
- Autograph P 415: marks not verified.
- Treatises: C.P.E. Bach, Versuch I, ch. 3 (unmarked notes held about half their value; paraphrase, paragraph not verified); Türk ch. 6 and Marpurg on the ordinary touch (general, not verified by page); Butt, Bach Interpretation (1990): Bach's own slurs fall mostly on stepwise pairs and sigh figures (general, page not verified).

## 3. The figures (checked in the data)
- F1 toccata sixteenths paired by step, 1-24: 104.
- F2 32nd flourishes in fours, 8-9: 40.
- F3 chorale quarters/halves/wholes, 10-24: 125.
- F4 fugue sixteenth pairs: 578; eighths by step 59, by leap 12; quarters/halves (theme II) 226.

## 4. The recipe
```json
{
 "id": "wtc1p07",
 "character": "maestoso, organ-like",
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
   "bars": [
    1,
    24
   ],
   "find": {
    "value": 480,
    "anchor": "eighth",
    "motion": "step",
    "desc": "stepwise sixteenths in pairs from the eighth (toccata, bars 1-9, and the few in bars 10-24)"
   },
   "do": "slur2",
   "why": "pairs from the half-beat: the rule approved for WTC II/1",
   "basis": "treatise",
   "touches": 104
  },
  {
   "voice": "all",
   "bars": [
    8,
    9
   ],
   "find": {
    "value": 240,
    "anchor": "eighth",
    "motion": "step",
    "desc": "stepwise 32nds in fours from the eighth (bars 8-9)"
   },
   "do": "slur4",
   "why": "the toccata's flourish, slurred in beats' quarters",
   "basis": "judgement",
   "touches": 40
  },
  {
   "voice": "all",
   "bars": [
    10,
    24
   ],
   "find": {
    "value": [
     1920,
     7680
    ],
    "anchor": "any",
    "desc": "quarters, halves and wholes in the chorale section (bars 10-24)"
   },
   "do": "tenuto",
   "why": "stile antico: full value, legato, organ-like",
   "basis": "judgement",
   "touches": 125
  },
  {
   "voice": "all",
   "bars": [
    25,
    69
   ],
   "find": {
    "value": 480,
    "anchor": "eighth",
    "motion": "step",
    "desc": "stepwise sixteenths in pairs from the eighth, fugue (bars 25-69)"
   },
   "do": "slur2",
   "why": "theme I and its running counterpoint",
   "basis": "treatise",
   "touches": 578
  },
  {
   "voice": "all",
   "bars": [
    25,
    69
   ],
   "find": {
    "value": 960,
    "anchor": "any",
    "motion": "step",
    "desc": "eighths by step, fugue"
   },
   "do": "portato",
   "why": "carried",
   "basis": "treatise",
   "touches": 59
  },
  {
   "voice": "all",
   "bars": [
    25,
    69
   ],
   "find": {
    "value": 960,
    "anchor": "any",
    "motion": "leap",
    "desc": "eighths by leap, fugue"
   },
   "do": "staccato",
   "why": "detached",
   "basis": "treatise",
   "touches": 12
  },
  {
   "voice": "all",
   "bars": [
    25,
    69
   ],
   "find": {
    "value": [
     1920,
     3840
    ],
    "anchor": "any",
    "desc": "quarters and halves in the fugue (theme II and its continuation)"
   },
   "do": "tenuto",
   "why": "the chorale theme stays legato against the running theme",
   "basis": "judgement",
   "touches": 226
  }
 ],
 "subject": "theme II (long notes, tenuto) against theme I (sixteenths, paired)",
 "breaths": [
  [
   10,
   "chorale begins"
  ],
  [
   25,
   "double fugue begins"
  ],
  [
   70,
   "end"
  ]
 ],
 "notes": [
  "The approved WTC II/1 pair rule fits the running sixteenths; the stile-antico section wants the opposite (legato, full value)."
 ]
}
```

## 5. Per instrument family
- Organ: the natural instrument (per Ledbetter's suggestion): full legato in the chorale, articulated pairs in the fugue. Harpsichord: same, with overlegato in the chorale.
- Bowed: a string quartet reading suits the fugue; pairs in one bow.
- Winds: chorale legato breathed by phrase; pairs 'du-a'.
- Plucked: chorale long notes decay: re-pluck not allowed (would add notes); accept the decay.
- Modern piano / consort: legato throughout; period pairing not applied.

## 6. For the player's gestures
- Registration-like contrast between the three sections.

## 7. Confidence and open questions
Counts: high. Section plan verified (secondary); the rest treatise/judgement.
