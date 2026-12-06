# wtc2p01: Prelude I in C major (Book II)

## 1. Identity
id wtc2p01 · 4/4 · 3 voices (data) · 34 bars · organ-style prelude over pedal points, with a free three-part texture · affect: broad, ceremonial and at ease.

## 2. What the sources give
Source used throughout: Henle HN 9016, critical report by Yo Tomita (2007), read 5 Dec 2026.
- The early version is BWV 870a/1, 17 bars, c.1720 (P 1089). The London autograph A dates from 1742. Henle follows Altnickol's copy B1, which descends from the lost autograph [B]. In [B] Bach added many 32nd-note embellishments. **High confidence.**
- **The bass slur in bar 21** (the 32nd run D3 E3 F3 G3 → A3) is a source mark. Tomita says it "wurde später ergänzt, vermutlich während einer Unterrichtsstunde Altnickols" (it was added later, probably during one of Altnickol's lessons). **High confidence.**
- The bar 31 soprano appoggiatura is written out in A.
- Treatises: C.P.E. Bach's *Versuch* (1753) holds that notes neither slurred nor dotted are held for about half their value, and that slurs cover stepwise figures and ornaments. That is the general sense; I have not checked a page number.

## 3. Figures (counted in the data)
- Stepwise sixteenth pairs from the eighth: 75 in the data (the reading slurs 77).
- Eighths followed by an eighth: 41 step, 37 leap, 6 repeated.
- 32nd embellishment runs ending on a longer note: **12 groups, 51 notes including the goal**, in bars 1, 2, 3, 6, 9, 15, 17, 21, 22, 23.

## 4. Recipe: keep the owner's reading and add one refinement
```json
{ "id": "wtc2p01", "character": "leggiero, broad", "tempoClass": "andante",
  "metre": [3,1,2,1],
  "rules": [
    { "voice": "all", "bars": null, "find": "stepwise 16th pair from the 8th", "do": "slur2", "why": "owner-approved reading (D1166/D1186/D1187); pairing is standard", "basis": "treatise", "touches": 77 },
    { "voice": "all", "bars": null, "find": "8th then 8th, step", "do": "portato", "why": "owner-approved", "basis": "judgement", "touches": 48 },
    { "voice": "all", "bars": null, "find": "8th then 8th, leap", "do": "staccato", "why": "owner-approved", "basis": "judgement", "touches": 46 },
    { "voice": "all", "bars": null, "find": "run of 1-4 32nds (240) into a longer note", "do": "slurGroup", "why": "Bach's later embellishments are ornaments, so they are slurred into their goal; the bar 21 bass slur is in B1", "basis": "source", "touches": 51 }
  ],
  "subject": null,
  "breaths": [ { "bar": 16, "reason": "end of the old 17-bar core / cadence (judgement)" } ],
  "notes": ["Rule 4 overrides rule 1 where the two overlap (a 32nd group is never split into pairs).", "Bar 21 bass currently has no mark: this is the one place the sources clearly want a change."] }
```

## 5. By family
- **Harpsichord/organ:** as above. On the organ, a slightly longer portato.
- **Bowed strings:** one bow per pair and per 32nd group, with the leaping eighths played off the string.
- **Winds:** tongue each pair and slur each 32nd group. Breathe at bars 16 and 26 (judgement).
- **Plucked:** the slurred 32nd groups become hammer-ons and pull-offs only where they are stepwise on one string. Otherwise each note is plucked fresh, with no slides.
- **Piano and string consort:** no period rules. Plain legato with the generic E/S/M rules.

## 6. For the player's gestures (never automatic)
- Spreading the opening chord over the pedal C.
- Stretching the time slightly before the bar 21 run.

## 7. Confidence and open questions
- **High:** the 32nd-run slur (it is a source mark in bar 21).
- **Owner's ear:** portato vs staccato on the eighths. The sources say nothing for or against, so keep it.
- **Open:** whether the 32nd slur should also hold the goal note full length (lastShort false). I would say yes.
