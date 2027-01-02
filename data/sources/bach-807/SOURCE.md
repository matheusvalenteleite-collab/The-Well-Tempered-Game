# Source: Bach, English Suite No. 2 in A minor, BWV 807 (sources pass, D1148)

Fetched 30 November 2026 from PDMX, "PDMX: A Large-Scale Public Domain MusicXML Dataset for Symbolic Music Processing" (Zenodo, 2025-06-01, DOI 10.5281/zenodo.15571083; the dataset CC BY 4.0), by `tools/suites/pdmx_fetch.py`. Cut into movements, halves and bars by `tools/suites/sources_pass.py`; the result is `manifest.json` next to this file (a manifest, **not game data**: nothing here is loaded by the game).

## Files kept

| file | role | licence | what it is |
|---|---|---|---|
| `pdmx/770546.mxl` | notes (D1148 (1)) | cc-zero (PDMX record; license_conflict=False) | BWV 807: English Suite II (A = 415 Hz) by verits99 (user 13172), updated 2019-12-03 |
| `mutopia/bach-english-suite-2-bourree-1.ly` | signs | Public Domain | Bach-Gesellschaft; Mutopia Mutopia-2008/06/17-82, last updated 2008/Jun/17 |
| `mutopia/bach-english-suite-2-bourree-2.ly` | signs | Public Domain | Bach-Gesellschaft; Mutopia Mutopia-2008/06/17-83, last updated 2008/Jun/17 |
| `mutopia/bach-english-suite-2-prelude.ly` (the name misleads: it is the Gigue) | signs | Public Domain | Bach-Gesellschaft; Mutopia Mutopia-2008/06/17-84, last updated 2008/Jun/17 |
| `pdmx-signs/5671038.mxl` | signs (Prelude) | cc-zero (PDMX record; license_conflict=False) | J.S. Bach: English Suite No.2 In A Minor, BWV 807 - 1. Prelude by McDonaldTrump (user 29342556), updated 2022-04-26 |

MuseScore's own pages answered 403 to this machine, so the licence was **not re-read live**; the record is the dataset's (`license`, `license_conflict`). verits99's file: score page https://musescore.com/user/13172/scores/770546.

The same user's twin "BWV 807: English Suite II (A = 415 Hz) - Harpsichord sound" (score 1184651) was compared with the main file: 761 of 761 measures hold identical notes (761 measures in the twin); it is not kept.

## The file's measures and the print's bars

(Halves found by comparing the file's measures with each other, as for BWV 816 (D1085); **not read from the print by eye**. A half is listed by its bars once through; bar 0 is an upbeat. The same lists, with the file's measure numbers (from 0), are in `manifest.json`.)

| movement | the file's measures (from 0) | written | once through (print bars) | halves, first time through | metre in file | layers (staff:voice, share of notes) |
|---|---|---|---|---|---|---|
| Prelude | 0-163 | 164 | 164 | none written out | 3/4 | 1:1 60%, 2:5 40% |
| Allemande | 164-212 | 49 | 24 + upbeat | 12 (bars 0-12) + 12 (bars 13-24) | 4/4 | 1:1 48%, 1:2 11%, 2:5 41% |
| Courante | 213-262 | 50 | 24 + upbeat | 12 (bars 0-12) + 12 (bars 13-24) | 3/2 | 1:1 62%, 2:5 38% |
| Sarabande | 263-318 | 56 | 56 | none written out [not found (the file may write each half once, or vary its repeats)] | 3/4 | 1:1 52%, 1:2 17%, 2:5 22%, 2:6 10% |
| Bourree I | 319-431 | 113 | 56 + upbeat | 24 (bars 0-24) + 32 (bars 25-56) | 4/4, 3/4 | 1:1 59%, 2:5 41% |
| Bourree II | 432-480 | 49 | 25 | 8 (bars 1-8) + 16 (bars 9-24) | 1/4, 4/4, 3/4 | 1:1 46%, 1:2 9%, 2:5 27%, 2:6 18% |
| Bourree I da capo | 481-537 | 57 | 57 | none written out | 1/4, 4/4 | 1:1 59%, 2:5 41% |
| Gigue | 538-760 | 223 | 148 + upbeat | 34 (bars 0-34) + 40 (bars 35-74) [partly found: 74 bars sit in no written-out repeat] | 6/8 | 1:1 55%, 2:5 45% |

**Da capo written out in the file:** Bourree I da capo is a copy of Bourree I (100.0% of its notes agree in bar, place and pitch).

## Second sources and signs

