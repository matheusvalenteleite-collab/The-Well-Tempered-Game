# Source: Bach, Partita No. 3 in A minor, BWV 827 (sources pass, D1148)

Fetched 30 November 2026 from PDMX, "PDMX: A Large-Scale Public Domain MusicXML Dataset for Symbolic Music Processing" (Zenodo, 2025-06-01, DOI 10.5281/zenodo.15571083; the dataset CC BY 4.0), by `tools/suites/pdmx_fetch.py`. Cut into movements, halves and bars by `tools/suites/sources_pass.py`; the result is `manifest.json` next to this file (a manifest, **not game data**: nothing here is loaded by the game).

## Files kept

| file | role | licence | what it is |
|---|---|---|---|
| `pdmx/789831.mxl` | notes (D1148 (1)) | cc-zero (PDMX record; license_conflict=False) | BWV 827: Partita III (A = 415 Hz) by verits99 (user 13172), updated 2019-12-03 |
| `pdmx-signs/5581664.mxl` | signs (Fantasia) | cc-zero (PDMX record; license_conflict=False) | J.S. Bach Partita No.3  1. Fantasia, BWV 827 by pental (user 4887176), updated 2021-04-15 |
| `pdmx-signs/5583855.mxl` | signs (Allemande) | cc-zero (PDMX record; license_conflict=False) | J.S. Bach Partita No.3   2. Allemande by pental (user 4887176), updated 2021-04-15 |
| `pdmx-signs/5584492.mxl` | signs (Corrente) | cc-zero (PDMX record; license_conflict=False) | J.S. Bach Partita No.3   3. Courante by pental (user 4887176), updated 2021-04-15 |
| `pdmx-signs/5585386.mxl` | signs (Sarabande) | cc-zero (PDMX record; license_conflict=False) | J.S. Bach Partita No.3   4. Sarabande by pental (user 4887176), updated 2021-04-15 |
| `pdmx-signs/5586577.mxl` | signs (Burlesca) | cc-zero (PDMX record; license_conflict=False) | J.S. Bach Partita No.3   5. Burlesca by pental (user 4887176), updated 2021-04-15 |
| `pdmx-signs/5586917.mxl` | signs (Scherzo) | cc-zero (PDMX record; license_conflict=False) | J.S. Bach Partita No.3   6. Scherzo by pental (user 4887176), updated 2021-04-15 |
| `pdmx-signs/5592036.mxl` | signs (Gigue) | cc-zero (PDMX record; license_conflict=False) | J.S. Bach Partita No.3   7. Gigue by pental (user 4887176), updated 2021-04-15 |
| `pdmx-signs/6302392.mxl` | signs (whole suite) | cc-zero (PDMX record; license_conflict=True) | Bach, Johann Sebastian, Partita 3 in A minor BWV 827 by pental (user 4887176), updated 2021-04-30 |

MuseScore's own pages answered 403 to this machine, so the licence was **not re-read live**; the record is the dataset's (`license`, `license_conflict`). verits99's file: score page https://musescore.com/user/13172/scores/789831.

The same user's twin "BWV 827: Partita III (A = 415 Hz) - Harpsichord sound" (score 1188141) was compared with the main file: 570 of 570 measures hold identical notes (570 measures in the twin); it is not kept.

## The file's measures and the print's bars

(Halves found by comparing the file's measures with each other, as for BWV 816 (D1085); **not read from the print by eye**. A half is listed by its bars once through; bar 0 is an upbeat. The same lists, with the file's measure numbers (from 0), are in `manifest.json`.)

