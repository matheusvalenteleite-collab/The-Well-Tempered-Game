# Source: Bach, Sonata No. 3 in C major for solo violin, BWV 1005

- The Mutopia Project, four pieces (one per movement), fetched 6 December 2026. Typeset by Hajo Dezelski in LilyPond from the Bach-Gesellschaft
  edition (1879, Band 27.1). Files (the .ly and the .mid of each) in `mutopia/<id>/`:

| game id | movement | Mutopia id | page |
|---|---|---|---|
| bwv1005-1 | Adagio | 1458 | https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1458 |
| bwv1005-2 | Fuga | 1466 | https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1466 |
| bwv1005-3 | Largo | 1467 | https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1467 |
| bwv1005-4 | Allegro assai | 1468 | https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1468 |

- **Rights.** Creative Commons Attribution-ShareAlike 3.0 (printed by `fetch_mutopia.py` for all four). Share-alike: the credit line names the
  typesetter, the edition and "CC BY-SA 3.0".
- **Provisional.** The label stays until the ornaments have been compared with the print (`keepOrnaments`: signs as the LilyPond has them, none added).
- **Read by** `tools/touch/more-bach.ts` (D1869): one staff each, folded into one line; chords become band voices (D363 divisi), so no note is dropped.
- **Repeats** (printed bar numbers): Allegro assai 1-42 and 43-102. Adagio, Fuga and Largo have none; no `\alternative` and no pickup anywhere in this sonata.
- **Checked against** nothing independent: no second source was found, so no disagreeing bars could be listed.

| game id | bars | notes (lines + band) | LilyPond's own count |
|---|---|---|---|
| bwv1005-1 | 47 | 223 + 333 = 556 | 556 |
| bwv1005-2 | 355 | 1845 + 1196 = 3041 | 3042 (one unison merged, D363) |
| bwv1005-3 | 21 | 288 + 128 = 416 | 416 |
| bwv1005-4 | 102 | 1196 | 1196 |
