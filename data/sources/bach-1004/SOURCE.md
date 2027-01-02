# Source: Bach, Partita No. 2 in D minor for solo violin, BWV 1004

- The Mutopia Project, five pieces (one per movement), fetched 6 December 2026. Typeset by Hajo Dezelski in LilyPond from the Bach-Gesellschaft
  edition (1879, Band 27.1). Files (the .ly and the .mid of each) in `mutopia/<id>/`:

| game id | movement | Mutopia id | page |
|---|---|---|---|
| bwv1004-1 | Allemanda | 1423 | https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1423 |
| bwv1004-2 | Corrente | 1424 | https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1424 |
| bwv1004-3 | Sarabanda | 1427 | https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1427 |
| bwv1004-4 | Giga | 1428 | https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1428 |
| bwv1004-5 | Ciaccona | 1426 | https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1426 |

- **Rights.** Creative Commons Attribution-ShareAlike 3.0 (printed by `fetch_mutopia.py` for all five). Share-alike: the credit line names the
  typesetter, the edition and "CC BY-SA 3.0".
- **Provisional.** The label stays until the ornaments have been compared with the print (`keepOrnaments`: signs as the LilyPond has them, none added).
- **Read by** `tools/touch/more-bach.ts` (D1868): one staff each, folded into one line; chords become band voices (D363 divisi), so no note is dropped.
- **The Sarabanda's endings.** As in BWV 1003, `\alternative` makes the game's reader play only the last ending. `mutopia/1427/bwv-1004_3_sarabanda-seq.ly` is
  the same file with the word `\alternative` deleted (both endings in sequence); nothing else differs. The original is kept beside it.
- **Repeats** (printed bar numbers; the second half's pickup is inside the first half's last bar, as in BWV 1002): Allemanda 1-16 and 17-32; Corrente 1-24
  and 25-54; Giga 1-20 and 21-40. Sarabanda: **only the written repeat sign after bar 8 is applied**; the .ly encodes the rest as a nested
  `\repeat volta` with alternatives that I could not reconcile with the printed bar count, so bars 9-30 play once (nothing added; a repeat is missing, to be set when someone reads the print). Ciaccona: none.
- **Checked against** nothing independent: no second source was found, so no disagreeing bars could be listed.

| game id | bars | notes (lines + band) | LilyPond's own count |
|---|---|---|---|
| bwv1004-1 | 33 | 547 | 547 |
| bwv1004-2 | 55 | 424 + 5 = 429 | 429 |
| bwv1004-3 | 30 | 217 + 90 = 307 | 307 (patched copy; the original reads 287) |
| bwv1004-4 | 41 | 908 | 908 |
| bwv1004-5 | 257 | 2193 + 895 = 3088 | 3123 (35 unisons struck together merge, D363) |

## A doubled silence taken out (28 Dec 2026, D2097)
The LilyPond file fills the first section's last bar with a silent skip and then gives the next section its own upbeat (`\partial`), so everything after the sign came an upbeat late, off its barlines. `cutSilence` in `tools/touch/more-bach.ts` takes that silence out (Allemanda and Corrente, a semiquaver each). No note is added, removed or changed in length. This replaces what is said above about these gaps, and the repeats' turning points above are now those of the game's own data (`data/touch/more-bach.json`): each section a whole number of bars.