| movement | the file's measures (from 0) | written | once through (print bars) | halves, first time through | metre in file | layers (staff:voice, share of notes) |
|---|---|---|---|---|---|---|
| Fantasia | 0-119 | 120 | 120 | none written out | 3/8 | 1:1 57%, 2:5 43% |
| Allemande | 120-152 | 33 | 17 | 8 (bars 1-8) + 8 (bars 9-16) | 4/4 | 1:1 47%, 1:2 20%, 2:5 22%, 2:6 10% |
| Corrente | 153-266 | 114 | 56 + upbeat | 20 (bars 0-20) + 36 (bars 21-56) | 3/4 | 1:1 56%, 2:5 44% |
| Sarabande | 267-323 | 57 | 29 | 12 (bars 1-12) + 16 (bars 13-28) | 3/4 | 1:1 46%, 1:2 17%, 2:5 37% |
| Burlesca | 324-403 | 80 | 40 | 16 (bars 1-16) + 24 (bars 17-40) | 3/4 | 1:1 53%, 1:2 12%, 2:5 36% |
| Scherzo | 404-468 | 65 | 32 + upbeat | 12 (bars 0-12) + 20 (bars 13-32) | 2/4 | 1:1 60%, 2:5 40% |
| Gigue | 469-569 | 101 | 50 + upbeat | 24 (bars 0-24) + 26 (bars 25-50) | 12/8 | 1:1 35%, 1:2 19%, 2:2 9%, 2:5 37% |

## Second sources and signs

| movement | second source | role | notes agreeing | signs once through | small notes | bars differing | bars not matched |
|---|---|---|---|---|---|---|---|
| Fantasia | pental-seven-files | signs (MuseScore file; D1148 (2)) | 98.3% (1044 of 1062 notes; 120 bars in the source) | 5 | 0 | 11, 31, 44, 47, 55, 70, 85, 101 ... (+1) | - |
| Fantasia | pental-whole-6302392 | signs (MuseScore file; D1148 (2)) | 97.8% (1045 of 1069 notes; 121 bars in the source) | 6 | 0 | 11, 31, 47, 55, 70, 85, 101, 102 | 120 |
| Allemande | pental-seven-files | signs (MuseScore file; D1148 (2)) | 93.2% (544 of 584 notes; 18 bars in the source) | 14 | 0 | 1, 4, 11, 12, 14, 15 | 1 |
| Allemande | pental-whole-6302392 | signs (MuseScore file; D1148 (2)) | 92.6% (537 of 580 notes; 18 bars in the source) | 15 | 0 | 1, 2, 4, 11, 12, 13, 14, 15 ... (+1) | 1, 17 |
| Corrente | pental-seven-files | signs (MuseScore file; D1148 (2)) | 98.1% (907 of 925 notes; 58 bars in the source) | 8 | 0 | 10, 12, 16, 20, 23, 28, 34, 44 | 20 |
| Corrente | pental-whole-6302392 | signs (MuseScore file; D1148 (2)) | 97.9% (905 of 924 notes; 58 bars in the source) | 9 | 0 | 10, 12, 16, 20, 23, 34, 44 | 20, 56 |
| Sarabande | pental-seven-files | signs (MuseScore file; D1148 (2)) | 91.3% (515 of 564 notes; 30 bars in the source) | 18 | 0 | 1, 5, 10, 16, 20, 21, 24 | 1 |
| Sarabande | pental-whole-6302392 | signs (MuseScore file; D1148 (2)) | 91.8% (516 of 562 notes; 29 bars in the source) | 18 | 0 | 1, 5, 16, 21, 24 | 1 |
| Burlesca | pental-seven-files | signs (MuseScore file; D1148 (2)) | 96.9% (587 of 606 notes; 41 bars in the source) | 11 | 0 | 10, 12, 21, 26, 28 | - |
| Burlesca | pental-whole-6302392 | signs (MuseScore file; D1148 (2)) | 97.2% (588 of 605 notes; 41 bars in the source) | 11 | 0 | 12, 26, 28 | - |
| Scherzo | pental-seven-files | signs (MuseScore file; D1148 (2)) | 96.1% (367 of 382 notes; 34 bars in the source) | 4 | 0 | 2, 4, 14, 28 | 11 |
| Scherzo | pental-whole-6302392 | signs (MuseScore file; D1148 (2)) | 96.6% (369 of 382 notes; 34 bars in the source) | 3 | 0 | 2, 4, 14, 32 | 11 |
| Gigue | pental-seven-files | signs (MuseScore file; D1148 (2)) | 97.8% (975 of 997 notes; 52 bars in the source) | 2 | 0 | 3, 6, 8, 12, 13, 14, 15, 18 ... (+6) | 24 |
| Gigue | pental-whole-6302392 | signs (MuseScore file; D1148 (2)) | 98.1% (977 of 996 notes; 52 bars in the source) | 2 | 0 | 3, 6, 8, 12, 13, 14, 15, 18 ... (+3) | 24 |

