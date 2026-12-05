# wtc1p05: Prelude 5 in D major (BWV 850/1)

## 1. Identity
4/4, 2 voices, 35 bars. Genre: toccata-like moto perpetuo: RH sixteenths (after a rest on the beat), LH detached eighths with rests; free close (32nd run b33, chords b34-35). Affect: brilliant, festive.

## 2. What the sources give
- Early version in the Klavierbüchlein für W. F. Bach (1720), incomplete (verified: notebook list, BWV 850 'incomplete').
- Autograph P 415: no marks verified.
- Treatises: C.P.E. Bach, Versuch I, ch. 3 (unmarked notes held about half their value; paraphrase, paragraph not verified); Türk ch. 6 and Marpurg on the ordinary touch (general, not verified by page); Butt, Bach Interpretation (1990): Bach's own slurs fall mostly on stepwise pairs and sigh figures (general, page not verified). The LH is written with rests: Bach notates the detachment himself (data: eighths with eighth rests).

## 3. The figures (checked in the data)
- F1 RH three stepwise sixteenths after each beat (e.g. 74-76-78): 372.
- F2 RH beat note that leaps away (implied lower voice): 123.
- F3 the 32nd run, bar 33: 23.
- F4 LH eighths already written short (rests in the data): no rule needed.

## 4. The recipe
```json
{
 "id": "wtc1p05",
 "character": "brillante, leggiero",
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
    32
   ],
   "find": {
    "value": 480,
    "anchor": "beat",
    "offset": 480,
    "motion": "step",
    "desc": "the three stepwise sixteenths after each beat, RH (e.g. 74-76-78 in bar 1)"
   },
   "do": "slur3",
   "why": "the figure is a stepwise scrap answered by a leap on the beat: slur the scrap, release before the leap",
   "basis": "judgement",
   "touches": 372
  },
  {
   "voice": 0,
   "bars": [
    1,
    32
   ],
   "find": {
    "value": 480,
    "anchor": "beat",
    "motion": "leap",
    "desc": "the RH sixteenth on the beat that leaps away (the implied lower voice, e.g. A4 at beat 2 of bar 1)"
   },
   "do": "portato",
   "why": "detached slightly so the implied second voice is heard",
   "basis": "treatise",
   "touches": 123
  },
  {
   "voice": 0,
   "bars": [
    33,
    33
   ],
   "find": {
    "value": 240,
    "anchor": "any",
    "desc": "the 32nd-note run of bar 33 over the held chord"
   },
   "do": "slurGroup",
   "why": "a written-out cadenza: one gesture",
   "basis": "judgement",
   "touches": 23
  }
 ],
 "subject": "none",
 "breaths": [
  [
   33,
   "cadenza run"
  ],
  [
   34,
   "closing chords"
  ]
 ],
 "notes": [
  "Spreading of the closing chords (b34-35): not in the format (finding)."
 ]
}
```

## 5. Per instrument family
- Harpsichord: slurred threes, a slightly detached beat note; the LH as written. Organ: lighter registration, same.
- Bowed: three-note slurs with separate beat note; LH pizzicato-like détaché.
- Winds: 'ti-ri-ri' slur of three after a tongued beat.
- Plucked: no slurs (they would be slides): every note plucked; group by timing.
- Modern piano: crisp non-legato; consort: spiccato.

## 6. For the player's gestures
- Freedom in the bar 33 run; spreading of the final chords (gesture, since the format lacks it).

## 7. Confidence and open questions
Counts: high. The slur of three after the beat is my judgement from the figure (a stepwise scrap + leap); no source mark verified.
