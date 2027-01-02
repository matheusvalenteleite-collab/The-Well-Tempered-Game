# Source: Bach, French Suite No. 3 in B minor, BWV 814 (sources pass, D1148)

Fetched 30 November 2026 from PDMX, "PDMX: A Large-Scale Public Domain MusicXML Dataset for Symbolic Music Processing" (Zenodo, 2025-06-01, DOI 10.5281/zenodo.15571083; the dataset CC BY 4.0), by `tools/suites/pdmx_fetch.py`. Cut into movements, halves and bars by `tools/suites/sources_pass.py`; the result is `manifest.json` next to this file (a manifest, **not game data**: nothing here is loaded by the game).

## Files kept

| file | role | licence | what it is |
|---|---|---|---|
| `pdmx/762581.mxl` | notes (D1148 (1)) | cc-zero (PDMX record; license_conflict=False) | BWV 814: French Suite III (A = 415 Hz) by verits99 (user 13172), updated 2019-12-03 |
| `(not stored: CC BY-SA) bach-french-suite-3-allemande.ly, bach-french-suite-3-courante.ly, bach-french-suite-3-gavotte.ly, bach-french-suite-3-gigue.ly, bach-french-suite-3-menuet.ly, bach-french-suite-3-sarabande.ly, bach-french-suite-3-trio.ly` | check only (CC BY-SA, never shipped) | Creative Commons Attribution-ShareAlike 4.0 | Bach-Gesellschaft, 1863; Mutopia Mutopia-2018/03/10-100, last updated 2018/Mar/10 |
| `pdmx-signs/5938339.mxl` | signs (Sarabande) | cc-zero (PDMX record; license_conflict=False) | Bach, French Suite III Sarabande by jadr (user 31901603), updated 2020-01-22 |

MuseScore's own pages answered 403 to this machine, so the licence was **not re-read live**; the record is the dataset's (`license`, `license_conflict`). verits99's file: score page https://musescore.com/user/13172/scores/762581.

The same user's twin "BWV 814: French Suite III (A = 415 Hz) - Harpsichord sound" (score 1185486) was compared with the main file: 514 of 514 measures hold identical notes (514 measures in the twin); it is not kept.

## The file's measures and the print's bars

(Halves found by comparing the file's measures with each other, as for BWV 816 (D1085); **not read from the print by eye**. A half is listed by its bars once through; bar 0 is an upbeat. The same lists, with the file's measure numbers (from 0), are in `manifest.json`.)

| movement | the file's measures (from 0) | written | once through (print bars) | halves, first time through | metre in file | layers (staff:voice, share of notes) |
|---|---|---|---|---|---|---|
| Allemande | 0-48 | 49 | 24 + upbeat | 12 (bars 0-12) + 12 (bars 13-24) | 4/4 | 1:1 55%, 2:5 45% |
| Courante | 49-106 | 58 | 28 + upbeat | 12 (bars 0-12) + 16 (bars 13-28) | 6/4, 3/4 | 1:1 47%, 1:2 11%, 2:5 42% |
| Sarabande | 107-155 | 49 | 24 | 8 (bars 1-8) + 16 (bars 9-24) | 3/4, 4/4 | 1:1 51%, 2:5 39%, 2:6 10% |
| Anglaise | 156-220 | 65 | 32 | 8 (bars 1-8) + 24 (bars 9-32) | 4/4, 3/4 | 1:1 55%, 2:5 33%, 2:6 12% |
| Menuet | 221-292 | 72 | 36 | 16 (bars 1-16) + 20 (bars 17-36) | 3/4 | 1:1 58%, 2:5 42% |
| Trio | 293-340 | 48 | 24 | 8 (bars 1-8) + 16 (bars 9-24) | 3/4 | 1:1 48%, 1:2 24%, 2:5 28% |
| Menuet da capo | 341-376 | 36 | 36 | none written out | 3/4 | 1:1 58%, 2:5 42% |
| Gigue | 377-513 | 137 | 68 + upbeat | 34 (bars 0-34) + 34 (bars 35-68) | 3/8 | 1:1 51%, 2:5 49% |

**Da capo written out in the file:** Menuet da capo is a copy of Menuet (100.0% of its notes agree in bar, place and pitch).

## Second sources and signs

