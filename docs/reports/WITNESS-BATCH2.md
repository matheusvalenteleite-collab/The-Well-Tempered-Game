# Second witness for import batch 2 (Altnikol, 6 Dec)

Job: D1860-D1864, branch `claude/batch2-witness`. Every piece of docs/reports/BWV-IMPORT-BATCH2.md is lined up bar by bar, by machine (`tools/suites/align.py`, matching on position and pitch class), against a second free source that is *independent* of the first.

## Verdict in six lines

1. **No print was reachable, so every verdict is "unresolved" and no data was changed.** IMSLP's API answers (BWV 953 lists a Bach-Gesellschaft vol. 36 pp. 186-87 scan and an NBA V/5 scan), but the PDF download returns an "IMSLP - Bot Check" page; I did not get round it. musescore.com answers 403, bach.ejmaurath.com has no DNS, bach-digital.de did not answer.
2. **Usable independent witness found for 17 of 42 pieces**: 831 (courante only), 914 (fugue only), 924, 928, 931, 933, 934, 935, 936, 937, 938, 939, 940, 941, 942, 943, 953. Only partial or unalignable ones for 926, 944 (fugue, 91% alignment) and 952; nothing independent for 895, 927, 929, 961 (only copies of the first source's own hands or a mis-export); **no second source at all** for 904, 917, 902, 925, 910.
3. Many 'witnesses' are the same hands twice. 804xxx files are the 131xxx files re-uploaded at A=415 a semitone down (929: transposed -1 gives 0 differing bars of 32). Several PDMX ids are duplicates of each other. These are listed but not counted.
4. Where a usable witness exists, the best one differs in 0-3 bars for 924, 931, 933, 934, 935, 936, 939, 941, 942; 5-8 for 928, 937, 940, 943, 953; 11-12 for 831 and 914; 32 for 938 (second-source-only notes: a different edition or ornament practice is likelier than 32 errors; unresolved).
5. **Corroborated**: 935 (witness 5737548 identical in every bar), 936 (1 bar), 931 (1 bar).
6. **831 licence**: the file metadata says CC0, the PDMX index has `license_conflict=true`, and the uploader's page could not be read (403), so the conflict is *unresolved*; the import rests on the dataset's own cc-zero label.

## How to read the tables

`bars` = second source / game. `differing` = bars whose notes (position, pitch, ignoring grace notes and tied-on notes) differ. Kinds: *octave* (same pitch classes), *pitch* (same rhythm, other pitch), *pitch+rhythm*, *note in game only*, *note in second only*. "Game" is the first source as imported. `+N` = further notes elided. A second witness that disagrees with the game is not thereby right: two sources disagreeing is only a reason to look at a print, and no print was readable.

Bar counts differ where the sources bar differently (933-936: 2:1), where the game file holds more (831: a whole file of 931 bars against a 26-bar courante witness) or the witness holds one movement only (914: the fugue); the alignment is by position and pitch, not bar number.

Witness classes: **ok** (usable), **partial** (≥8 bars missing a voice or whole bars: the other bars still compare), **bad** (agree < 85%: not alignable, a different version or a mis-export; no verdict), **copy/dup** (not independent).

## Summary

| piece | first source | best independent witness | bars (2nd/game) | differing bars | other usable witnesses |
|---|---|---|---|---|---|
| 831 | PDMX 5103414 | 6286907 | 26/931 | **12** | none |
| 895 prelude | Mutopia | none usable | | | 5005268: bad |
| 895 fugue | Mutopia | none usable | | | 5005268: bad |
| 914 | PDMX 1938956 | 2698796 | 72/142 | **11** | none |
| 924 | Mutopia | 2770016 | 18/18 | **3** | 6218623 (9) |
| 926 | Mutopia | none usable (partial: 4947200) | | | 4947200: partial; 804371: copy |
| 927 | PDMX 131312 | none usable | | | 4685916: bad; 804376: copy |
| 928 | Mutopia | 131313 | 24/24 | **7** | 6221264 (11) |
| 929 | PDMX 131314 | none usable | | | 804391: copy |
| 931 | PDMX 5139000 | 4577041 | 8/8 | **1** | none |
| 933 | Mutopia | 4794827 | 16/32 | **2** | 881911 (3), 6356226 (8), 131303 (14) |
| 934 | Mutopia | 5737547 | 40/80 | **3** | 6028898 (4), 131304 (8), 541001 (4) |
| 935 | Mutopia | 5737548 | 48/96 | **0** | 6180415 (6), 6356464 (4), 131305 (8) |
| 936 | Mutopia | 2770166 | 48/96 | **1** | 131306 (4) |
| 937 | Mutopia | 131307 | 40/40 | **8** | none |
| 938 | Mutopia | 131308 | 96/96 | **32** | none |
| 939 | Mutopia | 558 | 16/16 | **3** | 131298 (5) |
| 940 | Mutopia | 131299 | 10/10 | **6** | none |
| 941 | Mutopia | 131300 | 22/22 | **3** | none |
| 942 | Mutopia | 131301 | 17/17 | **2** | none |
| 943 | Mutopia | 131302 | 58/58 | **5** | none |
| 944 fantasia | Mutopia | none usable | | | 2553466: bad; 2175836: bad; 4996544: bad |
| 944 fugue | Mutopia | none usable (partial: 2175836) | | | 2553466: bad; 2175836: partial; 4996544: bad |
| 952 | Mutopia | none usable | | | 5142567: bad |
| 953 | PDMX 6372769 | 4584480 | 36/36 | **5** | none |
| 961 | PDMX 4575288 | none usable | | | 6222768: bad; 4942262: copy |
| 904, 917, 902, 925, 910 | PDMX / Mutopia | **none found** (searched PDMX title/BWV, Mutopia, MuseScore CC0 search via PDMX index) | | | |

## Per piece

### BWV 831

First source: PDMX 5103414.

| witness | class | bars | agree | differing | note |
|---|---|---|---|---|---|
| 6286907 | ok | 26/931 | 97.4% | 12 |  |

Differing bars against **6286907** (ok). Print verdict for every row: unresolved (print not reachable).

| 2nd bar | game bar | kind | in game, not in 2nd | in 2nd, not in game | other witnesses also differ here |
|---|---|---|---|---|---|
| 2 | 185 | pitch | E4@1 | D4@1 | no other witness |
| 5 | 188 | pitch+rhythm | A4@0, F#4@1 | Bb4@0 | no other witness |
| 6 | 189 | pitch | D3@1/2 | C#3@1/2 | no other witness |
| 10 | 193 | pitch+rhythm | B4@1/2 | Ab4@3/8, F4@1/2, F#4@1 | no other witness |
| 12 | 195 | note in second only | – | F#4@1/2 | no other witness |
| 13 | 196 | note in game only | F#3@3/4, F#4@11/8 | – | no other witness |
| 14 | – | unmatched | | | |
| 15 | 209 | note in second only | – | F#4@0, Bb4@0 | no other witness |
| 19 | 213 | note in game only | B3@0 | – | no other witness |
| 24 | 218 | note in game only | C#4@0 | – | no other witness |
| 25 | 219 | note in second only | – | B4@1/2 | no other witness |
| 26 | 232 | note in game only | E4@0 | – | no other witness |

### 895 prelude

First source: Mutopia.

| witness | class | bars | agree | differing | note |
|---|---|---|---|---|---|
| 5005268 | bad | 13/13 | 84.8% | 13 | structural mismatch (agree 85%): bars not alignable, a different version or a partial export; no verdict on the game |

### 895 fugue

First source: Mutopia.

| witness | class | bars | agree | differing | note |
|---|---|---|---|---|---|
| 5005268 | bad | 34/34 | 75.8% | 33 | structural mismatch (agree 76%): bars not alignable, a different version or a partial export; no verdict on the game |

### BWV 914

First source: PDMX 1938956.

| witness | class | bars | agree | differing | note |
|---|---|---|---|---|---|
| 2698796 | ok | 72/142 | 98.9% | 11 |  |

Differing bars against **2698796** (ok). Print verdict for every row: unresolved (print not reachable).

| 2nd bar | game bar | kind | in game, not in 2nd | in 2nd, not in game | other witnesses also differ here |
|---|---|---|---|---|---|
| 1 | 56 | pitch+rhythm | F#3@0, A3@0, D4@0, D5@0, F#4@1/8, F#4@1/2, A4@9/16 (+6) | B4@0, B4@1/8, E5@1/2, B4@9/16, E5@5/8, G4@11/16, B4@3/4 (+2) | no other witness |
| 13 | 83 | pitch | B2@0 | C3@0 | no other witness |
| 14 | 84 | note in game only | G4@13/16, F#4@7/8 | – | no other witness |
| 15 | 85 | note in game only | B4@13/16, Bb4@7/8 | – | no other witness |
| 17 | 87 | note in second only | – | D5@1/2 | no other witness |
| 35 | 105 | pitch | C#4@3/4 | D4@3/4 | no other witness |
| 39 | 109 | pitch | F4@3/4 | F#4@3/4 | no other witness |
| 41 | 111 | note in game only | C#4@3/8 | – | no other witness |
| 48 | 118 | pitch | A5@15/16 | G5@15/16 | no other witness |
| 68 | 138 | pitch | C4@3/32 | B3@3/32 | no other witness |
| 71 | 141 | pitch+rhythm | E2@3/4 | E2@9/16, Ab2@5/8, B4@13/16, Ab4@7/8 | no other witness |

### BWV 924

First source: Mutopia.

| witness | class | bars | agree | differing | note |
|---|---|---|---|---|---|
| 4967236 | partial | 18/18 | 93.4% | 12 | witness incomplete (12 bars missing a voice or whole bars): only the other bars are comparable |
| 2770016 | ok | 18/18 | 98.9% | 3 |  |
| 6218623 | ok | 18/18 | 86.3% | 9 |  |
| 804366 | copy | 18/18 | 85.4% | 10 | 804xxx re-upload of the 131xxx file (A=415, one semitone down): same typesetter, not a witness |

Differing bars against **2770016** (ok). Print verdict for every row: unresolved (print not reachable).

| 2nd bar | game bar | kind | in game, not in 2nd | in 2nd, not in game | other witnesses also differ here |
|---|---|---|---|---|---|
| 15 | 15 | note in second only | – | G2@0 | 1 of 1 |
| 16 | 16 | note in second only | – | G2@0 | 0 of 1 |
| 18 | 18 | octave | C4@0 | C2@0 | 0 of 1 |

### BWV 926

First source: Mutopia.

| witness | class | bars | agree | differing | note |
|---|---|---|---|---|---|
| 4947200 | partial | 48/48 | 97.8% | 47 | witness incomplete (46 bars missing a voice or whole bars): only the other bars are comparable |
| 804371 | copy | 48/48 | 86.6% | 15 | 804xxx re-upload of the 131xxx file (A=415, one semitone down): same typesetter, not a witness |

Differing bars against **4947200** (partial). Print verdict for every row: unresolved (print not reachable).

| 2nd bar | game bar | kind | in game, not in 2nd | in 2nd, not in game | other witnesses also differ here |
|---|---|---|---|---|---|
| 1 | 1 | note in game only | D3@0 | – | no other witness |
| 2 | 2 | note in game only | D2@0 | – | no other witness |
| 3 | 3 | note in game only | D3@0 | – | no other witness |
| 4 | 4 | note in game only | D2@0 | – | no other witness |
| 5 | 5 | note in game only | D3@0 | – | no other witness |
| 6 | 6 | note in game only | D2@0 | – | no other witness |
| 7 | 7 | note in game only | D3@0, A2@1/8, D3@1/4, F3@3/8, D3@1/2, F3@5/8 | – | no other witness |
| 8 | 8 | note in game only | A3@0, F3@1/8, A3@1/4, D4@3/8, A3@1/2, D4@5/8 | – | no other witness |
| 9 | 9 | note in game only | Ab3@0 | – | no other witness |
| 10 | 10 | note in game only | E3@0, Ab3@1/4, E3@1/2 | – | no other witness |
| 11 | – | unmatched | | | |
| 12 | – | unmatched | | | |
| 13 | 13 | note in game only | F#3@0 | – | no other witness |
| 14 | 14 | note in game only | D3@0, F#3@1/4, D3@1/2 | – | no other witness |
| 15 | 15 | note in game only | G3@0, F3@5/8 | – | no other witness |
| 16 | 16 | note in game only | E3@0 | – | no other witness |
| 17 | 17 | note in game only | F3@0, E3@5/8 | – | no other witness |
| 18 | 18 | note in game only | D3@0, F3@3/8, E3@1/2, D3@5/8 | – | no other witness |
| 19 | 19 | note in game only | E3@0, D3@1/8, C#3@1/4, E3@3/8, D3@1/2, C#3@5/8 | – | no other witness |
| 20 | 20 | note in game only | D3@0, C3@1/4, Bb2@1/2 | – | no other witness |
| 21 | 21 | note in game only | A2@0, A3@1/4, A2@1/2 | – | no other witness |
| 22 | 22 | note in game only | A2@0, A3@1/4, A2@1/2 | – | no other witness |
| 23 | 23 | note in game only | A2@0, A3@1/4, A2@1/2 | – | no other witness |
| 24 | 24 | note in game only | A2@0, A3@1/4, A2@1/2 | – | no other witness |
| 25 | 25 | note in game only | Bb2@0 | – | no other witness |
| 26 | 26 | note in game only | Bb2@0, Bb3@1/4, Bb2@1/2 | – | no other witness |
| 27 | 27 | note in game only | A2@0 | – | no other witness |
| 28 | 28 | note in game only | A2@0, D3@1/4, D2@1/2 | – | no other witness |
| 29 | 29 | note in game only | G2@0 | – | no other witness |
| 30 | 30 | note in game only | G2@0, G3@1/4, G2@1/2 | – | no other witness |
| 31 | 31 | note in game only | G2@0 | – | no other witness |
| 32 | 32 | note in game only | G2@0, G3@1/4, G2@1/2 | – | no other witness |
| 33 | 33 | note in game only | A2@0 | – | no other witness |
| 34 | 34 | note in game only | A2@0, A3@1/4, A2@1/2 | – | no other witness |
| 35 | 35 | note in game only | A2@0 | – | no other witness |
| 36 | 36 | note in game only | A2@0, A3@1/4, A2@1/2 | – | no other witness |
| 37 | 37 | note in game only | C#2@0 | – | no other witness |
| 38 | 38 | pitch+rhythm | C#2@0, G4@1/8, C#3@1/4, E4@1/4, C#3@1/2 | E4@1/8, G4@1/4 | no other witness |
| 39 | 39 | note in game only | D3@0, G3@5/16, F3@3/8, E3@7/16, F3@1/2, A3@9/16, D3@5/8 (+1) | – | no other witness |
| 40 | – | unmatched | | | |
| 41 | 41 | note in game only | F3@0, A3@1/16, D3@1/8, F3@3/16, A3@1/4 | – | no other witness |
| 43 | 43 | note in game only | C#3@0, E3@1/8, C#3@1/4, A2@3/8, D3@1/2, B2@5/8 | – | no other witness |
| 44 | 44 | note in game only | G2@0, G3@1/8, A3@1/4, G3@3/8, A3@1/2, G2@5/8 | – | no other witness |
| 45 | 45 | note in game only | D3@0, D4@1/4, D3@1/2 | – | no other witness |
| 46 | 46 | note in game only | D3@0 | – | no other witness |
| 47 | 47 | note in game only | D2@0, D3@1/4, D2@1/2 | – | no other witness |
| 48 | 48 | note in game only | D2@0 | – | no other witness |

### BWV 927

First source: PDMX 131312.

| witness | class | bars | agree | differing | note |
|---|---|---|---|---|---|
| 4685916 | bad | 15/15 | 76.1% | 15 | structural mismatch (agree 76%): bars not alignable, a different version or a partial export; no verdict on the game |
| 804376 | copy | 15/15 | 100.0% | 0 | 804xxx re-upload of the 131xxx file (A=415, one semitone down): same typesetter, not a witness |

### BWV 928

First source: Mutopia.

| witness | class | bars | agree | differing | note |
|---|---|---|---|---|---|
| 4668430 | bad | 24/24 | 71.6% | 24 | structural mismatch (agree 72%): bars not alignable, a different version or a partial export; no verdict on the game |
| 131313 | ok | 24/24 | 97.6% | 7 |  |
| 804381 | copy | 24/24 | 97.6% | 7 | 804xxx re-upload of the 131xxx file (A=415, one semitone down): same typesetter, not a witness |
| 6221264 | ok | 24/24 | 97.3% | 11 |  |

Differing bars against **131313** (ok). Print verdict for every row: unresolved (print not reachable).

| 2nd bar | game bar | kind | in game, not in 2nd | in 2nd, not in game | other witnesses also differ here |
|---|---|---|---|---|---|
| 1 | 1 | note in second only | – | G4@15/32, A4@1/2 | 1 of 1 |
| 2 | 2 | pitch | B4@1/2 | Bb4@1/2 | 0 of 1 |
| 10 | 10 | pitch | D5@3/4 | E5@3/4 | 1 of 1 |
| 16 | 16 | pitch+rhythm | G4@3/4, B4@3/4 | Ab4@3/4, C5@3/4, B4@25/32, C5@13/16, B4@27/32, C5@7/8, B4@29/32 | 1 of 1 |
| 18 | 18 | pitch | Bb3@7/8 | D4@7/8 | 1 of 1 |
| 20 | 20 | pitch | D4@1/4, A2@3/8 | D5@1/4, C3@3/8 | 1 of 1 |
| 21 | 21 | note in second only | – | E4@7/8, A4@7/8 | 1 of 1 |

### BWV 929

First source: PDMX 131314.

| witness | class | bars | agree | differing | note |
|---|---|---|---|---|---|
| 804391 | copy | 32/32 | 3.3% | 32 | 804xxx re-upload of the 131xxx file (A=415, one semitone down): same typesetter, not a witness |

### BWV 931

First source: PDMX 5139000.

| witness | class | bars | agree | differing | note |
|---|---|---|---|---|---|
| 4577041 | ok | 8/8 | 100.0% | 1 |  |

Differing bars against **4577041** (ok). Print verdict for every row: unresolved (print not reachable).

| 2nd bar | game bar | kind | in game, not in 2nd | in 2nd, not in game | other witnesses also differ here |
|---|---|---|---|---|---|
| 3 | 3 | note in game only | G4@1/4 | – | no other witness |

### BWV 933

First source: Mutopia.

| witness | class | bars | agree | differing | note |
|---|---|---|---|---|---|
| 4552280 | bad | 16/32 | 70.2% | 16 | structural mismatch (agree 70%): bars not alignable, a different version or a partial export; no verdict on the game |
| 4858300 | dup | 16/32 | 70.2% | 16 | duplicate upload of 4552280 |
| 881911 | ok | 16/32 | 99.2% | 3 |  |
| 4794827 | ok | 16/32 | 99.4% | 2 |  |
| 6356226 | ok | 16/32 | 92.0% | 8 |  |
| 131303 | ok | 32/32 | 90.1% | 14 |  |
| 804636 | copy | 32/32 | 90.1% | 14 | 804xxx re-upload of the 131xxx file (A=415, one semitone down): same typesetter, not a witness |

Differing bars against **4794827** (ok). Print verdict for every row: unresolved (print not reachable).

| 2nd bar | game bar | kind | in game, not in 2nd | in 2nd, not in game | other witnesses also differ here |
|---|---|---|---|---|---|
| 9 | 17 | note in second only | – | F#4@0 | 2 of 3 |
| 10 | 18 | pitch | G3@7/16 | Ab3@7/16 | 3 of 3 |

### BWV 934

First source: Mutopia.

| witness | class | bars | agree | differing | note |
|---|---|---|---|---|---|
| 6028898 | ok | 40/80 | 98.0% | 4 |  |
| 5737547 | ok | 40/80 | 99.1% | 3 |  |
| 5107963 | partial | 40/80 | 97.2% | 40 | witness incomplete (40 bars missing a voice or whole bars): only the other bars are comparable |
| 131304 | ok | 80/80 | 96.9% | 8 |  |
| 804641 | copy | 80/80 | 96.9% | 8 | 804xxx re-upload of the 131xxx file (A=415, one semitone down): same typesetter, not a witness |
| 541001 | ok | 40/80 | 96.1% | 4 |  |

Differing bars against **5737547** (ok). Print verdict for every row: unresolved (print not reachable).

| 2nd bar | game bar | kind | in game, not in 2nd | in 2nd, not in game | other witnesses also differ here |
|---|---|---|---|---|---|
| 21 | 41 | pitch | E3@0 | Eb3@0 | 3 of 3 |
| 32 | 52 | note in second only | – | A4@1/4 | 2 of 3 |
| 33 | 53 | note in second only | – | Bb4@0 | 0 of 3 |

### BWV 935

First source: Mutopia.

| witness | class | bars | agree | differing | note |
|---|---|---|---|---|---|
| 4609583 | partial | 48/96 | 95.6% | 46 | witness incomplete (46 bars missing a voice or whole bars): only the other bars are comparable |
| 4961309 | dup | 48/96 | 95.6% | 46 | duplicate upload of 4609583 |
| 5737548 | ok | 48/96 | 100.0% | 0 |  |
| 6180415 | ok | 48/96 | 98.4% | 6 |  |
| 6356464 | ok | 48/96 | 94.4% | 4 |  |
| 131305 | ok | 96/96 | 94.8% | 8 |  |
| 804646 | copy | 96/96 | 94.8% | 8 | 804xxx re-upload of the 131xxx file (A=415, one semitone down): same typesetter, not a witness |

Differing bars against **5737548** (ok). Print verdict for every row: unresolved (print not reachable).

| 2nd bar | game bar | kind | in game, not in 2nd | in 2nd, not in game | other witnesses also differ here |
|---|---|---|---|---|---|

### BWV 936

First source: Mutopia.

| witness | class | bars | agree | differing | note |
|---|---|---|---|---|---|
| 2770166 | ok | 48/96 | 99.8% | 1 |  |
| 131306 | ok | 96/96 | 98.3% | 4 |  |
| 804651 | copy | 96/96 | 98.3% | 4 | 804xxx re-upload of the 131xxx file (A=415, one semitone down): same typesetter, not a witness |

Differing bars against **2770166** (ok). Print verdict for every row: unresolved (print not reachable).

| 2nd bar | game bar | kind | in game, not in 2nd | in 2nd, not in game | other witnesses also differ here |
|---|---|---|---|---|---|
| 40 | 60 | note in second only | – | G5@0 | 0 of 1 |

### BWV 937

First source: Mutopia.

| witness | class | bars | agree | differing | note |
|---|---|---|---|---|---|
| 4664572 | partial | 20/40 | 90.3% | 20 | witness incomplete (17 bars missing a voice or whole bars): only the other bars are comparable |
| 5150627 | dup | 20/40 | 90.3% | 20 | duplicate upload of 4664572 |
| 131307 | ok | 40/40 | 98.5% | 8 |  |
| 804801 | copy | 40/40 | 98.5% | 8 | 804xxx re-upload of the 131xxx file (A=415, one semitone down): same typesetter, not a witness |

Differing bars against **131307** (ok). Print verdict for every row: unresolved (print not reachable).

| 2nd bar | game bar | kind | in game, not in 2nd | in 2nd, not in game | other witnesses also differ here |
|---|---|---|---|---|---|
| 23 | 23 | pitch | Ab3@1/4 | F#3@1/4 | no other witness |
| 24 | 24 | pitch | E3@5/8 | F3@5/8 | no other witness |
| 28 | 28 | pitch | F#4@1/4 | E4@1/4 | no other witness |
| 29 | 29 | pitch+rhythm | Eb5@5/8 | E5@5/8, Eb5@21/32, C#5@11/16, Eb5@23/32 | no other witness |
| 33 | 33 | pitch | Ab3@1/4 | F#3@1/4 | no other witness |
| 34 | 34 | pitch | E3@5/8 | F3@5/8 | no other witness |
| 38 | 38 | pitch | F#4@1/4 | E4@1/4 | no other witness |
| 39 | 39 | pitch+rhythm | Eb5@5/8 | E5@5/8, Eb5@21/32, C#5@11/16, Eb5@23/32 | no other witness |

### BWV 938

First source: Mutopia.

| witness | class | bars | agree | differing | note |
|---|---|---|---|---|---|
| 131308 | ok | 96/96 | 90.5% | 32 |  |
| 804806 | copy | 96/96 | 90.5% | 32 | 804xxx re-upload of the 131xxx file (A=415, one semitone down): same typesetter, not a witness |

Differing bars against **131308** (ok). Print verdict for every row: unresolved (print not reachable).

| 2nd bar | game bar | kind | in game, not in 2nd | in 2nd, not in game | other witnesses also differ here |
|---|---|---|---|---|---|
| 1 | 1 | note in second only | – | D3@1/32, E3@1/16 | no other witness |
| 3 | 3 | note in second only | – | A3@1/32, B3@1/16 | no other witness |
| 4 | 4 | pitch | C#4@1/4 | Eb4@1/4 | no other witness |
| 9 | 9 | note in second only | – | E5@5/32, F#5@3/16 | no other witness |
| 10 | 10 | note in second only | – | C5@1/32, D5@1/16 | no other witness |
| 11 | 11 | pitch+rhythm | F#5@1/8 | G5@1/8, F#5@5/32, G5@3/16, F#5@7/32 | no other witness |
| 13 | 13 | pitch+rhythm | A5@1/8 | B5@1/8, A5@5/32, B5@3/16, A5@7/32 | no other witness |
| 15 | 15 | pitch+rhythm | F#5@1/8 | G5@1/8, F#5@5/32, G5@3/16, F#5@7/32 | no other witness |
| 20 | 20 | note in second only | – | Bb4@1/32, B4@1/16 | no other witness |
| 21 | 21 | note in second only | – | D3@1/32, E3@1/16 | no other witness |
| 23 | 23 | note in second only | – | A3@1/32, B3@1/16 | no other witness |
| 24 | 24 | pitch | C#4@1/4 | Eb4@1/4 | no other witness |
| 29 | 29 | note in second only | – | E5@5/32, F#5@3/16 | no other witness |
| 30 | 30 | note in second only | – | C5@1/32, D5@1/16 | no other witness |
| 31 | 31 | pitch+rhythm | F#5@1/8 | G5@1/8, F#5@5/32, G5@3/16, F#5@7/32 | no other witness |
| 33 | 33 | pitch+rhythm | A5@1/8 | B5@1/8, A5@5/32, B5@3/16, A5@7/32 | no other witness |
| 35 | 35 | pitch+rhythm | F#5@1/8 | G5@1/8, F#5@5/32, G5@3/16, F#5@7/32 | no other witness |
| 40 | 40 | note in second only | – | Bb4@1/32, B4@1/16 | no other witness |
| 41 | 41 | note in second only | – | A3@1/32, B3@1/16 | no other witness |
| 42 | 42 | pitch+rhythm | B4@1/8 | C5@1/8, B4@5/32, C5@3/16, B4@7/32 | no other witness |
| 43 | 43 | note in second only | – | D3@1/32, E3@1/16 | no other witness |
| 52 | 52 | note in second only | – | Ab4@1/32, A4@1/16 | no other witness |
| 61 | 61 | pitch+rhythm | D4@1/8 | E4@1/8, D4@5/32, E4@3/16, D4@7/32 | no other witness |
| 63 | 63 | pitch+rhythm | B3@1/8 | C4@1/8, B3@5/32, C4@3/16, B3@7/32 | no other witness |
| 68 | 68 | note in second only | – | Eb5@1/32, E5@1/16 | no other witness |
| 69 | 69 | note in second only | – | A3@1/32, B3@1/16 | no other witness |
| 70 | 70 | pitch+rhythm | B4@1/8 | C5@1/8, B4@5/32, C5@3/16, B4@7/32 | no other witness |
| 71 | 71 | note in second only | – | D3@1/32, E3@1/16 | no other witness |
| 80 | 80 | note in second only | – | Ab4@1/32, A4@1/16 | no other witness |
| 89 | 89 | pitch+rhythm | D4@1/8 | E4@1/8, D4@5/32, E4@3/16, D4@7/32 | no other witness |
| 91 | 91 | pitch+rhythm | B3@1/8 | C4@1/8, B3@5/32, C4@3/16, B3@7/32 | no other witness |
| 96 | 96 | note in second only | – | Eb5@1/32, E5@1/16 | no other witness |

### BWV 939

First source: Mutopia.

| witness | class | bars | agree | differing | note |
|---|---|---|---|---|---|
| 558 | ok | 16/16 | 99.4% | 3 |  |
| 131298 | ok | 16/16 | 92.7% | 5 |  |

Differing bars against **558** (ok). Print verdict for every row: unresolved (print not reachable).

| 2nd bar | game bar | kind | in game, not in 2nd | in 2nd, not in game | other witnesses also differ here |
|---|---|---|---|---|---|
| 7 | 7 | note in game only | C5@0 | – | 1 of 1 |
| 13 | 13 | pitch | G3@3/8 | F3@3/8 | 1 of 1 |
| 16 | 16 | note in game only | E4@0 | – | 0 of 1 |

### BWV 940

First source: Mutopia.

| witness | class | bars | agree | differing | note |
|---|---|---|---|---|---|
| 131299 | ok | 10/10 | 92.8% | 6 |  |
| 804816 | copy | 10/10 | 92.8% | 6 | 804xxx re-upload of the 131xxx file (A=415, one semitone down): same typesetter, not a witness |

Differing bars against **131299** (ok). Print verdict for every row: unresolved (print not reachable).

| 2nd bar | game bar | kind | in game, not in 2nd | in 2nd, not in game | other witnesses also differ here |
|---|---|---|---|---|---|
| 1 | 1 | note in second only | – | G4@17/32, A4@9/16 | no other witness |
| 2 | 2 | note in second only | – | G3@17/32, A3@9/16 | no other witness |
| 3 | 3 | note in second only | – | D5@17/32, E5@9/16 | no other witness |
| 5 | 5 | note in second only | – | D3@1/32, E3@1/16 | no other witness |
| 6 | 6 | pitch+rhythm | Bb3@0 | B3@0, D4@9/32, E4@5/16 | no other witness |
| 8 | 8 | pitch | D4@13/16, E4@7/8 | E4@13/16, F4@7/8 | no other witness |

### BWV 941

First source: Mutopia.

| witness | class | bars | agree | differing | note |
|---|---|---|---|---|---|
| 4904594 | bad | 22/22 | 72.8% | 22 | structural mismatch (agree 73%): bars not alignable, a different version or a partial export; no verdict on the game |
| 5059279 | dup | 22/22 | 72.8% | 22 | duplicate upload of 4904594 |
| 5925240 | bad | 22/22 | 0.0% | 22 | structural mismatch (agree 0%): bars not alignable, a different version or a partial export; no verdict on the game |
| 131300 | ok | 22/22 | 98.6% | 3 |  |
| 804821 | copy | 22/22 | 98.6% | 3 | 804xxx re-upload of the 131xxx file (A=415, one semitone down): same typesetter, not a witness |

Differing bars against **131300** (ok). Print verdict for every row: unresolved (print not reachable).

| 2nd bar | game bar | kind | in game, not in 2nd | in 2nd, not in game | other witnesses also differ here |
|---|---|---|---|---|---|
| 3 | 3 | note in second only | – | E3@0 | no other witness |
| 5 | 5 | pitch | G5@1/2 | F#5@1/2 | no other witness |
| 6 | 6 | pitch | F#5@1/4 | E5@1/4 | no other witness |

### BWV 942

First source: Mutopia.

| witness | class | bars | agree | differing | note |
|---|---|---|---|---|---|
| 131301 | ok | 17/17 | 96.6% | 2 |  |
| 804826 | copy | 17/17 | 96.6% | 2 | 804xxx re-upload of the 131xxx file (A=415, one semitone down): same typesetter, not a witness |

Differing bars against **131301** (ok). Print verdict for every row: unresolved (print not reachable).

| 2nd bar | game bar | kind | in game, not in 2nd | in 2nd, not in game | other witnesses also differ here |
|---|---|---|---|---|---|
| 9 | 9 | pitch+rhythm | B3@3/8, C4@3/4 | E3@1/8, F3@1/4, B2@3/8, D3@9/16, C3@5/8, B2@11/16, C3@3/4 (+2) | no other witness |
| 10 | 10 | pitch | G5@7/8 | Ab5@7/8 | no other witness |

### BWV 943

First source: Mutopia.

| witness | class | bars | agree | differing | note |
|---|---|---|---|---|---|
| 4952903 | bad | 58/58 | 67.5% | 56 | structural mismatch (agree 68%): bars not alignable, a different version or a partial export; no verdict on the game |
| 131302 | ok | 58/58 | 97.6% | 5 |  |
| 804831 | copy | 58/58 | 97.6% | 5 | 804xxx re-upload of the 131xxx file (A=415, one semitone down): same typesetter, not a witness |

Differing bars against **131302** (ok). Print verdict for every row: unresolved (print not reachable).

| 2nd bar | game bar | kind | in game, not in 2nd | in 2nd, not in game | other witnesses also differ here |
|---|---|---|---|---|---|
| 5 | 5 | pitch | C3@0 | E3@0 | no other witness |
| 52 | 52 | pitch+rhythm | D5@1/4 | E5@1/4, D5@9/32, E5@5/16, D5@11/32, E5@3/8, D5@13/32, E5@7/16 (+5) | no other witness |
| 56 | 56 | pitch+rhythm | D4@1/4 | D4@0 | no other witness |
| 57 | 57 | note in game only | F4@0 | – | no other witness |
| 58 | 58 | pitch+rhythm | E4@1/2, G4@1/2 | E4@1/8 | no other witness |

### 944 fantasia

First source: Mutopia.

| witness | class | bars | agree | differing | note |
|---|---|---|---|---|---|
| 2553466 | bad | 53/10 | 0.0% | 53 | structural mismatch (agree 0%): bars not alignable, a different version or a partial export; no verdict on the game |
| 2175836 | bad | 209/10 | 0.2% | 209 | structural mismatch (agree 0%): bars not alignable, a different version or a partial export; no verdict on the game |
| 4996544 | bad | 10/10 | 0.0% | 10 | structural mismatch (agree 0%): bars not alignable, a different version or a partial export; no verdict on the game |

### 944 fugue

First source: Mutopia.

| witness | class | bars | agree | differing | note |
|---|---|---|---|---|---|
| 2553466 | bad | 53/198 | 77.4% | 47 | structural mismatch (agree 77%): bars not alignable, a different version or a partial export; no verdict on the game |
| 2175836 | partial | 209/198 | 91.3% | 41 | witness incomplete (22 bars missing a voice or whole bars): only the other bars are comparable |
| 4996544 | bad | 10/198 | 0.0% | 10 | structural mismatch (agree 0%): bars not alignable, a different version or a partial export; no verdict on the game |

Differing bars against **2175836** (partial). Print verdict for every row: unresolved (print not reachable).

| 2nd bar | game bar | kind | in game, not in 2nd | in 2nd, not in game | other witnesses also differ here |
|---|---|---|---|---|---|
| 1 | – | unmatched | | | |
| 2 | – | unmatched | | | |
| 3 | – | unmatched | | | |
| 4 | – | unmatched | | | |
| 5 | – | unmatched | | | |
| 6 | – | unmatched | | | |
| 7 | – | unmatched | | | |
| 8 | – | unmatched | | | |
| 9 | – | unmatched | | | |
| 10 | – | unmatched | | | |
| 11 | – | unmatched | | | |
| 24 | 13 | pitch+rhythm | F#4@5/8 | A4@1/4, F4@5/8 | no other witness |
| 26 | 15 | pitch | C5@5/16 | C#5@5/16 | no other witness |
| 34 | 23 | note in game only | B4@0 | – | no other witness |
| 46 | 35 | pitch | G3@1/4 | A3@1/4 | no other witness |
| 60 | 49 | note in game only | E4@1/2 | – | no other witness |
| 63 | 52 | pitch | A3@9/16 | G3@9/16 | no other witness |
| 73 | 62 | note in game only | G4@0, A4@11/16 | – | no other witness |
| 76 | 65 | pitch | E5@0 | F5@0 | no other witness |
| 77 | 66 | pitch | E5@5/8 | Eb5@5/8 | no other witness |
| 78 | 67 | note in game only | C5@0 | – | no other witness |
| 79 | 68 | note in game only | A4@0, D5@11/16 | – | no other witness |
| 90 | 79 | pitch | B4@0, B4@3/8 | Bb4@0, Bb4@3/8 | no other witness |
| 97 | 86 | pitch | G3@0 | A3@0 | no other witness |
| 104 | 93 | note in game only | G4@1/2 | – | no other witness |
| 117 | 106 | pitch | E5@0 | G5@0 | no other witness |
| 125 | 114 | note in game only | C5@1/2 | – | no other witness |
| 126 | 115 | pitch | A4@3/8 | G4@3/8 | no other witness |
| 140 | 129 | pitch | C#5@9/16 | C5@9/16 | no other witness |
| 146 | 135 | pitch | F#3@7/16 | F3@7/16 | no other witness |
| 147 | 136 | pitch | Ab3@1/4, Ab3@5/8 | G3@1/4, G3@5/8 | no other witness |
| 148 | 137 | pitch | G3@0 | A3@0 | no other witness |
| 149 | 138 | pitch | G3@1/4 | B3@1/4 | no other witness |
| 152 | 141 | pitch | C4@3/16 | D4@3/16 | no other witness |
| 157 | 146 | note in game only | D4@11/16 | – | no other witness |
| 159 | 148 | note in game only | E4@11/16 | – | no other witness |
| 165 | 154 | pitch | C#3@11/16 | C3@11/16 | no other witness |
| 166 | 155 | pitch | B3@5/8 | Bb3@5/8 | no other witness |
| 167 | 156 | pitch | G2@11/16 | A2@11/16 | no other witness |
| 174 | 163 | note in game only | B3@0, Bb3@1/4 | – | no other witness |
| 208 | 197 | note in game only | A4@11/16 | – | no other witness |

### BWV 952

First source: Mutopia.

| witness | class | bars | agree | differing | note |
|---|---|---|---|---|---|
| 5142567 | bad | 34/34 | 75.8% | 34 | structural mismatch (agree 76%): bars not alignable, a different version or a partial export; no verdict on the game |

### BWV 953

First source: PDMX 6372769.

| witness | class | bars | agree | differing | note |
|---|---|---|---|---|---|
| 4584480 | ok | 36/36 | 97.9% | 5 |  |
| 4656953 | dup | 36/36 | 97.9% | 5 | duplicate upload of 4584480 (counted once) |

Differing bars against **4584480** (ok). Print verdict for every row: unresolved (print not reachable).

| 2nd bar | game bar | kind | in game, not in 2nd | in 2nd, not in game | other witnesses also differ here |
|---|---|---|---|---|---|
| 2 | 2 | pitch | A4@11/16 | C5@11/16 | no other witness |
| 10 | 10 | pitch | E5@3/16 | G5@3/16 | no other witness |
| 22 | 22 | pitch | Ab4@0, Ab4@3/8, Ab4@13/16 | G4@0, G4@3/8, G4@13/16 | no other witness |
| 32 | 32 | pitch | G4@3/4 | B4@3/4 | no other witness |
| 36 | 36 | note in second only | – | G4@1/2 | no other witness |

### BWV 961

First source: PDMX 4575288.

| witness | class | bars | agree | differing | note |
|---|---|---|---|---|---|
| 6222768 | bad | 29/27 | 0.0% | 29 | structural mismatch (agree 0%): bars not alignable, a different version or a partial export; no verdict on the game |
| 4942262 | copy | 27/27 | 100.0% | 0 | same notes in every bar as the first source (same hands) |

## Pieces with no usable second witness

- **904, 917, 902, 925, 910**: no second free score found (PDMX by title and BWV number; Mutopia; MuseScore CC0 uploads via the PDMX index).
- **895**: PDMX 5005268 (47 bars = 13 + 34) carries one staff only (every bar of the game has notes the file lacks); useless for pitches.
- **927, 929, 961**: only same-typesetter copies (131xxx/804xxx or 4942262 = identical to the first source in every bar); 927/4685916 lacks the left hand in bars 7-13; 961/6222768 is an octave shift with the three leading rests removed and five extra bars.
- **952**: 5142567 aligns at 76%: a different version.
- **944 fantasia**: no matching file; **944 fugue**: 2175836 aligns at 91% with 209 bars against 198, listed above.

## What would settle them

Print check only: Bach-Gesellschaft vol. 36 (BWV 953 pp. 186-87 and the neighbours), NBA V/5, via IMSLP page images. The IMSLP file download needs a human in a browser (bot check). A person could open the bars named in the tables (the "game bar" column), or the coordinator could attach the PDFs here.

## Data changes

None. No print was read, so no reading was confirmed over another; nothing was added, removed or altered. Each piece's SOURCE.md got a "Checked against (second witness, 6 Dec)" line.

## Handoff

Method scripts (not in repo): per-piece alignment of the second source on (position, pitch class) with `align.match`, then the bar-by-bar Counter diff of (position, midi). The tables above are the whole output. To redo with a print: take any row, read the game bar number in the print, and fix the single reading in `data/` only if the print is unambiguous; log each fix as a D1860-D1864 row.