| movement | second source | role | notes agreeing | signs once through | small notes | bars differing | bars not matched |
|---|---|---|---|---|---|---|---|
| Prelude | McDonaldTrump-5671038 | signs (MuseScore file; D1148 (2)) | 99.7% (3060 of 3069 notes; 164 bars in the source) | 4 | 8 | 19, 32, 87, 90, 141, 156 | - |
| Bourree I | mutopia-82 | signs | 97.3% (1373 of 1411 notes; 113 bars in the source) | 8 | 0 | 23, 27, 45, 46, 55 | 38 |
| Bourree II | mutopia-83 | signs | 98.7% (592 of 600 notes; 49 bars in the source) | 0 | 1 | 5, 13, 16, 24 | - |
| Gigue | mutopia-84 | signs | 97.0% (1472 of 1517 notes; 150 bars in the source) | 13 | 0 | 13, 24, 36, 41, 60, 63 | - |

("bars differing": print bars where the two files disagree and no sign explains it; "bars not matched": a bar of the second source that found no bar in verits99's, listed after the print bar it follows.)

## Not verified

- (28 Dec 2026: the notes, bar counts, halves and ornament signs HAVE since been read against the Bach-Gesellschaft print, Band 13.2, pp. 16-29: `signs/print/edits.tsv`, D2114. Not compared: the manuscripts, or a modern critical edition.)
- The licence on MuseScore's own page (403 from this machine).
- Which version of the text the typesetter followed; the movement words are the typesetter's.

## Imported into the game (D1540, 5 Dec 2026); read against the print 28 Dec 2026 (D2114)

All 7 movements are in the developer view's MORE tab only (never in play; nothing drawn in the game). Notes: MuseScore score 770546 by verits99 (https://musescore.com/user/13172/scores/770546), CC0 (PDMX record). Written-out ornaments are notes and sound; no notes added. The Mutopia ornament signs are **not yet lined up** on these pieces. Repeats and upbeats flagged below need review before any release.

| id | movement | metre | disagreeing bars (second source) | flags |
|---|---|---|---|---|
| bwv807-1 | Prelude | 3/4 | - | no repeat found: the file's measures once as written (free movement (no halves expected)) |
| bwv807-2 | Allemande | 4/4 | {'half': 1, 'bars': [12]}, {'half': 2, 'bars': [24]} | - |
| bwv807-3 | Courante | 3/2 | {'half': 1, 'bars': [12]}, {'half': 2, 'bars': [24]} | - |
| bwv807-4 | Sarabande | 3/4 | - | no repeat found: the file's measures once as written (not found (the file may write each half once, or vary its repeats)) |
| bwv807-5 | Bourrée I | 3/4, 4/4 | {'half': 1, 'bars': [24]}, {'half': 2, 'bars': [56]} | metres in the file: 3/4, 4/4 |
| bwv807-6 | Bourrée II | 1/4, 3/4, 4/4 | {'half': 1, 'bars': [8]}, {'half': 2, 'bars': [24]} | metres in the file: 1/4, 3/4, 4/4 |
| bwv807-7 | Gigue | 6/8 | {'half': 1, 'bars': [34]}, {'half': 2, 'bars': [35, 74]} | repeats only partly found: partly found: 74 bars sit in no written-out repeat |

**Corrected 28 Dec 2026 (D2095):** Bourrée II (bwv807-6) is an upbeat and 24 bars. The table of movements above still counts from one measure too early for it (the first pass took the upbeat for bar 1); the game follows the corrected count, checked by test/d2095-suite-ends.test.ts.

**Read against the print 28 Dec 2026 (D2114):** `signs/print/edits.tsv` lists every difference between the file and the print; the game plays the print. The passage above on ornament signs "not yet lined up", the flags and "partly found" are the state before that. What the file writes and the print does not have was taken out: Bourrée I's trills in bars 23, 27, 45, 46 and 55, Bourrée II's in bar 23. Bourrée II bar 15, left hand, beat 3, is C sharp 3 in the print (D3 in the file). Left as they are:
- the Prelude's bar 164: a C4 the edition prints in brackets, its editor's, is left out;
- the Sarabande keeps the file's order: first half plain, then with its agréments; second half plain, then with its agréments (bars 1-12, 13-24, 25-40, 41-56). The print gives the agréments separately after the plain dance;
- the Gigue's bar 109 (bar 35 when it returns): the left hand has the octave C2 and C3 where the print, going back, has E3 F3 G3 C3: a small known difference;
- the order of two small notes before one note (Courante 14; Sarabande 7 and 38) is the likelier reading of the print, not certain.
Three signs stand in E minor where the file wrote out the neighbour in A minor (Allemande 8, D; Gigue 54 and 128, F natural): the print has the sign alone, the game takes D sharp and F sharp from the music around it.

**First endings (D2114):** Bourrée I bar 24 (its second half ends alike both times); the Gigue's bars 34 and 74. The Gigue's repeats are all found: each half twice, then the whole once more without repeats ("Da Capo dal Segno (senza repetizione) al Fine"), bars 75 to 148.

**Joined 28 Dec 2026 (D2114):** Bourrée I, Bourrée II and Bourrée I again are one piece in the game (bwv807-5, 136 bars); bwv807-6 is only a building step. The return is Bourrée I without its repeats.
