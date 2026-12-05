# wtc1p24: Prelude 24 in B minor (BWV 869/1)

## 1. Identity
4/4, 3 voices, 47 bars. Genre: trio sonata (two upper lines over a walking bass in eighths); "a model trio sonata" (bachvereniging.nl). Affect: serious, singing, in sighs and suspensions.

## 2. What the sources give
- **Tempo word: Andante, Bach's own, in the autograph P 415** (Henle HN 14 preface: Book I's only tempo markings are in preludes C minor, E minor and the B minor prelude and fugue; Wikipedia BWV 869 says it was added "1742 or later", citing Ledbetter 2002 p. 231). Fugue: Largo.
- **Slurred pairs in the prelude's autograph: not verified.** The only slurs reported (Wikipedia, citing Schulenberg 2006 p. 237) belong to the fugue subject.
- The bass eighths: played non-staccato (Wikipedia citing Sacre 1998; Sacre not checked).
- Repeats: binary with repeats from memory, not verified; the data does not expand them.

## 3. The figures (checked)
- F1 walking bass eighths: 337 (241 by step, 96 by leap).
- F2 upper voices, falling-step eighth pairs on the beat (sighs): 16 + 17 = 33 pairs.
- F3 syncopations (onset on the half-beat, held ≥1920): 8 + 9 = 17.
- F4 quarter on the beat resolving down by step: 18 + 17 = 35 pairs.

## 4. The recipe
```json
{ "id": "wtc1p24", "character": "andante, cantabile, serio", "tempoClass": "andante",
  "metre": [4,1,2,1],
  "rules": [
    { "voice": 2, "bars": null, "find": {"value":960, "motion":"step"}, "do": "portato", "why": "walking bass carried, not staccato", "basis": "source", "touches": 241 },
    { "voice": 2, "bars": null, "find": {"value":960, "motion":"leap"}, "do": "half", "why": "bass leaps a little shorter", "basis": "treatise", "touches": 96 },
    { "voice": [0,1], "bars": null, "find": {"value":960, "pair":"on beat", "motion":"step down"}, "do": "slur2", "why": "sighs", "basis": "treatise", "touches": 66 },
    { "voice": [0,1], "bars": null, "find": {"value":1920, "anchor":"beat", "next":"step down"}, "do": "slur2", "why": "suspension resolutions", "basis": "treatise", "touches": 70 },
    { "voice": [0,1], "bars": null, "find": {"onset":"half-beat", "value":">=1920"}, "do": "lean", "why": "syncopations leaned on (timing, not loudness)", "basis": "treatise", "touches": 17 }
  ],
  "subject": "upper lines sing: sighs slurred, syncopations leaned",
  "breaths": [[12,"cadence B minor"],[17,"cadence D major"],[21,"cadence B minor"],[25,"cadence E minor"],[35,"cadence E minor"]],
  "notes": ["Bach's Andante is the only source tempo word in these twelve preludes", "the bass portato basis is 'source' only via Sacre as reported by Wikipedia"] }
```

## 5. Per instrument family
Harpsichord/organ: organ trio texture natural (two manuals + pedal). Bowed: a real trio sonata (two violins + cello); bass détaché, sighs in one bow. Winds: two flutes + bassoon; sighs slurred. Plucked: bass on theorbo plucks, no slides. Piano/string consort: modern legato bass, as editions.

## 6. For the player's gestures
Lean on syncopations; a slight broadening at each cadence.

## 7. Confidence
Tempo word verified (two sources). Prelude slurs not verified; repeats not verified.
