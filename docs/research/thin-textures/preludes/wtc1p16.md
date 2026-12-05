# wtc1p16: Prelude 16 in G minor (BWV 861/1)

## 1. Identity
4/4, 3 voices in the data (soprano, alto, bass), 19 bars. Genre: arioso/trio-like prelude: a long trilled note in the treble over a pulsing accompaniment (bars 1, 3; trill from the print), then a sixteenth motif with thirty-second runs (a turn-like flourish leading into the next note) traded between voices. Affect: grave, declamatory, mournful.

## 2. What the sources give
- Autograph: the trill signs on the long notes are the print's ornament (the game plays written trills). No tempo word (Henle preface). Slurs: not verified.
- Treatises: a thirty-second run into a note is a "Schleifer"-like gesture slurred to its goal (C.P.E. Bach I/3; Quantz XII on short notes slurred to the following note: paraphrase, not verified). Sixteenths by leap detached.
- Editions: Busoni and Czerny slur whole beats; period players separate leaps and slur only the runs (general report).

## 3. The figures (checked)
- F1 runs of four thirty-seconds (240) starting on a sixteenth boundary, stepwise: v0 41, v1 30, v2 19 (4 others by leap).
- F2 sixteenths: by leap v0 63 + v1 18 + v2 23 = 104; by step 34 + 15 + 9 = 58.
- F3 eighths (960): by step v1 41 + v2 25 + v0 3 = 69; by leap v1 9 + v2 25 = 34; repeated 9.
- F4 long trilled notes (8160 ticks) in v0 bars 1 and 3; other long notes bars 8, 17, 19.

## 4. The recipe
```json
{ "id": "wtc1p16", "character": "grave, declaimed", "tempoClass": "adagio",
  "metre": [4,1,2,1],
  "rules": [
    { "voice": "all", "bars": null, "find": {"value":240, "group":4, "motion":"step", "anchor":480}, "do": "slurGroup", "why": "the run slurred into the note it decorates", "basis": "treatise", "touches": 360 },
    { "voice": "all", "bars": null, "find": {"value":480, "motion":"leap"}, "do": "half", "why": "sixteenth leaps detached", "basis": "treatise", "touches": 104 },
    { "voice": "all", "bars": null, "find": {"value":480, "motion":"step"}, "do": "slur2", "why": "stepwise sixteenths paired", "basis": "treatise", "touches": 58 },
    { "voice": "all", "bars": null, "find": {"value":960, "motion":"step"}, "do": "portato", "why": "pulsing accompaniment eighths", "basis": "treatise", "touches": 69 },
    { "voice": "all", "bars": null, "find": {"value":960, "motion":"leap"}, "do": "staccato", "why": "bass leaps", "basis": "treatise", "touches": 34 },
    { "voice": 0, "bars": [1,3], "find": {"value":">=5760"}, "do": "tenuto", "why": "the trilled note held to its full length", "basis": "source", "touches": 2 }
  ],
  "subject": "run of 32nds slurred to the following sixteenth; the leaping sixteenths after it detached",
  "breaths": [[6,"section end"],[11,"cadence C minor"],[17,"before the close"]],
  "notes": ["the trill realisation is the game's existing ornament engine, not this recipe"] }
```

## 5. Per instrument family
Harpsichord/organ: lingering on the first note of each run; accompaniment eighths detached but not dry. Bowed: runs in one bow, leaps separate (a violin solo over continuo-like accompaniment). Winds: runs slurred, tongued leaps; the trill needs breath planning. Plucked: runs as slurs only where a lutenist would; long trilled note re-plucked, not slid. Piano/string consort: singing legato treble, Busoni-like.

## 6. For the player's gestures
Bars 1–4 statement/echo; the trilled long notes invite a swell (player only).

## 7. Confidence
Counts high; source marks not verified.
