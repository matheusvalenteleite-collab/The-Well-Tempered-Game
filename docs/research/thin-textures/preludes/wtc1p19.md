# wtc1p19: Prelude 19 in A major (BWV 864/1)

## 1. Identity
4/4, 3 voices, 24 bars. Genre: three-part invention/sinfonia type: imitative sixteenth lines over a bass of quarters and eighths, with a middle voice of long notes. Affect: serene, open, warm.

## 2. What the sources give
- Autograph: no tempo word (Henle preface). Marks: not verified.
- Treatises: as for the sinfonias (Bach's 1723 title page for the Inventions/Sinfonias asks for a "cantabile" manner of playing: the title page is standard knowledge; this piece is not part of that set). Stepwise sixteenths paired, leaps detached, repeated notes released (Quantz XI–XII: paraphrase, not verified).

## 3. The figures (checked)
- F1 sixteenth pairs on eighth boundaries by step: v0 50, v1 22, v2 48 = 120; by leap 30 + 6 + 33 = 69.
- F2 repeated eighths (960): v0 17, v1 7, v2 5 = 29.
- F3 long notes (1920 quarters and longer) carrying the middle voice: v1 38 notes of a quarter or longer (v0 18, v2 28; 84 in all).

## 4. The recipe
```json
{ "id": "wtc1p19", "character": "cantabile, sereno", "tempoClass": "andante",
  "metre": [4,1,2,1],
  "rules": [
    { "voice": "all", "bars": null, "find": {"value":480, "pair":"on 960 boundary", "motion":"step"}, "do": "slur2", "why": "pairs from the beat", "basis": "treatise", "touches": 240 },
    { "voice": "all", "bars": null, "find": {"value":480, "pair":"on 960 boundary", "motion":"leap"}, "do": "half", "why": "leap pairs detached", "basis": "treatise", "touches": 138 },
    { "voice": "all", "bars": null, "find": {"value":960, "motion":"rep"}, "do": "portato", "why": "repeated notes released before the repeat", "basis": "treatise", "touches": 29 },
    { "voice": "all", "bars": null, "find": {"value":">=1920"}, "do": "tenuto", "why": "long notes sing their full length under the moving lines", "basis": "judgement", "touches": 84 }
  ],
  "subject": "rising four sixteenths: first pair slurred, then by motion; arrival held",
  "breaths": [[7,"section end"],[12,"cadence F♯ minor"],[20,"cadence A major"]],
  "notes": ["entries untagged in the data"] }
```

## 5. Per instrument family
Harpsichord/organ: clear part-playing; organ: the long middle voice can be given to a separate stop by the player. Bowed: trio texture — slurred pairs, long notes on one bow. Winds: "ti-a ti-a". Plucked: long notes decay: re-pluck is not allowed (adds notes) — accept decay. Piano/string consort: legato lines, voice-led dynamics.

## 6. For the player's gestures
Bring out the middle voice when it holds long notes; terrace the F♯ minor section.

## 7. Confidence
Counts high; source marks not verified.
