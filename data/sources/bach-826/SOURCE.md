# Source: Bach, Partita No. 2 in C minor, BWV 826 (sources pass, D1148)

Fetched 30 November 2026 from PDMX, "PDMX: A Large-Scale Public Domain MusicXML Dataset for Symbolic Music Processing" (Zenodo, 2025-06-01, DOI 10.5281/zenodo.15571083; the dataset CC BY 4.0), by `tools/suites/pdmx_fetch.py`. Cut into movements, halves and bars by `tools/suites/sources_pass.py`; the result is `manifest.json` next to this file (a manifest, **not game data**: nothing here is loaded by the game).

## Files kept

| file | role | licence | what it is |
|---|---|---|---|
| `pdmx/787496.mxl` | notes (D1148 (1)) | cc-zero (PDMX record; license_conflict=False) | BWV 826: Partita II (A = 415 Hz) by verits99 (user 13172), updated 2019-12-03 |
| `mutopia/21hub.ly, 22hub.ly` | signs | Public Domain | Bach-Gesellschaft; Mutopia Mutopia-2006/08/21-602, last updated 2006/Aug/21 |
| `pdmx-signs/6296123.mxl` | signs (whole suite) | cc-zero (PDMX record; license_conflict=True) | Bach - 6 Partitas - 2 by markpearse (user 788211), updated 2020-08-20 |

MuseScore's own pages answered 403 to this machine, so the licence was **not re-read live**; the record is the dataset's (`license`, `license_conflict`). verits99's file: score page https://musescore.com/user/13172/scores/787496.

The same user's twin "BWV 826: Partita II (A = 415 Hz) - Harpsichord sound" (score 1188126) was compared with the main file: 560 of 560 measures hold identical notes (560 measures in the twin); it is not kept.

## The file's measures and the print's bars

(Halves found by comparing the file's measures with each other, as for BWV 816 (D1085); **not read from the print by eye**. A half is listed by its bars once through; bar 0 is an upbeat. The same lists, with the file's measure numbers (from 0), are in `manifest.json`.)

| movement | the file's measures (from 0) | written | once through (print bars) | halves, first time through | metre in file | layers (staff:voice, share of notes) |
|---|---|---|---|---|---|---|
| Sinfonia | 0-90 | 91 | 91 | none written out | 4/4, 3/4 | 1:1 62%, 2:5 38% |
| Allemande | 91-155 | 65 | 32 + upbeat | 16 (bars 0-16) + 16 (bars 17-32) | 2/2 | 1:1 54%, 2:5 46% |
| Courante | 156-205 | 50 | 24 + upbeat | 12 (bars 0-12) + 12 (bars 13-24) | 3/2 | 1:1 52%, 1:2 20%, 2:5 27% |
| Sarabande | 206-254 | 49 | 24 | 8 (bars 1-8) + 16 (bars 9-24) | 3/4 | 1:1 57%, 2:5 43% |
| Rondeaux | 255-367 | 113 | 112 | none written out | 3/8 | 1:1 57%, 2:5 43% |
| Capriccio | 368-559 | 192 | 96 | 48 (bars 1-48) + 48 (bars 49-96) | 2/4 | 1:1 39%, 1:2 24%, 2:5 37% |

## Second sources and signs

