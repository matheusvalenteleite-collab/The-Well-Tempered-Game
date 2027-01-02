# Source: Bach, English Suite No. 1 in A major, BWV 806 (sources pass, D1148)

Fetched 30 November 2026 from PDMX, "PDMX: A Large-Scale Public Domain MusicXML Dataset for Symbolic Music Processing" (Zenodo, 2025-06-01, DOI 10.5281/zenodo.15571083; the dataset CC BY 4.0), by `tools/suites/pdmx_fetch.py`. Cut into movements, halves and bars by `tools/suites/sources_pass.py`; the result is `manifest.json` next to this file (a manifest, **not game data**: nothing here is loaded by the game).

## Files kept

| file | role | licence | what it is |
|---|---|---|---|
| `pdmx/770056.mxl` | notes (D1148 (1)) | cc-zero (PDMX record; license_conflict=False) | BWV 806: English Suite I (A = 415 Hz) by verits99 (user 13172), updated 2019-12-03 |
| `mutopia/bach-english-suite-1-bourree-1.ly` | signs | Public Domain | Bach-Gesellschaft; Mutopia Mutopia-2011/06/15-85, last updated 2011/Jun/15 |
| `mutopia/bach-english-suite-1-bourree-2.ly` | signs | Public Domain | Bach-Gesellschaft; Mutopia Mutopia-2008/06/17-86, last updated 2008/Jun/17 |

MuseScore's own pages answered 403 to this machine, so the licence was **not re-read live**; the record is the dataset's (`license`, `license_conflict`). verits99's file: score page https://musescore.com/user/13172/scores/770056.

The same user's twin "BWV 806: English Suite I (A = 415 Hz) - Harpsichord sound" (score 1184646) was compared with the main file: 655 of 655 measures hold identical notes (655 measures in the twin); it is not kept.

## The file's measures and the print's bars

(Halves found by comparing the file's measures with each other, as for BWV 816 (D1085); **not read from the print by eye**. A half is listed by its bars once through; bar 0 is an upbeat. The same lists, with the file's measure numbers (from 0), are in `manifest.json`.)

| movement | the file's measures (from 0) | written | once through (print bars) | halves, first time through | metre in file | layers (staff:voice, share of notes) |
|---|---|---|---|---|---|---|
| Prelude | 0-36 | 37 | 37 | none written out | 12/8 | 1:1 45%, 1:2 22%, 2:5 34% |
| Allemande | 37-101 | 65 | 32 + upbeat | 16 (bars 0-16) + 16 (bars 17-32) | 4/4 | 1:1 41%, 1:2 19%, 2:5 28%, 2:6 13% |
| Courante I | 102-142 | 41 | 20 + upbeat | 10 (bars 0-10) + 10 (bars 11-20) | 6/4 | 1:1 62%, 2:5 24%, 2:6 14% |
| Courante II | 143-191 | 49 | 24 + upbeat | 8 (bars 0-8) + 16 (bars 9-24) | 6/4 | 1:1 61%, 1:2 9%, 2:5 30% |
| Double I | 192-240 | 49 | 24 + upbeat | 8 (bars 0-8) + 16 (bars 9-24) | 3/2 | 1:1 59%, 2:5 41% |
| Double II | 241-290 | 50 | 24 + upbeat | 8 (bars 0-8) + 16 (bars 9-24) | 3/2 | 1:1 65%, 2:5 35% |
| Sarabande | 291-354 | 64 | 32 | 8 (bars 1-8) + 24 (bars 9-32) | 3/4 | 1:1 49%, 1:2 22%, 2:5 28% |
| Bourree I | 355-451 | 97 | 48 + upbeat | 16 (bars 0-16) + 32 (bars 17-48) | 4/4, 3/4 | 1:1 58%, 2:5 42% |
| Bourree II | 452-524 | 73 | 37 | 16 (bars 1-16) + 20 (bars 17-36) | 1/4, 4/4, 3/4 | 1:1 49%, 2:5 51% |
| Bourree I da capo | 525-573 | 49 | 49 | none written out | 1/4, 4/4 | 1:1 59%, 2:5 41% |
| Gigue | 574-654 | 81 | 40 + upbeat | 16 (bars 0-16) + 24 (bars 17-40) | 6/8 | 1:1 52%, 2:5 48% |

**Da capo written out in the file:** Bourree I da capo is a copy of Bourree I (100.0% of its notes agree in bar, place and pitch).

## Second sources and signs

