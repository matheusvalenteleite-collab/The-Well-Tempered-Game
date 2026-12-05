# wtc2p03: Prelude III in C# major (Book II)

## 1. Identity
id wtc2p03 · 4/4 for bars 1-24, then 3/8 Allegro for bars 25-50 · 3 voices · 50 bars · a broken-chord prelude joined to a fughetta · affect: luminous and calm, then quick and bright.

## 2. What the sources give
- The early version is in C major. Its first half is written in plain half-note chords, in Anna Magdalena's copy c.1739 (P 226). This is the Tomita/Henle report. **High confidence:** Bach himself arpeggiated the chords, and he wrote out which top notes are held.
- A marks **"Allegro" at bar 25** and has an appoggiatura (Vorschlag) at bar 30.
- No slurs are reported.

## 3. Figures (counted in the data)
- Bars 1-24: right-hand broken chords in which the top note is written as held (47 notes of 2400 ticks). The bass has repeated eighths: **118 repeated**, 76 leap, 46 step.
- Bars 25-50: the fughetta subject is an eighth, four sixteenths and a long note. Stepwise sixteenth pairs: 107.

## 4. Recipe
```json
{ "id": "wtc2p03", "character": "luminous, then brisk", "tempoClass": "andante",
  "metre": [3,1,2,1],
  "rules": [
    { "voice": 2, "bars": [1,24], "find": "repeated bass 8ths", "do": "portato", "why": "repeated notes must be re-struck, so they are slightly separated", "basis": "treatise", "touches": 118 },
    { "voice": "all", "bars": [1,24], "find": "broken-chord 16ths", "do": "tenuto", "why": "Bach already writes the held notes; do not add a hold-over, just keep each note full", "basis": "source", "touches": null },
    { "voice": "all", "bars": [25,50], "find": "stepwise 16th pair from the 8th", "do": "slur2", "why": "pairing in the fughetta", "basis": "treatise", "touches": 214 },
    { "voice": "all", "bars": [25,50], "find": "8th then 8th, leap", "do": "staccato", "why": "Allegro 3/8, a dance-like lightness", "basis": "judgement", "touches": 40 }
  ],
  "subject": "fughetta: 8th + four 16ths + long note; the first 8th is detached and the 16ths paired",
  "breaths": [ { "bar": 24, "reason": "change of section and metre (Allegro, source)" } ],
  "notes": ["No holdOver rule: the early version shows Bach himself turning chords into figures with written-out held notes.", "The tempoClass changes to allegro at bar 25; the format holds one tempo per piece, so a section-level tempo is a finding.", "The touches count for the 8th leap rule in bars 25-50 is approximate."] }
```

## 5. By family
- **Harpsichord/organ:** as above.
- **Bowed strings:** bars 1-24 are bariolage across strings, with the held notes sustained.
- **Winds:** the prelude half is not idiomatic for winds. Give the held top notes to one wind and the figuration to another. Do not change notes.
- **Plucked:** the prelude half is natural for lute (let the chords ring, which matches the held notes Bach wrote). The fughetta is plucked fresh.
- **Piano and string consort:** no period rules.

## 6. For the player's gestures
- Letting the arpeggios ring longer (a lute-like overholding) is a gesture, never automatic.

## 7. Confidence
- **High** on the section break and on the written-out holds.
- **Medium** on the fughetta pairing.
