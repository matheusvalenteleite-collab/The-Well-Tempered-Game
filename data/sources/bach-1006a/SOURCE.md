# Source: Bach, Suite in E major for keyboard, BWV 1006a (the lute/keyboard version of the E major violin partita)

- The Mutopia Project, seven pieces (one per movement), fetched 7 December 2026. Typeset by Hajo Dezelski in LilyPond from the Bach-Gesellschaft
  edition (1879, Band 42), for piano (two staves). Files (the .ly and the .mid of each) in `mutopia/<id>/`; page fields in `mutopia/mutopia.json`.

| game id | movement | Mutopia id | page |
|---|---|---|---|
| bwv1006a-1 | Prélude | 1476 | https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1476 |
| bwv1006a-2 | Loure | 1477 | https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1477 |
| bwv1006a-3 | Gavotte en Rondeau | 1480 | https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1480 |
| bwv1006a-4 | Menuet I | 1481 | https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1481 |
| bwv1006a-5 | Menuet II | 1482 | https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1482 |
| bwv1006a-6 | Bourrée | 1483 | https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1483 |
| bwv1006a-7 | Gigue | 1484 | https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1484 |

(The "g" folders on Mutopia, ids 1485-1502, are a guitar arrangement of the same suite and are not used.)

- **Rights.** Creative Commons Attribution-ShareAlike 3.0 (printed by `fetch_mutopia.py` and in each .ly header). **Share-alike**: the credit line names the
  typesetter, the edition and "CC BY-SA 3.0"; the coordinator has been told. Same precedent as BWV 1006, 1030 and 1017.
- **Provisional.** The label stays until the ornaments have been compared with the print (`keepOrnaments`: signs as the LilyPond has them, none added).
- **Read by** `tools/touch/more-bach.ts` (`BWV1006A`, Dnew-imports-dec7b-1): two staves, `upper` and `lower`; the second voices and chords become band voices (D363), so no note is dropped.
  Shown only in the developer view's MORE tab, section SUITE 1006a (KEYBOARD).
- **Repeats** (printed bar numbers; pickup = bar 0), as in the violin version BWV 1006 and checked against the .ly's `\repeat volta` blocks: Loure 0-12 and 13-24; Menuet I 1-8
  and 9-34; Menuet II 1-16 and 17-32; Bourrée 0-16 and 17-36; Gigue 0-16 and 17-32. The Prélude has none; the Gavotte en Rondeau has no repeat sign in the file (written out).
- **Not written out.** The da capo of Menuet I after Menuet II is not played: the game plays each movement as the .ly has it.
- **Checked against** nothing independent: no second source (PDMX has no whole BWV 1006a), so no disagreeing bars could be listed.
  Counts against the LilyPond's own (`lily_json.py --as-written`; the LilyPond's zero-length graces are kept as ornaments on their notes, so its count minus the graces is the game's lines + band):

| game id | bars | notes (lines + band) | LilyPond's count - graces |
|---|---|---|---|
| bwv1006a-1 | 139 | 1744 | 1744 - 0 |
| bwv1006a-2 | 25 | 334 | 359 - 25 |
| bwv1006a-3 | 101 | 854 | 869 - 15 |
| bwv1006a-4 | 34 | 237 | 247 - 10 |
| bwv1006a-5 | 32 | 249 | 255 - 6 |
| bwv1006a-6 | 37 | 354 | 356 - 2 |
| bwv1006a-7 | 33 | 434 | 435 - 1 |

  Equal: no note added, none lost.

## A doubled silence taken out (28 Dec 2026, D2097)
The LilyPond file fills the first section's last bar with a silent skip and then gives the next section its own upbeat (`\partial`), so everything after the sign came an upbeat late, off its barlines. `cutSilence` in `tools/touch/more-bach.ts` takes that silence out (Loure, a dotted quarter; Bourrée, a quarter; Gigue, a quaver). No note is added, removed or changed in length. This replaces what is said above about these gaps, and the repeats' turning points above are now those of the game's own data (`data/touch/more-bach.json`): each section a whole number of bars.
