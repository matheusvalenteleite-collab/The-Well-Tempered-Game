# wtc1p17: Prelude 17 in A♭ major (BWV 862/1)

## 1. Identity
3/4, 2 voices, 44 bars. Genre: concerto-type prelude (a ritornello in chords and broken-chord eighths that returns between episodes in two-part sixteenths). Affect: festive, confident, warm.

## 2. What the sources give
- Autograph: no tempo word (Henle preface). Marks: not verified. Concerto/ritornello reading of the form: common in the literature (Ledbetter treats preludes by genre); exact wording not verified.
- Treatises: in a concerto Allegro the eighths by leap are detached, short sixteenth upbeats slurred to their goal (Quantz XII, XVII on the accompaniment: paraphrase, not verified).

## 3. The figures (checked)
- F1 the opening gesture: two sixteenths on an off-beat (e.g. A♭–G) slurred into an eighth: v0 22 (21 by step), v1 25 (18 by step).
- F2 eighths (960) by leap (broken-chord eighths): v0 105, v1 86; by step 10 + 12.
- F3 sixteenth beat-groups (4 × 480) mostly mixed/leaping: v0 31, v1 34 (bars 9–42).
- F4 ritornello chords: 24 chord onsets in v0 (data puts the chords in the RH voice), 2 in v1.

## 4. The recipe
```json
{ "id": "wtc1p17", "character": "festivo, concertante", "tempoClass": "allegro",
  "metre": [3,1,2],
  "rules": [
    { "voice": "all", "bars": null, "find": {"value":[480,480,960], "anchor":"off-beat 960", "motion":"step"}, "do": "slur3", "why": "the upbeat pair slurred into its eighth", "basis": "treatise", "touches": 117 },
    { "voice": "all", "bars": null, "find": {"value":960, "motion":"leap"}, "do": "staccato", "why": "broken-chord eighths short, concerto style", "basis": "treatise", "touches": 191 },
    { "voice": "all", "bars": null, "find": {"value":960, "motion":"step"}, "do": "portato", "why": "eighth steps", "basis": "treatise", "touches": 22 },
    { "voice": "all", "bars": null, "find": {"value":480, "pair":"on 960 boundary", "motion":"step"}, "do": "slur2", "why": "episode sixteenths in pairs (100 step pairs; those already in F1 excluded)", "basis": "treatise", "touches": 122 },
    { "voice": 0, "bars": null, "find": {"chord":true, "anchor":"beat 1"}, "do": "lean", "why": "a small lingering on ritornello downbeat chords", "basis": "judgement", "touches": 24 }
  ],
  "subject": "ritornello: upbeat pair slurred, broken-chord eighths short",
  "breaths": [[7,"ritornello end"],[13,"episode"],[22,"cadence E♭ major"],[28,"episode"],[35,"cadence A♭"],[39,"cadence A♭, coda"]],
  "notes": ["sixteenth pairs by step on eighth boundaries: v0 50, v1 50; 39 of them are F1 pairs", "metre 3/4: strong 1, light 2-3"] }
```

## 5. Per instrument family
Harpsichord/organ: tutti/solo by registration (player). Bowed: the ritornello as orchestral détaché, episodes slurred pairs. Winds: "ta-da-ta" for F1. Plucked: chords strummed (spread is timing, no added notes). Piano/string consort: modern bright détaché, crescendos to cadences.

## 6. For the player's gestures
Tutti/solo terracing at each ritornello return (bars 7, 13, 22, 28, 35, 39): the strongest case among 13–24 for the doubled bass coming in and out.

## 7. Confidence
Counts high; form reading standard but not verified against Ledbetter's text.