("bars differing": print bars where the two files disagree and no sign explains it; "bars not matched": a bar of the second source that found no bar in verits99's, listed after the print bar it follows.)

## Not verified

- (2 Jan 2027: the notes, bar counts, halves and ornament signs HAVE since been read against the Bach-Gesellschaft print, Band 3, pp. 70-81: `signs/print/edits.tsv`, D2150. Not compared: the manuscripts, or a modern critical edition.)
- The licence on MuseScore's own page (403 from this machine).
- Which version of the text the typesetter followed; the movement words are the typesetter's.

## Imported into the game (D1540, 5 Dec 2026): read against the print 2 Jan 2027 (D2150)

All 7 movements are in the developer view's MORE tab only (never in play; nothing drawn in the game). Notes: MuseScore score 789831 by verits99 (https://musescore.com/user/13172/scores/789831), CC0 (PDMX record). Written-out ornaments are notes and sound; no notes added. The Mutopia ornament signs are **not yet lined up** on these pieces. Repeats and upbeats flagged below need review before any release.

| id | movement | metre | disagreeing bars (second source) | flags |
|---|---|---|---|---|
| bwv827-1 | Fantasia | 3/8 | - | no repeat found: the file's measures once as written (free movement (no halves expected)) |
| bwv827-2 | Allemande | 4/4 | {'half': 1, 'bars': [8]}, {'half': 2, 'bars': [16]} | - |
| bwv827-3 | Corrente | 3/4 | {'half': 1, 'bars': [20]}, {'half': 2, 'bars': [56]} | - |
| bwv827-4 | Sarabande | 3/4 | {'half': 1, 'bars': [12]}, {'half': 2, 'bars': [22, 28]} | - |
| bwv827-5 | Burlesca | 3/4 | {'half': 1, 'bars': [16]}, {'half': 2, 'bars': [17]} | - |
| bwv827-6 | Scherzo | 2/4 | {'half': 1, 'bars': [12]}, {'half': 2, 'bars': [32]} | - |
| bwv827-7 | Gigue | 12/8 | {'half': 1, 'bars': [24]}, {'half': 2, 'bars': [50]} | - |

**Corrected 28 Dec 2026 (D2095):** Allemande (bwv827-2) is an upbeat and 16 bars; Sarabande (bwv827-4) is an upbeat and 28 bars. The table of movements above still counts from one measure too early for them (the first pass took the upbeat for bar 1); the game follows the corrected count, checked by test/d2095-suite-ends.test.ts.

**Read against the print 2 Jan 2027 (D2150):** `signs/print/edits.tsv` lists every difference between the file and the print (122 rows); the game plays the print. The passage above on ornament signs "not yet lined up" is history. Small uncertain readings:
- Corrente bar 52, beat 3: the D is natural in the file, and no sharp is seen in the print;
- Corrente bar 17: the three-wave signs are read as long trills;
- Allemande bar 6: a hook stands before the mordent, read as a short appoggiatura;
- the signs rest on this one edition; the first print of 1727, the 1731 collection and the early version in Anna Magdalena's book of 1725 were not compared.

**First endings:** the Burlesca's first half has one (the file's measure 340), now played. The two playings of the other halves agree but for the upbeat, the Sarabande's bar 23 and the Burlesca's bar 17, where the print decides.
