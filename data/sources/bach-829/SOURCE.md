# Source: Bach, Partita No. 5 in G major, BWV 829 (sources pass, D1148)

Fetched 30 November 2026 from PDMX, "PDMX: A Large-Scale Public Domain MusicXML Dataset for Symbolic Music Processing" (Zenodo, 2025-06-01, DOI 10.5281/zenodo.15571083; the dataset CC BY 4.0), by `tools/suites/pdmx_fetch.py`. Cut into movements, halves and bars by `tools/suites/sources_pass.py`; the result is `manifest.json` next to this file (a manifest, **not game data**: nothing here is loaded by the game).

## Files kept

| file | role | licence | what it is |
|---|---|---|---|
| `pdmx/792431.mxl` | notes (D1148 (1)) | cc-zero (PDMX record; license_conflict=False) | BWV 829: Partita V (A = 415 hz) by verits99 (user 13172), updated 2019-12-03 |
| `mutopia/51hub.ly, 52hub.ly, 53hub.ly, 54hub.ly, 55hub.ly, 56hub.ly, 57hub.ly` | signs | Public Domain | Bach-Gesellschaft; Mutopia Mutopia-2006/08/21-421, last updated 2006/Aug/21 |
| `pdmx-signs/6311957.mxl` | signs (whole suite) | cc-zero (PDMX record; license_conflict=True) | Bach, Johann Sebastian, Partita 5 In G Major, BWV 829 by pental (user 4887176), updated 2020-11-13 |

MuseScore's own pages answered 403 to this machine, so the licence was **not re-read live**; the record is the dataset's (`license`, `license_conflict`). verits99's file: score page https://musescore.com/user/13172/scores/792431.

The same user's twin "BWV 829: Partita V (A = 415 hz) - Harpsichord sound" (score 1188151) was compared with the main file: 693 of 693 measures hold identical notes (693 measures in the twin); it is not kept.

## The file's measures and the print's bars

(Halves found by comparing the file's measures with each other, as for BWV 816 (D1085); **not read from the print by eye**. A half is listed by its bars once through; bar 0 is an upbeat. The same lists, with the file's measure numbers (from 0), are in `manifest.json`.)

| movement | the file's measures (from 0) | written | once through (print bars) | halves, first time through | metre in file | layers (staff:voice, share of notes) |
|---|---|---|---|---|---|---|
| Praeambulum | 0-94 | 95 | 95 | none written out | 3/4 | 1:1 59%, 2:5 41% |
| Allemande | 95-151 | 57 | 28 + upbeat | 12 (bars 0-12) + 16 (bars 13-28) | 4/4 | 1:1 57%, 2:5 43% |
| Corrente | 152-281 | 130 | 97 + upbeat | 32 (bars 0-93) [partly found: 65 bars sit in no written-out repeat] | 3/8 | 1:1 54%, 2:5 46% |
| Sarabande | 282-362 | 81 | 40 + upbeat | 16 (bars 0-16) + 24 (bars 17-40) | 3/4 | 1:1 45%, 1:2 27%, 2:5 28% |
| Tempo di Minuetto | 363-466 | 104 | 52 | 12 (bars 1-12) + 40 (bars 13-52) | 3/4 | 1:1 44%, 1:5 46%, 2:5 10% |
| Passepied | 467-563 | 97 | 48 + upbeat | 16 (bars 0-16) + 32 (bars 17-48) | 3/8 | 1:1 48%, 1:2 15%, 2:5 37% |
| Gigue | 564-692 | 129 | 64 + upbeat | 32 (bars 0-32) + 32 (bars 33-64) | 6/8 | 1:1 39%, 1:2 21%, 2:5 39% |

## Second sources and signs

