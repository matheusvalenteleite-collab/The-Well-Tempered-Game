# Source: Bach, Suite No. 4 in E-flat major for cello solo, BWV 1010

- The Mutopia Project, piece 518 ("Suite 4 for Cello Solo", opus BWV1010), fetched 6 December 2026: one LilyPond file with seven scores (one per movement; Bourrée I and
  II are separate scores), the movements `\include`d from separate files. Maintainer Andreas Scherer (the Mutopia page); the page's "source" is the Schirmer edition (1916).
  Files in `mutopia/518/bwv1010-lys/` (as downloaded) and `mutopia/518/bwv1010-once/` (see Read by).
  Page: https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=518

| game id | movement | score in the file |
|---|---|---|
| bwv1010-1 | Präludium | 0 |
| bwv1010-2 | Allemande | 1 |
| bwv1010-3 | Courante | 2 |
| bwv1010-4 | Sarabande | 3 |
| bwv1010-5 | Bourrée I | 4 |
| bwv1010-6 | Bourrée II | 5 |
| bwv1010-7 | Gigue | 6 |

- **Rights.** Public Domain (Mutopia's page; printed by `fetch_mutopia.py` as LICENCE: Public Domain).
- **Provisional.** The label stays until the ornaments have been compared with the print (`keepOrnaments`: signs as the LilyPond has them, none added).
- **Read by** `tools/touch/more-bach.ts` (D1874): one stream (`staff1`); chords and two-voice bars become band voices (D363 divisi), so no note is
  dropped. The loader (`lily_json.py --as-written`) reduces `\repeat volta 2` to one pass only in the top file, not in `\include`d files.
  `mutopia/518/bwv1010-once/` is therefore a copy of the download in which every `\repeat volta 2` is `\repeat volta 1` and each part is
  `name = \context Staff \relative ...` (text changes only; no note touched; a byte-order mark stripped). Repeats are then set by the game's `repeats`.
- **Repeats** (bar numbers as the loader counts them; pickup = bar 0): Allemande 0-16 and 17-40; Courante 0-26 and 27-64; Sarabande 1-12 and 13-32;
  Bourrée I 0-12 and 13-48; Bourrée II 0-4 and 5-12; Gigue 0-10 and 11-42. The Präludium has none.
- **Not written out.** The da capo of Bourrée I after Bourrée II. The file's viola version (`bwv1010-viola.ly`) is not used.
- **Graces.** The acciaccaturas (three in the Courante, three in the Sarabande) are kept as ornament data, not as lines: so lines + band is the LilyPond's count minus them.
- **MIDI.** The page's MIDI files are not used. The tempi in the game are editorial.
- **Checked against** nothing independent: no second source was found, so no disagreeing bars could be listed.

| game id | bars (incl. pickup) | notes (lines + band) | LilyPond's own count |
|---|---|---|---|
| bwv1010-1 | 91 | 809 + 17 = 826 | 826 |
| bwv1010-2 | 41 | 523 + 8 = 531 | 531 |
| bwv1010-3 | 65 | 449 + 16 = 465 | 468 (3 graces as ornaments) |
| bwv1010-4 | 32 | 150 + 63 = 213 | 216 (3 graces as ornaments) |
| bwv1010-5 | 49 | 408 + 0 = 408 | 408 |
| bwv1010-6 | 13 | 44 + 19 = 63 | 63 |
| bwv1010-7 | 43 | 483 + 0 = 483 | 483 |
