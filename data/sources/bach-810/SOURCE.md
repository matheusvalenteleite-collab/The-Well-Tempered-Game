# Source: Bach, English Suite No. 5 in E minor, BWV 810 (sources pass, D1148)

Fetched 30 November 2026 from PDMX, "PDMX: A Large-Scale Public Domain MusicXML Dataset for Symbolic Music Processing" (Zenodo, 2025-06-01, DOI 10.5281/zenodo.15571083; the dataset CC BY 4.0), by `tools/suites/pdmx_fetch.py`. Cut into movements, halves and bars by `tools/suites/sources_pass.py`; the result is `manifest.json` next to this file (a manifest, **not game data**: nothing here is loaded by the game).

## Files kept

| file | role | licence | what it is |
|---|---|---|---|
| `pdmx/778371.mxl` | notes (D1148 (1)) | cc-zero (PDMX record; license_conflict=False) | BWV 810: English Suite V (A = 415 Hz) by verits99 (user 13172), updated 2019-12-03 |

MuseScore's own pages answered 403 to this machine, so the licence was **not re-read live**; the record is the dataset's (`license`, `license_conflict`). verits99's file: score page https://musescore.com/user/13172/scores/778371.

The same user's twin "BWV 810: English Suite V (A = 415 Hz) - Harpsichord sound" (score 1184916) was compared with the main file: 715 of 715 measures hold identical notes (715 measures in the twin); it is not kept.

## The file's measures and the print's bars

(Halves found by comparing the file's measures with each other, as for BWV 816 (D1085); **not read from the print by eye**. A half is listed by its bars once through; bar 0 is an upbeat. The same lists, with the file's measure numbers (from 0), are in `manifest.json`.)

| movement | the file's measures (from 0) | written | once through (print bars) | halves, first time through | metre in file | layers (staff:voice, share of notes) |
|---|---|---|---|---|---|---|
| Prelude | 0-155 | 156 | 156 | none written out | 6/8 | 1:1 43%, 1:2 18%, 2:5 39% |
| Allemande | 156-204 | 49 | 24 + upbeat | 12 (bars 0-12) + 12 (bars 13-24) | 4/4 | 1:1 58%, 2:5 42% |
| Courante | 205-262 | 58 | 28 + upbeat | 12 (bars 0-12) + 16 (bars 13-28) | 3/2 | 1:1 68%, 2:5 32% |
| Sarabande | 263-310 | 48 | 24 | 8 (bars 1-8) + 16 (bars 9-24) | 3/4 | 1:1 45%, 1:2 26%, 2:5 29% |
| Passepied I | 311-391 | 81 | 80 + upbeat | none written out [not found (the file may write each half once, or vary its repeats)] | 3/8, 2/8 | 1:1 56%, 2:5 44% |
| Passepied II | 392-440 | 49 | 25 | 8 (bars 1-8) + 16 (bars 9-24) | 1/8, 3/8, 2/8 | 1:1 45%, 1:2 29%, 2:5 26% |
| Passepied I da capo | 441-522 | 82 | 81 | none written out | 1/8, 3/8 | 1:1 56%, 2:5 44% |
| Gigue | 523-714 | 192 | 96 | 48 (bars 1-48) + 48 (bars 49-96) | 3/8 | 1:1 38%, 1:2 22%, 2:5 40% |

**Da capo written out in the file:** Passepied I da capo is a copy of Passepied I (100.0% of its notes agree in bar, place and pitch).

## Second sources and signs

No second source was found for the notes of this suite (Mutopia has none of its movements; no sign-bearing MuseScore file turned up). The notes rest on verits99's file alone, and the print must supply every ornament sign.

## Not verified

- (29 Dec 2026: the notes, bar counts, halves and ornament signs HAVE since been read against the Bach-Gesellschaft print, Band 13.2, pp. 53-67: `signs/print/edits.tsv`, D2120. Not compared: the manuscripts, or a modern critical edition.)
- The licence on MuseScore's own page (403 from this machine).
- Which version of the text the typesetter followed; the movement words are the typesetter's.

## Imported into the game (D1540, 5 Dec 2026): read against the print 29 Dec 2026 (D2120)

All 7 movements are in the developer view's MORE tab only (never in play; nothing drawn in the game). Notes: MuseScore score 778371 by verits99 (https://musescore.com/user/13172/scores/778371), CC0 (PDMX record). Written-out ornaments are notes and sound; no notes added. The Mutopia ornament signs are **not yet lined up** on these pieces. Repeats and upbeats flagged below need review before any release.

| id | movement | metre | disagreeing bars (second source) | flags |
|---|---|---|---|---|
| bwv810-1 | Prelude | 6/8 | - | no repeat found: the file's measures once as written (free movement (no halves expected)) |
| bwv810-2 | Allemande | 4/4 | {'half': 1, 'bars': [12]}, {'half': 2, 'bars': [24]} | - |
| bwv810-3 | Courante | 3/2 | {'half': 1, 'bars': [12]}, {'half': 2, 'bars': [28]} | - |
| bwv810-4 | Sarabande | 3/4 | {'half': 1, 'bars': []}, {'half': 2, 'bars': []} | - |
| bwv810-5 | Passepied I | 2/8, 3/8 | - | no repeat found: the file's measures once as written (not found (the file may write each half once, or vary its repeats)); metres in the file: 2/8, 3/8 |
| bwv810-6 | Passepied II | 1/8, 2/8, 3/8 | {'half': 1, 'bars': [8]}, {'half': 2, 'bars': [24]} | metres in the file: 1/8, 2/8, 3/8 |
| bwv810-7 | Gigue | 3/8 | {'half': 1, 'bars': []}, {'half': 2, 'bars': []} | - |

**Corrected 28 Dec 2026 (D2095):** Passepied II (bwv810-6) is an upbeat and 24 bars. The table of movements above still counts from one measure too early for it (the first pass took the upbeat for bar 1); the game follows the corrected count, checked by test/d2095-suite-ends.test.ts.

**Read against the print 29 Dec 2026 (D2120):** `signs/print/edits.tsv` lists every difference between the file and the print (108 rows); the game plays the print. The passage above on ornament signs "not yet lined up" is the state before that. Left as it is, or not certain:
- Sarabande bar 19, left hand, second half of the last beat but one: the game keeps the file's G sharp and A sharp; the print shows no sharps there, but the bar repeats bar 18 a step higher, and the inner voice has A sharp at the same place;
- two trills stand in brackets in the print, additions of the Bach-Gesellschaft's editors: Passepied I bar 31, Passepied II bar 15. The game plays them;
- the signs rest on this one print: no second source for them was found.

**Passepied I has no repeat signs in the print** (p. 64-65: a rondeau, its refrain written out each time), as the file has it. Passepied II repeats both halves.

**First ending (D2120):** Allemande bar 12 only. Every other half in the suite ends alike both times.

**Joined 29 Dec 2026 (D2120):** Passepied I, Passepied II and Passepied I again are one piece in the game (bwv810-5, 184 bars and an upbeat); bwv810-6 is only a building step.
