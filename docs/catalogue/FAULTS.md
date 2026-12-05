# FAULTS: what the repair pass found

Written by `tools/catalogue/repair-pass.cjs` (2026-12-05). It only reports; it adds or changes no note. A piece that fails here stays at stage 1 Imported until the fault is fixed or ruled a false alarm.

**713 of 833 pieces passed; 120 have at least one fault.** Faults by kind: repeats 106, second source 68, metre 30, missing bars 12, upbeat 9.

Bars are numbered as in the game data (bar 0 is a pickup). One line per fault: piece, bars, check, what is wrong.

## B-minor Mass (3 failing)

- **bwv232-05** · bars 101 · missing bars: numbering starts at bar 101, not 0 or 1: the piece is an excerpt or the earlier bars are missing
- **bwv232-22b** · bars 48 · missing bars: numbering starts at bar 48, not 0 or 1: the piece is an excerpt or the earlier bars are missing
- **bwv232-23** · bars 1 · metre: bar 1 lasts 0.5 quarter-notes in the data, but the time signature 3/8 makes a bar 1.5 quarter-notes (whole multiple/fraction of a bar: probably an unrecorded metre change or a merged/split bar)
- **bwv232-23** · bars 1 · upbeat: the first bar (numbered 1, so not a pickup) lasts 0.5 quarter-notes, less than a bar (1.5)

## Chorales (370) (5 failing)

- **chor011** · bars 13-28 · metre: bars 13-28 last 3 quarter-notes in the data, but the time signature 4/4 makes a bar 4 quarter-notes (unrecorded metre change or a missing or extra beat)
- **chor130** · bars 7 · metre: bar 7 lasts 16 quarter-notes in the data, but the time signature 4/4 makes a bar 4 quarter-notes (whole multiple/fraction of a bar: probably an unrecorded metre change or a merged/split bar)
- **chor130** · bars 8 · metre: bar 8 lasts 2 quarter-notes in the data, but the time signature 4/4 makes a bar 4 quarter-notes (whole multiple/fraction of a bar: probably an unrecorded metre change or a merged/split bar)
- **chor130** · bars 7 · second source: bar 7 differs in length from the second source (Humdrum kern)
- **chor197** · bars 21 · metre: bar 21 lasts 1 quarter-notes in the data, but the time signature 4/4 makes a bar 4 quarter-notes (whole multiple/fraction of a bar: probably an unrecorded metre change or a merged/split bar)
- **chor252** · bars 16-29 · metre: bars 16-29 last 3 quarter-notes in the data, but the time signature 4/4 makes a bar 4 quarter-notes (unrecorded metre change or a missing or extra beat)
- **chor280** · bars 9 · metre: bar 9 lasts 1 quarter-notes in the data, but the time signature 4/4 makes a bar 4 quarter-notes (whole multiple/fraction of a bar: probably an unrecorded metre change or a merged/split bar)
- **chor280** · bars 10-24 · metre: bars 10-24 last 3 quarter-notes in the data, but the time signature 4/4 makes a bar 4 quarter-notes (unrecorded metre change or a missing or extra beat)

## Clavier-Übung III (1 failing)

- **bwv552-2** · bars 37-116 · metre: bars 37-116 last 6 quarter-notes in the data, but the time signature 4/2 makes a bar 8 quarter-notes (unrecorded metre change or a missing or extra beat)

## Goldberg Variations (6 failing)

- **bwv988-02** · bars 15→17, 32→34 · missing bars: bar numbers jump (15→17, 32→34): a bar is missing or the numbering was reset
- **bwv988-04** · bars 15→17, 32→34 · missing bars: bar numbers jump (15→17, 32→34): a bar is missing or the numbering was reset
- **bwv988-06** · bars 15→18, 33→36 · missing bars: bar numbers jump (15→18, 33→36): a bar is missing or the numbering was reset
- **bwv988-16** · bars 17-47 · metre: bars 17-47 last 1.5 quarter-notes in the data, but the time signature 2/2 makes a bar 4 quarter-notes (unrecorded metre change or a missing or extra beat)
- **bwv988-16** · bars 15→17, 47→50 · missing bars: bar numbers jump (15→17, 47→50): a bar is missing or the numbering was reset
- **bwv988-25** · bars 15→17, 32→34 · missing bars: bar numbers jump (15→17, 32→34): a bar is missing or the numbering was reset
- **bwv988-30** · bars 1, 10 · metre: bars 1, 10 last 0.5 quarter-notes in the data, but the time signature 4/4 makes a bar 4 quarter-notes (whole multiple/fraction of a bar: probably an unrecorded metre change or a merged/split bar)
- **bwv988-30** · bars 9 · metre: bar 9 lasts 3.5 quarter-notes in the data, but the time signature 4/4 makes a bar 4 quarter-notes (unrecorded metre change or a missing or extra beat)
- **bwv988-30** · bars 1 · upbeat: the first bar (numbered 1, so not a pickup) lasts 0.5 quarter-notes, less than a bar (4)

