# Source: Bach, Partita No. 1 in B-flat major, BWV 825 (sources pass, D1148)

Fetched 30 November 2026 from PDMX, "PDMX: A Large-Scale Public Domain MusicXML Dataset for Symbolic Music Processing" (Zenodo, 2025-06-01, DOI 10.5281/zenodo.15571083; the dataset CC BY 4.0), by `tools/suites/pdmx_fetch.py`. Cut into movements, halves and bars by `tools/suites/sources_pass.py`; the result is `manifest.json` next to this file (a manifest, **not game data**: nothing here is loaded by the game).

**Notes source (D1148 (1)): Mutopia piece 474, public domain**, with verits99's file as the check. The Mutopia `.ly` files are in `mutopia/`.

## Files kept

| file | role | licence | what it is |
|---|---|---|---|
| `pdmx/785016.mxl` | notes (D1148 (1)) | cc-zero (PDMX record; license_conflict=False) | BWV 825: Partita I (A = 415 Hz) by verits99 (user 13172), updated 2019-12-03; MuseScore's own public-domain flag is false for this file, while PDMX's licence field says cc-zero (the oddity D1148 (1) names for Partita 1) |
| `mutopia/11hub.ly, 12hub.ly, 13hub.ly, 14hub.ly, 15hub.ly, 16hub.ly` | notes + signs | Public Domain | Bach-Gesellschaft; Mutopia Mutopia-2006/08/21-474, last updated 2006/Aug/21 |
| `pdmx-signs/5576792.mxl` | signs (Praeludium) | cc-zero (PDMX record; license_conflict=False) | Bach - Partita I: Praeludium by tonic64 (user 22249306), updated 2019-06-05; MuseScore's own public-domain flag is false for this file, while PDMX's licence field says cc-zero |
| `pdmx-signs/5576793.mxl` | signs (Allemande) | cc-zero (PDMX record; license_conflict=False) | Bach - Partita I: Allemande by tonic64 (user 22249306), updated 2019-06-05; MuseScore's own public-domain flag is false for this file, while PDMX's licence field says cc-zero |
| `pdmx-signs/5576794.mxl` | signs (Corrente) | cc-zero (PDMX record; license_conflict=False) | Bach - Partita I: Corrente by tonic64 (user 22249306), updated 2019-06-05; MuseScore's own public-domain flag is false for this file, while PDMX's licence field says cc-zero |
| `pdmx-signs/5576795.mxl` | signs (Sarabande) | cc-zero (PDMX record; license_conflict=False) | Bach - Partita I: Sarabande by tonic64 (user 22249306), updated 2019-06-06; MuseScore's own public-domain flag is false for this file, while PDMX's licence field says cc-zero |
| `pdmx-signs/5576796.mxl` | signs (Menuet I, Menuet II, Menuet I da capo) | cc-zero (PDMX record; license_conflict=False) | Bach - Partita I: Menuets 1-2 by tonic64 (user 22249306), updated 2019-06-05; MuseScore's own public-domain flag is false for this file, while PDMX's licence field says cc-zero |
| `pdmx-signs/5576797.mxl` | signs (Giga) | cc-zero (PDMX record; license_conflict=False) | Bach - Partita I: Gigue by tonic64 (user 22249306), updated 2019-07-02; MuseScore's own public-domain flag is false for this file, while PDMX's licence field says cc-zero |
| `pdmx-signs/6288669.mxl` | signs (whole suite) | cc-zero (PDMX record; license_conflict=True) | 6 Partitas - 1 by markpearse (user 788211), updated 2020-08-10 |

MuseScore's own pages answered 403 to this machine, so the licence was **not re-read live**; the record is the dataset's (`license`, `license_conflict`). verits99's file: score page https://musescore.com/user/13172/scores/785016.

The same user's twin "BWV 825: Partita I (A = 415 Hz) - harpsichord sound" (score 2532196) was compared with the main file: 548 of 548 measures hold identical notes (548 measures in the twin); it is not kept.

## The file's measures and the print's bars

(Halves found by comparing the file's measures with each other, as for BWV 816 (D1085); **not read from the print by eye**. A half is listed by its bars once through; bar 0 is an upbeat. The same lists, with the file's measure numbers (from 0), are in `manifest.json`.)

