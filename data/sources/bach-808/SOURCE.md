# Source: Bach, English Suite No. 3 in G minor, BWV 808 (sources pass, D1148)

Fetched 30 November 2026 from PDMX, "PDMX: A Large-Scale Public Domain MusicXML Dataset for Symbolic Music Processing" (Zenodo, 2025-06-01, DOI 10.5281/zenodo.15571083; the dataset CC BY 4.0), by `tools/suites/pdmx_fetch.py`. Cut into movements, halves and bars by `tools/suites/sources_pass.py`; the result is `manifest.json` next to this file (a manifest, **not game data**: nothing here is loaded by the game).

## Files kept

| file | role | licence | what it is |
|---|---|---|---|
| `pdmx/774921.mxl` | notes (D1148 (1)) | cc-zero (PDMX record; license_conflict=False) | BWV 808: English Suite III (A = 415 Hz) by verits99 (user 13172), updated 2019-12-03 |
| `pdmx-signs/3629956.mxl` | signs (whole suite) | cc-zero (PDMX record; license_conflict=False) | J.S. Bach - English Suite no.3 in G minor, BWV 808 by priolin (user 17868851), updated 2021-08-24 |
| `pdmx-signs/3607621.mxl` | signs (Allemande) | cc-zero (PDMX record; license_conflict=False) | J.S. Bach - English Suite no.3 - Allemande, BWV 808 by priolin (user 17868851), updated 2021-08-17 |

MuseScore's own pages answered 403 to this machine, so the licence was **not re-read live**; the record is the dataset's (`license`, `license_conflict`). verits99's file: score page https://musescore.com/user/13172/scores/774921.

The same user's twin "BWV 808: English Suite III (A = 415 Hz) - Harpsichord sound" (score 1184906) was compared with the main file: 602 of 602 measures hold identical notes (602 measures in the twin); it is not kept.

## The file's measures and the print's bars

(Halves found by comparing the file's measures with each other, as for BWV 816 (D1085); **not read from the print by eye**. A half is listed by its bars once through; bar 0 is an upbeat. The same lists, with the file's measure numbers (from 0), are in `manifest.json`.)

| movement | the file's measures (from 0) | written | once through (print bars) | halves, first time through | metre in file | layers (staff:voice, share of notes) |
|---|---|---|---|---|---|---|
| Prelude | 0-212 | 213 | 213 | none written out | 3/8 | 1:1 45%, 1:2 20%, 2:5 35% |
| Allemande | 213-261 | 49 | 24 + upbeat | 12 (bars 0-12) + 12 (bars 13-24) | 4/4 | 1:1 50%, 1:2 10%, 2:5 40% |
| Courante | 262-327 | 66 | 32 + upbeat | 16 (bars 0-16) + 16 (bars 17-32) | 3/2 | 1:1 57%, 1:2 12%, 2:5 31% |
| Sarabande | 328-375 | 48 | 48 | none written out [not found (the file may write each half once, or vary its repeats)] | 3/4 | 1:1 59%, 1:2 15%, 2:5 26% |
| Gavotte I | 376-444 | 69 | 35 | 8 (bars 1-8) + 26 (bars 9-34) | 4/4, 2/4 | 1:1 56%, 2:5 44% |
| Gavotte II | 445-477 | 33 | 17 | 4 (bars 1-4) + 12 (bars 5-16) | 2/4, 4/4, 2/4 | 1:1 54%, 2:5 36%, 2:6 10% |
| Gavotte I da capo | 478-512 | 35 | 35 | none written out | 2/4, 4/4 | 1:1 56%, 2:5 44% |
| Gigue | 513-601 | 89 | 44 + upbeat | 20 (bars 0-20) + 24 (bars 21-44) | 12/8 | 1:1 54%, 2:5 46% |

**Da capo written out in the file:** Gavotte I da capo is a copy of Gavotte I (100.0% of its notes agree in bar, place and pitch).

## Second sources and signs

