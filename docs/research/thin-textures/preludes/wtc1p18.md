# wtc1p18: Prelude 18 in G♯ minor (BWV 863/1)

## 1. Identity
6/8, 3 voices in the data (the data splits the two hands across three voices), 29 bars. Genre: imitative three-part prelude, sinfonia-like, on a head motif of six rising sixteenths then three eighths (b1: G♯–A♯–B–G♯–A♯–C♯ | E–D♯–C♯). Affect: gentle melancholy, pastoral-siciliano undertone.

## 2. What the sources give
- Autograph: no tempo word (Henle preface). Marks: not verified.
- Treatises: in 6/8 the sixteenths pair within each eighth (slurred by step, separated by leap); eighths in a moderate compound metre are portato by step (Quantz XI–XII; C.P.E. Bach I/3: paraphrase, not verified).
- Editions: Czerny slurs the whole six-note head; period practice pairs it.

## 3. The figures (checked)
- F1 sixteenth pairs on eighth boundaries: by step v0 26 + v1 16 + v2 35 = 77; by leap 39 + 15 + 49 = 103.
- F2 eighths (960): by step 24 + 33 + 21 = 78; by leap 2 + 8 + 11 = 21; repeated 6 + 4 = 10.
- F3 head motif as full six-sixteenth groups on the dotted-quarter: v0 17, v1 8, v2 26 (entries are not tagged in the data: `entries` is empty).

## 4. The recipe
```json
{ "id": "wtc1p18", "character": "dolente, cantabile", "tempoClass": "andante",
  "metre": [3,1,1,2,1,1],
  "rules": [
    { "voice": "all", "bars": null, "find": {"value":480, "pair":"on 960 boundary", "motion":"step"}, "do": "slur2", "why": "sixteenths paired within the eighth", "basis": "treatise", "touches": 154 },
    { "voice": "all", "bars": null, "find": {"value":480, "pair":"on 960 boundary", "motion":"leap"}, "do": "half", "why": "leap pairs lightly detached", "basis": "treatise", "touches": 206 },
    { "voice": "all", "bars": null, "find": {"value":960, "motion":"step"}, "do": "portato", "why": "the motif's falling eighths sung but separated", "basis": "treatise", "touches": 78 },
    { "voice": "all", "bars": null, "find": {"value":960, "motion":"leap"}, "do": "staccato", "why": "eighth leaps", "basis": "treatise", "touches": 21 },
    { "voice": "all", "bars": null, "find": {"value":960, "motion":"rep"}, "do": "portato", "why": "repeated eighths released, never dry", "basis": "treatise", "touches": 10 }
  ],
  "subject": "head: three slurred pairs rising, then three portato eighths falling; same at every entry (rule S)",
  "breaths": [[6,"section end"],[10,"cadence G♯ minor"],[14,"cadence D♯ minor"],[19,"cadence C♯ minor"],[25,"before the close"]],
  "notes": ["entries untagged: S should be derived from the six-sixteenth groups (51)"] }
```

## 5. Per instrument family
Harpsichord/organ: pairs by overlap, a lift on each dotted-quarter; Bowed: slurred pairs, eighths portato in one bow ("louré"). Winds: "ti-a ti-a ti-a, tu tu tu". Plucked: pairs as fresh plucks with a short release; no slides. Piano/string consort: singing six-note legato head (Czerny).

## 6. For the player's gestures
Shade each new key area (D♯ minor, C♯ minor) by touch/registration; let one voice lead at entries.

## 7. Confidence
Counts high; source marks not verified.