| movement | second source | role | notes agreeing | signs once through | small notes | bars differing | bars not matched |
|---|---|---|---|---|---|---|---|
| Bourree I | mutopia-85 | signs | 96.5% (1070 of 1109 notes; 97 bars in the source) | 18 | 2 | 47 | 38 |
| Bourree II | mutopia-86 | signs | 98.6% (856 of 868 notes; 73 bars in the source) | 1 | 0 | 16, 17, 20, 26, 37 | - |

("bars differing": print bars where the two files disagree and no sign explains it; "bars not matched": a bar of the second source that found no bar in verits99's, listed after the print bar it follows.)

## Not verified

- (28 Dec 2026: the notes, bar counts, halves and ornament signs HAVE since been read against the Bach-Gesellschaft print, Band 13.2, pp. 3-15: `signs/print/edits.tsv`, D2117. Not compared: the manuscripts, or a modern critical edition.)
- The licence on MuseScore's own page (403 from this machine).
- Which version of the text the typesetter followed; the movement words are the typesetter's.

## Imported into the game (D1540, 5 Dec 2026): read against the print 28 Dec 2026 (D2117)

All 10 movements are in the developer view's MORE tab only (never in play; nothing drawn in the game). Notes: MuseScore score 770056 by verits99 (https://musescore.com/user/13172/scores/770056), CC0 (PDMX record). Written-out ornaments are notes and sound; no notes added. The Mutopia ornament signs are **not yet lined up** on these pieces. Repeats and upbeats flagged below need review before any release.

| id | movement | metre | disagreeing bars (second source) | flags |
|---|---|---|---|---|
| bwv806-1 | Prelude | 12/8 | - | no repeat found: the file's measures once as written (free movement (no halves expected)) |
| bwv806-2 | Allemande | 4/4 | {'half': 1, 'bars': [16]}, {'half': 2, 'bars': [32]} | - |
| bwv806-3 | Courante I | 6/4 | {'half': 1, 'bars': [10]}, {'half': 2, 'bars': [20]} | - |
| bwv806-4 | Courante II | 6/4 | {'half': 1, 'bars': [8]}, {'half': 2, 'bars': [24]} | - |
| bwv806-5 | Double I | 3/2 | {'half': 1, 'bars': [8]}, {'half': 2, 'bars': [24]} | - |
| bwv806-6 | Double II | 3/2 | {'half': 1, 'bars': [8]}, {'half': 2, 'bars': [24]} | - |
| bwv806-7 | Sarabande | 3/4 | {'half': 1, 'bars': []}, {'half': 2, 'bars': []} | - |
| bwv806-8 | Bourrée I | 3/4, 4/4 | {'half': 1, 'bars': [1, 16]}, {'half': 2, 'bars': [48]} | metres in the file: 3/4, 4/4 |
| bwv806-9 | Bourrée II | 1/4, 3/4, 4/4 | {'half': 1, 'bars': [16]}, {'half': 2, 'bars': [36]} | metres in the file: 1/4, 3/4, 4/4 |
| bwv806-10 | Gigue | 6/8 | {'half': 1, 'bars': [16]}, {'half': 2, 'bars': [40]} | - |

**Corrected 28 Dec 2026 (D2095):** Bourrée II (bwv806-9) is an upbeat and 36 bars. The table of movements above still counts from one measure too early for it (the first pass took the upbeat for bar 1); the game follows the corrected count, checked by test/d2095-suite-ends.test.ts.

**Read against the print 28 Dec 2026 (D2117):** `signs/print/edits.tsv` lists every difference between the file and the print (295 rows); the game plays the print. The passage above on ornament signs "not yet lined up" is the state before that. Inner notes the print has and the file lacks were put in (Double I bar 2; Double II bars 18, 19, 23; Sarabande bar 28; Courante II bar 7). Left as they are, or not certain:
- Bourrée I, bar 1: the print brings the left hand in only the second time; the game has it both times: a small known difference;
- Courante I: whether the E5 of bar 10 is tied into the last chord, and the C sharp 5 of bar 13;
- Double II bar 15: the small note is read as A5;
- the Gigue's word "piano" (bars 12 and 36) is not shown in the game.
Eight signs whose neighbour note the file wrote out differently from what the print or the music around them says: listed as `FILE_NATURAL` in `test/d2096-print-edits.test.ts`; the game plays the print's (Gigue 21 and 22, naturals over the signs) or the key of the place.

**First ending (D2117):** Bourrée I bar 16 only. Every other half in the suite ends alike both times.

**Joined 28 Dec 2026 (D2117):** Bourrée I, Bourrée II and Bourrée I again are one piece in the game (bwv806-8, 132 bars); bwv806-9 is only a building step. The return is Bourrée I without its repeats. The second Courante's two Doubles stay cards of their own.
