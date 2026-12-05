# wtc1p08: Prelude 8 in E♭ minor (BWV 853/1)

## 1. Identity
3/2, 3 voices (data), 40 bars. Genre: sarabande-like arioso over LH half-note chords. Affect: grave, mournful.

## 2. What the sources give
- An incomplete 35-bar copy is in the Klavierbüchlein für W. F. Bach (1720), partly in J. S. Bach's hand and partly in W. F. Bach's (verified: Wikipedia notebook list).
- Autograph P 415: arpeggio signs or slurs: not verified.
- Treatises: C.P.E. Bach, Versuch I, ch. 3 (unmarked notes held about half their value; paraphrase, paragraph not verified); Türk ch. 6 and Marpurg on the ordinary touch (general, not verified by page); Butt, Bach Interpretation (1990): Bach's own slurs fall mostly on stepwise pairs and sigh figures (general, page not verified). Spreading slow chords on the harpsichord is standard practice (general; no paragraph cited).

## 3. The figures (checked in the data)
- F1 LH chords (2+ notes): 63.
- F2 ornamental runs into a long note: 219 notes.
- F3 long melody notes on a beat: 79.
- F4 single melody eighths (upbeats): 25.

## 4. The recipe
```json
{
 "id": "wtc1p08",
 "character": "grave, sarabanda",
 "tempoClass": "largo",
 "metre": [
  3,
  1,
  2
 ],
 "rules": [
  {
   "voice": 2,
   "bars": null,
   "find": {
    "anchor": "any",
    "minNotes": 2,
    "desc": "LH chords (two or more notes struck together)"
   },
   "do": "spread",
   "why": "spread (arpeggiate) slowly on harpsichord; NOT in the reading format (finding)",
   "basis": "treatise",
   "touches": 63
  },
  {
   "voice": [
    0,
    1,
    2
   ],
   "bars": null,
   "find": {
    "value": [
     240,
     480
    ],
    "anchor": "any",
    "desc": "runs of two or more sixteenths/32nds leading into a long note"
   },
   "do": "slurGroup",
   "why": "ornamental runs are one gesture into their goal",
   "basis": "treatise",
   "touches": 219
  },
  {
   "voice": 0,
   "bars": null,
   "find": {
    "value": [
     2880,
     20000
    ],
    "anchor": "beat",
    "desc": "long melody notes (dotted half or longer) on a beat"
   },
   "do": "lean",
   "why": "the sarabande-like arioso leans on its long notes, usually after an upbeat",
   "basis": "judgement",
   "touches": 79
  },
  {
   "voice": 0,
   "bars": null,
   "find": {
    "value": 960,
    "anchor": "any",
    "desc": "single eighths in the melody (mostly upbeats to a long note)"
   },
   "do": "portato",
   "why": "the upbeat is separated from the note it leads to",
   "basis": "treatise",
   "touches": 25
  }
 ],
 "subject": "none",
 "breaths": [
  [
   10,
   "cadence (judgement)"
  ],
  [
   15,
   "cadence"
  ],
  [
   25,
   "cadence"
  ],
  [
   31,
   "cadence"
  ],
  [
   40,
   "end"
  ]
 ],
 "notes": [
  "Chord spreading is the central performance issue here and is NOT in wtc-reading/2 (finding).",
  "Ornaments only from the print."
 ]
}
```

## 5. Per instrument family
- Harpsichord: spread every LH chord slowly; organ: no spreading, hold full.
- Bowed: chords as double stops broken low-to-high, which is natural.
- Winds: melody only; chords to another instrument.
- Plucked: spreading natural; no slides in the runs.
- Modern piano: chords together or lightly rolled, pedal; consort: sustained.

## 6. For the player's gestures
- Spread speed and the lean on long notes are the player's.

## 7. Confidence and open questions
Counts: high. Spread as a rule: treatise-general; no source mark verified.
