# Inner voices: after D1097-D1099 (30 November 2026)

The same measure as SUMMARY.md (each voice alone through the phone model, the player on the top voice, the piece's own
sound, the same windows), rendered with the changes on and off back to back on one fresh dev server ("off" reproduces
the first measurement exactly). Gap = loudest voice alone minus this voice alone (LU); hc = the same on the sampled
harpsichord. Voices not listed did not move.

| piece | sound | voice | before | after | hc |
|---|---|---|---|---|---|
| wtc1f08 | PIANO | alto | 7.5 | 4.0 | 2.3 |
| wtc1f09 | BAROQUE BAND | alto | 7.5 | 5.9 | 4.5 |
| wtc1f16 | ABBEY ROAD | tenor | 7.8 | 6.6 | 5.3 |
| bwv988-04 | ABBEY ROAD | tenor | 9.2 | 5.9 | 3.3 |
| bwv988-28 | SALSA | alto | 7.1 | 4.1 | 2.7 |
| bwv1080-01 | BERLIN SCHOOL | tenor | 8.0 | 5.0 | 4.7 |
| bwv1080-12r | BERLIN SCHOOL | tenor | 9.9 | 7.0 | 5.1 |
| bwv1080-12r | BERLIN SCHOOL | bass | 7.0 | 3.7 | 2.1 |
| bwv1080-12i | BERLIN SCHOOL | tenor | 13.0 | 7.4 | 4.7 |
| bwv1080-14 | TOMITA | alto | 8.5 | 2.8 | 0.5 |
| bwv1079-4 | VAUDEVILLE | alto | 7.0 | 3.5 | 2.0 |
| bwv998-2 | SALSA | bass | 6.3 | 4.0 | 2.2 |
| bwv1043-1 | SUPER 16-BIT | inner 2 / 3 / 4 | 7.0 / 7.0 / 8.9 | 3.9 / 5.4 / 7.4 | 2.4 / 3.8 / 5.7 |
| bwv1043-2 | SUPER 16-BIT | inner 1 | 7.8 | 4.3 | 2.8 |
| bwv1043-3 | SUPER 16-BIT | inner 2 | 7.0 | 4.9 | 3.6 |
| bwv54-1 | SUPER 16-BIT | inner 1-4, bass | 6.5, 8.2, 11.4, 8.1, 8.4 | 5.0, 6.7, 8.9, 6.0, 5.4 | 3.4, 5.1, 7.3, 4.7, 3.8 |
| bwv54-3 | SUPER 16-BIT | tenor | 7.3 | 2.7 | 1.4 |

Every changed voice now within 3 LU of its harpsichord gap; every bass within D645's 6 LU. Left as is: ABBEY ROAD's
Hammond answers about half its dB (its organ lane compresses), at the 6 dB cap in Goldberg 4. Caution for re-measuring:
restart the dev server after editing a source file, or a page's own `import()` of that file (a job's `setup`) reaches a
fresh copy the game does not use.
