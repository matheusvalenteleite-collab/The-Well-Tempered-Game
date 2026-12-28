# Source: Bach, Trio Sonata No. 1 in E-flat major, BWV 525 (all three movements)

Fetched 5 December 2026 from PDMX (the public MuseScore dataset, Zenodo 10.5281/zenodo.15571083), in `pdmx/`:
the `.mxl` file and its `.metadata.json`. Read by `tools/touch/more-bach.ts` (`TRIO_SONATAS_PDMX`) into
`data/touch/more-bach.json`, shown only in the developer view's MORE tab, section TRIO SONATA 1 (D1701), as `bwv525-1`, `-2`, `-3`.
**Ornaments checked against the print (below); the notes provisional until checked too.**

| game id | movement | MuseScore score | licence |
|---|---|---|---|
| bwv525-1 | I. [Allegro], 4/4, 58 bars | https://musescore.com/score/115160 | Public Domain (the metadata's licence field) |
| bwv525-2 | II. Adagio, 12/8, 30 bars | https://musescore.com/score/115448 | same |
| bwv525-3 | III. Allegro, 3/4, 64 bars | https://musescore.com/score/115603 | same |

## Read
One organ part with three staves; `xmlVoices` 1:1 (right hand), 2:5 (left), 3:9 (pedal). Notes in the file (without rests and
graces) 635/624/328, 439/415/242, 491/493/242; the game has 614/601/325, 414/390/238, 482/484/242 (the difference is tied
notes, which the reader joins). No note added.

## Repeats, upbeats, metre
- II has the file's repeat signs at bars 13 and 30 (sections 1-13 and 14-30), III at 32 and 64 (1-32, 33-64); both are in `repeats`. I has none.
- II bar 14 is a two-eighth upbeat bar of the file (a left-hand D) before the second section; kept as the file has it.
- The Allegro I opens with the left hand and pedal alone (the right hand rests two bars).

## Checked against
The ornaments: the print (below). The notes: nothing yet, no second independent witness found (PDMX has only this uploader's three scores; kernscores, Bach Digital and
MuseScore are unreachable from here). The bar count of I (58) is that of the file and should be set beside the print.

## Where II's first repeat begins (28 Dec 2026, D2097)
Bar 1 of the file holds only the upbeat quaver, so the repeat goes back to that quaver, not to the rests before it: the game's sections are bars 2-13 with their upbeat, and 14-30.

## Ornaments read against the print (28 December 2026, D2109)
Every ornament sign and small note of the three movements was read by eye, bar by bar, against the Bach-Gesellschaft edition, vol. 15 (archive.org scan). What
differs is in `print-signs.tsv`: signs the print has and the file lacks are now in the game; signs the file has beyond the print stay, listed there.
The notes themselves were not read systematically, only where a sign stands.
