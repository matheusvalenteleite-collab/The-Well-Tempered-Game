# wtc1p02: Prelude 2 in C minor (BWV 847/1)

## 1. Identity
4/4, 2 voices, 38 bars. Genre: moto-perpetuo figuration prelude (both hands in sixteenths) ending in a written-out improvisation: Presto (b28), Adagio recitative (b34), Allegro (b35). Affect: restless, driven; then rhetorical.

## 2. What the sources give
- Early version in the Klavierbüchlein für W. F. Bach (1720): shorter, without the Presto-Adagio-Allegro coda (verified: notebook list; coda added for the 1722 autograph: partly verified, secondary sources).
- Autograph P 415: the tempo words Presto, Adagio, Allegro are among Book I's very few (consistent with the Henle preface report used by the sibling file; not independently verified here). Slurs: not verified.
- Treatises: C.P.E. Bach, Versuch I, ch. 3 (unmarked notes held about half their value; paraphrase, paragraph not verified); Türk ch. 6 and Marpurg on the ordinary touch (general, not verified by page); Butt, Bach Interpretation (1990): Bach's own slurs fall mostly on stepwise pairs and sigh figures (general, page not verified). Recitative runs are free in time (C.P.E. Bach on free fantasia, general).
- Editions: Czerny slurs each half-bar group; period readings play it detached or with the outer note held (general report).

## 3. The figures (checked in the data)
- F1 the pivot figure (e.g. 72 63 62 63 60 63 62 63): first sixteenth of each eighth is the outer line, the second is the pivot. Hold-over touches bars 1-27, both hands: 408.
- F2 bar starts (one harmony per bar): 51 notes in both hands.
- F3 bar 25: RH silent (LH alone).
- F4 Presto from 28 over the LH pedal G (8160 ticks); F5 Adagio runs in 32nds/64ths, bar 34: 28 notes; Allegro 35-38.

## 4. The recipe
```json
{
 "id": "wtc1p02",
 "character": "agitato, motorical, then free",
 "tempoClass": "allegro",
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
    27
   ],
   "find": {
    "value": 480,
    "anchor": "eighth",
    "desc": "the first sixteenth of each eighth (the outer line; the off-eighth sixteenth is the repeated pivot)"
   },
   "do": "holdOver",
   "why": "hold the outer-line note for an eighth (960) over the pivot note: brings out the two implied voices in each hand",
   "basis": "judgement",
   "touches": 408
  },
  {
   "voice": "all",
   "bars": [
    1,
    27
   ],
   "find": {
    "value": 480,
    "anchor": "bar",
    "desc": "the first sixteenth of each bar, both hands"
   },
   "do": "lean",
   "why": "one harmony per bar: a small agogic lean on each new one",
   "basis": "judgement",
   "touches": 51
  },
  {
   "voice": 0,
   "bars": [
    34,
    34
   ],
   "find": {
    "value": [
     120,
     240
    ],
    "anchor": "any",
    "desc": "the Adagio runs (32nds/64ths), bar 34"
   },
   "do": "slurGroup",
   "why": "a recitative run is one gesture into its target note",
   "basis": "treatise",
   "touches": 28
  }
 ],
 "subject": "none (figuration prelude)",
 "breaths": [
  [
   28,
   "Presto begins"
  ],
  [
   34,
   "Adagio recitative"
  ],
  [
   35,
   "Allegro"
  ],
  [
   38,
   "end"
  ]
 ],
 "notes": [
  "Needs holdOver (finding): the hold-over of the outer note over the pivot is what makes two voices out of one line.",
  "Tempo changes at 28, 34, 35 are in the print; the Adagio's time is free (player gesture)."
 ]
}
```

## 5. Per instrument family
- Harpsichord: hold the outer-line note for an eighth over the pivot; otherwise ordinary (slightly detached) touch. Organ: the same, lighter.
- Bowed: the pivot figure as string crossing, separate strokes; hold-over impossible beyond double-stopping (judgement).
- Winds: tongue 'ti-ri' pairs; the outer note slightly longer.
- Plucked: let the outer note ring (campanella), fresh pluck each note.
- Modern piano: crisp legato or non-legato with pedal off; consort: détaché.

## 6. For the player's gestures
- The Adagio (b34) time is the player's: stretching the run is a gesture, never automatic.
- Accelerating into the Presto.

## 7. Confidence and open questions
Counts: high. Coda history: partly verified. Hold-over: judgement, but the texture is the textbook case of implied polyphony.
