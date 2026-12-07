# Source: Bach, Suite No. 2 in D minor for cello solo, BWV 1008

- The Mutopia Project, piece 1487 ("Cello Suite II - BWV 1008"), fetched 6 December 2026: one LilyPond file with seven scores (one per movement), the
  movements `\include`d from `parts/bwv-1008-N.ily`. Typeset by Hajo Dezelski (maintainer on the Mutopia page) from the Bach-Gesellschaft edition,
  1879, Band 27. Files in `mutopia/1487/bwv1008-lys/` (as downloaded) and `mutopia/1487/bwv1008-once/` (see Read by).
  Page: https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1487

| game id | movement | score in the file |
|---|---|---|
| bwv1008-1 | Prélude | 0 |
| bwv1008-2 | Allemande | 1 |
| bwv1008-3 | Courante | 2 |
| bwv1008-4 | Sarabande | 3 |
| bwv1008-5 | Menuet I | 4 |
| bwv1008-6 | Menuet II | 5 |
| bwv1008-7 | Gigue | 6 |

- **Rights.** Creative Commons Attribution-ShareAlike 3.0 (CC BY-SA 3.0), as printed by `fetch_mutopia.py`. The credit line in the game names the
  typesetter, the edition and the licence (share-alike: the coordinator has been told).
- **Provisional.** The label stays until the ornaments have been compared with the print (`keepOrnaments`: signs as the LilyPond has them, none added).
- **Read by** `tools/touch/more-bach.ts` (D1872): one stream (`staff1`); chords and two-voice bars become band voices (D363 divisi), so no note is
  dropped. Two changes were needed in a copy of the download, `mutopia/1487/bwv1008-once/`, and neither touches a note: (1) the loader reduces
  `\repeat volta 2` to one pass only in the top file, not in `\include`d files, so every `\repeat volta 2` in `parts/*.ily` reads `\repeat volta 1`
  there (the game's `repeats` then play the signs); (2) each part's music is wrapped as `\context Staff \relative ...` so that the loader names
  the staff (the downloaded text leaves it anonymous). The byte-order marks of the included files were removed.
- **Repeats** (printed bar numbers; pickup = bar 0): Allemande 0-12 and 13-24; Courante 0-16 and 17-32; Sarabande 1-12 and 13-28; Menuet I 1-8 and 9-24;
  Menuet II 1-8 and 9-24; Gigue 0-32 and 33-76. The Prélude has none.
- **Not written out.** The da capo of Menuet I after Menuet II.
- **MIDI / tempi.** The page's MIDI files are not used as a witness (made from the same LilyPond). Their tempi (60, 140, 80 and 4=140 for the Menuets) are
  placeholders and were not followed; the game's tempi (80, 66, 80, 56, 120, 120, 120) are editorial guesses.
- **Checked against** nothing independent: no second source was found, so no disagreeing bars could be listed.

| game id | bars (incl. pickup) | notes (lines + band) | LilyPond's own count |
|---|---|---|---|
| bwv1008-1 | 63 | 649 + 0 = 649 | 649 |
| bwv1008-2 | 25 | 344 + 28 = 372 | 372 |
| bwv1008-3 | 33 | 364 + 7 = 371 | 371 |
| bwv1008-4 | 28 | 137 + 67 = 204 | 204 |
| bwv1008-5 | 24 | 94 + 46 = 140 | 140 |
| bwv1008-6 | 24 | 118 + 0 = 118 | 118 |
| bwv1008-7 | 77 | 325 + 82 = 407 | 407 |