## Other: hconcerto (1 failing)

- **bwv1065-2** · bars 37 · metre: bar 37 lasts 4 quarter-notes in the data, but the time signature 3/4 makes a bar 3 quarter-notes (unrecorded metre change or a missing or extra beat)

## Other: motet (1 failing)

- **bwv228-2** · bars 78 · missing bars: numbering starts at bar 78, not 0 or 1: the piece is an excerpt or the earlier bars are missing

## Other: ofugue (2 failing)

- **bwv537** · bars 0 · upbeat: bar 0 is marked as a pickup but lasts 4 quarter-notes, not less than a full bar (4)
- **bwv543-2** · bars 150 · metre: bar 150 lasts 4 quarter-notes in the data, but the time signature 6/8 makes a bar 3 quarter-notes (unrecorded metre change or a missing or extra beat)

## Suites (English, French, Partitas, Overture) (89 failing)

- **bwv806-2** · bars 16 · repeats: repeat 1 ends at tick 122880 but bar 16 ends at tick 123360
- **bwv806-2** · bars 17 · repeats: repeat 2 starts at tick 122880 but bar 17 starts at tick 123360
- **bwv806-3** · bars 10 · repeats: repeat 1 ends at tick 115200 but bar 10 ends at tick 116160
- **bwv806-3** · bars 11 · repeats: repeat 2 starts at tick 115200 but bar 11 starts at tick 116160
- **bwv806-4** · bars 8 · repeats: repeat 1 ends at tick 92160 but bar 8 ends at tick 93120
- **bwv806-4** · bars 9 · repeats: repeat 2 starts at tick 92160 but bar 9 starts at tick 93120
- **bwv806-5** · bars 8 · repeats: repeat 1 ends at tick 92160 but bar 8 ends at tick 93120
- **bwv806-5** · bars 9 · repeats: repeat 2 starts at tick 92160 but bar 9 starts at tick 93120
- **bwv806-6** · bars 8 · repeats: repeat 1 ends at tick 92160 but bar 8 ends at tick 93120
- **bwv806-6** · bars 9 · repeats: repeat 2 starts at tick 92160 but bar 9 starts at tick 93120
- **bwv806-8** · bars 16 · repeats: repeat 1 ends at tick 122880 but bar 16 ends at tick 124800
- **bwv806-8** · bars 17 · repeats: repeat 2 starts at tick 122880 but bar 17 starts at tick 124800
- **bwv806-8** · bars - · second source: the notes source changes metre inside the movement (4/4 → 3/4); the game data has one metre (4/4)
- **bwv806-9** · bars - · second source: the notes source (verits99, recorded in data/sources/bach-806/manifest.json) reads 37 bars once through, but the game data has 36
- **bwv806-9** · bars - · second source: the notes source changes metre inside the movement (1/4 → 4/4 → 3/4); the game data has one metre (4/4)
- **bwv806-10** · bars 16 · repeats: repeat 1 ends at tick 92160 but bar 16 ends at tick 93120
- **bwv806-10** · bars 17 · repeats: repeat 2 starts at tick 92160 but bar 17 starts at tick 93120
- **bwv807-2** · bars 12 · repeats: repeat 1 ends at tick 92160 but bar 12 ends at tick 92640
- **bwv807-2** · bars 13 · repeats: repeat 2 starts at tick 92160 but bar 13 starts at tick 92640
- **bwv807-3** · bars 12 · repeats: repeat 1 ends at tick 138240 but bar 12 ends at tick 139200
- **bwv807-3** · bars 13 · repeats: repeat 2 starts at tick 138240 but bar 13 starts at tick 139200
- **bwv807-4** · bars - · second source: the source says this dance is in two halves, but the game data marks no repeats
- **bwv807-5** · bars 24 · repeats: repeat 1 ends at tick 184320 but bar 24 ends at tick 186240
- **bwv807-5** · bars 25 · repeats: repeat 2 starts at tick 184320 but bar 25 starts at tick 186240
- **bwv807-5** · bars - · second source: the notes source changes metre inside the movement (4/4 → 3/4); the game data has one metre (4/4)
- **bwv807-6** · bars - · second source: the notes source (verits99, recorded in data/sources/bach-807/manifest.json) reads 25 bars once through, but the game data has 24
- **bwv807-6** · bars - · second source: the notes source changes metre inside the movement (1/4 → 4/4 → 3/4); the game data has one metre (4/4)
- **bwv807-7** · bars - · second source: the source says this dance is in two halves, but the game data marks no repeats
- **bwv808-2** · bars 12 · repeats: repeat 1 ends at tick 92160 but bar 12 ends at tick 92640
- **bwv808-2** · bars 13 · repeats: repeat 2 starts at tick 92160 but bar 13 starts at tick 92640
- **bwv808-3** · bars 16 · repeats: repeat 1 ends at tick 184320 but bar 16 ends at tick 185280
- **bwv808-3** · bars 17 · repeats: repeat 2 starts at tick 184320 but bar 17 starts at tick 185280
- **bwv808-4** · bars - · second source: the source says this dance is in two halves, but the game data marks no repeats
- **bwv808-5** · bars - · second source: the notes source (verits99, recorded in data/sources/bach-808/manifest.json) reads 35 bars once through, but the game data has 34
- **bwv808-5** · bars - · second source: the notes source changes metre inside the movement (4/4 → 2/4); the game data has one metre (4/4)
- **bwv808-6** · bars - · second source: the notes source (verits99, recorded in data/sources/bach-808/manifest.json) reads 17 bars once through, but the game data has 16
- **bwv808-6** · bars - · second source: the notes source changes metre inside the movement (2/4 → 4/4 → 2/4); the game data has one metre (4/4)
- **bwv808-7** · bars 20 · repeats: repeat 1 ends at tick 230400 but bar 20 ends at tick 231360
- **bwv808-7** · bars 21 · repeats: repeat 2 starts at tick 230400 but bar 21 starts at tick 231360
- **bwv809-2** · bars 12 · repeats: repeat 1 ends at tick 92160 but bar 12 ends at tick 92640
- **bwv809-2** · bars 13 · repeats: repeat 2 starts at tick 92160 but bar 13 starts at tick 92640
- **bwv809-3** · bars 8 · repeats: repeat 1 ends at tick 92160 but bar 8 ends at tick 93120
- **bwv809-3** · bars 9 · repeats: repeat 2 starts at tick 92160 but bar 9 starts at tick 93120
- **bwv809-7** · bars 24 · repeats: repeat 1 ends at tick 276480 but bar 24 ends at tick 277440
- **bwv809-7** · bars 25 · repeats: repeat 2 starts at tick 276480 but bar 25 starts at tick 277440
- **bwv810-2** · bars 12 · repeats: repeat 1 ends at tick 92160 but bar 12 ends at tick 92640
- **bwv810-2** · bars 13 · repeats: repeat 2 starts at tick 92160 but bar 13 starts at tick 92640
- **bwv810-3** · bars 12 · repeats: repeat 1 ends at tick 138240 but bar 12 ends at tick 139200
- **bwv810-3** · bars 13 · repeats: repeat 2 starts at tick 138240 but bar 13 starts at tick 139200
- **bwv810-5** · bars - · second source: the notes source changes metre inside the movement (3/8 → 2/8); the game data has one metre (3/8)
- **bwv810-5** · bars - · second source: the source says this dance is in two halves, but the game data marks no repeats
- **bwv810-6** · bars - · second source: the notes source (verits99, recorded in data/sources/bach-810/manifest.json) reads 25 bars once through, but the game data has 24
- **bwv810-6** · bars - · second source: the notes source changes metre inside the movement (1/8 → 3/8 → 2/8); the game data has one metre (3/8)
- **bwv811-2** · bars 12 · repeats: repeat 1 ends at tick 92160 but bar 12 ends at tick 92640
- **bwv811-2** · bars 13 · repeats: repeat 2 starts at tick 92160 but bar 13 starts at tick 92640
- **bwv811-2** · bars - · second source: the notes source changes metre inside the movement (4/4 → 3/2); the game data has one metre (4/4)
- **bwv811-3** · bars 16 · repeats: repeat 1 ends at tick 184320 but bar 16 ends at tick 185280
- **bwv811-3** · bars 17 · repeats: repeat 2 starts at tick 184320 but bar 17 starts at tick 185280
- **bwv811-4** · bars - · second source: the notes source changes metre inside the movement (6/4 → 3/2); the game data has one metre (6/4)
- **bwv811-6** · bars 8 · repeats: repeat 1 ends at tick 61440 but bar 8 ends at tick 65280
- **bwv811-6** · bars 9 · repeats: repeat 2 starts at tick 61440 but bar 9 starts at tick 65280
- **bwv811-6** · bars - · second source: the notes source changes metre inside the movement (2/2 → 2/4); the game data has one metre (2/2)
- **bwv811-7** · bars - · second source: the notes source (verits99, recorded in data/sources/bach-811/manifest.json) reads 25 bars once through, but the game data has 24
- **bwv811-7** · bars - · second source: the notes source changes metre inside the movement (2/4 → 2/2 → 2/4); the game data has one metre (2/2)
- **bwv812-1** · bars 1 · metre: bar 1 lasts 0.25 quarter-notes in the data, but the time signature 4/4 makes a bar 4 quarter-notes (whole multiple/fraction of a bar: probably an unrecorded metre change or a merged/split bar)
- **bwv812-1** · bars 1 · upbeat: the first bar (numbered 1, so not a pickup) lasts 0.25 quarter-notes, less than a bar (4)
- **bwv812-1** · bars - · second source: the notes source (verits99, recorded in data/sources/bach-812/manifest.json) reads 24 bars once through, but the game data has 25
- **bwv812-1** · bars 0 · second source: the notes source has a pickup, but the game data has no pickup bar 0
- **bwv812-2** · bars 10 · repeats: repeat 1 ends at tick 115200 but bar 10 ends at tick 116160
- **bwv812-2** · bars 11 · repeats: repeat 2 starts at tick 115200 but bar 11 starts at tick 116160
- **bwv812-2** · bars - · second source: the notes source changes metre inside the movement (6/4 → 3/4); the game data has one metre (6/4)
- **bwv812-3** · bars - · second source: the notes source changes metre inside the movement (3/4 → 3/4); the game data has one metre (3/4)
- **bwv812-5** · bars - · second source: the notes source changes metre inside the movement (3/4 → 2/2); the game data has one metre (3/4)
- **bwv813-1** · bars 1 · metre: bar 1 lasts 0.25 quarter-notes in the data, but the time signature 4/4 makes a bar 4 quarter-notes (whole multiple/fraction of a bar: probably an unrecorded metre change or a merged/split bar)
- **bwv813-1** · bars 1 · upbeat: the first bar (numbered 1, so not a pickup) lasts 0.25 quarter-notes, less than a bar (4)
- **bwv813-1** · bars - · second source: the notes source (verits99, recorded in data/sources/bach-813/manifest.json) reads 18 bars once through, but the game data has 19
- **bwv813-1** · bars 0 · second source: the notes source has a pickup, but the game data has no pickup bar 0
- **bwv813-1** · bars - · second source: the notes source changes metre inside the movement (4/4 → 3/4); the game data has one metre (4/4)
- **bwv813-3** · bars - · second source: the notes source changes metre inside the movement (3/4 → 2/2); the game data has one metre (3/4)
- **bwv813-5** · bars 24 · missing bars: no note sounds anywhere in bar 24: a bar may have been lost in the import
- **bwv813-5** · bars 6 · repeats: repeat 1 ends at tick 46080 but bar 6 ends at tick 49920
- **bwv813-5** · bars 7 · repeats: repeat 2 starts at tick 46080 but bar 7 starts at tick 49920
- **bwv813-5** · bars - · second source: the notes source changes metre inside the movement (2/2 → 3/8); the game data has one metre (2/2)
- **bwv813-6** · bars 32 · repeats: repeat 1 ends at tick 92160 but bar 32 ends at tick 93600
- **bwv813-6** · bars 33 · repeats: repeat 2 starts at tick 92160 but bar 33 starts at tick 93600
- **bwv814-1** · bars 1 · metre: bar 1 lasts 0.75 quarter-notes in the data, but the time signature 4/4 makes a bar 4 quarter-notes (unrecorded metre change or a missing or extra beat)
- **bwv814-1** · bars 1 · upbeat: the first bar (numbered 1, so not a pickup) lasts 0.75 quarter-notes, less than a bar (4)
- **bwv814-1** · bars - · second source: the notes source (verits99, recorded in data/sources/bach-814/manifest.json) reads 24 bars once through, but the game data has 25
- **bwv814-1** · bars 0 · second source: the notes source has a pickup, but the game data has no pickup bar 0
- **bwv814-2** · bars 12 · repeats: repeat 1 ends at tick 138240 but bar 12 ends at tick 139200
- **bwv814-2** · bars 13 · repeats: repeat 2 starts at tick 138240 but bar 13 starts at tick 139200
- **bwv814-2** · bars - · second source: the notes source changes metre inside the movement (6/4 → 3/4); the game data has one metre (6/4)
- **bwv814-3** · bars - · second source: the notes source changes metre inside the movement (3/4 → 4/4); the game data has one metre (3/4)
- **bwv814-4** · bars - · second source: the notes source changes metre inside the movement (4/4 → 3/4); the game data has one metre (4/4)
- **bwv814-7** · bars 34 · repeats: repeat 1 ends at tick 97920 but bar 34 ends at tick 98880
- **bwv814-7** · bars 35 · repeats: repeat 2 starts at tick 97920 but bar 35 starts at tick 98880
- **bwv815-1** · bars 1 · metre: bar 1 lasts 0.25 quarter-notes in the data, but the time signature 4/4 makes a bar 4 quarter-notes (whole multiple/fraction of a bar: probably an unrecorded metre change or a merged/split bar)
- **bwv815-1** · bars 1 · upbeat: the first bar (numbered 1, so not a pickup) lasts 0.25 quarter-notes, less than a bar (4)
- **bwv815-1** · bars - · second source: the notes source (verits99, recorded in data/sources/bach-815/manifest.json) reads 20 bars once through, but the game data has 21
- **bwv815-1** · bars 0 · second source: the notes source has a pickup, but the game data has no pickup bar 0
- **bwv815-2** · bars 16 · repeats: repeat 1 ends at tick 92160 but bar 16 ends at tick 93120
- **bwv815-2** · bars 17 · repeats: repeat 2 starts at tick 92160 but bar 17 starts at tick 93120
- **bwv815-3** · bars - · second source: the notes source changes metre inside the movement (3/4 → 4/4); the game data has one metre (3/4)
- **bwv815-4** · bars - · second source: the notes source changes metre inside the movement (4/4 → 3/4); the game data has one metre (4/4)
- **bwv815-5** · bars - · second source: the notes source changes metre inside the movement (3/4 → 4/4); the game data has one metre (3/4)
- **bwv815-6** · bars - · second source: the notes source changes metre inside the movement (4/4 → 6/8); the game data has one metre (4/4)
- **bwv816-1** · bars 12 · repeats: repeat 1 ends at tick 92160 but bar 12 ends at tick 92640
- **bwv816-1** · bars 13 · repeats: repeat 2 starts at tick 92160 but bar 13 starts at tick 92640
- **bwv816-2** · bars 16 · repeats: repeat 1 ends at tick 92160 but bar 16 ends at tick 92640
- **bwv816-2** · bars 17 · repeats: repeat 2 starts at tick 92160 but bar 17 starts at tick 92640
- **bwv816-4** · bars 8 · repeats: repeat 1 ends at tick 61440 but bar 8 ends at tick 65280
- **bwv816-4** · bars 9 · repeats: repeat 2 starts at tick 61440 but bar 9 starts at tick 65280
- **bwv816-5** · bars 10 · repeats: repeat 1 ends at tick 76800 but bar 10 ends at tick 78720
- **bwv816-5** · bars 11 · repeats: repeat 2 starts at tick 76800 but bar 11 starts at tick 78720
- **bwv816-6** · bars 8 · repeats: repeat 1 ends at tick 92160 but bar 8 ends at tick 95040
- **bwv816-6** · bars 9 · repeats: repeat 2 starts at tick 92160 but bar 9 starts at tick 95040
- **bwv816-7** · bars 24 · repeats: repeat 1 ends at tick 138240 but bar 24 ends at tick 138720
- **bwv816-7** · bars 25 · repeats: repeat 2 starts at tick 138240 but bar 25 starts at tick 138720
- **bwv817-1** · bars 1 · metre: bar 1 lasts 0.25 quarter-notes in the data, but the time signature 4/4 makes a bar 4 quarter-notes (whole multiple/fraction of a bar: probably an unrecorded metre change or a merged/split bar)
- **bwv817-1** · bars 1 · upbeat: the first bar (numbered 1, so not a pickup) lasts 0.25 quarter-notes, less than a bar (4)
- **bwv817-1** · bars - · second source: the notes source (verits99, recorded in data/sources/bach-817/manifest.json) reads 28 bars once through, but the game data has 29
- **bwv817-1** · bars 0 · second source: the notes source has a pickup, but the game data has no pickup bar 0
- **bwv817-2** · bars 16 · repeats: repeat 1 ends at tick 92160 but bar 16 ends at tick 92640
- **bwv817-2** · bars 17 · repeats: repeat 2 starts at tick 92160 but bar 17 starts at tick 92640
- **bwv817-4** · bars 8 · repeats: repeat 1 ends at tick 61440 but bar 8 ends at tick 65280
- **bwv817-4** · bars 9 · repeats: repeat 2 starts at tick 61440 but bar 9 starts at tick 65280
- **bwv817-7** · bars 12 · repeats: repeat 1 ends at tick 92160 but bar 12 ends at tick 94080
- **bwv817-7** · bars 13 · repeats: repeat 2 starts at tick 92160 but bar 13 starts at tick 94080
- **bwv817-8** · bars 24 · repeats: repeat 1 ends at tick 138240 but bar 24 ends at tick 139200
- **bwv817-8** · bars 25 · repeats: repeat 2 starts at tick 138240 but bar 25 starts at tick 139200
- **bwv825-2** · bars 18 · repeats: repeat 1 ends at tick 138240 but bar 18 ends at tick 138720
- **bwv825-2** · bars 19 · repeats: repeat 2 starts at tick 138240 but bar 19 starts at tick 138720
- **bwv825-3** · bars 89 · missing bars: no note sounds anywhere in bar 89: a bar may have been lost in the import
- **bwv825-3** · bars - · second source: the notes source (mutopia, recorded in data/sources/bach-825/manifest.json) reads 88 bars once through, but the game data has 89
- **bwv825-3** · bars - · second source: the source says this dance is in two halves, but the game data marks no repeats
- **bwv825-6** · bars - · second source: the notes source changes metre inside the movement (3/4 → 3/4); the game data has one metre (3/4)
- **bwv826-1** · bars 30-90 · metre: bars 30-90 last 3 quarter-notes in the data, but the time signature 4/4 makes a bar 4 quarter-notes (unrecorded metre change or a missing or extra beat)
- **bwv826-1** · bars - · second source: the notes source changes metre inside the movement (4/4 → 3/4); the game data has one metre (4/4)
- **bwv826-2** · bars 16 · repeats: repeat 1 ends at tick 122880 but bar 16 ends at tick 124320
- **bwv826-2** · bars 17 · repeats: repeat 2 starts at tick 122880 but bar 17 starts at tick 124320
- **bwv826-3** · bars 12 · repeats: repeat 1 ends at tick 138240 but bar 12 ends at tick 139200
- **bwv826-3** · bars 13 · repeats: repeat 2 starts at tick 138240 but bar 13 starts at tick 139200
- **bwv826-5** · bars 113 · missing bars: no note sounds anywhere in bar 113: a bar may have been lost in the import
- **bwv826-5** · bars - · second source: the notes source (verits99, recorded in data/sources/bach-826/manifest.json) reads 112 bars once through, but the game data has 113
- **bwv826-6** · bars - · second source: the notes source (verits99, recorded in data/sources/bach-826/manifest.json) reads 96 bars once through, but the game data has 192
- **bwv827-2** · bars - · second source: the notes source (verits99, recorded in data/sources/bach-827/manifest.json) reads 17 bars once through, but the game data has 16
- **bwv827-3** · bars 20 · repeats: repeat 1 ends at tick 115200 but bar 20 ends at tick 116640
- **bwv827-3** · bars 21 · repeats: repeat 2 starts at tick 115200 but bar 21 starts at tick 116640
- **bwv827-4** · bars - · second source: the notes source (verits99, recorded in data/sources/bach-827/manifest.json) reads 29 bars once through, but the game data has 28
- **bwv827-6** · bars 12 · repeats: repeat 1 ends at tick 46080 but bar 12 ends at tick 48000
- **bwv827-6** · bars 13 · repeats: repeat 2 starts at tick 46080 but bar 13 starts at tick 48000
- **bwv827-7** · bars 24 · repeats: repeat 1 ends at tick 276480 but bar 24 ends at tick 277440
- **bwv827-7** · bars 25 · repeats: repeat 2 starts at tick 276480 but bar 25 starts at tick 277440
- **bwv828-1** · bars 7-8, 10-11, 13, 16-17, 25-26, 28-29, 31, 34-35 · metre: bars 7-8, 10-11, 13, 16-17, 25-26, 28-29, 31, 34-35 last 3.997916666666667 quarter-notes in the data, but the time signature 2/2 makes a bar 4 quarter-notes (a few ticks off: bar-line drift)
- **bwv828-1** · bars 12, 30 · metre: bars 12, 30 last 3.9916666666666667 quarter-notes in the data, but the time signature 2/2 makes a bar 4 quarter-notes (a few ticks off: bar-line drift)
- **bwv828-1** · bars 14-15, 32-33 · metre: bars 14-15, 32-33 last 3.995833333333333 quarter-notes in the data, but the time signature 2/2 makes a bar 4 quarter-notes (a few ticks off: bar-line drift)
- **bwv828-1** · bars 36-127 · metre: bars 36-127 last 4.5 quarter-notes in the data, but the time signature 2/2 makes a bar 4 quarter-notes (unrecorded metre change or a missing or extra beat)
- **bwv828-1** · bars - · second source: the notes source (verits99, recorded in data/sources/bach-828/manifest.json) reads 110 bars once through, but the game data has 128
- **bwv828-1** · bars - · second source: the notes source changes metre inside the movement (2/2 → 9/8); the game data has one metre (2/2)
- **bwv828-2** · bars 13-15, 32-34 · metre: bars 13-15, 32-34 last 3.997916666666667 quarter-notes in the data, but the time signature 4/4 makes a bar 4 quarter-notes (a few ticks off: bar-line drift)
- **bwv828-2** · bars 24 · repeats: repeat 1 ends at tick 184308 but bar 24 ends at tick 185268
- **bwv828-2** · bars 25 · repeats: repeat 2 starts at tick 184308 but bar 25 starts at tick 185268
- **bwv828-3** · bars 16 · repeats: repeat 1 ends at tick 184320 but bar 16 ends at tick 185280
- **bwv828-3** · bars 17 · repeats: repeat 2 starts at tick 184320 but bar 17 starts at tick 185280
- **bwv828-4** · bars 16 · repeats: repeat 1 ends at tick 61440 but bar 16 ends at tick 62400
- **bwv828-4** · bars 17 · repeats: repeat 2 starts at tick 61440 but bar 17 starts at tick 62400
- **bwv829-2** · bars 12 · repeats: repeat 1 ends at tick 92160 but bar 12 ends at tick 92640
- **bwv829-2** · bars 13 · repeats: repeat 2 starts at tick 92160 but bar 13 starts at tick 92640
- **bwv829-3** · bars - · second source: the source says this dance is in two halves, but the game data marks no repeats
- **bwv829-4** · bars 16 · repeats: repeat 1 ends at tick 92160 but bar 16 ends at tick 94560
- **bwv829-4** · bars 17 · repeats: repeat 2 starts at tick 92160 but bar 17 starts at tick 94560
- **bwv829-6** · bars 16 · repeats: repeat 1 ends at tick 46080 but bar 16 ends at tick 47040
- **bwv829-6** · bars 17 · repeats: repeat 2 starts at tick 46080 but bar 17 starts at tick 47040
- **bwv829-7** · bars 32 · repeats: repeat 1 ends at tick 184320 but bar 32 ends at tick 185280
- **bwv829-7** · bars 33 · repeats: repeat 2 starts at tick 184320 but bar 33 starts at tick 185280
- **bwv830-1** · bars 3-4, 7, 15-16, 19, 91-92, 94-96, 99-100, 103, 105-107 · metre: bars 3-4, 7, 15-16, 19, 91-92, 94-96, 99-100, 103, 105-107 last 4.025 quarter-notes in the data, but the time signature 2/2 makes a bar 4 quarter-notes (unrecorded metre change or a missing or extra beat)
- **bwv830-2** · bars 8 · repeats: repeat 1 ends at tick 61440 but bar 8 ends at tick 61920
- **bwv830-2** · bars 9 · repeats: repeat 2 starts at tick 61440 but bar 9 starts at tick 61920
- **bwv830-3** · bars 54 · repeats: repeat 1 ends at tick 155520 but bar 54 ends at tick 156000
- **bwv830-3** · bars 55 · repeats: repeat 2 starts at tick 155520 but bar 55 starts at tick 156000
- **bwv830-4** · bars - · second source: the source says this dance is in two halves, but the game data marks no repeats
- **bwv830-5** · bars 27 · metre: bar 27 lasts 3.00625 quarter-notes in the data, but the time signature 3/4 makes a bar 3 quarter-notes (a few ticks off: bar-line drift)
- **bwv830-5** · bars 30 · metre: bar 30 lasts 2.99375 quarter-notes in the data, but the time signature 3/4 makes a bar 3 quarter-notes (a few ticks off: bar-line drift)
- **bwv830-5** · bars 12 · repeats: repeat 1 ends at tick 69120 but bar 12 ends at tick 71040
- **bwv830-5** · bars 13 · repeats: repeat 2 starts at tick 69120 but bar 13 starts at tick 71040

