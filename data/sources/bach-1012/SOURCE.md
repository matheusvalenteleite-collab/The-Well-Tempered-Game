# Source: Bach, Suite No. 6 in D major for cello solo, BWV 1012

- The Mutopia Project, seven pieces (Mutopia ids 1494, 1503-1508), fetched 6 December 2026, one LilyPond file per movement (Gavotte I and II separate). Typesetter and maintainer Hajo Dezelski, from the Bach-Gesellschaft Edition (1879, Band 27).
  Files in `mutopia/<id>/`. Page for each: https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=<id>

| game id | movement | Mutopia id | file |
|---|---|---|---|
| bwv1012-1 | Präludium | 1494 | bwv-1012-1.ly |
| bwv1012-2 | Allemande | 1503 | bwv-1012-2.ly |
| bwv1012-3 | Courante | 1504 | bwv-1012-3.ly |
| bwv1012-4 | Sarabande | 1505 | bwv-1012-4.ly |
| bwv1012-5 | Gavotte I | 1506 | bwv-1012-5-1.ly |
| bwv1012-6 | Gavotte II | 1507 | bwv-1012-5-2.ly |
| bwv1012-7 | Gigue | 1508 | bwv-1012-6.ly |

- **Rights.** CC BY-SA 3.0 (Mutopia's page for all seven; share-alike). The credit line names the typesetter, the edition and the licence. The coordinator has been told.
- **Provisional.** The label stays until the ornaments have been compared with the print (`keepOrnaments`: signs as the LilyPond has them, none added).
- **Read by** `tools/touch/more-bach.ts` (D1876): one line; the two-voice bars and chords become band voices (D363 divisi), so no note is dropped.
- **Repeats** (bar numbers as the loader counts them; pickup = bar 0): Allemande 0-8 and 9-21; Courante 0-28 and 29-73; Sarabande 1-8 and 9-32; Gavotte I 0-8 and 9-29; Gavotte II 0-4 and 5-25; Gigue 0-28 and 29-69. The Präludium has none.
- **Not written out.** The da capo of Gavotte I after Gavotte II.
- **Graces.** The acciaccatura in Gavotte I is kept as ornament data, not as a line.
- **MIDI.** Not used. The tempi in the game are editorial.
- **Checked against** nothing independent: no second source was found, so no disagreeing bars could be listed.

| game id | notes (lines + band) | LilyPond's own count |
|---|---|---|
| bwv1012-1 | 1349 | 1349 |
| bwv1012-2 | 541 | 542 (one merged unison, D363) |
| bwv1012-3 | 639 | 639 |
| bwv1012-4 | 301 | 301 |
| bwv1012-5 | 257 | 258 (1 grace as ornament) |
| bwv1012-6 | 215 | 215 |
| bwv1012-7 | 655 | 656 (one merged unison, D363) |

## A doubled silence taken out (28 Dec 2026, D2097)
The LilyPond file fills the first section's last bar with a silent skip and then gives the next section its own upbeat (`\partial`), so everything after the sign came an upbeat late, off its barlines. `cutSilence` in `tools/touch/more-bach.ts` takes that silence out (Allemande, a semiquaver; Courante and Gigue, a quaver; Gavottes I and II, a half note). No note is added, removed or changed in length. This replaces what is said above about these gaps, and the repeats' turning points above are now those of the game's own data (`data/touch/more-bach.json`): each section a whole number of bars.
