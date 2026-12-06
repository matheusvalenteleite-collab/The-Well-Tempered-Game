# wtc1p09: Prelude 9 in E major (BWV 854/1)

## 1. Identity
12/8, 3 voices, 24 bars (15-21 repeat 1-7). Genre: pastorale trio. Affect: serene, gentle.

## 2. What the sources give
- Early version in the Klavierbüchlein für W. F. Bach (1720) (verified: notebook list, BWV 854).
- Autograph P 415: marks not verified.
- Treatises: C.P.E. Bach, Versuch I, ch. 3 (unmarked notes held about half their value; paraphrase, paragraph not verified); Türk ch. 6 and Marpurg on the ordinary touch (general, not verified by page); Butt, Bach Interpretation (1990): Bach's own slurs fall mostly on stepwise pairs and sigh figures (general, page not verified).

## 3. The figures (checked in the data)
- F1 first two eighths of a group by step: 74.
- F2 third eighth of each group: 114.
- F3 sixteenth pairs (bars 8, 10, 13-14): 34.

## 4. The recipe
```json
{
 "id": "wtc1p09",
 "character": "pastorale, dolce",
 "tempoClass": "andante",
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
    "value": 960,
    "anchor": "beat",
    "motion": "step",
    "desc": "the first two eighths of a dotted-quarter group, by step"
   },
   "do": "slur2",
   "why": "12/8 groups: lean-light pairs from the beat",
   "basis": "treatise",
   "touches": 74
  },
  {
   "voice": "all",
   "bars": null,
   "find": {
    "value": 960,
    "anchor": "beat",
    "offset": 1920,
    "desc": "the third eighth of each group"
   },
   "do": "portato",
   "why": "the group's last eighth is a light upbeat into the next beat",
   "basis": "treatise",
   "touches": 114
  },
  {
   "voice": "all",
   "bars": null,
   "find": {
    "value": 480,
    "anchor": "eighth",
    "motion": "step",
    "desc": "stepwise sixteenth pairs (bars 8, 10, 13-14)"
   },
   "do": "slur2",
   "why": "pairs",
   "basis": "treatise",
   "touches": 34
  }
 ],
 "subject": "the opening trio (recapitulated at 15)",
 "breaths": [
  [
   12,
   "half-way cadence"
  ],
  [
   15,
   "recapitulation"
  ],
  [
   24,
   "end"
  ]
 ],
 "notes": [
  "The 15-21 repeat may take the same marks (consistency)."
 ]
}
```

## 5. Per instrument family
- Harpsichord/organ: pairs and light upbeats; organ suits a pastorale.
- Bowed: trio sonata texture; slurred pairs, light third eighth.
- Winds: 'du-a ti' per group; ideal for recorders/oboes.
- Plucked: no slurred pairs (slides): group by timing.
- Modern piano / consort: legato cantabile.

## 6. For the player's gestures
- Echo at the recapitulation (15) is the player's choice.

## 7. Confidence and open questions
Counts: high; basis treatise-general.
