# wtc1p01: Prelude 1 in C major (BWV 846/1)

## 1. Identity
4/4, 2 voices (data: RH figure, LH held notes), 35 bars (the Schwencke extra bar is absent: correct). Genre: broken-chord (arpeggiated) prelude, a harmony per bar. Affect: calm, luminous, unhurried.

## 2. What the sources give
- Early version BWV 846a in the Klavierbüchlein für W. F. Bach (1720), shorter (verified: Wikipedia list of the notebook's contents). Its exact bar count and figure: not verified here.
- Autograph P 415 (1722): no tempo word; no slurs or dots that I could verify in this prelude (not verified).
- The Schwencke bar (between bars 22 and 23 in some 19th-century editions) is absent from Gerber's 1725 copy and from the autograph tradition (verified: secondary report on Wikipedia).
- Notation itself: the LH notes are written as held values (3840 and 3360 ticks in the data), i.e. Bach writes out the 'hold-over' in the lower part; the RH figure is a chord spelt in time. Treatises: C.P.E. Bach, Versuch I, ch. 3 (unmarked notes held about half their value; paraphrase, paragraph not verified); Türk ch. 6 and Marpurg on the ordinary touch (general, not verified by page); Butt, Bach Interpretation (1990): Bach's own slurs fall mostly on stepwise pairs and sigh figures (general, page not verified).
- Editions: Czerny and Bischoff add long phrase slurs; Henle and Bärenreiter print none (general report, not verified copy by copy).

## 3. The figures (checked in the data)
- F1 RH sixteenths of the figure, bars 1-32: 384 (12 per bar; the first three of each half-bar recur 1440 ticks later).
- F2 LH bass at the bar line, bars 1-32: 32 (each half-bar repeats it).
- F3 the closing free figure over the tonic pedal, bars 33-34: 6 beat notes; bar 35 the final chord.

## 4. The recipe
```json
{
 "id": "wtc1p01",
 "character": "tranquillo, broken chords ringing",
 "tempoClass": "andante",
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
    "anchor": "any",
    "desc": "every RH sixteenth of the broken-chord figure"
   },
   "do": "holdOver",
   "why": "hold each RH note until the end of its half-bar (the first three until re-struck 1440 ticks later): the figure is a chord laid out in time, and the LH is already written held",
   "basis": "judgement",
   "touches": 384
  },
  {
   "voice": 1,
   "bars": [
    1,
    32
   ],
   "find": {
    "value": 3840,
    "anchor": "bar",
    "desc": "the bass note at each bar line"
   },
   "do": "lean",
   "why": "a slight lingering on each new harmony (one per bar); the second half-bar repeats it and is not leaned",
   "basis": "judgement",
   "touches": 32
  },
  {
   "voice": 0,
   "bars": [
    33,
    34
   ],
   "find": {
    "value": 480,
    "anchor": "beat",
    "desc": "RH sixteenths on the beat over the tonic pedal"
   },
   "do": "lean",
   "why": "the closing figuration breaks the pattern; mark its beats lightly so it does not run on",
   "basis": "judgement",
   "touches": 6
  }
 ],
 "subject": "none (no subject; the harmony is the content)",
 "breaths": [
  [
   19,
   "cadence and new tonal arc (judgement)"
  ],
  [
   33,
   "pedal coda begins"
  ],
  [
   35,
   "final chord"
  ]
 ],
 "notes": [
  "Needs holdOver: not in wtc-reading/2 (finding). Without it the nearest is tenuto on every RH note, which does not ring.",
  "Chord spreading of the final chord: not in the format (finding)."
 ]
}
```

## 5. Per instrument family
- Harpsichord/organ: finger-pedal every chord tone to the half-bar (overlegato); the lean is time, not weight. Organ: no hold-over beyond the half-bar (blurs on a reverberant pipe sound).
- Bowed strings: cannot sustain all tones; a bowed version plays the figure as separate light strokes with the bass held (judgement).
- Winds (tonguing pairs): the figure is too wide for slurred pairs; soft 'du-du' tonguing, slur only stepwise returns.
- Plucked: hold-over is natural (let ring); every note a fresh pluck; no slides.
- Modern piano / string consort: sustaining pedal changed per half-bar; consort: legato bowing per bar. Period rules do not apply.

## 6. For the player's gestures
- Timing breath at the half-bar of each harmonic change the player chooses; holding longer or shorter (the hold-over amount) as an expressive gesture.

## 7. Confidence and open questions
Counts: high. Hold-over as the core rule: well-founded on the notation (the LH is already written held) but basis is judgement. Source marks: not verified (no access to the P 415 facsimile).