| movement | the file's measures (from 0) | written | once through (print bars) | halves, first time through | metre in file | layers (staff:voice, share of notes) |
|---|---|---|---|---|---|---|
| Praeludium | 0-20 | 21 | 21 | none written out | 4/4 | 1:1 47%, 1:2 20%, 2:5 33% |
| Allemande | 21-97 | 77 | 38 + upbeat | 18 (bars 0-18) + 20 (bars 19-38) | 4/4 | 1:1 66%, 2:5 34% |
| Corrente | 98-247 | 150 | 60 + upbeat | 60 (two halves of 28 and 32 bars, each written out twice in the file; settled against the print, D2144) | 3/4 | 1:1 59%, 2:5 41% |
| Sarabande | 248-304 | 57 | 28 | 12 (bars 1-12) + 16 (bars 13-28) | 3/4 | 1:1 74%, 2:5 26% |
| Menuet I | 305-380 | 76 | 38 | 16 (bars 1-16) + 22 (bars 17-38) | 3/4 | 1:1 67%, 2:5 33% |
| Menuet II | 381-412 | 32 | 16 | 8 (bars 1-8) + 8 (bars 9-16) | 3/4, 3/4 | 1:1 32%, 1:2 23%, 2:5 26%, 2:6 20% |
| Menuet I da capo | 413-451 | 39 | 38 | none written out | 3/4 | 1:1 66%, 2:5 34% |
| Giga | 452-547 | 96 | 48 | 16 (bars 1-16) + 32 (bars 17-48) | 4/4 | 1:1 31%, 1:5 60%, 2:5 9% |

**Da capo written out in the file:** Menuet I da capo is a copy of Menuet I (100.0% of its notes agree in bar, place and pitch).

## Second sources and signs

| movement | second source | role | notes agreeing | signs once through | small notes | bars differing | bars not matched |
|---|---|---|---|---|---|---|---|
| Praeludium | mutopia-474 | notes + signs | 94.9% (591 of 623 notes; 21 bars in the source) | 18 | 0 | 8, 10, 11, 14, 15, 16 | - |
| Praeludium | tonic64-p1 | signs (MuseScore file; D1148 (2)) | 94.9% (594 of 626 notes; 21 bars in the source) | 21 | 1 | 14, 15 | - |
| Praeludium | markpearse-6288669 | signs (MuseScore file; D1148 (2)) | 94.7% (592 of 625 notes; 21 bars in the source) | 21 | 0 | 8, 14, 15, 16 | - |
| Allemande | mutopia-474 | notes + signs | 98.5% (846 of 859 notes; 39 bars in the source) | 9 | 0 | 5, 7, 21, 35 | - |
| Allemande | tonic64-p1 | signs (MuseScore file; D1148 (2)) | 98.7% (848 of 859 notes; 40 bars in the source) | 10 | 0 | 18, 25 | 18 |
| Allemande | markpearse-6288669 | signs (MuseScore file; D1148 (2)) | 98.5% (846 of 859 notes; 40 bars in the source) | 10 | 0 | 18, 23, 34 | 18 |
| Corrente | mutopia-474 | notes + signs | 83.8% (698 of 833 notes; 61 bars in the source) | 11 | 0 | 1, 2, 3, 4, 6, 8, 10, 11 ... (+29) | - |
| Corrente | tonic64-p1 | signs (MuseScore file; D1148 (2)) | 94.7% (793 of 837 notes; 62 bars in the source) | 17 | 2 | 16, 28, 59, 67, 68, 71, 76, 84 | 28 |
| Corrente | markpearse-6288669 | signs (MuseScore file; D1148 (2)) | 84.4% (703 of 833 notes; 62 bars in the source) | 13 | 0 | 1, 2, 3, 4, 6, 8, 10, 11 ... (+27) | 28 |
| Sarabande | mutopia-474 | notes + signs | 93.4% (480 of 514 notes; 28 bars in the source) | 15 | 0 | 5, 7, 13, 14, 15, 20, 22, 23 | - |
| Sarabande | tonic64-p1 | signs (MuseScore file; D1148 (2)) | 78.3% (477 of 609 notes; 28 bars in the source) | 16 | 13 | 5, 7, 13, 14, 23 | 23 |
| Sarabande | markpearse-6288669 | signs (MuseScore file; D1148 (2)) | 92.2% (472 of 512 notes; 28 bars in the source) | 15 | 0 | 5, 7, 12, 13, 14, 15, 20, 22 ... (+1) | - |
| Menuet I | mutopia-474 | notes + signs | 100.0% (697 of 697 notes; 76 bars in the source) | 0 | 0 | - | - |
| Menuet I | tonic64-p1 | signs (MuseScore file; D1148 (2)) | 99.7% (364 of 365 notes; 40 bars in the source) | 0 | 0 | 38 | - |
| Menuet I | markpearse-6288669 | signs (MuseScore file; D1148 (2)) | 100.0% (365 of 365 notes; 40 bars in the source) | 0 | 0 | - | - |
| Menuet II | mutopia-474 | notes + signs | 99.2% (125 of 126 notes; 16 bars in the source) | 0 | 2 | 13, 14 | - |
| Menuet II | tonic64-p1 | signs (MuseScore file; D1148 (2)) | 94.7% (126 of 133 notes; 16 bars in the source) | 4 | 9 | 13 | - |
| Menuet II | markpearse-6288669 | signs (MuseScore file; D1148 (2)) | 99.2% (125 of 126 notes; 16 bars in the source) | 0 | 2 | 13, 14 | - |
| Menuet I da capo | mutopia-474 | notes + signs | - (0 of 0 notes; 0 bars in the source) | 0 | 0 | - | - |
| Menuet I da capo | tonic64-p1 | signs (MuseScore file; D1148 (2)) | - (0 of 0 notes; 0 bars in the source) | 0 | 0 | - | - |
| Menuet I da capo | markpearse-6288669 | signs (MuseScore file; D1148 (2)) | - (0 of 0 notes; 0 bars in the source) | 0 | 0 | - | - |
| Giga | mutopia-474 | notes + signs | 59.9% (194 of 324 notes; 48 bars in the source) | 2 | 0 | 2, 3, 6, 8, 9, 10, 11, 12 ... (+34) | 3, 6 |
| Giga | tonic64-p1 | signs (MuseScore file; D1148 (2)) | 98.4% (557 of 566 notes; 48 bars in the source) | 2 | 0 | 4, 6 | - |
| Giga | markpearse-6288669 | signs (MuseScore file; D1148 (2)) | 98.4% (557 of 566 notes; 48 bars in the source) | 2 | 0 | 4, 6 | - |

