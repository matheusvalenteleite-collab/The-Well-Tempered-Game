# Source: Bach, Suite No. 5 in C minor for cello solo, BWV 1011

- The Mutopia Project, piece 2219 ("Suite 5 for Cello Solo", opus BWV1011), fetched 6 December 2026: one LilyPond file with seven scores (one per movement; Gavotte I and
  II are separate scores), the movements `\include`d from separate files. Typesetter and maintainer Hajo Dezelski; the page's "source" is Werner Icking (the Icking archive's edition).
  This is the suite as written, in C minor (piece 2215 is the transposed version and is not used). Files in `mutopia/2219/bwv1011-lys/` (as downloaded) and `mutopia/2219/bwv1011-once/` (see Read by).
  Page: https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=2219

| game id | movement | score in the file |
|---|---|---|
| bwv1011-1 | Präludium | 0 |
| bwv1011-2 | Allemande | 1 |
| bwv1011-3 | Courante | 2 |
| bwv1011-4 | Sarabande | 3 |
| bwv1011-5 | Gavotte I | 4 |
| bwv1011-6 | Gavotte II | 5 |
| bwv1011-7 | Gigue | 6 |

- **Rights.** Public Domain (Mutopia's page; printed by `fetch_mutopia.py` as LICENCE: Public Domain).
- **Provisional.** The label stays until the ornaments have been compared with the print (`keepOrnaments`: signs as the LilyPond has them, none added).
- **Read by** `tools/touch/more-bach.ts` (D1875): one line; the two-voice bars (the file writes `melodyOne` and `melodyTwo` as two voices of one staff) and chords become band voices (D363 divisi), so no note is
  dropped. The loader (`lily_json.py --as-written`) reduces `\repeat volta 2` to one pass only in the top file, not in `\include`d files.
  `mutopia/2219/bwv1011-once/` is therefore a copy of the download in which every `\repeat volta 2` is `\repeat volta 1` (text change only; no note touched; a byte-order mark stripped). Repeats are then set by the game's `repeats`.
- **Repeats** (bar numbers as the loader counts them; pickup = bar 0): Allemande 0-18 and 19-36; Courante 0-12 and 13-24; Sarabande 1-8 and 9-20;
  Gavotte I 0-12 and 13-36; Gavotte II 0-4 and 5-22; Gigue 0-24 and 25-72. The Präludium has none.
- **Not written out.** The da capo of Gavotte I after Gavotte II. The file's viola version (`bwv1011-viola_original.ly`) is not used.
- **Graces.** The acciaccaturas (one in the Allemande, two in the Courante) are kept as ornament data, not as lines: so lines + band is the LilyPond's count minus them.
- **MIDI.** The page's MIDI files are not used. The tempi in the game are editorial.
- **Checked against** nothing independent: no second source was found, so no disagreeing bars could be listed.

| game id | bars (incl. pickup) | notes (lines + band) | LilyPond's own count |
|---|---|---|---|
| bwv1011-1 | 223 | 1245 + 124 = 1369 | 1369 |
| bwv1011-2 | 37 | 340 + 64 = 404 | 405 (1 grace as ornament) |
| bwv1011-3 | 25 | 205 + 61 = 266 | 268 (2 graces as ornaments) |
| bwv1011-4 | 20 | 108 + 0 = 108 | 108 |
| bwv1011-5 | 37 | 226 + 83 = 309 | 309 |
| bwv1011-6 | 23 | 241 + 0 = 241 | 241 |
| bwv1011-7 | 73 | 218 + 0 = 218 | 218 |
