# Source: Bach, Partita No. 3 in E major for solo violin, BWV 1006

- The Mutopia Project, seven pieces (one per movement), fetched 6 December 2026. Typeset by Hajo Dezelski in LilyPond from the Bach-Gesellschaft
  edition (1879, Band 27.1). Files (the .ly and the .mid of each) in `mutopia/<id>/`:

| game id | movement | Mutopia id | page |
|---|---|---|---|
| bwv1006-1 | Preludio | 1469 | https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1469 |
| bwv1006-2 | Loure | 1470 | https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1470 |
| bwv1006-3 | Gavotte en Rondeau | 1471 | https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1471 |
| bwv1006-4 | Menuet I | 1472 | https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1472 |
| bwv1006-5 | Menuet II | 1473 | https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1473 |
| bwv1006-6 | Bourrée | 1474 | https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1474 |
| bwv1006-7 | Gigue | 1475 | https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1475 |

- **Rights.** Creative Commons Attribution-ShareAlike 3.0 (printed by `fetch_mutopia.py`). Share-alike: the credit line names the typesetter, the
  edition and "CC BY-SA 3.0".
- **Provisional.** The label stays until the ornaments have been compared with the print (`keepOrnaments`: signs as the LilyPond has them, none added).
- **Read by** `tools/touch/more-bach.ts` (D1870): one staff each, folded into one line; chords become band voices (D363 divisi), so no note is dropped
  (the Gigue has none).
- **Repeats** (printed bar numbers; pickup = bar 0): Loure 0-12 and 13-24; Gavotte en Rondeau 0-9 (the one repeated strain); Menuet I 1-8 and 9-34;
  Menuet II 1-16 and 17-32; Bourrée 0-16 and 17-36; Gigue 0-16 and 17-32. The Preludio has none.
- **Not written out.** The da capo of Menuet I after Menuet II, and the Gavotte's rondeau returns beyond what the typeset prints, are not played:
  the game plays each movement as the .ly has it.
- **Gaps.** In Loure, Bourrée and Gigue a spacer rest closes each strain and the next strain's pickup follows it, as typeset (as in BWV 1004).
- **Checked against** nothing independent: no second source was found, so no disagreeing bars could be listed.

| game id | bars | notes (lines + band) | LilyPond's own count |
|---|---|---|---|
| bwv1006-1 | 138 | 1628 + 7 = 1635 | 1635 |
| bwv1006-2 | 25 | 166 + 123 = 289 | 289 |
| bwv1006-3 | 102 | 655 + 112 = 767 | 767 |
| bwv1006-4 | 34 | 143 + 70 = 213 | 214 (one unison merged, D363) |
| bwv1006-5 | 32 | 157 + 21 = 178 | 180 (two unisons merged, D363) |
| bwv1006-6 | 37 | 269 + 6 = 275 | 275 |
| bwv1006-7 | 33 | 333 | 333 |

## A doubled silence taken out (28 Dec 2026, D2097)
The LilyPond file fills the first section's last bar with a silent skip and then gives the next section its own upbeat (`\partial`), so everything after the sign came an upbeat late, off its barlines. `cutSilence` in `tools/touch/more-bach.ts` takes that silence out (Loure, a dotted quarter; Gavotte en Rondeau, a whole bar's worth; Bourrée, a quarter; Gigue, a quaver). No note is added, removed or changed in length. This replaces what is said above about these gaps, and the repeats' turning points above are now those of the game's own data (`data/touch/more-bach.json`): each section a whole number of bars.
