# Source: Bach, Suite No. 3 in C major for cello solo, BWV 1009

- The Mutopia Project, piece 890 ("Suite No. 3 in C Major"), fetched 6 December 2026: one LilyPond file with six scores (one per movement; Bourrée I and
  II share one score), the movements `\include`d from separate files. Typeset by Stelios Samelis (maintainer on the Mutopia page) from the Bach
  Gesellschaft edition (the page's "source"). Files in `mutopia/890/cellosuite3-lys/` (as downloaded) and `mutopia/890/bwv1009-once/` (see Read by).
  Page: https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=890

| game id | movement | score in the file |
|---|---|---|
| bwv1009-1 | Prélude | 0 |
| bwv1009-2 | Allemande | 1 |
| bwv1009-3 | Courante | 2 |
| bwv1009-4 | Sarabande | 3 |
| bwv1009-5 | Bourrée I and II | 4 |
| bwv1009-6 | Gigue | 5 |

- **Rights.** Public Domain (Mutopia's page and the .rdf; printed by `fetch_mutopia.py` as LICENCE: Public Domain).
- **Provisional.** The label stays until the ornaments have been compared with the print (`keepOrnaments`: signs as the LilyPond has them, none added).
- **Read by** `tools/touch/more-bach.ts` (D1873): one stream (`staff1`); chords and two-voice bars become band voices (D363 divisi), so no note is
  dropped. The loader (`lily_json.py --as-written`) reduces `\repeat volta 2` to one pass only in the top file, not in `\include`d files, and reads a
  part defined as `name = { ... }` as an empty staff. `mutopia/890/bwv1009-once/` is therefore a copy of the download in which every
  `\repeat volta 2` is `\repeat volta 1` and each part is `name = \context Staff { ... }` (text changes only; no note touched). Repeats are then set
  by the game's `repeats`. A byte-order mark at the head of the files was stripped.
- **Repeats** (printed bar numbers; pickup = bar 0): Allemande 0-12 and 13-24; Courante 0-40 and 41-84; Sarabande 1-8 and 9-24; Bourrée I 0-8 and
  9-28, Bourrée II 29-36 and 37-52; Gigue 0-48 and 49-108. The Prélude has none. (Bar numbers are as the loader counts them from the LilyPond;
  the file has no bar checks, so they follow the notes, not necessarily a printed numbering.)
- **Not written out.** The da capo of Bourrée I after Bourrée II. The file's commented-out "Menuet 2" (Bach's Suite 3 has none) is not used.
- **MIDI.** The page's MIDI files are not used. The tempi in the game are editorial (the typesetter's `\tempo` marks are placeholders).
- **Checked against** nothing independent: no second source was found, so no disagreeing bars could be listed.

| game id | bars (incl. pickup) | notes (lines + band) | LilyPond's own count |
|---|---|---|---|
| bwv1009-1 | 88 | 978 + 29 = 1007 | 1007 |
| bwv1009-2 | 25 | 474 + 12 = 486 | 486 |
| bwv1009-3 | 85 | 495 + 0 = 495 | 495 |
| bwv1009-4 | 24 | 149 + 68 = 217 | 217 |
| bwv1009-5 | 53 | 342 + 7 = 349 | 349 |
| bwv1009-6 | 109 | 462 + 61 = 523 | 523 |