| movement | second source | role | notes agreeing | signs once through | small notes | bars differing | bars not matched |
|---|---|---|---|---|---|---|---|
| Allemande | mutopia-100 | check only (CC BY-SA, never shipped) | 98.6% (1008 of 1022 notes) | 8 | 0 | see check/ | see check/ |
| Courante | mutopia-100 | check only (CC BY-SA, never shipped) | 97.7% (1012 of 1036 notes) | 12 | 0 | see check/ | see check/ |
| Sarabande | mutopia-100 | check only (CC BY-SA, never shipped) | 97.2% (684 of 704 notes) | 1 | 0 | see check/ | see check/ |
| Sarabande | jadr-5938339 | signs (MuseScore file; D1148 (2)) | 98.3% (350 of 356 notes; 24 bars in the source) | 5 | 2 | 4, 10, 22, 24 | - |
| Anglaise | mutopia-100 | check only (CC BY-SA, never shipped) | 98.1% (740 of 754 notes) | 1 | 0 | see check/ | see check/ |
| Menuet | mutopia-100 | check only (CC BY-SA, never shipped) | 86.1% (91.0% ignoring octave: 8 bars an octave off, a reader or source offset, not verified which) (558 of 648 notes) | 0 | 0 | see check/ | see check/ |
| Trio | mutopia-100 | check only (CC BY-SA, never shipped) | 99.5% (434 of 436 notes) | 0 | 0 | see check/ | see check/ |
| Gigue | mutopia-100 | check only (CC BY-SA, never shipped) | 99.2% (1274 of 1284 notes) | 2 | 0 | see check/ | see check/ |

("bars differing": print bars where the two files disagree and no sign explains it; "bars not matched": a bar of the second source that found no bar in verits99's, listed after the print bar it follows.)

**Share-alike material:** (not stored: CC BY-SA) bach-french-suite-3-allemande.ly, bach-french-suite-3-courante.ly, bach-french-suite-3-gavotte.ly, bach-french-suite-3-gigue.ly, bach-french-suite-3-menuet.ly, bach-french-suite-3-sarabande.ly, bach-french-suite-3-trio.ly is CC BY-SA. Its files are not stored here; the lists derived from it are in `check/`, a private check, never shipped (D1148 (4)).

## Not verified

- (2 Jan 2027: the notes, bar counts, halves and ornament signs HAVE since been read against the Bach-Gesellschaft print, Band 45.1 (the revised edition, E. Naumann), pp. 100-105: `signs/print/edits.tsv`, D2132. Not compared: the manuscripts, or a modern critical edition.)
- The licence on MuseScore's own page (403 from this machine).
- Which version of the text the typesetter followed; the movement words are the typesetter's.

## Imported into the game (D1540, 5 Dec 2026): read against the print 2 Jan 2027 (D2132)

All 7 movements are in the developer view's MORE tab only (never in play; nothing drawn in the game). Notes: MuseScore score 762581 by verits99 (https://musescore.com/user/13172/scores/762581), CC0 (PDMX record). Written-out ornaments are notes and sound; no notes added. The Mutopia ornament signs are **not yet lined up** on these pieces. Repeats and upbeats flagged below need review before any release.

| id | movement | metre | disagreeing bars (second source) | flags |
|---|---|---|---|---|
| bwv814-1 | Allemande | 4/4 | {'half': 1, 'bars': [12]}, {'half': 2, 'bars': [24]} | upbeat flagged but not found in the first measure |
| bwv814-2 | Courante | 3/4, 6/4 | {'half': 1, 'bars': [12]}, {'half': 2, 'bars': [28]} | metres in the file: 3/4, 6/4 |
| bwv814-3 | Sarabande | 3/4, 4/4 | {'half': 1, 'bars': []}, {'half': 2, 'bars': []} | metres in the file: 3/4, 4/4 |
| bwv814-4 | Anglaise | 3/4, 4/4 | {'half': 1, 'bars': []}, {'half': 2, 'bars': []} | metres in the file: 3/4, 4/4 |
| bwv814-5 | Menuet | 3/4 | {'half': 1, 'bars': [16]}, {'half': 2, 'bars': []} | - |
| bwv814-6 | Trio | 3/4 | {'half': 1, 'bars': []}, {'half': 2, 'bars': []} | - |
| bwv814-7 | Gigue | 3/8 | {'half': 1, 'bars': [34]}, {'half': 2, 'bars': [68]} | - |

**Read against the print 2 Jan 2027 (D2132):** `signs/print/edits.tsv` lists every difference between the file and the print (118 rows); the game plays the print. The passage above on ornament signs "not yet lined up" is history. Small uncertain readings:
- Allemande bar 12: a mordent printed between the two left-hand voices, read on the C sharp;
- Allemande bar 10: a small low F sharp printed as an alternative, not entered;
- Courante bar 1: a bracketed C sharp, not entered;
- Trio bar 1: a short trill, or a trill with a line running up;
- Sarabande bar 22 and Menuet bars 22 and 29: the edition prints variants; the main text is taken;
- Anglaise bars 17 and 19, Trio bar 18: signs the edition puts in brackets, played;
- the signs rest on this one edition; no manuscript was compared.

**First ending (D2132):** the Menuet's first half, compared with the print.

**Joined 2 Jan 2027 (D2132):** The Menuet, the Trio and the Menuet again are one piece in the game (bwv814-5); bwv814-6 is only a building step. The da capo is the print's.
