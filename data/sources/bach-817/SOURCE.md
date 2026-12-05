# Source: Bach, French Suite No. 6 in E major, BWV 817 (sources pass, D1148)

Fetched 30 November 2026 from PDMX, "PDMX: A Large-Scale Public Domain MusicXML Dataset for Symbolic Music Processing" (Zenodo, 2025-06-01, DOI 10.5281/zenodo.15571083; the dataset CC BY 4.0), by `tools/suites/pdmx_fetch.py`. Cut into movements, halves and bars by `tools/suites/sources_pass.py`; the result is `manifest.json` next to this file (a manifest, **not game data**: nothing here is loaded by the game).

## Files kept

| file | role | licence | what it is |
|---|---|---|---|
| `pdmx/765086.mxl` | notes (D1148 (1)) | cc-zero (PDMX record; license_conflict=False) | BWV 817: French Suite VI (A = 415 Hz) by verits99 (user 13172), updated 2019-12-03 |
| `(not stored: CC BY-SA) bach-french-suite-6-allemande.ly, bach-french-suite-6-bourree.ly, bach-french-suite-6-courante.ly, bach-french-suite-6-gavotte.ly, bach-french-suite-6-gigue.ly, bach-french-suite-6-menuet.ly, bach-french-suite-6-polonaise.ly, bach-french-suite-6-sarabande.ly` | check only (CC BY-SA, never shipped) | Creative Commons Attribution-ShareAlike 4.0 | Bach-Gesellschaft, 1863; Mutopia Mutopia-2014/04/27-1935, last updated 2014/Apr/27 |

MuseScore's own pages answered 403 to this machine, so the licence was **not re-read live**; the record is the dataset's (`license`, `license_conflict`). verits99's file: score page https://musescore.com/user/13172/scores/765086.

The same user's twin "BWV 817: French Suite VI (A = 415 Hz) - Harpsichord sound" (score 1185501) was compared with the main file: 491 of 491 measures hold identical notes (491 measures in the twin); it is not kept.

## The file's measures and the print's bars

(Halves found by comparing the file's measures with each other, as for BWV 816 (D1085); **not read from the print by eye**. A half is listed by its bars once through; bar 0 is an upbeat. The same lists, with the file's measure numbers (from 0), are in `manifest.json`.)

| movement | the file's measures (from 0) | written | once through (print bars) | halves, first time through | metre in file | layers (staff:voice, share of notes) |
|---|---|---|---|---|---|---|
| Allemande | 0-56 | 57 | 28 + upbeat | 12 (bars 0-12) + 16 (bars 13-28) | 4/4 | 1:1 59%, 2:5 41% |
| Courante | 57-122 | 66 | 32 + upbeat | 16 (bars 0-16) + 16 (bars 17-32) | 3/4 | 1:1 66%, 2:5 34% |
| Sarabande | 123-170 | 48 | 24 | 8 (bars 1-8) + 16 (bars 9-24) | 3/4 | 1:1 42%, 1:2 15%, 2:5 29%, 2:6 14% |
| Gavotte | 171-211 | 41 | 20 + upbeat | 8 (bars 0-8) + 12 (bars 9-20) | 4/4 | 1:1 39%, 1:2 25%, 2:5 36% |
| Polonaise | 212-260 | 49 | 24 | 8 (bars 1-8) + 16 (bars 9-24) | 3/4 | 1:1 53%, 2:5 47% |
| Menuet | 261-308 | 48 | 24 | 8 (bars 1-8) + 16 (bars 9-24) | 3/4 | 1:1 58%, 1:2 12%, 2:5 30% |
| Bourree | 309-393 | 85 | 42 + upbeat | 12 (bars 0-12) + 30 (bars 13-42) | 4/4 | 1:1 53%, 2:5 47% |
| Gigue | 394-490 | 97 | 48 + upbeat | 24 (bars 0-24) + 24 (bars 25-48) | 6/8 | 1:1 63%, 2:5 37% |

## Second sources and signs