| movement | second source | role | notes agreeing | signs once through | small notes | bars differing | bars not matched |
|---|---|---|---|---|---|---|---|
| Sinfonia | mutopia-602 | signs | 97.7% (1888 of 1933 notes; 91 bars in the source) | 4 | 0 | 1, 5, 21, 25, 28, 41, 52, 59 ... (+4) | - |
| Sinfonia | markpearse-6296123 | signs (MuseScore file; D1148 (2)) | 98.0% (1894 of 1933 notes; 91 bars in the source) | 6 | 0 | 1, 3, 41, 52, 59, 62, 75, 84 | - |
| Allemande | mutopia-602 | signs | 98.2% (833 of 848 notes; 33 bars in the source) | 5 | 0 | 3, 5, 7, 11, 16, 19, 20, 26 | - |
| Allemande | markpearse-6296123 | signs (MuseScore file; D1148 (2)) | 98.2% (832 of 847 notes; 34 bars in the source) | 5 | 0 | 4, 5, 6, 7, 16, 26 | 16 |
| Courante | markpearse-6296123 | signs (MuseScore file; D1148 (2)) | 95.6% (501 of 524 notes; 26 bars in the source) | 12 | 0 | 2, 5, 7, 8, 9, 12, 24 | 12 |
| Sarabande | markpearse-6296123 | signs (MuseScore file; D1148 (2)) | 98.4% (423 of 430 notes; 24 bars in the source) | 1 | 0 | 3, 9, 10, 11, 12, 19 | - |
| Rondeaux | markpearse-6296123 | signs (MuseScore file; D1148 (2)) | 99.4% (776 of 781 notes; 112 bars in the source) | 1 | 1 | 33, 81, 86, 88 | - |
| Capriccio | markpearse-6296123 | signs (MuseScore file; D1148 (2)) | 99.7% (1186 of 1189 notes; 96 bars in the source) | 1 | 0 | 6, 18, 46, 65 | - |

("bars differing": print bars where the two files disagree and no sign explains it; "bars not matched": a bar of the second source that found no bar in verits99's, listed after the print bar it follows.)

## Not verified

- (2 Jan 2027: the notes, bar counts, halves and ornament signs HAVE since been read against the Bach-Gesellschaft print, Band 3, pp. 56-69: `signs/print/edits.tsv`, D2147. Not compared: the manuscripts, or a modern critical edition.)
- The licence on MuseScore's own page (403 from this machine).
- Which version of the text the typesetter followed; the movement words are the typesetter's.

## Imported into the game (D1540, 5 Dec 2026): read against the print 2 Jan 2027 (D2147)

All 6 movements are in the developer view's MORE tab only (never in play; nothing drawn in the game). Notes: MuseScore score 787496 by verits99 (https://musescore.com/user/13172/scores/787496), CC0 (PDMX record). Written-out ornaments are notes and sound; no notes added. The Mutopia ornament signs are **not yet lined up** on these pieces. Repeats and upbeats flagged below need review before any release.

| id | movement | metre | disagreeing bars (second source) | flags |
|---|---|---|---|---|
| bwv826-1 | Sinfonia | 3/4, 4/4 | - | no repeat found: the file's measures once as written (free movement (no halves expected)); metres in the file: 3/4, 4/4 |
| bwv826-2 | Allemande | 2/2 | {'half': 1, 'bars': [16]}, {'half': 2, 'bars': [32]} | - |
| bwv826-3 | Courante | 3/2 | {'half': 1, 'bars': [12]}, {'half': 2, 'bars': [24]} | - |
| bwv826-4 | Sarabande | 3/4 | {'half': 1, 'bars': []}, {'half': 2, 'bars': []} | - |
| bwv826-5 | Rondeaux | 3/8 | - | no repeat found: the file's measures once as written (free movement (no halves expected)) |
| bwv826-6 | Capriccio | 2/4 | {'half': 1, 'bars': []}, {'half': 2, 'bars': []} | no repeat found: the file's measures once as written (free movement; written-out repeats found, check) |

**Read against the print 2 Jan 2027 (D2147):** `signs/print/edits.tsv` lists every difference between the file and the print (81 rows); the game plays the print. The passage above on ornament signs "not yet lined up" is history. Small uncertain readings:
- Sinfonia bar 19: a smudged sign, read as a short trill;
- Allemande bar 10: the file writes an ornament out on the second F sharp; no sign seen in the print, so the note is plain;
- Allemande bar 32: the last chord is held only to where the repeat's upbeat enters;
- the signs rest on this one edition; the first print of 1727 and the 1731 collection were not compared.

**First endings:** none. The two playings of every repeated half agree but for the upbeat.
