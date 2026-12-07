# Source: Bach, Sonata No. 2 in A minor for solo violin, BWV 1003

- The Mutopia Project, four pieces (one per movement), fetched 6 December 2026. Typeset by Hajo Dezelski in LilyPond from the Bach-Gesellschaft
  edition (1879, Band 27.1). Files (the .ly and the .mid of each) in `mutopia/<id>/`:

| game id | movement | Mutopia id | page |
|---|---|---|---|
| bwv1003-1 | Grave | 1449 | https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1449 |
| bwv1003-2 | Fuga | 1455 | https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1455 |
| bwv1003-3 | Andante | 1456 | https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1456 |
| bwv1003-4 | Allegro | 1457 | https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1457 |

- **Rights.** Creative Commons Attribution-ShareAlike 3.0 (printed by `fetch_mutopia.py` for all four). Share-alike: the game's credit line names the
  typesetter, the edition and "CC BY-SA 3.0".
- **Provisional.** The label stays until the ornaments have been compared with the print (`keepOrnaments`: signs as the LilyPond has them, none added).
- **Read by** `tools/touch/more-bach.ts` (D1867): one staff each, folded into one line; chords become band voices (D363 divisi), so no note is dropped.
- **The Andante's endings.** The .ly writes its first section with `\alternative` while the third voice carries the endings in its own body, so the
  game's reader (which plays only the last alternative) dropped notes and misaligned the bars. `mutopia/1456/bwv-1003_3-seq.ly` is the same file with the
  word `\alternative` deleted, so both endings play in sequence; nothing else differs. The original is kept beside it.
- **Repeats** (printed bar numbers; the first ending is inside the repeated span, as in BWV 1002): Andante 1-11 and 14-28; Allegro 1-24 and 25-58. Grave and Fuga have none.
- **Checked against** nothing independent: no second source was found, so no disagreeing bars could be listed.

| game id | bars | notes (lines + band) | LilyPond's own count |
|---|---|---|---|
| bwv1003-1 | 23 | 422 + 121 = 543 | 543 |
| bwv1003-2 | 289 | 1562 + 804 = 2366 | 2367 (one unison struck together merges, D363) |
| bwv1003-3 | 29 | 186 + 237 = 423 | 424 (one unison merged; patched copy) |
| bwv1003-4 | 58 | 1021 | 1021 |
