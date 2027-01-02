# Source: Bach, Partita No. 6 in E minor, BWV 830 (sources pass, D1148)

Fetched 30 November 2026 from PDMX, "PDMX: A Large-Scale Public Domain MusicXML Dataset for Symbolic Music Processing" (Zenodo, 2025-06-01, DOI 10.5281/zenodo.15571083; the dataset CC BY 4.0), by `tools/suites/pdmx_fetch.py`. Cut into movements, halves and bars by `tools/suites/sources_pass.py`; the result is `manifest.json` next to this file (a manifest, **not game data**: nothing here is loaded by the game).

## Files kept

| file | role | licence | what it is |
|---|---|---|---|
| `pdmx/795281.mxl` | notes (D1148 (1)) | cc-zero (PDMX record; license_conflict=False) | BWV 830: Partita VI (A = 415 Hz) by verits99 (user 13172), updated 2019-12-03 |
| `pdmx-signs/6311536.mxl` | signs (whole suite) | cc-zero (PDMX record; license_conflict=True) | Bach - 6 Partitas - VI - BWV830 by markpearse (user 788211), updated 2020-08-26 |

MuseScore's own pages answered 403 to this machine, so the licence was **not re-read live**; the record is the dataset's (`license`, `license_conflict`). verits99's file: score page https://musescore.com/user/13172/scores/795281.

The same user's twin "BWV 830: Partita VI (A = 415 Hz) - harpsichord sound" (score 1188161) was compared with the main file: 684 of 684 measures hold identical notes (684 measures in the twin); it is not kept.

## The file's measures and the print's bars

(Halves found by comparing the file's measures with each other, as for BWV 816 (D1085); **not read from the print by eye**. A half is listed by its bars once through; bar 0 is an upbeat. The same lists, with the file's measure numbers (from 0), are in `manifest.json`.)

| movement | the file's measures (from 0) | written | once through (print bars) | halves, first time through | metre in file | layers (staff:voice, share of notes) |
|---|---|---|---|---|---|---|
| Toccata | 0-107 | 108 | 108 | none written out | 2/2 | 1:1 52%, 1:2 11%, 2:5 37% |
| Allemanda | 108-148 | 41 | 20 + upbeat | 8 (bars 0-8) + 12 (bars 9-20) | 4/4 | 1:1 59%, 2:5 41% |
| Corrente | 149-381 | 233 | 116 + upbeat | 54 (bars 0-54) + 62 (bars 55-116) | 3/8 | 1:1 72%, 2:5 28% |
| Air | 382-442 | 61 | 32 + upbeat | 12 (bars 0-12) + 16 (bars 13-28) [partly found: 4 bars sit in no written-out repeat] | 2/2 | 1:1 45%, 2:5 55% |
| Sarabande | 443-515 | 73 | 36 + upbeat | 12 (bars 0-12) + 24 (bars 13-36) | 3/4 | 1:1 46%, 1:2 20%, 2:5 21%, 2:6 12% |
| Tempo di Gavotta | 516-579 | 64 | 32 | 12 (bars 1-12) + 20 (bars 13-32) | 4/4 | 1:1 53%, 2:5 47% |
| Gigue | 580-683 | 104 | 52 | 24 (bars 1-24) + 28 (bars 25-52) | 8/4 | 1:1 43%, 1:2 20%, 2:5 37% |

## Second sources and signs