| movement | second source | role | notes agreeing | signs once through | small notes | bars differing | bars not matched |
|---|---|---|---|---|---|---|---|
| Praeambulum | mutopia-421 | signs | 99.7% (1403 of 1407 notes; 95 bars in the source) | 0 | 0 | 9, 32, 39, 40, 61 | - |
| Praeambulum | pental-6311957 | signs (MuseScore file; D1148 (2)) | 99.4% (1398 of 1407 notes; 95 bars in the source) | 0 | 0 | 9, 10, 16, 32, 34, 35, 37, 39 ... (+1) | - |
| Allemande | mutopia-421 | signs | 96.0% (873 of 909 notes; 29 bars in the source) | 10 | 4 | 8, 13, 17, 18, 21, 24, 28 | - |
| Allemande | pental-6311957 | signs (MuseScore file; D1148 (2)) | 95.6% (875 of 915 notes; 31 bars in the source) | 11 | 4 | 8, 12, 17, 18, 24, 28 | 12, 28 |
| Corrente | mutopia-421 | signs | 98.6% (554 of 562 notes; 65 bars in the source) | 2 | 0 | 59, 91 | - |
| Corrente | pental-6311957 | signs (MuseScore file; D1148 (2)) | 97.9% (547 of 559 notes; 65 bars in the source) | 2 | 0 | 15, 22, 59, 65, 79, 83, 91 | - |
| Sarabande | mutopia-421 | signs | 91.5% (443 of 484 notes; 41 bars in the source) | 4 | 22 | 6, 9, 13, 15, 23, 26, 27, 29 ... (+2) | - |
| Sarabande | pental-6311957 | signs (MuseScore file; D1148 (2)) | 93.6% (453 of 484 notes; 42 bars in the source) | 4 | 20 | 7, 12, 15, 16, 17, 23, 26, 27 ... (+4) | 16 |
| Tempo di Minuetto | mutopia-421 | signs | 96.6% (396 of 410 notes; 52 bars in the source) | 1 | 0 | 15, 25, 48 | - |
| Tempo di Minuetto | pental-6311957 | signs (MuseScore file; D1148 (2)) | 97.3% (399 of 410 notes; 52 bars in the source) | 1 | 0 | 12, 48 | - |
| Passepied | mutopia-421 | signs | 99.5% (394 of 396 notes; 49 bars in the source) | 6 | 5 | 11 | - |
| Passepied | pental-6311957 | signs (MuseScore file; D1148 (2)) | 96.2% (384 of 399 notes; 50 bars in the source) | 6 | 4 | 2, 4, 11, 13, 14, 16, 22, 24 ... (+5) | 16 |
| Gigue | mutopia-421 | signs | 97.6% (1149 of 1177 notes; 65 bars in the source) | 22 | 0 | 13, 14, 16, 17, 24, 25, 49 | - |
| Gigue | pental-6311957 | signs (MuseScore file; D1148 (2)) | 97.2% (1147 of 1180 notes; 66 bars in the source) | 22 | 0 | 13, 17, 24, 25, 32, 44, 49, 58 ... (+1) | 32 |

("bars differing": print bars where the two files disagree and no sign explains it; "bars not matched": a bar of the second source that found no bar in verits99's, listed after the print bar it follows.)

## Not verified

- (2 Jan 2027: the notes, bar counts, halves and ornament signs HAVE since been read against the Bach-Gesellschaft print, Band 3, pp. 102-115: `signs/print/edits.tsv`, D2156. Not compared: the manuscripts, or a modern critical edition.)
- The licence on MuseScore's own page (403 from this machine).
- Which version of the text the typesetter followed; the movement words are the typesetter's.

## Imported into the game (D1540, 5 Dec 2026): read against the print 2 Jan 2027 (D2156)

All 7 movements are in the developer view's MORE tab only (never in play; nothing drawn in the game). Notes: MuseScore score 792431 by verits99 (https://musescore.com/user/13172/scores/792431), CC0 (PDMX record). Written-out ornaments are notes and sound; no notes added. The Mutopia ornament signs are **not yet lined up** on these pieces. Repeats and upbeats flagged below need review before any release.

| id | movement | metre | disagreeing bars (second source) | flags |
|---|---|---|---|---|
| bwv829-1 | Praeambulum | 3/4 | - | no repeat found: the file's measures once as written (free movement (no halves expected)) |
| bwv829-2 | Allemande | 4/4 | {'half': 1, 'bars': [12]}, {'half': 2, 'bars': [28]} | - |
| bwv829-3 | Corrente | 3/8 | {'half': 1, 'bars': [62, 63, 64, 65]} | repeats only partly found: partly found: 65 bars sit in no written-out repeat |
| bwv829-4 | Sarabande | 3/4 | {'half': 1, 'bars': [16]}, {'half': 2, 'bars': [40]} | - |
| bwv829-5 | Tempo di Minuetto | 3/4 | {'half': 1, 'bars': []}, {'half': 2, 'bars': []} | - |
| bwv829-6 | Passepied | 3/8 | {'half': 1, 'bars': [16]}, {'half': 2, 'bars': [48]} | - |
| bwv829-7 | Gigue | 6/8 | {'half': 1, 'bars': [32]}, {'half': 2, 'bars': [64]} | - |

**Read against the print 2 Jan 2027 (D2156):** `signs/print/edits.tsv` lists every difference between the file and the print (107 rows); the game plays the print. The passage above on ornament signs "not yet lined up" is history. Small uncertain readings:
- Sarabande bar 10: a slanting stroke between C sharp and E, not entered;
- Sarabande bar 31: the rhythm of the run after the dotted B;
- Allemande bar 1: the mordent's place;
- Allemande bar 27 and Corrente bar 35: three-wave signs are read as long trills; Corrente bar 23: a wave with a stroke, read as a mordent;
- Gigue: the hooked signs are read as trills that begin from above, from their shape;
- the signs rest on this one edition; the first print of 1730 and the 1731 collection were not compared.

**First endings:** none is needed. The two playings of each half agree but for the upbeats.
