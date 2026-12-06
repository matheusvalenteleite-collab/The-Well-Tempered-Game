# Source: Bach, Partita No. 1 in B minor for solo violin, BWV 1002

- The Mutopia Project, piece 180: https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=180 ("Partita I for Solo Violin", opus BWV 1002),
  fetched 6 December 2026. Typeset by Erik Sandberg in LilyPond 2.16 from a reproduction of the autograph. Files in `mutopia/180/`:
  the LilyPond source per movement (`1-violin.ly` … `8-violin.ly`; the `-viola` and `-cello` files are the same notes transposed for those
  instruments and are not read) and the MIDI per movement (`violin.mid` = Allemanda, `violin-1.mid` … `violin-7.mid` the others, copied into
  `partita-1-lys/`). `mutopia/mutopia.json` keeps the page's fields as fetched.
- **Rights.** Public Domain (Mutopia's licence field for this piece). The game credits the typesetter and the autograph anyway.
- **Provisional.** The label stays until the ornaments have been compared with the print (`keepOrnaments`: the trills and signs are as the
  LilyPond has them, none added by the game).
- **Read by** `tools/touch/more-bach.ts` (D1865): the two LilyPond voices A and B of each movement's one staff folded into one line
  (`lyVoices: ["A|B"]`); the chords and the second voice become band voices (D363 divisi), so no note is dropped. The MIDI's attacks are in
  the LilyPond: 100% both ways in all eight.
- **Repeats** read from each movement's skeleton: the 16th/8th upbeats of the Double, Corrente, Presto Double and the Borea doubles are
  `upbeat` in the repeats; in movements 1, 5 and 6 the first section's repeat includes the first ending (the game replays the section whole;
  second endings are not told apart).
- **Checked against** nothing independent: no second source was found (no PDMX table at hand), so no disagreeing bars could be listed.

| game id | movement | bars | notes (lines + band) | LilyPond's own count |
|---|---|---|---|---|
| bwv1002-1 | Allemanda | 27 | 457 + 79 = 536 | 536 |
| bwv1002-2 | Double | 25 | 380 | 380 |
| bwv1002-3 | Corrente | 81 | 476 | 476 |
| bwv1002-4 | Double (Presto) | 81 | 955 | 955 |
| bwv1002-5 | Sarabande | 33 | 111 + 157 = 268 | 268 |
| bwv1002-6 | Double | 34 | 299 | 299 |
| bwv1002-7 | Tempo di Borea | 69 | 373 + 160 = 533 | 534 (two unisons struck together merge, D363) |
| bwv1002-8 | Double | 69 | 540 + 14 = 554 | 554 |
