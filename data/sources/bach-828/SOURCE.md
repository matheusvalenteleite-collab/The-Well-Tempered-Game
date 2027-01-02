# Source: Bach, Partita No. 4 in D major, BWV 828 (sources pass, D1148)

Fetched 30 November 2026 from PDMX, "PDMX: A Large-Scale Public Domain MusicXML Dataset for Symbolic Music Processing" (Zenodo, 2025-06-01, DOI 10.5281/zenodo.15571083; the dataset CC BY 4.0), by `tools/suites/pdmx_fetch.py`. Cut into movements, halves and bars by `tools/suites/sources_pass.py`; the result is `manifest.json` next to this file (a manifest, **not game data**: nothing here is loaded by the game).

## Files kept

| file | role | licence | what it is |
|---|---|---|---|
| `pdmx/790836.mxl` | notes (D1148 (1)) | cc-zero (PDMX record; license_conflict=False) | BWV 828: Partita IV (A = 415 Hz) by verits99 (user 13172), updated 2019-12-03 |
| `(not stored: CC BY-SA) bwv828.ly` | check only (CC BY-SA, never shipped) | Creative Commons Attribution-ShareAlike 4.0 | First edition by J. S. Bach - 'In Verlegung des Autoris'; Mutopia Mutopia-2016/04/20-2114, last updated 2016/Apr/20 |

MuseScore's own pages answered 403 to this machine, so the licence was **not re-read live**; the record is the dataset's (`license`, `license_conflict`). verits99's file: score page https://musescore.com/user/13172/scores/790836.

The same user's twin "BWV 828: Partita IV (A = 415 Hz) - Harpsichord sound" (score 1188146) was compared with the main file: 754 of 754 measures hold identical notes (754 measures in the twin); it is not kept.

## The file's measures and the print's bars

(Halves found by comparing the file's measures with each other, as for BWV 816 (D1085); **not read from the print by eye**. A half is listed by its bars once through; bar 0 is an upbeat. The same lists, with the file's measure numbers (from 0), are in `manifest.json`.)

| movement | the file's measures (from 0) | written | once through (print bars) | halves, first time through | metre in file | layers (staff:voice, share of notes) |
|---|---|---|---|---|---|---|
| Ouverture | 0-127 | 128 | 110 | 18 (bars 1-18) | 2/2, 9/8 | 1:1 51%, 1:2 14%, 2:5 35% |
| Allemande | 128-240 | 113 | 56 + upbeat | 24 (bars 0-24) + 32 (bars 25-56) | 4/4 | 1:1 67%, 2:5 20%, 2:6 13% |
| Courante | 241-321 | 81 | 40 + upbeat | 16 (bars 0-16) + 24 (bars 17-40) | 3/2 | 1:1 62%, 2:5 38% |
| Aria | 322-427 | 106 | 52 + upbeat | 16 (bars 0-16) + 36 (bars 17-52) | 2/4 | 1:1 56%, 2:5 44% |
| Sarabande | 428-504 | 77 | 38 | 12 (bars 1-12) + 26 (bars 13-38) | 3/4 | 1:1 72%, 2:5 28% |
| Menuet | 505-561 | 57 | 28 | 8 (bars 1-8) + 20 (bars 9-28) | 3/4 | 1:1 55%, 2:5 31%, 2:6 14% |
| Gigue | 562-753 | 192 | 96 | 48 (bars 1-48) + 48 (bars 49-96) | 9/16 | 1:1 42%, 1:2 16%, 2:5 41% |

## Second sources and signs

