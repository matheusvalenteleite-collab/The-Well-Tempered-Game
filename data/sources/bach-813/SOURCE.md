# Source: Bach, French Suite No. 2 in C minor, BWV 813 (sources pass, D1148)

Fetched 30 November 2026 from PDMX, "PDMX: A Large-Scale Public Domain MusicXML Dataset for Symbolic Music Processing" (Zenodo, 2025-06-01, DOI 10.5281/zenodo.15571083; the dataset CC BY 4.0), by `tools/suites/pdmx_fetch.py`. Cut into movements, halves and bars by `tools/suites/sources_pass.py`; the result is `manifest.json` next to this file (a manifest, **not game data**: nothing here is loaded by the game).

## Files kept

| file | role | licence | what it is |
|---|---|---|---|
| `pdmx/759376.mxl` | notes (D1148 (1)) | cc-zero (PDMX record; license_conflict=False) | BWV 813 French Suite II (A = 415 Hz) by verits99 (user 13172), updated 2019-12-03 |

MuseScore's own pages answered 403 to this machine, so the licence was **not re-read live**; the record is the dataset's (`license`, `license_conflict`). verits99's file: score page https://musescore.com/user/13172/scores/759376.

The same user's twin "BWV 813 French Suite II (A = 415 Hz) - Harpsichord sound" (score 1185471) was compared with the main file: 454 of 454 measures hold identical notes (454 measures in the twin); it is not kept.

## The file's measures and the print's bars

(Halves found by comparing the file's measures with each other, as for BWV 816 (D1085); **not read from the print by eye**. A half is listed by its bars once through; bar 0 is an upbeat. The same lists, with the file's measure numbers (from 0), are in `manifest.json`.)

| movement | the file's measures (from 0) | written | once through (print bars) | halves, first time through | metre in file | layers (staff:voice, share of notes) |
|---|---|---|---|---|---|---|
| Allemande | 0-37 | 38 | 18 + upbeat | 8 (bars 0-8) + 10 (bars 9-18) | 4/4, 3/4 | 1:1 48%, 1:2 22%, 2:5 19%, 2:6 11% |
| Courante | 38-152 | 115 | 57 | 24 (bars 1-24) + 33 (bars 25-57) | 3/4 | 1:1 62%, 2:5 38% |
| Sarabande | 153-201 | 49 | 24 | 8 (bars 1-8) + 16 (bars 9-24) | 3/4, 2/2 | 1:1 57%, 2:5 22%, 2:6 21% |
| Air | 202-234 | 33 | 16 | 4 (bars 1-4) + 12 (bars 5-16) | 2/2 | 1:1 55%, 2:5 45% |
| Menuet | 235-284 | 50 | 24 + upbeat | 6 (bars 0-6) + 18 (bars 7-24) | 2/2, 3/8 | 1:1 68%, 2:5 32% |
| Gigue | 285-453 | 169 | 84 + upbeat | 32 (bars 0-32) + 52 (bars 33-84) | 3/8 | 1:1 53%, 2:5 47% |

## Second sources and signs

No second source was found for the notes of this suite (Mutopia has none of its movements; no sign-bearing MuseScore file turned up). The notes rest on verits99's file alone, and the print must supply every ornament sign.

## Not verified

- Any note, bar count, half or ornament sign against the print itself (Bach-Gesellschaft, or the 1731 print for the Partitas); only files against files.
- The licence on MuseScore's own page (403 from this machine).
- Which version of the text the typesetter followed; the movement words are the typesetter's.

## Imported into the game (D1540, 5 Dec 2026): PROVISIONAL UNTIL ORNAMENT CHECK

All 6 movements are in the developer view's MORE tab only (never in play; nothing drawn in the game). Notes: MuseScore score 759376 by verits99 (https://musescore.com/user/13172/scores/759376), CC0 (PDMX record). Written-out ornaments are notes and sound; no notes added. The Mutopia ornament signs are **not yet lined up** on these pieces. Repeats and upbeats flagged below need review before any release.

| id | movement | metre | disagreeing bars (second source) | flags |
|---|---|---|---|---|
| bwv813-1 | Allemande | 3/4, 4/4 | {'half': 1, 'bars': [8]}, {'half': 2, 'bars': [18]} | upbeat flagged but not found in the first measure; metres in the file: 3/4, 4/4 |
| bwv813-2 | Courante | 3/4 | {'half': 1, 'bars': []}, {'half': 2, 'bars': []} | - |
| bwv813-3 | Sarabande | 2/2, 3/4 | {'half': 1, 'bars': []}, {'half': 2, 'bars': []} | metres in the file: 2/2, 3/4 |
| bwv813-4 | Air | 2/2 | {'half': 1, 'bars': [4]}, {'half': 2, 'bars': []} | - |
| bwv813-5 | Menuet | 2/2, 3/8 | {'half': 1, 'bars': [6]}, {'half': 2, 'bars': [24]} | metres in the file: 2/2, 3/8 |
| bwv813-6 | Gigue | 3/8 | {'half': 1, 'bars': [32]}, {'half': 2, 'bars': [84]} | - |

## The Allemande's upbeat (28 Dec 2026, D2097)
The Allemande opens on its upbeat, which the file does not mark as one; it is now bar 0, and every bar after it has the print's number (each was one too high). The voice table's bar numbers moved with it. No note changed.