| movement | second source | role | notes agreeing | signs once through | small notes | bars differing | bars not matched |
|---|---|---|---|---|---|---|---|
| Prelude | priolin-3629956 | signs (MuseScore file; D1148 (2)) | 98.2% (2215 of 2255 notes; 213 bars in the source) | 15 | 0 | 6, 15, 40, 43, 45, 49, 76, 82 ... (+18) | - |
| Allemande | priolin-3629956 | signs (MuseScore file; D1148 (2)) | 96.8% (575 of 594 notes; 26 bars in the source) | 11 | 0 | 8, 9, 12, 15, 24 | 12 |
| Allemande | priolin-3607621 | signs (MuseScore file; D1148 (2)) | 96.8% (575 of 594 notes; 26 bars in the source) | 11 | 0 | 8, 9, 12, 15, 24 | 12 |
| Courante | priolin-3629956 | signs (MuseScore file; D1148 (2)) | 95.9% (542 of 565 notes; 34 bars in the source) | 14 | 0 | 2, 9, 12, 16, 20, 32 | 16 |
| Sarabande | priolin-3629956 | signs (MuseScore file; D1148 (2)) | 78.0% (430 of 551 notes; 49 bars in the source) | 25 | 15 | 1, 2, 4, 5, 24, 33 | 32, 48 |
| Gavotte I | priolin-3629956 | signs (MuseScore file; D1148 (2)) | 88.9% (327 of 368 notes; 36 bars in the source) | 3 | 2 | 3, 4, 5, 15, 17, 19, 22, 23 ... (+1) | 8, 15, 19 |
| Gavotte II | priolin-3629956 | signs (MuseScore file; D1148 (2)) | 94.4% (151 of 160 notes; 18 bars in the source) | 0 | 0 | 5, 7, 13, 17 | 4 |
| Gavotte I da capo | priolin-3629956 | signs (MuseScore file; D1148 (2)) | - (0 of 0 notes; 0 bars in the source) | 0 | 0 | - | - |
| Gigue | priolin-3629956 | signs (MuseScore file; D1148 (2)) | 99.2% (829 of 836 notes; 46 bars in the source) | 4 | 0 | 2, 10, 13, 20, 25 | 20 |

("bars differing": print bars where the two files disagree and no sign explains it; "bars not matched": a bar of the second source that found no bar in verits99's, listed after the print bar it follows.)

## Not verified

- (28 Dec 2026: the notes, bar counts, halves and ornament signs HAVE since been read against the Bach-Gesellschaft print, Band 13.2, pp. 30-40: `signs/print/edits.tsv`, D2096. Not compared: the manuscripts, or a modern critical edition.)
- The licence on MuseScore's own page (403 from this machine).
- Which version of the text the typesetter followed; the movement words are the typesetter's.

## Imported into the game (D1540, 5 Dec 2026); read against the print 28 Dec 2026 (D2096)

All 7 movements are in the developer view's MORE tab only (never in play; nothing drawn in the game). Notes: MuseScore score 774921 by verits99 (https://musescore.com/user/13172/scores/774921), CC0 (PDMX record). Written-out ornaments are notes and sound; no notes added. The Mutopia ornament signs are **not yet lined up** on these pieces. Repeats and upbeats flagged below need review before any release.

| id | movement | metre | disagreeing bars (second source) | flags |
|---|---|---|---|---|
| bwv808-1 | Prelude | 3/8 | - | no repeat found: the file's measures once as written (free movement (no halves expected)) |
| bwv808-2 | Allemande | 4/4 | {'half': 1, 'bars': [12]}, {'half': 2, 'bars': [24]} | - |
| bwv808-3 | Courante | 3/2 | {'half': 1, 'bars': [16]}, {'half': 2, 'bars': [32]} | - |
| bwv808-4 | Sarabande | 3/4 | - | no repeat found: the file's measures once as written (not found (the file may write each half once, or vary its repeats)) |
| bwv808-5 | Gavotte I | 2/4, 4/4 | {'half': 1, 'bars': [8]}, {'half': 2, 'bars': [34]} | metres in the file: 2/4, 4/4 |
| bwv808-6 | Gavotte II | 2/4, 4/4 | {'half': 1, 'bars': [4]}, {'half': 2, 'bars': [16]} | metres in the file: 2/4, 4/4 |
| bwv808-7 | Gigue | 12/8 | {'half': 1, 'bars': [20]}, {'half': 2, 'bars': [44]} | - |

**Corrected 28 Dec 2026 (D2095):** Gavotte I (bwv808-5) is an upbeat and 34 bars; Gavotte II (bwv808-6) is an upbeat and 16 bars. The table of movements above still counts from one measure too early for them (the first pass took the upbeat for bar 1); the game follows the corrected count, checked by test/d2095-suite-ends.test.ts.

**Read against the print 28 Dec 2026 (D2096):** `signs/print/edits.tsv` lists every difference between the file and the print; the game plays the print. The passage above on ornament signs "not yet lined up" and the flags are the state before that.

**Joined 28 Dec 2026 (D2100):** Gavotte I, Gavotte II and Gavotte I again are one piece in the game (bwv808-5); bwv808-6 is only a building step. The return is Gavotte I without its repeats.
