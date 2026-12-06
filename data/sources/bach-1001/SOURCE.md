# Source: Bach, Sonata No. 1 in G minor for solo violin, BWV 1001

- The Mutopia Project, four pieces (one per movement), fetched 6 December 2026. Typeset by Hajo Dezelski in LilyPond from the Bach-Gesellschaft
  edition (1879, Band 27.1). Files (the .ly and the .mid of each) in `mutopia/<id>/`:

| game id | movement | Mutopia id | page |
|---|---|---|---|
| bwv1001-1 | Adagio | 1429 | https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1429 |
| bwv1001-2 | Fuga | 1438 | https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1438 |
| bwv1001-3 | Siciliana | 1448 | https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1448 |
| bwv1001-4 | Presto | 1439 | https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1439 |

- **Rights.** Creative Commons Attribution-ShareAlike 3.0 (Mutopia's licence field on each page). Share-alike: the game's credit line names the
  typesetter, the edition and "CC BY-SA 3.0". (`mutopia/mutopia.json` keeps the last fetch's page fields only; the licence of all four was
  printed by `fetch_mutopia.py` as CC BY-SA 3.0.)
- **Provisional.** The label stays until the ornaments have been compared with the print (`keepOrnaments`: signs as the LilyPond has them, none added).
- **Read by** `tools/touch/more-bach.ts` (D1866): one staff each, the voice folded into one line; the fugue's chords and the Adagio's become band
  voices (D363 divisi), so no note is dropped. The MIDI's attacks are in the LilyPond: 99.8% to 100% both ways.
- **Repeats:** only the Presto's (bars 1-54, 55-136); the other movements have none.
- **Checked against** nothing independent: no second source was found (no PDMX table at hand), so no disagreeing bars could be listed.

| game id | bars | notes (lines + band) | LilyPond's own count |
|---|---|---|---|
| bwv1001-1 | 22 | 382 + 135 = 517 | 518 (one grace note or unison merged, D363) |
| bwv1001-2 | 94 | 1096 + 524 = 1620 | 1624 (four unisons struck together merge, D363) |
| bwv1001-3 | 20 | 319 + 189 = 508 | 508 |
| bwv1001-4 | 136 | 812 | 812 |