| movement | second source | role | notes agreeing | signs once through | small notes | bars differing | bars not matched |
|---|---|---|---|---|---|---|---|
| Ouverture | mutopia-2114 | check only (CC BY-SA, never shipped) | 80.2% (2212 of 2757 notes) | 27 | 7 | see check/ | see check/ |
| Allemande | mutopia-2114 | check only (CC BY-SA, never shipped) | 84.9% (2281 of 2686 notes) | 7 | 0 | see check/ | see check/ |
| Courante | mutopia-2114 | check only (CC BY-SA, never shipped) | 67.7% (1161 of 1714 notes) | 27 | 12 | see check/ | see check/ |
| Aria | mutopia-2114 | check only (CC BY-SA, never shipped) | 98.2% (1114 of 1134 notes) | 7 | 0 | see check/ | see check/ |
| Sarabande | mutopia-2114 | check only (CC BY-SA, never shipped) | 99.3% (1482 of 1492 notes) | 4 | 1 | see check/ | see check/ |
| Menuet | mutopia-2114 | check only (CC BY-SA, never shipped) | 89.4% (599 of 670 notes) | 6 | 0 | see check/ | see check/ |
| Gigue | mutopia-2114 | check only (CC BY-SA, never shipped) | 98.7% (2343 of 2374 notes) | 0 | 0 | see check/ | see check/ |

("bars differing": print bars where the two files disagree and no sign explains it; "bars not matched": a bar of the second source that found no bar in verits99's, listed after the print bar it follows.)

**Share-alike material:** (not stored: CC BY-SA) bwv828.ly is CC BY-SA. Its files are not stored here; the lists derived from it are in `check/`, a private check, never shipped (D1148 (4)).

## Not verified

- (2 Jan 2027: the notes, bar counts, halves and ornament signs HAVE since been read against the Bach-Gesellschaft print, Band 3, pp. 82-101: `signs/print/edits.tsv`, D2153. Not compared: the manuscripts, or a modern critical edition.)
- The licence on MuseScore's own page (403 from this machine).
- Which version of the text the typesetter followed; the movement words are the typesetter's.

## Imported into the game (D1540, 5 Dec 2026): read against the print 2 Jan 2027 (D2153)

All 7 movements are in the developer view's MORE tab only (never in play; nothing drawn in the game). Notes: MuseScore score 790836 by verits99 (https://musescore.com/user/13172/scores/790836), CC0 (PDMX record). Written-out ornaments are notes and sound; no notes added. The Mutopia ornament signs are **not yet lined up** on these pieces. Repeats and upbeats flagged below need review before any release.

| id | movement | metre | disagreeing bars (second source) | flags |
|---|---|---|---|---|
| bwv828-1 | Ouverture | 2/2, 9/8 | {'half': 1, 'bars': [18]} | no repeat found: the file's measures once as written (free movement; written-out repeats found, check); metres in the file: 2/2, 9/8 |
| bwv828-2 | Allemande | 4/4 | {'half': 1, 'bars': [24]}, {'half': 2, 'bars': [56]} | - |
| bwv828-3 | Courante | 3/2 | {'half': 1, 'bars': [16]}, {'half': 2, 'bars': [40]} | - |
| bwv828-4 | Aria | 2/4 | {'half': 1, 'bars': [16]}, {'half': 2, 'bars': [52]} | - |
| bwv828-5 | Sarabande | 3/4 | {'half': 1, 'bars': []}, {'half': 2, 'bars': []} | - |
| bwv828-6 | Menuet | 3/4 | {'half': 1, 'bars': []}, {'half': 2, 'bars': []} | - |
| bwv828-7 | Gigue | 9/16 | {'half': 1, 'bars': []}, {'half': 2, 'bars': [67, 68, 81]} | - |

**Read against the print 2 Jan 2027 (D2153):** `signs/print/edits.tsv` lists every difference between the file and the print (179 rows); the game plays the print. The file has 110 bars of the Ouverture where the print has 112: bars 34 and 35 are missing from it and were restored from the print. The passage above on ornament signs "not yet lined up" is history. Small uncertain readings:
- Courante bar 30, beat 5: the C sharp;
- Sarabande bar 15: which note the sign belongs to;
- Ouverture bar 74, left hand: G natural in the print, G sharp in the file;
- Ouverture bars 24 and 103, and the Allemande's bar 28: three-wave signs are read as long trills;
- Ouverture bars 6-8: the placing of the signs;
- the signs rest on this one edition; the first print of 1728 and the 1731 collection were not compared.

**First endings:** none is needed. The two playings of each half agree but for the upbeats and the Gigue's bars 67, 68 and 81, where the print decides.
