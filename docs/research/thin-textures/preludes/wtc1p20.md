# wtc1p20: Prelude 20 in A minor (BWV 865/1)

## 1. Identity
9/8, 2 voices, 28 bars. Genre: two-part invention-type prelude in compound triple time, gigue-like drive: a head of two sixteenths slurred into a chain of broken-chord eighths (b1 RH A–B–C, E–C–A–E–A–C–E), over a LH with a written-out shake (A–G♯–A–G♯…, b1–2). Affect: vigorous, stern.

## 2. What the sources give
- Autograph: no tempo word (Henle preface). Marks: not verified.
- Treatises: the short notes of a figure slurred to the following longer note; broken-chord eighths in a lively compound metre detached (Quantz XI–XII; C.P.E. Bach I/3: paraphrase, not verified). A written-out alternation (shake) is played legato as one gesture (judgement from ornament practice).

## 3. The figures (checked)
- F1 head: sixteenth pair on the dotted-quarter beat + eighth by step: v0 8, v1 8.
- F2 eighths (960) by leap: v0 72, v1 88 = 160; by step 5 + 23; repeated 16 (LH).
- F3 sixteenth pairs on eighth boundaries by step: v0 94, v1 50 = 144 (includes F1 pairs and runs); by leap 22.
- F4 LH shake (480 alternations a–b–a by step): 25 three-note chains.

## 4. The recipe
```json
{ "id": "wtc1p20", "character": "energico", "tempoClass": "allegro",
  "metre": [3,1,1,2,1,1,2,1,1],
  "rules": [
    { "voice": "all", "bars": null, "find": {"value":[480,480,960], "anchor":"2880 beat", "motion":"step"}, "do": "slur3", "why": "the head's sixteenths slurred into the eighth", "basis": "treatise", "touches": 48 },
    { "voice": "all", "bars": null, "find": {"value":960, "motion":"leap"}, "do": "staccato", "why": "broken-chord eighths short", "basis": "treatise", "touches": 160 },
    { "voice": "all", "bars": null, "find": {"value":960, "motion":"step|rep"}, "do": "portato", "why": "eighth steps and repeats", "basis": "treatise", "touches": 44 },
    { "voice": "all", "bars": null, "find": {"value":480, "pair":"on 960 boundary", "motion":"step", "not":"F1"}, "do": "slur2", "why": "running sixteenths paired", "basis": "treatise", "touches": 256 },
    { "voice": 1, "bars": null, "find": {"value":480, "chain":"a-b-a by step"}, "do": "slurGroup", "why": "written-out shake as one gesture", "basis": "judgement", "touches": 75 }
  ],
  "subject": "two sixteenths slurred into the first eighth, then the eighths short",
  "breaths": [[8,"section end"],[14,"section end"],[20,"section end"],[26,"cadence A major, before the close"]],
  "notes": ["slur2 touches = (144 pairs - 16 F1 pairs) x 2", "shake chains overlap: touches approximate"] }
```

## 5. Per instrument family
Harpsichord/organ: crisp eighths; organ plenum suits (player). Bowed: hooked "slur-two-then-separate" strokes, as in a gigue. Winds: "ti-ri-ta ta ta". Plucked: shake as slurs (hammer/pull) only where idiomatic, never sliding. Piano/string consort: marcato détaché, no period pairing.

## 6. For the player's gestures
Strong terrace at the A major close; the LH shake invites a register change.

## 7. Confidence
Counts high; source marks not verified.
