# Source: Bach, Suite No. 1 in G major for cello solo, BWV 1007

- The Mutopia Project, piece 517 ("Suite 1 for Cello Solo"), fetched 6 December 2026: one LilyPond file with seven scores (one per movement), the
  movements `\include`d from separate files. Typeset by Andreas Scherer (maintainer on the Mutopia page) from Schirmer, 1916 (the page's
  "source"; the editor is not named there). Files in `mutopia/517/bwv1007-lys/` (as downloaded) and `mutopia/517/bwv1007-once/` (see Read by).
  Page: https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=517

| game id | movement | score in the file |
|---|---|---|
| bwv1007-1 | Prélude | 0 |
| bwv1007-2 | Allemande | 1 |
| bwv1007-3 | Courante | 2 |
| bwv1007-4 | Sarabande | 3 |
| bwv1007-5 | Menuet I | 4 |
| bwv1007-6 | Menuet II | 5 |
| bwv1007-7 | Gigue | 6 |

- **Rights.** Public Domain: "Placed in the Public Domain by the typesetter" (`header.ily`; printed by `fetch_mutopia.py` as LICENCE: Public Domain).
- **Provisional.** The label stays until the ornaments have been compared with the print (`keepOrnaments`: signs as the LilyPond has them, none added).
  This is a modern Schirmer edition's text, not Bach's own (no autograph survives; the sources are Anna Magdalena's copy and others): slurs and
  articulation are the editor's.
- **Read by** `tools/touch/more-bach.ts` (D1871): one stream (`staff1`); chords and two-voice bars become band voices (D363 divisi), so no note is
  dropped. The loader (`lily_json.py --as-written`) reduces `\repeat volta 2` to one pass only in the top file, not in `\include`d files; Menuet I's
  two `\repeat volta 2` lie in an included file, so `mutopia/517/bwv1007-once/` is a copy of the download whose `bwv1007_menuet_i.ly` has
  `\repeat volta 1` in those two places (a text change of the repeat count only; every other file is identical). Repeats are then set by the game's `repeats`.
- **Repeats** (printed bar numbers; pickup = bar 0): Allemande 0-16 and 17-32; Courante 0-18 and 19-42; Sarabande 1-8 and 9-16; Menuet I 1-8 and 9-24;
  Menuet II 1-8 and 9-24; Gigue 0-12 and 13-34. The Prélude has none.
- **Not written out.** The da capo of Menuet I after Menuet II.
- **MIDI.** The page's MIDI files are not used (they are made from the same LilyPond; no consistency check against them was run). The tempi in the game
  are the typesetter's `\tempo` marks (80, 70, 80, 60, half = 60 twice, half = 60), editorial.
- **Checked against** nothing independent: no second source was found, so no disagreeing bars could be listed.

| game id | bars (incl. pickup) | notes (lines + band) | LilyPond's own count |
|---|---|---|---|
| bwv1007-1 | 42 | 656 + 0 = 656 | 656 |
| bwv1007-2 | 33 | 458 + 14 = 472 | 474 (two unisons merged, D363) |
| bwv1007-3 | 43 | 408 + 0 = 408 | 408 |
| bwv1007-4 | 16 | 128 + 26 = 154 | 154 |
| bwv1007-5 | 24 | 134 + 0 = 134 | 134 |
| bwv1007-6 | 24 | 126 + 0 = 126 | 126 |
| bwv1007-7 | 35 | 213 + 0 = 213 | 213 |