## Well-Tempered Clavier: fugues (7 failing)

- **wtc1f18** · bars 32 · second source: bar 32 differs in length from the second source (Humdrum kern)
- **wtc1f19** · bars 51 · second source: bar 51 differs in length from the second source (Humdrum kern)
- **wtc2f03** · bars 26 · second source: bar 26 differs in length from the second source (Humdrum kern)
- **wtc2f08** · bars 33 · second source: bar 33 differs in length from the second source (Humdrum kern)
- **wtc2f09** · bars 1-4, 8, 10, 39 · second source: bars 1-4, 8, 10, 39 differ in length from the second source (Humdrum kern)
- **wtc2f10** · bars 30, 51 · second source: bars 30, 51 differ in length from the second source (Humdrum kern)
- **wtc2f17** · bars 14, 19 · second source: bars 14, 19 differ in length from the second source (Humdrum kern)

## Well-Tempered Clavier: preludes (5 failing)

- **wtc1p15** · bars 1-18 · metre: bars 1-18 last 4 quarter-notes in the data, but the time signature 24/16 makes a bar 6 quarter-notes (unrecorded metre change or a missing or extra beat)
- **wtc1p15** · bars 1 · upbeat: the first bar (numbered 1, so not a pickup) lasts 4 quarter-notes, less than a bar (6)
- **wtc1p15** · bars 0 · second source: the second source (Humdrum kern) begins with a pickup bar but the game's first bar is bar 1 and full length
- **wtc2p03** · bars 25-49 · metre: bars 25-49 last 1.5 quarter-notes in the data, but the time signature 4/4 makes a bar 4 quarter-notes (unrecorded metre change or a missing or extra beat)
- **wtc2p04** · bars 17, 50 · second source: bars 17, 50 differ in length from the second source (Humdrum kern)
- **wtc2p10** · bars 48→48 · missing bars: bar numbers jump (48→48): a bar is missing or the numbering was reset
- **wtc2p11** · bars 21 · second source: bar 21 differs in length from the second source (Humdrum kern)
