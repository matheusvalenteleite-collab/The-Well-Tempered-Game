# Source: Bach, English Suite No. 4 in F major, BWV 809 (sources pass, D1148)

Fetched 30 November 2026 from PDMX, "PDMX: A Large-Scale Public Domain MusicXML Dataset for Symbolic Music Processing" (Zenodo, 2025-06-01, DOI 10.5281/zenodo.15571083; the dataset CC BY 4.0), by `tools/suites/pdmx_fetch.py`. Cut into movements, halves and bars by `tools/suites/sources_pass.py`; the result is `manifest.json` next to this file (a manifest, **not game data**: nothing here is loaded by the game).

## Files kept

| file | role | licence | what it is |
|---|---|---|---|
| `pdmx/775341.mxl` | notes (D1148 (1)) | cc-zero (PDMX record; license_conflict=False) | BWV 809: English Suite IV (A = 415 Hz) by verits99 (user 13172), updated 2019-12-03 |

MuseScore's own pages answered 403 to this machine, so the licence was **not re-read live**; the record is the dataset's (`license`, `license_conflict`). verits99's file: score page https://musescore.com/user/13172/scores/775341.

The same user's twin "BWV 809: English Suite IV (A = 415 Hz) - Harpsichord sound" (score 1184911) was compared with the main file: 513 of 513 measures hold identical notes (513 measures in the twin); it is not kept.

## The file's measures and the print's bars

(Halves found by comparing the file's measures with each other, as for BWV 816 (D1085); **not read from the print by eye**. A half is listed by its bars once through; bar 0 is an upbeat. The same lists, with the file's measure numbers (from 0), are in `manifest.json`.)

| movement | the file's measures (from 0) | written | once through (print bars) | halves, first time through | metre in file | layers (staff:voice, share of notes) |
|---|---|---|---|---|---|---|
| Prelude | 0-107 | 108 | 108 | none written out | 4/4 | 1:1 47%, 1:2 11%, 2:5 42% |
| Allemande | 108-156 | 49 | 24 + upbeat | 12 (bars 0-12) + 12 (bars 13-24) | 4/4 | 1:1 49%, 1:2 12%, 2:5 39% |
| Courante | 157-198 | 42 | 20 + upbeat | 8 (bars 0-8) + 12 (bars 9-20) | 3/2 | 1:1 63%, 2:5 37% |
| Sarabande | 199-247 | 49 | 24 | 8 (bars 1-8) + 16 (bars 9-24) | 3/4 | 1:1 48%, 1:2 18%, 2:5 17%, 2:6 17% |
| Menuet I | 248-311 | 64 | 32 | 16 (bars 1-16) + 16 (bars 17-32) | 3/4 | 1:1 61%, 2:5 39% |
| Menuet II | 312-375 | 64 | 32 | 8 (bars 1-8) + 24 (bars 9-32) | 3/4 | 1:1 55%, 2:5 45% |
| Menuet I da capo | 376-407 | 32 | 32 | none written out | 3/4 | 1:1 62%, 2:5 38% |
| Gigue | 408-512 | 105 | 52 + upbeat | 24 (bars 0-24) + 28 (bars 25-52) | 12/8 | 1:1 56%, 2:5 44% |

**Da capo written out in the file:** Menuet I da capo is a copy of Menuet I (100.0% of its notes agree in bar, place and pitch).

## Second sources and signs

No second source was found for the notes of this suite (Mutopia has none of its movements; no sign-bearing MuseScore file turned up). The notes rest on verits99's file alone, and the print must supply every ornament sign.

(28 Dec 2026: it has. `signs/print/edits.tsv`, D2112.)

## Not verified

- Any note, bar count, half or ornament sign against the print itself (Bach-Gesellschaft, or the 1731 print for the Partitas); only files against files.
- (28 Dec 2026: the notes, bar counts, halves and ornament signs HAVE since been read against the Bach-Gesellschaft print, Band 13.2, pp. 41-52: `signs/print/edits.tsv`, D2112. Not compared: the manuscripts, or a modern critical edition.)
- The licence on MuseScore's own page (403 from this machine).
- Which version of the text the typesetter followed; the movement words are the typesetter's.

## Imported into the game (D1540, 5 Dec 2026); read against the print 28 Dec 2026 (D2112)

All 7 movements are in the developer view's MORE tab only (never in play; nothing drawn in the game). Notes: MuseScore score 775341 by verits99 (https://musescore.com/user/13172/scores/775341), CC0 (PDMX record). Written-out ornaments are notes and sound; no notes added. The Mutopia ornament signs are **not yet lined up** on these pieces. Repeats and upbeats flagged below need review before any release.

| id | movement | metre | disagreeing bars (second source) | flags |
|---|---|---|---|---|
| bwv809-1 | Prelude | 4/4 | - | no repeat found: the file's measures once as written (free movement (no halves expected)) |
| bwv809-2 | Allemande | 4/4 | {'half': 1, 'bars': [12]}, {'half': 2, 'bars': [24]} | - |
| bwv809-3 | Courante | 3/2 | {'half': 1, 'bars': [8]}, {'half': 2, 'bars': [20]} | - |
| bwv809-4 | Sarabande | 3/4 | {'half': 1, 'bars': []}, {'half': 2, 'bars': []} | - |
| bwv809-5 | Menuet I | 3/4 | {'half': 1, 'bars': [1, 16]}, {'half': 2, 'bars': [32]} | - |
| bwv809-6 | Menuet II | 3/4 | {'half': 1, 'bars': [8]}, {'half': 2, 'bars': [32]} | - |
| bwv809-7 | Gigue | 12/8 | {'half': 1, 'bars': [24]}, {'half': 2, 'bars': [52]} | - |

**Read against the print 28 Dec 2026 (D2112):** `signs/print/edits.tsv` lists every difference between the file and the print; the game plays the print. The passage above on ornament signs "not yet lined up" and the flags are the state before that. Left as the file has them: the Allemande's bar 16, left hand (the edition's own accidentals agree with the file); the Courante's bar 8, C3 (a half note in the file, a dotted half in the print).

**First endings (D2110):** the bars where the two playings differ are the first and second endings of the print (Menuet I bars 16 and 32, Menuet II bars 8 and 32). Menuet I's bar 1 is the first playing's; the print writes it again, ornamented, inside the first ending, and the game's repeat goes back to bar 1 as first written.

**Joined 28 Dec 2026 (D2112):** Menuet I, Menuet II and Menuet I again are one piece in the game (bwv809-5); bwv809-6 is only a building step. The return is Menuet I without its repeats.
