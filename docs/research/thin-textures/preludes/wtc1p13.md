# wtc1p13: Prelude 13 in F♯ major (BWV 858/1)

## 1. Identity
12/16, 2 voices (data: RH, LH), 30 bars. Genre: two-part figuration prelude in a lilting compound metre, invention-like (a head motif passes between the hands: a five-sixteenth broken chord landing on a long tied note, e.g. RH b1, LH b12). Affect: tender, flowing, pastoral.

## 2. What the sources give
- Autograph P 415 (1722): no tempo word (the Henle HN 14 preface, by András Schiff, lists Book I's only tempo words as the C minor and E minor preludes and the B minor prelude and fugue: verified from the preface text). Slurs or dots in this prelude: not verified.
- Early version: none known to me in the Clavierbüchlein for W. F. Bach (its eleven preludes are, from memory, all in the first half of the book's keys): not verified here.
- Treatises: in compound "light" metres the sixteenths are played lightly and detached by leap, slurred by step (Quantz XI–XII, C.P.E. Bach I/3 on notes neither slurred nor detached being held about half their value: paraphrase, pages not verified). A short note tied into a syncopation is slurred to it (common practice; judgement).
- Editions: Czerny/Bischoff slur long legato arcs; period players separate the RH syncopated figure into short gestures (general report, no quotation).

## 3. The figures (checked in the data)
- F1 RH "sigh-syncopation": a sixteenth on the second sixteenth of a beat tied into an eighth on the third (crossing the beat). 51 instances (v0, bars 2–30; 8 by step, 43 by leap).
- F2 broken-chord sixteenth beat-groups (3 × 480, all leaps): v0 21, v1 17.
- F3 the motif's long arrival notes (≥ 2880 ticks, often 3360 = tied over half a bar): v0 9, v1 3.
- F4 LH dotted eighths (1440) on the beat: 86; to the next note by step 49, by leap 34.

## 4. The recipe
```json
{ "id": "wtc1p13", "character": "dolce, flowing, light", "tempoClass": "andante",
  "metre": [3,1,2,1],
  "rules": [
    { "voice": 0, "bars": null, "find": {"value":[480,960], "anchor":"16th on beat-pos 480, 8th on 960 crossing the beat"}, "do": "slur2", "why": "the short note leans into the syncopation", "basis": "treatise", "touches": 102 },
    { "voice": "all", "bars": null, "find": {"value":480, "group":3, "motion":"leap", "anchor":"beat"}, "do": "holdOver", "why": "broken chords: keep the chord ringing on harpsichord (else 'half')", "basis": "judgement", "touches": 114 },
    { "voice": "all", "bars": null, "find": {"value":">=2880", "motion":"any"}, "do": "tenuto", "why": "the motif's long arrival must sing to its full length", "basis": "judgement", "touches": 12 },
    { "voice": 1, "bars": null, "find": {"value":1440, "motion":"step"}, "do": "portato", "why": "walking dotted-eighth bass, separated but sung", "basis": "treatise", "touches": 49 },
    { "voice": 1, "bars": null, "find": {"value":1440, "motion":"leap"}, "do": "half", "why": "bass leaps detached", "basis": "treatise", "touches": 34 }
  ],
  "subject": "five sixteenths of the broken chord leggiero, arriving tenuto on the tied note",
  "breaths": [[6,"section end"],[12,"cadence D♯ minor"],[18,"section end"],[24,"cadence B major"]],
  "notes": ["needs holdOver (not in wtc-reading/2)", "metre weight for 12/16 = four dotted-eighth beats, strong 1 and 3"] }
```

## 5. Per instrument family
Harpsichord/organ: hold-overs in F2 (finger pedal), slight lingering on the downbeat after each syncopation. Bowed: F1 as a slurred two-note bow stroke, F2 separate light strokes (spiccato-like near the string). Winds: F1 tongued "ti-a" pair; F2 "ti-ri ti". Plucked: hold-over is natural (let ring); no slides. Piano/string consort (modern): long legato phrases over each section (Czerny-style), no period rules.

## 6. For the player's gestures
Echo contrast where the motif changes hands (b12); a lighter registration for the section after the D♯ minor cadence.

## 7. Confidence and open questions
Figure counts: high. Source marks: not verified (no access to the P 415 facsimile). Is F1's slur right when the step is a leap (43 of 51)? Judgement says yes (a syncopation is slurred from its preparation).
