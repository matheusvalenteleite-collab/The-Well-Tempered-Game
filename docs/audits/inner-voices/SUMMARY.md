# Alto and tenor against the loudest voice, on a phone

Measured on commit 7366093 (dev branch, WTC about 3.27+). Checked against 0f8e0ef (WTC 3.44): its changes to sound, level and seat data touch only the new Mass pieces (D1088, D1092) and French Suite 5 (D1085). The new guitar, bow and tilt code is off unless switched on, and D1070 left PSYCH's mix unchanged. So the numbers hold for every other piece.

Method: D645's engine render (tools/touch/bass-phone/render.cjs) with the phone model (two 600 Hz high-passes, ebur128). Player on the top voice, so the band plays the inner voices (second seat, player on the bass, not done). Each voice rendered alone, in the piece's default sound (PIECE_SOUND), with the D508 balance in place. Window: 60-150 s, long enough that every voice has entered. Gap = loudest voice alone minus this voice alone, in LU. Neutral reference = the same piece on the sampled HARPSICHORD. 146 pieces with 3-6 voices (all WTC fugues and preludes, Art of Fugue, Goldberg, inventions and sinfonias, Offering canons, the concertos and cantatas that have 6 or fewer voices); the 371 chorales were not measured. Files: results.csv (210 inner-voice rows), out/ (1004 wavs), lufs.json.

Rule of thumb for "the instrument's fault": gap over 6 LU and at least 3 LU worse than on the neutral sound.

## Worst cases (gap own sound / gap neutral / extra)
| Ensemble | Piece | Voice | Own | Neutral | Extra |
|---|---|---|---|---|---|
| BERLIN SCHOOL | Art of Fugue 12 inverted | tenor | 13.0 | 4.7 | 8.3 |
| BERLIN SCHOOL | Art of Fugue 12 rectus | tenor | 9.9 | 5.1 | 4.8 |
| BERLIN SCHOOL | Art of Fugue 1 | tenor | 8.0 | 4.7 | 3.3 |
| TOMITA | Art of Fugue 14 | alto | 8.5 | 0.5 | 8.0 |
| ABBEY ROAD | Goldberg 4 | tenor | 9.2 | 3.3 | 5.9 |
| ABBEY ROAD | I/16 fugue | tenor | 7.8 | 5.3 | 2.5 |
| PIANO | I/8 fugue | alto | 7.5 | 2.3 | 5.2 |
| BAROQUE BAND | I/9 fugue | alto | 7.5 | 4.5 | 3.0 |
| SALSA | Goldberg 28 | alto | 7.1 | 2.7 | 4.4 |
| VAUDEVILLE | Offering trio sonata (1079-4) | alto | 7.0 | 2.0 | 5.0 |
| SUPER 16 | cantata 54 mvt 3 | tenor | 7.3 | 1.4 | 5.9 |
| CHIP | II/17 fugue | tenor | 7.5 | 5.4 | 2.1 (under the rule) |
Also SUPER 16 on the 6-voice concertos (BWV 1043, cantata 54 mvt 1): inner voices 6-11 LU down.

## Systematic by ensemble (medians over its pieces; extra = own gap minus neutral gap)
- Tenor, BERLIN SCHOOL (4-voice seat = the strings pad): median gap 9.0 vs 4.7 neutral. Weak.
- Tenor, ABBEY ROAD (4-voice seat = the Hammond organ): 8.5 vs 4.3 (two pieces only). Weak.
- Most others are fine or better than neutral. PSYCH/KRAUTROCK tenor 4.0-5.0 LU in all four pieces (I/20: 4.0, neutral 6.0). JAZZ QUARTET, TOMITA tenor, BACH BRASS, BAROQUE BAND, STRING CONSORT, SALSA, CHORINHO, BOSSA NOVA, SID 64 inner voices are all under their neutral gap on median (the D508 balance already lifts them).
- The single bad pieces on SALSA, VAUDEVILLE, TOMITA, PIANO, BAROQUE BAND alto are one piece each (the median alto is fine): a per-piece fix, not an instrument fix.

## Recommended level corrections (phone, the instrument's seat in 4-voice pieces)
- BERLIN SCHOOL strings pad (4-voice tenor, bsStrings): +3 dB (the extra is 3-8 LU; +3 gets Art of Fugue 1 to about 5 LU, 12 to 7-10 and needs a piece check on 12 inverted).
- ABBEY ROAD Hammond (4-voice tenor, a2Hammond): +3 dB.
- Nothing else is clearly the instrument's fault. Any change is a sound change: listening first.

## Caveats
- A voice alone being within 6 LU does not mean it is not masked in the mix. The owner's I/20-on-PSYCH tenor measures 4.0 LU down alone; that complaint (D1070) is masking by the fuzz tone, not solo level.
- The gap is against the loudest single voice, and the bass counts as a voice.
- Only the player-on-top run was done; windows are 60-150 s, not whole pieces, for the long ones.
