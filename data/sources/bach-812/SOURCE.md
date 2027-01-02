# Source: Bach, French Suite No. 1 in D minor, BWV 812 (sources pass, D1148)

Fetched 30 November 2026 from PDMX, "PDMX: A Large-Scale Public Domain MusicXML Dataset for Symbolic Music Processing" (Zenodo, 2025-06-01, DOI 10.5281/zenodo.15571083; the dataset CC BY 4.0), by `tools/suites/pdmx_fetch.py`. Cut into movements, halves and bars by `tools/suites/sources_pass.py`; the result is `manifest.json` next to this file (a manifest, **not game data**: nothing here is loaded by the game).

## Files kept

| file | role | licence | what it is |
|---|---|---|---|
| `pdmx/757631.mxl` | notes (D1148 (1)) | cc-zero (PDMX record; license_conflict=False) | BWV 812: French Suite I (A = 415 Hz) by verits99 (user 13172), updated 2019-12-03 |
| `pdmx-signs/5858218.mxl` | signs (Allemande) | cc-zero (PDMX record; license_conflict=False) | Bach, Johann Sebastian - Französische Suite Nr 1 - 1- Allemande by pental (user 4887176), updated 2021-04-15 |
| `pdmx-signs/5858658.mxl` | signs (Courante) | cc-zero (PDMX record; license_conflict=False) | Bach, Johann Sebastian - Französische Suite Nr 1 - 2- Courante by pental (user 4887176), updated 2021-04-15 |
| `pdmx-signs/6208745.mxl` | signs (Menuet I) | cc-zero (PDMX record; license_conflict=False) | Bach, Johann Sebastian - Französische Suite Nr 1 4-Menuet by pental (user 4887176), updated 2021-04-15 |
| `pdmx-signs/6209098.mxl` | signs (Menuet II) | cc-zero (PDMX record; license_conflict=True) | Bach, Johann Sebastian - Französische Suite_Nr 1 5-Menuet II by pental (user 4887176), updated 2021-04-15 |

MuseScore's own pages answered 403 to this machine, so the licence was **not re-read live**; the record is the dataset's (`license`, `license_conflict`). verits99's file: score page https://musescore.com/user/13172/scores/757631.

The same user's twin "BWV 812: French Suite I (A = 415 Hz) - Harpsichord sound" (score 1185466) was compared with the main file: 333 of 333 measures hold identical notes (333 measures in the twin); it is not kept.

## The file's measures and the print's bars

(Halves found by comparing the file's measures with each other, as for BWV 816 (D1085); **not read from the print by eye**. A half is listed by its bars once through; bar 0 is an upbeat. The same lists, with the file's measure numbers (from 0), are in `manifest.json`.)

| movement | the file's measures (from 0) | written | once through (print bars) | halves, first time through | metre in file | layers (staff:voice, share of notes) |
|---|---|---|---|---|---|---|
| Allemande | 0-48 | 49 | 24 + upbeat | 12 (bars 0-12) + 12 (bars 13-24) | 4/4 | 1:1 48%, 1:2 18%, 2:5 34% |
| Courante | 49-98 | 50 | 24 + upbeat | 10 (bars 0-10) + 14 (bars 11-24) | 6/4, 3/4 | 1:1 43%, 1:2 19%, 2:5 38% |
| Sarabande | 99-147 | 49 | 24 | 8 (bars 1-8) + 16 (bars 9-24) | 3/4, 3/4 | 1:1 34%, 1:2 22%, 2:5 27%, 2:6 17% |
| Menuet I | 148-195 | 48 | 24 | 8 (bars 1-8) + 16 (bars 9-24) | 3/4 | 1:1 38%, 1:2 18%, 2:2 13%, 2:5 31% |
| Menuet II | 196-276 | 81 | 40 | 16 (bars 1-16) + 24 (bars 17-40) | 3/4, 2/2 | 1:1 44%, 1:2 15%, 2:5 41% |
| Gigue | 277-332 | 56 | 28 | 12 (bars 1-12) + 16 (bars 13-28) | 2/2 | 1:1 37%, 1:2 27%, 2:5 35% |

**Da capo the print directs but the file does not write out:** Menuet I da capo (not written out in the file) (from the standard lists; not verified against the print).

## Second sources and signs

