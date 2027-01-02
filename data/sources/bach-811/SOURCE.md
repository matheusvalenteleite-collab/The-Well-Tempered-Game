# Source: Bach, English Suite No. 6 in D minor, BWV 811 (sources pass, D1148)

Fetched 30 November 2026 from PDMX, "PDMX: A Large-Scale Public Domain MusicXML Dataset for Symbolic Music Processing" (Zenodo, 2025-06-01, DOI 10.5281/zenodo.15571083; the dataset CC BY 4.0), by `tools/suites/pdmx_fetch.py`. Cut into movements, halves and bars by `tools/suites/sources_pass.py`; the result is `manifest.json` next to this file (a manifest, **not game data**: nothing here is loaded by the game).

## Files kept

| file | role | licence | what it is |
|---|---|---|---|
| `pdmx/779796.mxl` | notes (D1148 (1)) | cc-zero (PDMX record; license_conflict=False) | BWV 811: English Suite VI (A = 415 Hz) by verits99 (user 13172), updated 2019-12-03 |

MuseScore's own pages answered 403 to this machine, so the licence was **not re-read live**; the record is the dataset's (`license`, `license_conflict`). verits99's file: score page https://musescore.com/user/13172/scores/779796.

The same user's twin "BWV 811: English Suite VI (A = 415 Hz) - Harpsichord sound" (score 1184921) was compared with the main file: 666 of 666 measures hold identical notes (666 measures in the twin); it is not kept.

## The file's measures and the print's bars

(Halves found by comparing the file's measures with each other, as for BWV 816 (D1085); **not read from the print by eye**. A half is listed by its bars once through; bar 0 is an upbeat. The same lists, with the file's measure numbers (from 0), are in `manifest.json`.)

| movement | the file's measures (from 0) | written | once through (print bars) | halves, first time through | metre in file | layers (staff:voice, share of notes) |
|---|---|---|---|---|---|---|
| Prelude | 0-194 | 195 | 195 | none written out | 9/8 | 1:1 61%, 2:5 39% |
| Allemande | 195-243 | 49 | 24 + upbeat | 12 (bars 0-12) + 12 (bars 13-24) | 4/4, 3/2 | 1:1 46%, 1:2 10%, 2:5 35%, 2:6 9% |
| Courante | 244-309 | 66 | 32 + upbeat | 16 (bars 0-16) + 16 (bars 17-32) | 3/2 | 1:1 61%, 2:5 39% |
| Sarabande | 310-358 | 49 | 24 | 8 (bars 1-8) + 16 (bars 9-24) | 6/4, 3/2 | 1:1 50%, 1:2 16%, 2:5 14%, 2:6 20% |
| Double | 359-406 | 48 | 24 | 8 (bars 1-8) + 16 (bars 9-24) | 3/2 | 1:1 46%, 1:2 18%, 2:5 22%, 2:6 14% |
| Gavotte I | 407-471 | 65 | 32 + upbeat | 8 (bars 0-8) + 24 (bars 9-32) | 2/2, 2/4 | 1:1 42%, 1:2 21%, 2:5 37% |
| Gavotte II | 472-520 | 49 | 25 | 8 (bars 1-8) + 16 (bars 9-24) | 2/4, 2/2, 2/4 | 1:1 53%, 2:5 47% |
| Gavotte I da capo | 521-553 | 33 | 33 | none written out | 2/4, 2/2 | 1:1 42%, 1:2 21%, 2:5 36% |
| Gigue | 554-665 | 112 | 56 | 24 (bars 1-24) + 32 (bars 25-56) | 12/16 | 1:1 43%, 1:2 14%, 2:5 43% |

**Da capo written out in the file:** Gavotte I da capo is a copy of Gavotte I (100.0% of its notes agree in bar, place and pitch).

## Second sources and signs

No second source was found for the notes of this suite (Mutopia has none of its movements; no sign-bearing MuseScore file turned up). The notes rest on verits99's file alone, and the print must supply every ornament sign.

## Not verified

- (29 Dec 2026: the notes, bar counts, halves and ornament signs HAVE since been read against the Bach-Gesellschaft print, Band 13.2, pp. 68-86: `signs/print/edits.tsv`, D2123. Not compared: the manuscripts, or a modern critical edition.)
- The licence on MuseScore's own page (403 from this machine).
- Which version of the text the typesetter followed; the movement words are the typesetter's.

## Imported into the game (D1540, 5 Dec 2026): read against the print 29 Dec 2026 (D2123)

All 8 movements are in the developer view's MORE tab only (never in play; nothing drawn in the game). Notes: MuseScore score 779796 by verits99 (https://musescore.com/user/13172/scores/779796), CC0 (PDMX record). Written-out ornaments are notes and sound; no notes added. The Mutopia ornament signs are **not yet lined up** on these pieces. Repeats and upbeats flagged below need review before any release.

| id | movement | metre | disagreeing bars (second source) | flags |
|---|---|---|---|---|
| bwv811-1 | Prelude | 9/8 | - | no repeat found: the file's measures once as written (free movement (no halves expected)) |
| bwv811-2 | Allemande | 3/2, 4/4 | {'half': 1, 'bars': [12]}, {'half': 2, 'bars': [24]} | metres in the file: 3/2, 4/4 |
| bwv811-3 | Courante | 3/2 | {'half': 1, 'bars': [16]}, {'half': 2, 'bars': [32]} | - |
| bwv811-4 | Sarabande | 3/2, 6/4 | {'half': 1, 'bars': []}, {'half': 2, 'bars': []} | metres in the file: 3/2, 6/4 |
| bwv811-5 | Double | 3/2 | {'half': 1, 'bars': [8]}, {'half': 2, 'bars': [24]} | - |
| bwv811-6 | Gavotte I | 2/2, 2/4 | {'half': 1, 'bars': [8]}, {'half': 2, 'bars': [32]} | metres in the file: 2/2, 2/4 |
| bwv811-7 | Gavotte II | 2/2, 2/4 | {'half': 1, 'bars': [8]}, {'half': 2, 'bars': [24]} | metres in the file: 2/2, 2/4 |
| bwv811-8 | Gigue | 12/16 | {'half': 1, 'bars': []}, {'half': 2, 'bars': []} | - |

**Corrected 28 Dec 2026 (D2095):** Gavotte II (bwv811-7) is an upbeat and 24 bars. The table of movements above still counts from one measure too early for it (the first pass took the upbeat for bar 1); the game follows the corrected count, checked by test/d2095-suite-ends.test.ts.

**Read against the print 29 Dec 2026 (D2123):** `signs/print/edits.tsv` lists every difference between the file and the print (309 rows); the game plays the print. The passage above on ornament signs "not yet lined up" is the state before that. The Gigue needed most: the file leaves out inner notes in bars 12, 24 and 37, puts the long trill of bar 30 on the wrong note, writes whole trills a step too high, and lacks the F sharp of the last chord (the suite ends in D major). Left as it is, or not certain:
- Gigue bar 44, left hand: B flat, as printed; the print's natural there is a bracketed suggestion of its editors;
- Allemande bar 18, left hand, F sharp 3: read so, the print is not quite clear;
- the signs rest on this one print: no second source for them was found.

**First endings (D2123):** the Double's two halves, Gavotte I's first half, Gavotte II's two halves; each compared with the print (the Double ends in minor the first time, in major the second).

**Joined 29 Dec 2026 (D2123):** Gavotte I, Gavotte II and Gavotte I again are one piece in the game (bwv811-6, 88 bars and an upbeat); bwv811-7 is only a building step.