| movement | second source | role | notes agreeing | signs once through | small notes | bars differing | bars not matched |
|---|---|---|---|---|---|---|---|
| Allemande | mutopia-1935 | check only (CC BY-SA, never shipped) | 98.8% (1310 of 1326 notes) | 3 | 0 | see check/ | see check/ |
| Courante | mutopia-1935 | check only (CC BY-SA, never shipped) | 98.8% (958 of 970 notes) | 1 | 0 | see check/ | see check/ |
| Sarabande | mutopia-1935 | check only (CC BY-SA, never shipped) | 93.8% (544 of 580 notes) | 9 | 0 | see check/ | see check/ |
| Gavotte | mutopia-1935 | check only (CC BY-SA, never shipped) | 98.8% (498 of 504 notes) | 0 | 0 | see check/ | see check/ |
| Polonaise | mutopia-1935 | check only (CC BY-SA, never shipped) | 99.6% (568 of 570 notes) | 4 | 1 | see check/ | see check/ |
| Menuet | mutopia-1935 | check only (CC BY-SA, never shipped) | 98.5% (386 of 392 notes) | 1 | 0 | see check/ | see check/ |
| Bourree | mutopia-1935 | check only (CC BY-SA, never shipped) | 100.0% (1084 of 1084 notes) | 0 | 0 | see check/ | see check/ |
| Gigue | mutopia-1935 | check only (CC BY-SA, never shipped) | 99.5% (1322 of 1328 notes) | 2 | 0 | see check/ | see check/ |

("bars differing": print bars where the two files disagree and no sign explains it; "bars not matched": a bar of the second source that found no bar in verits99's, listed after the print bar it follows.)

**Share-alike material:** (not stored: CC BY-SA) bach-french-suite-6-allemande.ly, bach-french-suite-6-bourree.ly, bach-french-suite-6-courante.ly, bach-french-suite-6-gavotte.ly, bach-french-suite-6-gigue.ly, bach-french-suite-6-menuet.ly, bach-french-suite-6-polonaise.ly, bach-french-suite-6-sarabande.ly is CC BY-SA. Its files are not stored here; the lists derived from it are in `check/`, a private check, never shipped (D1148 (4)).

## Not verified

- Any note, bar count, half or ornament sign against the print itself (Bach-Gesellschaft, or the 1731 print for the Partitas); only files against files.
- The licence on MuseScore's own page (403 from this machine).
- Which version of the text the typesetter followed; the movement words are the typesetter's.

## Imported into the game (D1540, 5 Dec 2026): PROVISIONAL UNTIL ORNAMENT CHECK

All 8 movements are in the developer view's MORE tab only (never in play; nothing drawn in the game). Notes: MuseScore score 765086 by verits99 (https://musescore.com/user/13172/scores/765086), CC0 (PDMX record). Written-out ornaments are notes and sound; no notes added. The Mutopia ornament signs are **not yet lined up** on these pieces. Repeats and upbeats flagged below need review before any release.

| id | movement | metre | disagreeing bars (second source) | flags |
|---|---|---|---|---|
| bwv817-1 | Allemande | 4/4 | {'half': 1, 'bars': [12]}, {'half': 2, 'bars': [28]} | upbeat flagged but not found in the first measure |
| bwv817-2 | Courante | 3/4 | {'half': 1, 'bars': [16]}, {'half': 2, 'bars': [32]} | - |
| bwv817-3 | Sarabande | 3/4 | {'half': 1, 'bars': []}, {'half': 2, 'bars': []} | - |
| bwv817-4 | Gavotte | 4/4 | {'half': 1, 'bars': [8]}, {'half': 2, 'bars': [20]} | - |
| bwv817-5 | Polonaise | 3/4 | {'half': 1, 'bars': []}, {'half': 2, 'bars': []} | - |
| bwv817-6 | Menuet | 3/4 | {'half': 1, 'bars': []}, {'half': 2, 'bars': []} | - |
| bwv817-7 | Bourrée | 4/4 | {'half': 1, 'bars': [12]}, {'half': 2, 'bars': [42]} | - |
| bwv817-8 | Gigue | 6/8 | {'half': 1, 'bars': [24]}, {'half': 2, 'bars': [48]} | - |