| movement | second source | role | notes agreeing | signs once through | small notes | bars differing | bars not matched |
|---|---|---|---|---|---|---|---|
| Allemande | pental-fs1 | signs (MuseScore file; D1148 (2)) | 95.4% (537 of 563 notes; 26 bars in the source) | 11 | 0 | 2, 7, 12, 13, 14, 15, 16, 17 ... (+3) | 12 |
| Courante | pental-fs1 | signs (MuseScore file; D1148 (2)) | 96.9% (442 of 456 notes; 26 bars in the source) | 6 | 0 | 1, 3, 6, 7, 10, 11, 13, 15 ... (+3) | 10 |
| Menuet I | pental-fs1 | signs (MuseScore file; D1148 (2)) | 93.6% (235 of 251 notes; 25 bars in the source) | 5 | 6 | 1, 22 | - |
| Menuet II | pental-fs1 | signs (MuseScore file; D1148 (2)) | 96.5% (411 of 426 notes; 40 bars in the source) | 4 | 1 | 18, 19, 22 | - |

("bars differing": print bars where the two files disagree and no sign explains it; "bars not matched": a bar of the second source that found no bar in verits99's, listed after the print bar it follows.)

## Not verified

- (2 Jan 2027: the notes, bar counts, halves and ornament signs HAVE since been read against the Bach-Gesellschaft print, Band 13.2, pp. 89-93: `signs/print/edits.tsv`, D2126. Not compared: the manuscripts, or a modern critical edition.)
- The licence on MuseScore's own page (403 from this machine).
- Which version of the text the typesetter followed; the movement words are the typesetter's.

## Imported into the game (D1540, 5 Dec 2026): read against the print 2 Jan 2027 (D2126)

All 6 movements are in the developer view's MORE tab only (never in play; nothing drawn in the game). Notes: MuseScore score 757631 by verits99 (https://musescore.com/user/13172/scores/757631), CC0 (PDMX record). Written-out ornaments are notes and sound; no notes added. The Mutopia ornament signs are **not yet lined up** on these pieces. Repeats and upbeats flagged below need review before any release.

| id | movement | metre | disagreeing bars (second source) | flags |
|---|---|---|---|---|
| bwv812-1 | Allemande | 4/4 | {'half': 1, 'bars': [11, 12]}, {'half': 2, 'bars': [24]} | upbeat flagged but not found in the first measure |
| bwv812-2 | Courante | 3/4, 6/4 | {'half': 1, 'bars': []}, {'half': 2, 'bars': [24]} | metres in the file: 3/4, 6/4 |
| bwv812-3 | Sarabande | 3/4 | {'half': 1, 'bars': []}, {'half': 2, 'bars': []} | - |
| bwv812-4 | Menuet I | 3/4 | {'half': 1, 'bars': [8]}, {'half': 2, 'bars': []} | - |
| bwv812-5 | Menuet II | 2/2, 3/4 | {'half': 1, 'bars': []}, {'half': 2, 'bars': []} | metres in the file: 2/2, 3/4 |
| bwv812-6 | Gigue | 2/2 | {'half': 1, 'bars': []}, {'half': 2, 'bars': []} | - |

## The Allemande's upbeat (28 Dec 2026, D2097)
The Allemande opens on its upbeat, which the file does not mark as one; it is now bar 0, and every bar after it has the print's number (each was one too high). The voice table's bar numbers moved with it. No note changed.

**Read against the print 2 Jan 2027 (D2126):** `signs/print/edits.tsv` lists every difference between the file and the print (108 rows); the game plays the print. The passage above on ornament signs "not yet lined up" is history. Small uncertain readings:
- Allemande bar 11: a sign of three waves, read as the long trill; Menuet I bars 3 and 11 likewise (another typesetter, pental, reads those two as short);
- Courante bar 22: B flat 4, as printed; both note files have B natural;
- Gigue bars 17 and 18: a note held, where the file has a rest;
- the signs rest on this one print; pental's files were compared, no manuscript was.

**First ending (D2126):** Menuet I's first half, compared with the print.

**Joined 2 Jan 2027 (D2126):** Menuet I, Menuet II and Menuet I again are one piece in the game (bwv812-4); bwv812-5 is only a building step. The da capo is the print's.
