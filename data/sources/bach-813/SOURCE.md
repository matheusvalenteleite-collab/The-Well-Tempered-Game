# Source: Bach, French Suite No. 2 in C minor, BWV 813 (sources pass, D1148)

Fetched 30 November 2026 from PDMX, "PDMX: A Large-Scale Public Domain MusicXML Dataset for Symbolic Music Processing" (Zenodo, 2025-06-01, DOI 10.5281/zenodo.15571083; the dataset CC BY 4.0), by `tools/suites/pdmx_fetch.py`. Cut into movements, halves and bars by `tools/suites/sources_pass.py`; the result is `manifest.json` next to this file (a manifest, **not game data**: nothing here is loaded by the game).

## Files kept

| file | role | licence | what it is |
|---|---|---|---|
| `pdmx/759376.mxl` | notes (D1148 (1)) | cc-zero (PDMX record; license_conflict=False) | BWV 813 French Suite II (A = 415 Hz) by verits99 (user 13172), updated 2019-12-03 |

MuseScore's own pages answered 403 to this machine, so the licence was **not re-read live**; the record is the dataset's (`license`, `license_conflict`). verits99's file: score page https://musescore.com/user/13172/scores/759376.

The same user's twin "BWV 813 French Suite II (A = 415 Hz) - Harpsichord sound" (score 1185471) was compared with the main file: 454 of 454 measures hold identical notes (454 measures in the twin); it is not kept.

## The file's measures and the print's bars

(Halves found by comparing the file's measures with each other, as for BWV 816 (D1085); **not read from the print by eye**. A half is listed by its bars once through; bar 0 is an upbeat. The same lists, with the file's measure numbers (from 0), are in `manifest.json`.)

| movement | the file's measures (from 0) | written | once through (print bars) | halves, first time through | metre in file | layers (staff:voice, share of notes) |
|---|---|---|---|---|---|---|
| Allemande | 0-37 | 38 | 18 + upbeat | 8 (bars 0-8) + 10 (bars 9-18) | 4/4, 3/4 | 1:1 48%, 1:2 22%, 2:5 19%, 2:6 11% |
| Courante | 38-152 | 115 | 57 | 24 (bars 1-24) + 33 (bars 25-57) | 3/4 | 1:1 62%, 2:5 38% |
| Sarabande | 153-201 | 49 | 24 | 8 (bars 1-8) + 16 (bars 9-24) | 3/4, 2/2 | 1:1 57%, 2:5 22%, 2:6 21% |
| Air | 202-234 | 33 | 16 | 4 (bars 1-4) + 12 (bars 5-16) | 2/2 | 1:1 55%, 2:5 45% |
| Menuet | 235-284 | 50 | 24 + upbeat | 6 (bars 0-6) + 18 (bars 7-24) | 2/2, 3/8 | 1:1 68%, 2:5 32% |
| Gigue | 285-453 | 169 | 84 + upbeat | 32 (bars 0-32) + 52 (bars 33-84) | 3/8 | 1:1 53%, 2:5 47% |

## Second sources and signs

No second source was found for the notes of this suite (Mutopia has none of its movements; no sign-bearing MuseScore file turned up). The notes rest on verits99's file alone, and the print must supply every ornament sign.

## Not verified

- (2 Jan 2027: the notes, bar counts, halves and ornament signs HAVE since been read against the Bach-Gesellschaft print, Band 45.1 (the revised edition, E. Naumann), pp. 94-99: `signs/print/edits.tsv`, D2129. Not compared: the manuscripts, or a modern critical edition.)
- The licence on MuseScore's own page (403 from this machine).
- Which version of the text the typesetter followed; the movement words are the typesetter's.

## Imported into the game (D1540, 5 Dec 2026): read against the print 2 Jan 2027 (D2129)

All 6 movements are in the developer view's MORE tab only (never in play; nothing drawn in the game). Notes: MuseScore score 759376 by verits99 (https://musescore.com/user/13172/scores/759376), CC0 (PDMX record). Written-out ornaments are notes and sound; no notes added. The Mutopia ornament signs are **not yet lined up** on these pieces. Repeats and upbeats flagged below need review before any release.

| id | movement | metre | disagreeing bars (second source) | flags |
|---|---|---|---|---|
| bwv813-1 | Allemande | 3/4, 4/4 | {'half': 1, 'bars': [8]}, {'half': 2, 'bars': [18]} | upbeat flagged but not found in the first measure; metres in the file: 3/4, 4/4 |
| bwv813-2 | Courante | 3/4 | {'half': 1, 'bars': []}, {'half': 2, 'bars': []} | - |
| bwv813-3 | Sarabande | 2/2, 3/4 | {'half': 1, 'bars': []}, {'half': 2, 'bars': []} | metres in the file: 2/2, 3/4 |
| bwv813-4 | Air | 2/2 | {'half': 1, 'bars': [4]}, {'half': 2, 'bars': []} | - |
| bwv813-5 | Menuet | 2/2, 3/8 | {'half': 1, 'bars': [6]}, {'half': 2, 'bars': [24]} | metres in the file: 2/2, 3/8 |
| bwv813-6 | Gigue | 3/8 | {'half': 1, 'bars': [32]}, {'half': 2, 'bars': [84]} | - |

## The Allemande's upbeat (28 Dec 2026, D2097)
The Allemande opens on its upbeat, which the file does not mark as one; it is now bar 0, and every bar after it has the print's number (each was one too high). The voice table's bar numbers moved with it. No note changed.

**Read against the print 2 Jan 2027 (D2129):** `signs/print/edits.tsv` lists every difference between the file and the print (134 rows); the game plays the print. The passage above on ornament signs "not yet lined up" is history. Small uncertain readings:
- Courante bar 31: a hook sign read as a small B flat before A flat; it is drawn a little low;
- Gigue bar 52: a hook sign read as a small B natural before C; it is drawn at the C's own height;
- Gigue bar 35, left hand: a mordent or a short trill (read as printed in the table);
- Courante from bar 38: the longer ending is the file's; the edition prints another, so these bars were not compared with a print;
- a second Menuet (one source only, printed in the Bach-Gesellschaft's vol. 36) is not in this edition's suite and not in the game;
- the signs rest on this one edition; no manuscript was compared.

**First endings (D2129):** the first halves of the Air and the Menuet, compared with the print.

**Bars put right (D2129):** the file bars the Courante and the Menuet differently from the print; `tools/touch/rebar.ts` restores the print's bars when the piece is built. No note moves.