| movement | second source | role | notes agreeing | signs once through | small notes | bars differing | bars not matched |
|---|---|---|---|---|---|---|---|
| Toccata | markpearse-6311536 | signs (MuseScore file; D1148 (2)) | 96.1% (2532 of 2636 notes; 109 bars in the source) | 22 | 4 | 18, 34, 40, 45, 50, 65, 81, 90 ... (+1) | 2, 93, 98, 108 |
| Allemanda | markpearse-6311536 | signs (MuseScore file; D1148 (2)) | 97.0% (613 of 632 notes; 21 bars in the source) | 9 | 1 | 1, 2, 3, 5, 8, 9, 12, 15 | 8 |
| Corrente | markpearse-6311536 | signs (MuseScore file; D1148 (2)) | 99.1% (1157 of 1168 notes; 118 bars in the source) | 1 | 0 | 27, 30, 39, 43, 54, 90, 92, 97 ... (+1) | 54 |
| Air | markpearse-6311536 | signs (MuseScore file; D1148 (2)) | 97.0% (422 of 435 notes; 35 bars in the source) | 1 | 1 | 12, 24 | 27 |
| Sarabande | markpearse-6311536 | signs (MuseScore file; D1148 (2)) | 83.1% (676 of 813 notes; 38 bars in the source) | 25 | 11 | 5, 6, 7, 12, 17, 18, 19, 20 ... (+2) | 12, 26, 29 |
| Tempo di Gavotta | markpearse-6311536 | signs (MuseScore file; D1148 (2)) | 7.3% (14.0% ignoring octave: 0 bars an octave off, a reader or source offset, not verified which) (44 of 606 notes; 35 bars in the source) | 1 | 1 | 1, 3, 4, 10, 11, 14, 19, 26 ... (+1) | 1, 4, 10, 11, 14, 19 ... (+2) |
| Gigue | markpearse-6311536 | signs (MuseScore file; D1148 (2)) | 94.3% (1134 of 1203 notes; 52 bars in the source) | 12 | 0 | 13, 21, 23, 24, 30, 31, 33, 38 ... (+7) | 1, 25 |

("bars differing": print bars where the two files disagree and no sign explains it; "bars not matched": a bar of the second source that found no bar in verits99's, listed after the print bar it follows.)

## Not verified

- (2 Jan 2027: the notes, bar counts, halves and ornament signs HAVE since been read against the Bach-Gesellschaft print, Band 3, pp. 116-136: `signs/print/edits.tsv`, D2159. Not compared: the manuscripts, or a modern critical edition.)
- The licence on MuseScore's own page (403 from this machine).
- Which version of the text the typesetter followed; the movement words are the typesetter's.

## Imported into the game (D1540, 5 Dec 2026): read against the print 2 Jan 2027 (D2159)

All 7 movements are in the developer view's MORE tab only (never in play; nothing drawn in the game). Notes: MuseScore score 795281 by verits99 (https://musescore.com/user/13172/scores/795281), CC0 (PDMX record). Written-out ornaments are notes and sound; no notes added. The Mutopia ornament signs are **not yet lined up** on these pieces. Repeats and upbeats flagged below need review before any release.

| id | movement | metre | disagreeing bars (second source) | flags |
|---|---|---|---|---|
| bwv830-1 | Toccata | 2/2 | - | no repeat found: the file's measures once as written (free movement (no halves expected)) |
| bwv830-2 | Allemanda | 4/4 | {'half': 1, 'bars': [8]}, {'half': 2, 'bars': [20]} | - |
| bwv830-3 | Corrente | 3/8 | {'half': 1, 'bars': [54]}, {'half': 2, 'bars': [116]} | - |
| bwv830-4 | Air | 2/2 | {'half': 1, 'bars': [12]}, {'half': 2, 'bars': [28]} | repeats only partly found: partly found: 4 bars sit in no written-out repeat |
| bwv830-5 | Sarabande | 3/4 | {'half': 1, 'bars': [12]}, {'half': 2, 'bars': [36]} | - |
| bwv830-6 | Tempo di Gavotta | 4/4 | {'half': 1, 'bars': []}, {'half': 2, 'bars': []} | - |
| bwv830-7 | Gigue | 8/4 | {'half': 1, 'bars': []}, {'half': 2, 'bars': [26, 29, 30, 39]} | - |

**Read against the print 2 Jan 2027 (D2159):** `signs/print/edits.tsv` lists every difference between the file and the print (226 rows); the game plays the print. The passage above on ornament signs "not yet lined up" is history. Small uncertain readings:
- Gigue bar 26: a faint cup over the note;
- Gigue bar 46, left hand: the A at beat 7 kept natural, the print has no sign;
- Gigue bar 51: the D's tie, kept from the file, not seen in the print;
- Sarabande bar 17's sign and bar 23's slide;
- Corrente bar 87: a faint mark over the G, not read as a sign;
- Allemanda bar 4: the print's short trill stands over the last E, the file's mordent on beat 3 (print followed);
- Allemanda bar 17: the file's turn at beat 1 has no sign in the print, so it is plain notes;
- the hooked signs are read as trills from above or below, from their shape;
- the signs rest on this one edition; the first print of 1730 and the 1731 collection were not compared.

**First endings:** the Air's second half and the Tempo di Gavotta's first half each keep a first ending of their own (`SUITE_FIRST_ENDINGS`).