("bars differing": print bars where the two files disagree and no sign explains it; "bars not matched": a bar of the second source that found no bar in verits99's, listed after the print bar it follows.)

## Not verified

- (2 Jan 2027: the notes, bar counts, halves and ornament signs HAVE since been read against the Bach-Gesellschaft print, Band 3, pp. 46-55: `signs/print/edits.tsv`, D2144. Not compared: the manuscripts, or a modern critical edition.)
- The licence on MuseScore's own page (403 from this machine).
- Which version of the text the typesetter followed; the movement words are the typesetter's.

## Imported into the game (D1540, 5 Dec 2026): read against the print 2 Jan 2027 (D2144)

All 7 movements are in the developer view's MORE tab only (never in play; nothing drawn in the game). Notes: MuseScore score 785016 by verits99 (https://musescore.com/user/13172/scores/785016), CC0 (PDMX record). Written-out ornaments are notes and sound; no notes added. The Mutopia ornament signs are **not yet lined up** on these pieces. Repeats and upbeats flagged below need review before any release.

| id | movement | metre | disagreeing bars (second source) | flags |
|---|---|---|---|---|
| bwv825-1 | Praeludium | 4/4 | - | no repeat found: the file's measures once as written (free movement (no halves expected)) |
| bwv825-2 | Allemande | 4/4 | {'half': 1, 'bars': [1, 2, 3, 6, 13, 14, 18]}, {'half': 2, 'bars': [38]} | - |
| bwv825-4 | Sarabande | 3/4 | {'half': 1, 'bars': []}, {'half': 2, 'bars': []} | - |
| bwv825-5 | Menuet I | 3/4 | {'half': 1, 'bars': [16]}, {'half': 2, 'bars': [38]} | - |
| bwv825-6 | Menuet II | 3/4 | {'half': 1, 'bars': []}, {'half': 2, 'bars': []} | - |
| bwv825-7 | Giga | 4/4 | {'half': 1, 'bars': [5]}, {'half': 2, 'bars': []} | - |

**Read against the print 2 Jan 2027 (D2144):** `signs/print/edits.tsv` lists every difference between the file and the print (96 rows); the game plays the print. The passage above on ornament signs "not yet lined up" is history. Small uncertain readings:
- Corrente left hand, bars 47, 49 and 55-58, and Sarabande left hand, bars 15, 16, 20 and 23, with the runs of bars 15, 16 and 20: looked at, not compared note by note;
- Corrente bars 13-15 and 50-52: dotted figures against triplets, entered on the file's triplet grid; bar 59 likewise;
- Allemande bar 1 and a few others: the file's two playings differ; the second agrees with the print;
- the signs rest on this one edition; the 1731 print was not compared.

**First endings (D2144):** both halves of Menuet I, compared with the print.

**Joined 2 Jan 2027 (D2144):** Menuet I, Menuet II and Menuet I again are one piece in the game (bwv825-5); bwv825-6 is only a building step. The da capo is the print's.
