# Source: Bach, French Suite No. 4 in E-flat major, BWV 815 (sources pass, D1148)

Fetched 30 November 2026 from PDMX, "PDMX: A Large-Scale Public Domain MusicXML Dataset for Symbolic Music Processing" (Zenodo, 2025-06-01, DOI 10.5281/zenodo.15571083; the dataset CC BY 4.0), by `tools/suites/pdmx_fetch.py`. Cut into movements, halves and bars by `tools/suites/sources_pass.py`; the result is `manifest.json` next to this file (a manifest, **not game data**: nothing here is loaded by the game).

## Files kept

| file | role | licence | what it is |
|---|---|---|---|
| `pdmx/762891.mxl` | notes (D1148 (1)) | cc-zero (PDMX record; license_conflict=False) | BWV 815: French Suite IV (A = 415 Hz) by verits99 (user 13172), updated 2019-12-03 |

MuseScore's own pages answered 403 to this machine, so the licence was **not re-read live**; the record is the dataset's (`license`, `license_conflict`). verits99's file: score page https://musescore.com/user/13172/scores/762891.

The same user's twin "BWV 815: French Suite IV (A = 415 Hz) - Harpsichord sound" (score 1185491) was compared with the main file: 407 of 407 measures hold identical notes (407 measures in the twin); it is not kept.

## The file's measures and the print's bars

(Halves found by comparing the file's measures with each other, as for BWV 816 (D1085); **not read from the print by eye**. A half is listed by its bars once through; bar 0 is an upbeat. The same lists, with the file's measure numbers (from 0), are in `manifest.json`.)

| movement | the file's measures (from 0) | written | once through (print bars) | halves, first time through | metre in file | layers (staff:voice, share of notes) |
|---|---|---|---|---|---|---|
| Allemande | 0-40 | 41 | 20 + upbeat | 10 (bars 0-10) + 10 (bars 11-20) | 4/4 | 1:1 56%, 1:2 20%, 2:5 24% |
| Courante | 41-114 | 74 | 36 + upbeat | 16 (bars 0-16) + 20 (bars 17-36) | 3/4 | 1:1 59%, 2:5 41% |
| Sarabande | 115-163 | 49 | 24 | 8 (bars 1-8) + 16 (bars 9-24) | 3/4, 4/4 | 1:1 50%, 1:2 15%, 2:5 35% |
| Gavotte | 164-208 | 45 | 22 | 8 (bars 1-8) + 14 (bars 9-22) | 4/4, 3/4 | 1:1 55%, 2:5 45% |
| Menuet | 209-241 | 33 | 16 | 8 (bars 1-8) + 8 (bars 9-16) | 3/4, 4/4 | 1:1 67%, 2:5 33% |
| Air | 242-286 | 45 | 22 | 6 (bars 1-6) + 16 (bars 7-22) | 4/4, 6/8 | 1:1 65%, 2:5 35% |
| Gigue | 287-406 | 120 | 60 | 26 (bars 1-26) + 34 (bars 27-60) | 6/8 | 1:1 55%, 2:5 45% |

## Second sources and signs

No second source was found for the notes of this suite (Mutopia has none of its movements; no sign-bearing MuseScore file turned up). The notes rest on verits99's file alone, and the print must supply every ornament sign.

## Not verified

- Any note, bar count, half or ornament sign against the print itself (Bach-Gesellschaft, or the 1731 print for the Partitas); only files against files.
- The licence on MuseScore's own page (403 from this machine).
- Which version of the text the typesetter followed; the movement words are the typesetter's.

## Imported into the game (D1540, 5 Dec 2026): PROVISIONAL UNTIL ORNAMENT CHECK

All 7 movements are in the developer view's MORE tab only (never in play; nothing drawn in the game). Notes: MuseScore score 762891 by verits99 (https://musescore.com/user/13172/scores/762891), CC0 (PDMX record). Written-out ornaments are notes and sound; no notes added. The Mutopia ornament signs are **not yet lined up** on these pieces. Repeats and upbeats flagged below need review before any release.

| id | movement | metre | disagreeing bars (second source) | flags |
|---|---|---|---|---|
| bwv815-1 | Allemande | 4/4 | {'half': 1, 'bars': [10]}, {'half': 2, 'bars': [20]} | upbeat flagged but not found in the first measure |
| bwv815-2 | Courante | 3/4 | {'half': 1, 'bars': [16]}, {'half': 2, 'bars': [36]} | - |
| bwv815-3 | Sarabande | 3/4, 4/4 | {'half': 1, 'bars': []}, {'half': 2, 'bars': []} | metres in the file: 3/4, 4/4 |
| bwv815-4 | Gavotte | 3/4, 4/4 | {'half': 1, 'bars': [1, 8]}, {'half': 2, 'bars': []} | metres in the file: 3/4, 4/4 |
| bwv815-5 | Menuet | 3/4, 4/4 | {'half': 1, 'bars': [8]}, {'half': 2, 'bars': [16]} | metres in the file: 3/4, 4/4 |
| bwv815-6 | Air | 4/4, 6/8 | {'half': 1, 'bars': [6]}, {'half': 2, 'bars': []} | metres in the file: 4/4, 6/8 |
| bwv815-7 | Gigue | 6/8 | {'half': 1, 'bars': []}, {'half': 2, 'bars': []} | - |

## The Allemande's upbeat (28 Dec 2026, D2097)
The Allemande opens on its upbeat, which the file does not mark as one; it is now bar 0, and every bar after it has the print's number (each was one too high). The voice table's bar numbers moved with it. No note changed.
