# wtc1p14: Prelude 14 in F♯ minor (BWV 859/1)

## 1. Identity
4/4, 2 voices, 24 bars. Genre: two-part invention-type prelude on a sixteenth motif (a turning figure, step-step-leap) answered between the hands over eighth-note leaps. Affect: restless, earnest, plaintive.

## 2. What the sources give
- **The autograph P 415 lacks the leaf with Fugue XIII and the opening bars of Prelude XIV** (Henle HN 14 preface, verified from its text): the opening is known from copies (Altnickol P 402, Anna Magdalena Bach/Agricola P 202 and others named there). So any marks in bars 1–ff. cannot come from Bach's hand.
- No tempo word (Henle preface: Book I's only tempo words are c, e and b minor). Marks elsewhere: not verified.
- Treatises: stepwise sixteenths slurred in pairs from the beat, leaps detached; eighths by leap short (Quantz XI–XII; C.P.E. Bach I/3: paraphrase, pages not verified).
- Editions: Busoni/Czerny legato four-note groups; period practice: pairs.

## 3. The figures (checked)
- F1 sixteenth pairs on eighth boundaries moving by step: v0 72, v1 55 (by leap: 52, 46).
- F2 whole sixteenth beat-groups are mostly "mixed" (step-step-leap): v0 50, v1 46 — so the pair rule (F1) leaves the leap pair detached, giving the figure its two-part shape.
- F3 eighths (960): by step v0 10 + v1 10; by leap v0 22 + v1 43.

## 4. The recipe
```json
{ "id": "wtc1p14", "character": "agitato but sung", "tempoClass": "andante",
  "metre": [4,1,2,1],
  "rules": [
    { "voice": "all", "bars": null, "find": {"value":480, "pair":"on 960 boundary", "motion":"step"}, "do": "slur2", "why": "stepwise sixteenths in pairs from the beat", "basis": "treatise", "touches": 254 },
    { "voice": "all", "bars": null, "find": {"value":480, "pair":"on 960 boundary", "motion":"leap"}, "do": "half", "why": "the leap pair detached: articulates the motif", "basis": "treatise", "touches": 196 },
    { "voice": "all", "bars": null, "find": {"value":960, "motion":"leap"}, "do": "staccato", "why": "eighth leaps short", "basis": "treatise", "touches": 65 },
    { "voice": "all", "bars": null, "find": {"value":960, "motion":"step"}, "do": "portato", "why": "eighths by step separated but sung", "basis": "treatise", "touches": 20 }
  ],
  "subject": "the turning sixteenths: first pair slurred, second pair (with the leap) detached; arrival eighth short",
  "breaths": [[9,"cadence"],[15,"cadence B minor"],[21,"before the close"]],
  "notes": ["opening bars not in the autograph (copy text)", "pair counts overlap F2; touches counted once per note"] }
```

## 5. Per instrument family
Harpsichord/organ: pairs by finger-overlap on the slurred note, a small lift after each pair. Bowed: two-note slurs, separate strokes for the leaps (as in a violin allemande). Winds: "ti-a ti ti". Plucked: alternating p-i; no slides into the slurred note (the slur is a hammer-on/fresh pluck only where a lutenist would). Piano/string consort: legato beat groups with dynamic shaping, as Czerny.

## 6. For the player's gestures
Answer-and-call: let the LH lead when it takes the motif; a quieter manual for sequences.

## 7. Confidence
Counts high; source marks not verified; the missing autograph leaf is verified (Henle).
