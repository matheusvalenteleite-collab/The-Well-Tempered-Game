# Keyboard suites: the sources pass for the 17 remaining suites

Research and data only, 30 November 2026 (D1148 is binding; no D number taken). No game code or game data was touched: all files are under `tools/suites/`, `data/sources/bach-<bwv>/` and this page. A manifest in `data/sources/` is a record of how a file is built, **not game data**; the game loads none of it. Everything is checked against files only: **no note, bar, half or ornament sign has been read against the print.** Anything unchecked says "not verified".

## Summary (plain English)

**What is ready.** For all 17 suites (English Suites 1-6, French Suites 1-4 and 6, Partitas 1-6), the notes source is kept with its metadata and a `SOURCE.md` like BWV 816's: verits99's CC0 file for 16 suites, Mutopia's public-domain file for Partita 1 (verits99's kept as the check), as D1148 (1) says. Each file is cut into its 129 movements (the same names, in file order). For 100 of the 107 movements that are dances (or Doubles, Trios and the like) the halves are listed, first time through, with the bars they take once through; the other 22 are free movements (Preludes, Fantasia, Toccata and so on) with no halves expected. 8 movements are da capos the file writes out (a copy of the dance it returns to; 100 per cent of the notes alike each time). Every movement also has its layers (voices), its bar count, and the D1078 fit guess, recomputed by the same rules: 124 of the 129 letters agree with the first guess in KEYBOARD-SUITES.md; the five that differ sit on its busiest-hand line of 5.5 (English Suite 1's Sarabande and Gigue and English Suite 6's Allemande come out C instead of A, French Suite 2's Allemande A instead of C, Partita 6's Toccata C instead of A), because the first guess's exact way of counting the busiest hand could not be reproduced to the last quarter. The manifests are `data/sources/bach-<bwv>/manifest.json`.

**Signs.** Sign lists exist for 12 of the 17 suites, as lists of where each sign sits (bar, voice, pitch, position in the bar, sign, and whether verits99 has that note plain or has the ornament written out). *Every movement, from a source with no licence flag:* English Suite 3 (priolin's CC0 file), Partitas 1 (Mutopia public domain, plus tonic64's CC0 files), 3 (pental's seven CC0 files) and 5 (Mutopia). *Some movements, no flag:* English Suites 1 and 2 (Mutopia's Bourrées, English Suite 2's Gigue, McDonaldTrump's English Suite 2 Prelude), French Suite 1 (Allemande, Courante, Menuet I), French Suite 3 (the Sarabande), Partita 2 (Sinfonia and Allemande, Mutopia). *Only from files carrying a licence-conflict flag:* Partita 6 whole and the other four movements of Partita 2 (both markpearse). *Only as a private check* (CC BY-SA Mutopia, kept in `check/` folders with a note, nothing in them shippable, D1148 (4)): French Suite 6, Partita 4, and the rest of French Suite 3. Partitas 2 and 6, where D1148 (2) points to the sign-bearing MuseScore files, are lined up with verits99's notes (the same bar, pitch and position test as in KEYBOARD-SUITES-SOURCES.md section 1): for Partita 2 all six movements agree 95-99.7 per cent in exact pitch, for Partita 6 five of seven agree 94-99 per cent.

**What needs the print.** Every sign (D1148 (2)), and every bar where two sources disagree: 620 bars in all, listed per movement below and in full in each manifest. Five suites have no second source at all, so their notes rest on verits99 alone and the print must supply every sign: English Suites 4, 5 and 6, French Suites 2 and 4 (54 of the 129 movements have no second source). Where there is a second source it is mostly close (95-99 per cent of notes) but there are 15 movement-by-source pairs below 90 per cent; the ones that matter most: Partita 1's Corrente (Mutopia and markpearse both 84 per cent against verits99; the third file, tonic64's, 95 per cent) and Sarabande (Mutopia 93 per cent since the reader fix), Partita 4's Courante (68 per cent, Mutopia CC BY-SA check) and Ouverture (80), Partita 6's Tempo di Gavotta (markpearse 7 per cent, 14 ignoring octave: the two files seem to bar it differently or differ in text; not understood) and Sarabande (83), English Suite 3's Sarabande (priolin 78).

**What failed or is open.**
- **Seven dance movements' halves not (fully) found** (the file writes the repeat with changes, or once): English Suite 2's Sarabande and Gigue, English Suite 3's Sarabande, English Suite 5's Passepied I, Partita 1's and Partita 5's Corrente, Partita 6's Air. Their once-through bar counts are marked "not reliable" in the tables.
- **MuseScore's own pages answer 403** from this machine, so no licence was re-read live; every licence line is the dataset's record. The sign-bearing files for **Partita 2 and Partita 6** (markpearse), Partita 1's second whole file (markpearse) and the whole-suite copies of Partitas 3 and 5 (pental) carry PDMX's `license_conflict = True` flag: the file's own licence text and the website disagree. They also carry the uploader's editorial comments inside the score. Partitas 2 and 6 have no other sign-bearing file, so D1148 (2) leaves them with a licence question only someone with a MuseScore log-in can settle.
- **Fixed 1 December 2026: the repo's LilyPond reader (`tools/wtc/lily.py`) read three Mutopia files an octave off.** The cause was a bare `\relative { ... }` (no starting pitch) in files written for LilyPond older than 2.17.15, which then started from middle C; the reader used today's rule (from f). It now follows the file's `\version` (convert-ly's 2.17.15 rule). Only Mutopia 474's Sarabande and Giga and Mutopia 602's Sinfonia changed (every other `.ly` file in the repo reads note for note as before). Re-run: Partita 1 Sarabande 70.8 → 93.4 per cent, Giga 0.9 → 59.9, Partita 2 Sinfonia 7.3 → 97.7. **Partita 1's Giga stays at 60 per cent for another reason:** Mutopia writes the left hand's triplet accompaniment once and then as held chords marked *simile* (bar 2 on), so its rhythm cannot be taken literally; take verits99's notes for the Giga, with Mutopia's pitches as a check (see KEYBOARD-SUITES-PRINT-READING.md).
- Partita 6's Gigue (D1148 (5)): verits99's main file is the plain (non-triplet) version, 8/4, 104 measures; the "triplet" file (score 795476) agrees with it only 87 per cent. markpearse's Gigue agrees 94 per cent with the plain one and 81 per cent with the triplet one, which supports the plain version as the usual reading. Not read against the 1731 print.
- No network failure. Everything was fetched on 30 November 2026.

**Bonus finds (not in D1148, CC0, usable as sign lists once read against the print):** priolin's whole English Suite 3 (72 signs, no licence flag), pental's French Suite 1 Allemande, Courante and Menuet I, jadr's French Suite 3 Sarabande, McDonaldTrump's English Suite 2 Prelude, tonic64's six Partita 1 files. One PDMX score is not what its title says: mike320's "Partita 2" is a violin score (the violin Partita in D minor), not used.

## What was done and how to repeat it

1. `python3 -I tools/suites/pdmx_fetch.py --raw RAWDIR` fetches PDMX's index and keeps the suite scores (about 15 minutes). Nothing is written inside the repo.
2. `python3 -I tools/suites/sources_pass.py --raw RAWDIR --work WORKDIR [--suites 806,...]` does the rest (about 4 minutes for all): copies the files and their MuseScore metadata, downloads the Mutopia pieces, cuts movements, finds halves, aligns the second sources, writes `manifest.json`, `signs/`, `check/`, `mutopia/`. `python3 -I tools/suites/pass_report.py` writes each `SOURCE.md` and the tables below.
3. `tools/suites/mutopia_ornaments.py` is generalised: `--suite BWV --raw RAWDIR` runs the generalised pass for one suite (its own French Suite 5 path is unchanged).
4. How the pieces work. `xmlsuite.py` reads MusicXML and cuts it at the typesetter's movement words (a few missing or misspelt words are fixed in `suite_config.py`: English Suite 6's Prelude and Allemande, Partita 3's Sarabande). Halves are found by comparing written-out repeats with each other (a block of bars followed by nearly the same bars; the last bar of a pass differs, as D1085 found); the parse that covers most bars wins, with a looser second try for movements it cannot resolve. `align.py` lines a second source up with verits99's movement by dynamic programming on (position in bar, pitch class), so a file that prints its repeats once and one that writes them out both fit, then counts agreement in exact pitch. A sign is "on a plain note" where verits99 has that note plain, "written out" where verits99 has the ornament as notes (as in D1085), and so on; the status of every sign is in `signs/*.json`.
5. Print bars: bar 0 is an upbeat; once-through bars are numbered as D1085 numbers them. A half's range is its bars the first time through; its second time through and the bars that differ between the two times are in the manifest.

## Suites at a glance

Columns: halves = found / free movements / not (fully) found. "Signs" are once through the print's bars (a repeat played out is counted once). Flagged bars = bars where a second source disagrees and no sign explains it, plus bars of the second source that found no bar in verits99's (union over the suite's sources; the bars are listed in the tables below and in the manifests).

| BWV | Suite | Notes from | Movements | Halves: found / free / not | Second sources (signs found) | Movements with no second source | Flagged bars |
|---|---|---|---|---|---|---|---|
| 806 | English Suite No. 1 in A major | verits99 770056 | 11 | 9 / 2 / 0 | mutopia-85: 18 signs, 2 small notes in 1 mov.<br>mutopia-86: 1 signs in 1 mov. | 9 of 11 | 7 bars in 2 movements |
| 807 | English Suite No. 2 in A minor | verits99 770546 | 8 | 4 / 2 / 2 | McDonaldTrump-5671038: 4 signs, 8 small notes in 1 mov.<br>mutopia-82: 8 signs in 1 mov.<br>mutopia-83: 0 signs, 1 small notes in 1 mov.<br>mutopia-84: 13 signs in 1 mov. | 4 of 8 | 22 bars in 4 movements |
| 808 | English Suite No. 3 in G minor | verits99 774921 | 8 | 5 / 2 / 1 | priolin-3629956: 72 signs, 17 small notes in 8 mov.<br>priolin-3607621: 11 signs in 1 mov. | 0 of 8 | 65 bars in 7 movements |
| 809 | English Suite No. 4 in F major | verits99 775341 | 8 | 6 / 2 / 0 | none | 8 of 8 | 0 bars in 0 movements |
| 810 | English Suite No. 5 in E minor | verits99 778371 | 8 | 5 / 2 / 1 | none | 8 of 8 | 0 bars in 0 movements |
| 811 | English Suite No. 6 in D minor | verits99 779796 | 9 | 7 / 2 / 0 | none | 9 of 9 | 0 bars in 0 movements |
| 812 | French Suite No. 1 in D minor | verits99 757631 | 6 | 6 / 0 / 0 | pental-fs1: 26 signs, 7 small notes in 4 mov. | 2 of 6 | 27 bars in 4 movements |
| 813 | French Suite No. 2 in C minor | verits99 759376 | 6 | 6 / 0 / 0 | none | 6 of 6 | 0 bars in 0 movements |
| 814 | French Suite No. 3 in B minor | verits99 762581 | 8 | 7 / 1 / 0 | mutopia-100 (CC BY-SA, private check): 24 signs in 7 mov.<br>jadr-5938339: 5 signs, 2 small notes in 1 mov. | 1 of 8 | 42 bars in 7 movements |
| 815 | French Suite No. 4 in E-flat major | verits99 762891 | 7 | 7 / 0 / 0 | none | 7 of 7 | 0 bars in 0 movements |
| 817 | French Suite No. 6 in E major | verits99 765086 | 8 | 8 / 0 / 0 | mutopia-1935 (CC BY-SA, private check): 20 signs, 1 small notes in 8 mov. | 0 of 8 | 25 bars in 7 movements |
| 825 | Partita No. 1 in B-flat major | Mutopia 474 (PD); verits99 as check | 8 | 5 / 2 / 1 | mutopia-474: 55 signs, 2 small notes in 8 mov.<br>tonic64-p1: 70 signs, 25 small notes in 8 mov.<br>markpearse-6288669: 61 signs, 2 small notes in 8 mov. [licence flag] | 0 of 8 | 107 bars in 7 movements |
| 826 | Partita No. 2 in C minor | verits99 787496 | 6 | 3 / 3 / 0 | mutopia-602: 9 signs in 2 mov.<br>markpearse-6296123: 26 signs, 1 small notes in 6 mov. [licence flag] | 0 of 6 | 46 bars in 6 movements |
| 827 | Partita No. 3 in A minor | verits99 789831 | 7 | 6 / 1 / 0 | pental-seven-files: 62 signs in 7 mov.<br>pental-whole-6302392: 64 signs in 7 mov. [licence flag] | 0 of 7 | 60 bars in 7 movements |
| 828 | Partita No. 4 in D major | verits99 790836 | 7 | 6 / 1 / 0 | mutopia-2114 (CC BY-SA, private check): 78 signs, 20 small notes in 7 mov. | 0 of 7 | 80 bars in 7 movements |
| 829 | Partita No. 5 in G major | verits99 792431 | 7 | 5 / 1 / 1 | mutopia-421: 45 signs, 31 small notes in 7 mov.<br>pental-6311957: 46 signs, 28 small notes in 7 mov. [licence flag] | 0 of 7 | 68 bars in 7 movements |
| 830 | Partita No. 6 in E minor | verits99 795281 | 7 | 5 / 1 / 1 | markpearse-6311536: 71 signs, 18 small notes in 7 mov. [licence flag] | 0 of 7 | 71 bars in 7 movements |


Not in the table: French Suite 5 (BWV 816, D1085), done earlier.

## Per suite: movements, halves, sources, bars to read

How to read the tables. **File measures**: written measures in verits99's file (repeats written out). **Print bars once**: bars once through, with the upbeat shown as "+ upbeat" (bar 0); halves as (print bars of the first time through). "Written-out copy" = a da capo the file writes out. **Layers**: staff:voice layers carrying at least 8 per cent of the notes (the repo's rule for voices); "1" is the right hand, "2" the left; this counts layers, not contrapuntal voices. **D1078 fit**: the first guess A (suits two thumbs), B (top line only), C (hard), recomputed with its rules (chords share, busiest hand in touches per quarter-note beat, bass touches per beat). **Second source**: the file, its signs once through, small notes, and the share of its notes that agree with verits99's in bar, position and exact pitch (in brackets, where more than 2 points higher, the share ignoring octave). **Bars to read**: the count and the first few print bars; "whole movement (single source)" where there is no second source at all.

### English Suite No. 1 in A major, BWV 806

Notes: verits99 score 770056 (CC0 by the dataset). Files: `data/sources/bach-806/`.

| Movement | File measures | Print bars once (halves, first time through) | Layers | D1078 fit | Second source: signs, agreement | Bars to read against the print |
|---|---|---|---|---|---|---|
| Prelude | 37 | 37: none written out | 3: 1:1 45%, 1:2 22%, 2:5 34% | B (18% chords, 3.5 busiest, bass 1.5) | none (verits99 alone) | whole movement (single source) |
| Allemande | 65 | 32 + upbeat: 16 (bars 0-16) + 16 (bars 17-32) | 4: 1:1 41%, 1:2 19%, 2:5 28%, 2:6 13% | B (19% chords, 4.75 busiest, bass 2.36) | none (verits99 alone) | whole movement (single source) |
| Courante I | 41 | 20 + upbeat: 10 (bars 0-10) + 10 (bars 11-20) | 3: 1:1 62%, 2:5 24%, 2:6 14% | A (11% chords, 4.25 busiest, bass 1.37) | none (verits99 alone) | whole movement (single source) |
| Courante II | 49 | 24 + upbeat: 8 (bars 0-8) + 16 (bars 9-24) | 3: 1:1 61%, 1:2 9%, 2:5 30% | A (11% chords, 4.25 busiest, bass 1.52) | none (verits99 alone) | whole movement (single source) |
| Double I | 49 | 24 + upbeat: 8 (bars 0-8) + 16 (bars 9-24) | 2: 1:1 59%, 2:5 41% | A (9% chords, 4.0 busiest, bass 1.56) | none (verits99 alone) | whole movement (single source) |
| Double II | 50 | 24 + upbeat: 8 (bars 0-8) + 16 (bars 9-24) | 2: 1:1 65%, 2:5 35% | A (8% chords, 4.5 busiest, bass 1.69) | none (verits99 alone) | whole movement (single source) |
| Sarabande | 64 | 32: 8 (bars 1-8) + 24 (bars 9-32) | 3: 1:1 49%, 1:2 22%, 2:5 28% | C (15% chords, 5.75 busiest, bass 1.93) | none (verits99 alone) | whole movement (single source) |
| Bourree I | 97 | 48 + upbeat: 16 (bars 0-16) + 32 (bars 17-48) | 2: 1:1 58%, 2:5 42% | A (0% chords, 3.25 busiest, bass 1.48) | mutopia-85: 18 signs, 2 small, 96.5% | 2: 38, 47 |
| Bourree II | 73 | 37: 16 (bars 1-16) + 20 (bars 17-36) | 2: 1:1 49%, 2:5 51% | A (0% chords, 2.0 busiest, bass 1.53) | mutopia-86: 1 signs, 0 small, 98.6% | 5: 16, 17, 20, 26, 37 |
| Bourree I da capo | 49 | 49: a written-out copy of Bourree I (100.0% of notes alike) | 2: 1:1 59%, 2:5 41% | A (0% chords, 3.0 busiest, bass 1.44) | none (verits99 alone) | whole movement (single source) |
| Gigue | 81 | 40 + upbeat: 16 (bars 0-16) + 24 (bars 17-40) | 2: 1:1 52%, 2:5 48% | C (1% chords, 5.5 busiest, bass 3.79) | none (verits99 alone) | whole movement (single source) |

Tempo candidates found in the files (the typesetters' own marks are noted; none of these is Bach's text until read in the print): none.

### English Suite No. 2 in A minor, BWV 807

Notes: verits99 score 770546 (CC0 by the dataset). Files: `data/sources/bach-807/`.

| Movement | File measures | Print bars once (halves, first time through) | Layers | D1078 fit | Second source: signs, agreement | Bars to read against the print |
|---|---|---|---|---|---|---|
| Prelude | 164 | 164: none written out; the last 55 measures repeat the opening (da capo inside?) | 2: 1:1 60%, 2:5 40% | A (7% chords, 4.0 busiest, bass 2.35) | McDonaldTrump-5671038: 4 signs, 8 small, 99.7% | 6: 19, 32, 87, 90, 141, 156 |
| Allemande | 49 | 24 + upbeat: 12 (bars 0-12) + 12 (bars 13-24) | 3: 1:1 48%, 1:2 11%, 2:5 41% | A (11% chords, 4.25 busiest, bass 2.64) | none (verits99 alone) | whole movement (single source) |
| Courante | 50 | 24 + upbeat: 12 (bars 0-12) + 12 (bars 13-24) | 2: 1:1 62%, 2:5 38% | A (2% chords, 4.25 busiest, bass 1.46) | none (verits99 alone) | whole movement (single source) |
| Sarabande | 56 | 56: none written out **[not found (the file may write each half once, or vary its repeats); once-through count not reliable]** | 4: 1:1 52%, 1:2 17%, 2:5 22%, 2:6 10% | B (23% chords, 4.0 busiest, bass 1.15) | none (verits99 alone) | whole movement (single source) |
| Bourree I | 113 | 56 + upbeat: 24 (bars 0-24) + 32 (bars 25-56) | 2: 1:1 59%, 2:5 41% | A (0% chords, 3.25 busiest, bass 1.43) | mutopia-82: 8 signs, 0 small, 97.3% | 6: 23, 27, 38, 45, 46, 55 |
| Bourree II | 49 | 25: 8 (bars 1-8) + 16 (bars 9-24) | 4: 1:1 46%, 1:2 9%, 2:5 27%, 2:6 18% | B (25% chords, 2.0 busiest, bass 1.1) | mutopia-83: 0 signs, 1 small, 98.7% | 4: 5, 13, 16, 24 |
| Bourree I da capo | 57 | 57: a written-out copy of Bourree I (100.0% of notes alike) | 2: 1:1 59%, 2:5 41% | A (0% chords, 3.0 busiest, bass 1.43) | none (verits99 alone) | whole movement (single source) |
| Gigue | 223 | 148 + upbeat: 34 (bars 0-34) + 40 (bars 35-74) **[partly found: 74 bars sit in no written-out repeat; once-through count not reliable]** | 2: 1:1 55%, 2:5 45% | A (0% chords, 2.75 busiest, bass 1.54) | mutopia-84: 13 signs, 0 small, 97.0% | 6: 13, 24, 36, 41, 60, 63 |

Tempo candidates found in the files (the typesetters' own marks are noted; none of these is Bach's text until read in the print): none.

### English Suite No. 3 in G minor, BWV 808

Notes: verits99 score 774921 (CC0 by the dataset). Files: `data/sources/bach-808/`.

| Movement | File measures | Print bars once (halves, first time through) | Layers | D1078 fit | Second source: signs, agreement | Bars to read against the print |
|---|---|---|---|---|---|---|
| Prelude | 213 | 213: none written out | 3: 1:1 45%, 1:2 20%, 2:5 35% | B (20% chords, 4.25 busiest, bass 2.51) | priolin-3629956: 15 signs, 0 small, 98.2% | 26: 6, 15, 40, 43, 45, 49, 76, 82 ... (+18) |
| Allemande | 49 | 24 + upbeat: 12 (bars 0-12) + 12 (bars 13-24) | 3: 1:1 50%, 1:2 10%, 2:5 40% | A (10% chords, 4.5 busiest, bass 2.66) | priolin-3629956: 11 signs, 0 small, 96.8%<br>priolin-3607621: 11 signs, 0 small, 96.8% | 5: 8, 9, 12, 15, 24 |
| Courante | 66 | 32 + upbeat: 16 (bars 0-16) + 16 (bars 17-32) | 3: 1:1 57%, 1:2 12%, 2:5 31% | A (4% chords, 4.5 busiest, bass 1.13) | priolin-3629956: 14 signs, 0 small, 95.9% | 6: 2, 9, 12, 16, 20, 32 |
| Sarabande | 48 | 48: none written out **[not found (the file may write each half once, or vary its repeats); once-through count not reliable]** | 3: 1:1 59%, 1:2 15%, 2:5 26% | C (16% chords, 5.75 busiest, bass 1.27) | priolin-3629956: 25 signs, 15 small, 78.0% | 8: 1, 2, 4, 5, 24, 32, 33, 48 |
| Gavotte I | 69 | 35: 8 (bars 1-8) + 26 (bars 9-34) | 2: 1:1 56%, 2:5 44% | A (0% chords, 2.75 busiest, bass 1.58) | priolin-3629956: 3 signs, 2 small, 88.9% | 10: 3, 4, 5, 8, 15, 17, 19, 22 ... (+2) |
| Gavotte II | 33 | 17: 4 (bars 1-4) + 12 (bars 5-16) [found with the relaxed search] | 3: 1:1 54%, 2:5 36%, 2:6 10% | B (17% chords, 2.0 busiest, bass 1.03) | priolin-3629956: 0 signs, 0 small, 94.4% | 5: 4, 5, 7, 13, 17 |
| Gavotte I da capo | 35 | 35: a written-out copy of Gavotte I (100.0% of notes alike) | 2: 1:1 56%, 2:5 44% | A (0% chords, 2.75 busiest, bass 1.57) | priolin-3629956: 0 signs, 0 small, - | none flagged |
| Gigue | 89 | 44 + upbeat: 20 (bars 0-20) + 24 (bars 21-44) | 2: 1:1 54%, 2:5 46% | A (6% chords, 2.0 busiest, bass 1.41) | priolin-3629956: 4 signs, 0 small, 99.2% | 5: 2, 10, 13, 20, 25 |

Tempo candidates found in the files (the typesetters' own marks are noted; none of these is Bach's text until read in the print): 
- Prelude: bar 1: word ['Allegro'] in priolin-3629956
- Allemande: bar 0: word ['Allegro moderato'] in priolin-3629956
- Allemande: bar 0: word ['Allegro moderato'] in priolin-3607621
- Courante: bar 0: word ['Allegro vivace'] in priolin-3629956
- Sarabande: bar 1: word ['Andante sostenuto'] in priolin-3629956
- Gavotte II: bar 1: word ["L'istesso tempo"] in priolin-3629956
- Gigue: bar 0: word ['Molto allegro'] in priolin-3629956

### English Suite No. 4 in F major, BWV 809

Notes: verits99 score 775341 (CC0 by the dataset). Files: `data/sources/bach-809/`.

| Movement | File measures | Print bars once (halves, first time through) | Layers | D1078 fit | Second source: signs, agreement | Bars to read against the print |
|---|---|---|---|---|---|---|
| Prelude | 108 | 108: none written out; the last 20 measures repeat the opening (da capo inside?) | 3: 1:1 47%, 1:2 11%, 2:5 42% | A (13% chords, 4.0 busiest, bass 2.86) | none (verits99 alone) | whole movement (single source) |
| Allemande | 49 | 24 + upbeat: 12 (bars 0-12) + 12 (bars 13-24) | 3: 1:1 49%, 1:2 12%, 2:5 39% | A (9% chords, 5.25 busiest, bass 3.11) | none (verits99 alone) | whole movement (single source) |
| Courante | 42 | 20 + upbeat: 8 (bars 0-8) + 12 (bars 9-20) | 2: 1:1 63%, 2:5 37% | A (4% chords, 5.0 busiest, bass 1.43) | none (verits99 alone) | whole movement (single source) |
| Sarabande | 49 | 24: 8 (bars 1-8) + 16 (bars 9-24) | 4: 1:1 48%, 1:2 18%, 2:5 17%, 2:6 17% | B (31% chords, 5.0 busiest, bass 0.99) | none (verits99 alone) | whole movement (single source) |
| Menuet I | 64 | 32: 16 (bars 1-16) + 16 (bars 17-32) | 2: 1:1 61%, 2:5 39% | A (0% chords, 4.5 busiest, bass 1.61) | none (verits99 alone) | whole movement (single source) |
| Menuet II | 64 | 32: 8 (bars 1-8) + 24 (bars 9-32) | 2: 1:1 55%, 2:5 45% | A (4% chords, 4.75 busiest, bass 1.85) | none (verits99 alone) | whole movement (single source) |
| Menuet I da capo | 32 | 32: a written-out copy of Menuet I (100.0% of notes alike) | 2: 1:1 62%, 2:5 38% | A (0% chords, 4.5 busiest, bass 1.58) | none (verits99 alone) | whole movement (single source) |
| Gigue | 105 | 52 + upbeat: 24 (bars 0-24) + 28 (bars 25-52) | 2: 1:1 56%, 2:5 44% | A (1% chords, 2.25 busiest, bass 1.47) | none (verits99 alone) | whole movement (single source) |

Tempo candidates found in the files (the typesetters' own marks are noted; none of these is Bach's text until read in the print): none.

### English Suite No. 5 in E minor, BWV 810

Notes: verits99 score 778371 (CC0 by the dataset). Files: `data/sources/bach-810/`.

| Movement | File measures | Print bars once (halves, first time through) | Layers | D1078 fit | Second source: signs, agreement | Bars to read against the print |
|---|---|---|---|---|---|---|
| Prelude | 156 | 156: none written out; the last 40 measures repeat the opening (da capo inside?) | 3: 1:1 43%, 1:2 18%, 2:5 39% | A (10% chords, 4.25 busiest, bass 2.71) | none (verits99 alone) | whole movement (single source) |
| Allemande | 49 | 24 + upbeat: 12 (bars 0-12) + 12 (bars 13-24) | 2: 1:1 58%, 2:5 42% | A (7% chords, 4.75 busiest, bass 2.73) | none (verits99 alone) | whole movement (single source) |
| Courante | 58 | 28 + upbeat: 12 (bars 0-12) + 16 (bars 13-28) | 2: 1:1 68%, 2:5 32% | A (10% chords, 4.5 busiest, bass 1.29) | none (verits99 alone) | whole movement (single source) |
| Sarabande | 48 | 24: 8 (bars 1-8) + 16 (bars 9-24) | 3: 1:1 45%, 1:2 26%, 2:5 29% | C (39% chords, 3.25 busiest, bass 1.72) | none (verits99 alone) | whole movement (single source) |
| Passepied I | 81 | 80 + upbeat: none written out **[not found (the file may write each half once, or vary its repeats); once-through count not reliable]** | 2: 1:1 56%, 2:5 44% | A (0% chords, 4.0 busiest, bass 2.62) | none (verits99 alone) | whole movement (single source) |
| Passepied II | 49 | 25: 8 (bars 1-8) + 16 (bars 9-24) | 3: 1:1 45%, 1:2 29%, 2:5 26% | B (32% chords, 3.75 busiest, bass 1.47) | none (verits99 alone) | whole movement (single source) |
| Passepied I da capo | 82 | 81: a written-out copy of Passepied I (100.0% of notes alike) | 2: 1:1 56%, 2:5 44% | A (0% chords, 4.0 busiest, bass 2.6) | none (verits99 alone) | whole movement (single source) |
| Gigue | 192 | 96: 48 (bars 1-48) + 48 (bars 49-96) | 3: 1:1 38%, 1:2 22%, 2:5 40% | B (16% chords, 4.0 busiest, bass 2.43) | none (verits99 alone) | whole movement (single source) |

Tempo candidates found in the files (the typesetters' own marks are noted; none of these is Bach's text until read in the print): none.

### English Suite No. 6 in D minor, BWV 811

Notes: verits99 score 779796 (CC0 by the dataset). Files: `data/sources/bach-811/`.

| Movement | File measures | Print bars once (halves, first time through) | Layers | D1078 fit | Second source: signs, agreement | Bars to read against the print |
|---|---|---|---|---|---|---|
| Prelude | 195 | 195: none written out | 2: 1:1 61%, 2:5 39% | A (9% chords, 4.0 busiest, bass 1.94) | none (verits99 alone) | whole movement (single source) |
| Allemande | 49 | 24 + upbeat: 12 (bars 0-12) + 12 (bars 13-24) | 4: 1:1 46%, 1:2 10%, 2:5 35%, 2:6 9% | C (14% chords, 5.5 busiest, bass 3.22) | none (verits99 alone) | whole movement (single source) |
| Courante | 66 | 32 + upbeat: 16 (bars 0-16) + 16 (bars 17-32) | 2: 1:1 61%, 2:5 39% | A (2% chords, 4.75 busiest, bass 1.64) | none (verits99 alone) | whole movement (single source) |
| Sarabande | 49 | 24: 8 (bars 1-8) + 16 (bars 9-24) | 4: 1:1 50%, 1:2 16%, 2:5 14%, 2:6 20% | B (20% chords, 5.0 busiest, bass 0.66) | none (verits99 alone) | whole movement (single source) |
| Double | 48 | 24: 8 (bars 1-8) + 16 (bars 9-24) | 4: 1:1 46%, 1:2 18%, 2:5 22%, 2:6 14% | B (13% chords, 2.25 busiest, bass 0.98) | none (verits99 alone) | whole movement (single source) |
| Gavotte I | 65 | 32 + upbeat: 8 (bars 0-8) + 24 (bars 9-32) | 3: 1:1 42%, 1:2 21%, 2:5 37% | B (21% chords, 4.0 busiest, bass 1.62) | none (verits99 alone) | whole movement (single source) |
| Gavotte II | 49 | 25: 8 (bars 1-8) + 16 (bars 9-24) | 2: 1:1 53%, 2:5 47% | A (0% chords, 4.0 busiest, bass 1.98) | none (verits99 alone) | whole movement (single source) |
| Gavotte I da capo | 33 | 33: a written-out copy of Gavotte I (100.0% of notes alike) | 3: 1:1 42%, 1:2 21%, 2:5 36% | B (21% chords, 4.0 busiest, bass 1.59) | none (verits99 alone) | whole movement (single source) |
| Gigue | 112 | 56: 24 (bars 1-24) + 32 (bars 25-56) | 3: 1:1 43%, 1:2 14%, 2:5 43% | C (14% chords, 8.0 busiest, bass 4.1) | none (verits99 alone) | whole movement (single source) |

Tempo candidates found in the files (the typesetters' own marks are noted; none of these is Bach's text until read in the print): 
- Prelude: bar 1 (file measure 0): word "Allegro" (typesetter's)
- Prelude: bar 37 (file measure 36): word "Adagio" (typesetter's)
- Prelude: bar 37: metronome mark sound=72 (typesetter's)
- Prelude: bar 38 (file measure 37): word "Allegro" (typesetter's)
- Prelude: bar 38: metronome mark sound=132 (typesetter's)

### French Suite No. 1 in D minor, BWV 812

Notes: verits99 score 757631 (CC0 by the dataset). Files: `data/sources/bach-812/`.

| Movement | File measures | Print bars once (halves, first time through) | Layers | D1078 fit | Second source: signs, agreement | Bars to read against the print |
|---|---|---|---|---|---|---|
| Allemande | 49 | 24 + upbeat: 12 (bars 0-12) + 12 (bars 13-24) | 3: 1:1 48%, 1:2 18%, 2:5 34% | A (11% chords, 4.75 busiest, bass 2.09) | pental-fs1: 11 signs, 0 small, 95.4% | 11: 2, 7, 12, 13, 14, 15, 16, 17 ... (+3) |
| Courante | 50 | 24 + upbeat: 10 (bars 0-10) + 14 (bars 11-24) | 3: 1:1 43%, 1:2 19%, 2:5 38% | B (18% chords, 2.0 busiest, bass 1.3) | pental-fs1: 6 signs, 0 small, 96.9% | 11: 1, 3, 6, 7, 10, 11, 13, 15 ... (+3) |
| Sarabande | 49 | 24: 8 (bars 1-8) + 16 (bars 9-24) | 4: 1:1 34%, 1:2 22%, 2:5 27%, 2:6 17% | C (50% chords, 2.0 busiest, bass 1.36) | none (verits99 alone) | whole movement (single source) |
| Menuet I | 48 | 24: 8 (bars 1-8) + 16 (bars 9-24) | 4: 1:1 38%, 1:2 18%, 2:2 13%, 2:5 31% | B (22% chords, 2.75 busiest, bass 1.47) | pental-fs1: 5 signs, 6 small, 93.6% | 2: 1, 22 |
| Menuet II | 81 | 40: 16 (bars 1-16) + 24 (bars 17-40) | 3: 1:1 44%, 1:2 15%, 2:5 41% | B (21% chords, 3.5 busiest, bass 1.79) | pental-fs1: 4 signs, 1 small, 96.5% | 3: 18, 19, 22 |
| Gigue | 56 | 28: 12 (bars 1-12) + 16 (bars 13-28) | 3: 1:1 37%, 1:2 27%, 2:5 35% | A (14% chords, 4.5 busiest, bass 1.96) | none (verits99 alone) | whole movement (single source) |

Tempo candidates found in the files (the typesetters' own marks are noted; none of these is Bach's text until read in the print): 
- Allemande: bar 0 (file measure 0): word "Andante" (typesetter's)
- Allemande: bar 0: word ['Molto moderato (sonore)'] in pental-fs1
- Courante: bar 0: word ['Molto  Allegro'] in pental-fs1
- Menuet I: bar 1: word ['Moderato'] in pental-fs1

### French Suite No. 2 in C minor, BWV 813

Notes: verits99 score 759376 (CC0 by the dataset). Files: `data/sources/bach-813/`.

| Movement | File measures | Print bars once (halves, first time through) | Layers | D1078 fit | Second source: signs, agreement | Bars to read against the print |
|---|---|---|---|---|---|---|
| Allemande | 38 | 18 + upbeat: 8 (bars 0-8) + 10 (bars 9-18) | 4: 1:1 48%, 1:2 22%, 2:5 19%, 2:6 11% | A (15% chords, 5.25 busiest, bass 1.92) | none (verits99 alone) | whole movement (single source) |
| Courante | 115 | 57: 24 (bars 1-24) + 33 (bars 25-57) | 2: 1:1 62%, 2:5 38% | A (4% chords, 3.5 busiest, bass 1.22) | none (verits99 alone) | whole movement (single source) |
| Sarabande | 49 | 24: 8 (bars 1-8) + 16 (bars 9-24) | 3: 1:1 57%, 2:5 22%, 2:6 21% | A (15% chords, 4.0 busiest, bass 1.77) | none (verits99 alone) | whole movement (single source) |
| Air | 33 | 16: 4 (bars 1-4) + 12 (bars 5-16) [found with the relaxed search] | 2: 1:1 55%, 2:5 45% | A (0% chords, 4.0 busiest, bass 2.6) | none (verits99 alone) | whole movement (single source) |
| Menuet | 50 | 24 + upbeat: 6 (bars 0-6) + 18 (bars 7-24) | 2: 1:1 68%, 2:5 32% | B (0% chords, 2.75 busiest, bass 1.02) | none (verits99 alone) | whole movement (single source) |
| Gigue | 169 | 84 + upbeat: 32 (bars 0-32) + 52 (bars 33-84) | 2: 1:1 53%, 2:5 47% | A (0% chords, 2.25 busiest, bass 1.57) | none (verits99 alone) | whole movement (single source) |

Tempo candidates found in the files (the typesetters' own marks are noted; none of these is Bach's text until read in the print): 
- Allemande: bar 0 (file measure 0): word "Adagio" (typesetter's)

### French Suite No. 3 in B minor, BWV 814

Notes: verits99 score 762581 (CC0 by the dataset). Files: `data/sources/bach-814/`.

| Movement | File measures | Print bars once (halves, first time through) | Layers | D1078 fit | Second source: signs, agreement | Bars to read against the print |
|---|---|---|---|---|---|---|
| Allemande | 49 | 24 + upbeat: 12 (bars 0-12) + 12 (bars 13-24) | 2: 1:1 55%, 2:5 45% | A (1% chords, 4.0 busiest, bass 2.4) | mutopia-100 (private check, CC BY-SA): 8 signs, 0 small, 98.6% | 3: 12, 18, 20 |
| Courante | 58 | 28 + upbeat: 12 (bars 0-12) + 16 (bars 13-28) | 3: 1:1 47%, 1:2 11%, 2:5 42% | A (9% chords, 3.5 busiest, bass 1.52) | mutopia-100 (private check, CC BY-SA): 12 signs, 0 small, 97.7% | 4: 1, 5, 12, 26 |
| Sarabande | 49 | 24: 8 (bars 1-8) + 16 (bars 9-24) | 3: 1:1 51%, 2:5 39%, 2:6 10% | B (19% chords, 4.0 busiest, bass 2.11) | mutopia-100 (private check, CC BY-SA): 1 signs, 0 small, 97.2%<br>jadr-5938339: 5 signs, 2 small, 98.3% | 11: 4, 6, 7, 8, 10, 16, 18, 19 ... (+3) |
| Anglaise | 65 | 32: 8 (bars 1-8) + 24 (bars 9-32) | 3: 1:1 55%, 2:5 33%, 2:6 12% | B (16% chords, 2.0 busiest, bass 1.19) | mutopia-100 (private check, CC BY-SA): 1 signs, 0 small, 98.1% | 6: 11, 12, 13, 16, 25, 28 |
| Menuet | 72 | 36: 16 (bars 1-16) + 20 (bars 17-36) | 2: 1:1 58%, 2:5 42% | A (0% chords, 2.0 busiest, bass 1.25) | mutopia-100 (private check, CC BY-SA): 0 signs, 0 small, 86.1% (91.0% no octave) | 12: 6, 16, 17, 19, 20, 22, 24, 26 ... (+4) |
| Trio | 48 | 24: 8 (bars 1-8) + 16 (bars 9-24) | 3: 1:1 48%, 1:2 24%, 2:5 28% | B (30% chords, 2.25 busiest, bass 0.92) | mutopia-100 (private check, CC BY-SA): 0 signs, 0 small, 99.5% | 2: 1, 2 |
| Menuet da capo | 36 | 36: a written-out copy of Menuet (100.0% of notes alike) | 2: 1:1 58%, 2:5 42% | A (0% chords, 2.0 busiest, bass 1.24) | none (verits99 alone) | whole movement (single source) |
| Gigue | 137 | 68 + upbeat: 34 (bars 0-34) + 34 (bars 35-68) | 2: 1:1 51%, 2:5 49% | A (0% chords, 4.0 busiest, bass 3.11) | mutopia-100 (private check, CC BY-SA): 2 signs, 0 small, 99.2% | 4: 19, 31, 44, 57 |

Tempo candidates found in the files (the typesetters' own marks are noted; none of these is Bach's text until read in the print): none.

### French Suite No. 4 in E-flat major, BWV 815

Notes: verits99 score 762891 (CC0 by the dataset). Files: `data/sources/bach-815/`.

| Movement | File measures | Print bars once (halves, first time through) | Layers | D1078 fit | Second source: signs, agreement | Bars to read against the print |
|---|---|---|---|---|---|---|
| Allemande | 41 | 20 + upbeat: 10 (bars 0-10) + 10 (bars 11-20) | 3: 1:1 56%, 1:2 20%, 2:5 24% | A (13% chords, 4.0 busiest, bass 1.43) | none (verits99 alone) | whole movement (single source) |
| Courante | 74 | 36 + upbeat: 16 (bars 0-16) + 20 (bars 17-36) | 2: 1:1 59%, 2:5 41% | A (0% chords, 3.0 busiest, bass 1.86) | none (verits99 alone) | whole movement (single source) |
| Sarabande | 49 | 24: 8 (bars 1-8) + 16 (bars 9-24) | 3: 1:1 50%, 1:2 15%, 2:5 35% | B (19% chords, 3.5 busiest, bass 1.69) | none (verits99 alone) | whole movement (single source) |
| Gavotte | 45 | 22: 8 (bars 1-8) + 14 (bars 9-22) | 2: 1:1 55%, 2:5 45% | A (1% chords, 2.0 busiest, bass 1.46) | none (verits99 alone) | whole movement (single source) |
| Menuet | 33 | 16: 8 (bars 1-8) + 8 (bars 9-16) | 2: 1:1 67%, 2:5 33% | A (0% chords, 5.0 busiest, bass 1.38) | none (verits99 alone) | whole movement (single source) |
| Air | 45 | 22: 6 (bars 1-6) + 16 (bars 7-22) | 2: 1:1 65%, 2:5 35% | A (0% chords, 4.0 busiest, bass 1.72) | none (verits99 alone) | whole movement (single source) |
| Gigue | 120 | 60: 26 (bars 1-26) + 34 (bars 27-60) | 2: 1:1 55%, 2:5 45% | A (3% chords, 4.0 busiest, bass 1.87) | none (verits99 alone) | whole movement (single source) |

Tempo candidates found in the files (the typesetters' own marks are noted; none of these is Bach's text until read in the print): none.

### French Suite No. 6 in E major, BWV 817

Notes: verits99 score 765086 (CC0 by the dataset). Files: `data/sources/bach-817/`.

| Movement | File measures | Print bars once (halves, first time through) | Layers | D1078 fit | Second source: signs, agreement | Bars to read against the print |
|---|---|---|---|---|---|---|
| Allemande | 57 | 28 + upbeat: 12 (bars 0-12) + 16 (bars 13-28) | 2: 1:1 59%, 2:5 41% | A (0% chords, 4.0 busiest, bass 2.46) | mutopia-1935 (private check, CC BY-SA): 3 signs, 0 small, 98.8% | 3: 6, 11, 16 |
| Courante | 66 | 32 + upbeat: 16 (bars 0-16) + 16 (bars 17-32) | 2: 1:1 66%, 2:5 34% | A (1% chords, 4.0 busiest, bass 1.57) | mutopia-1935 (private check, CC BY-SA): 1 signs, 0 small, 98.8% | 6: 10, 15, 21, 25, 28, 29 |
| Sarabande | 48 | 24: 8 (bars 1-8) + 16 (bars 9-24) | 4: 1:1 42%, 1:2 15%, 2:5 29%, 2:6 14% | B (21% chords, 4.25 busiest, bass 1.92) | mutopia-1935 (private check, CC BY-SA): 9 signs, 0 small, 93.8% | 7: 6, 7, 8, 10, 11, 12, 16 |
| Gavotte | 41 | 20 + upbeat: 8 (bars 0-8) + 12 (bars 9-20) | 3: 1:1 39%, 1:2 25%, 2:5 36% | B (33% chords, 2.0 busiest, bass 1.17) | mutopia-1935 (private check, CC BY-SA): 0 signs, 0 small, 98.8% | 3: 7, 10, 16 |
| Polonaise | 49 | 24: 8 (bars 1-8) + 16 (bars 9-24) | 2: 1:1 53%, 2:5 47% | A (0% chords, 3.25 busiest, bass 1.96) | mutopia-1935 (private check, CC BY-SA): 4 signs, 1 small, 99.6% | 2: 4, 17 |
| Menuet | 48 | 24: 8 (bars 1-8) + 16 (bars 9-24) | 3: 1:1 58%, 1:2 12%, 2:5 30% | B (11% chords, 2.0 busiest, bass 0.83) | mutopia-1935 (private check, CC BY-SA): 1 signs, 0 small, 98.5% | 1: 15 |
| Bourree | 85 | 42 + upbeat: 12 (bars 0-12) + 30 (bars 13-42) | 2: 1:1 53%, 2:5 47% | A (0% chords, 2.0 busiest, bass 1.5) | mutopia-1935 (private check, CC BY-SA): 0 signs, 0 small, 100.0% | none flagged |
| Gigue | 97 | 48 + upbeat: 24 (bars 0-24) + 24 (bars 25-48) | 2: 1:1 63%, 2:5 37% | A (0% chords, 4.25 busiest, bass 1.92) | mutopia-1935 (private check, CC BY-SA): 2 signs, 0 small, 99.5% | 3: 25, 30, 36 |

Tempo candidates found in the files (the typesetters' own marks are noted; none of these is Bach's text until read in the print): 
- Sarabande: words in mutopia-1935's LilyPond text: ['Span_arpeggio_engraver']
- Polonaise: words in mutopia-1935's LilyPond text: ['Allegretto Grazioso']

### Partita No. 1 in B-flat major, BWV 825

Notes: Mutopia piece 474 (public domain), verits99 score 785016 as the check. Files: `data/sources/bach-825/`.

| Movement | File measures | Print bars once (halves, first time through) | Layers | D1078 fit | Second source: signs, agreement | Bars to read against the print |
|---|---|---|---|---|---|---|
| Praeludium | 21 | 21: none written out | 3: 1:1 47%, 1:2 20%, 2:5 33% | C (15% chords, 5.5 busiest, bass 2.51) | mutopia-474: 18 signs, 0 small, 94.9%<br>tonic64-p1: 21 signs, 1 small, 94.9%<br>markpearse-6288669: 21 signs, 0 small, 94.7% | 6: 8, 10, 11, 14, 15, 16 |
| Allemande | 77 | 38 + upbeat: 18 (bars 0-18) + 20 (bars 19-38) [found with the relaxed search] | 2: 1:1 66%, 2:5 34% | A (1% chords, 4.0 busiest, bass 1.89) | mutopia-474: 9 signs, 0 small, 98.5%<br>tonic64-p1: 10 signs, 0 small, 98.7%<br>markpearse-6288669: 10 signs, 0 small, 98.5% | 8: 5, 7, 18, 21, 23, 25, 34, 35 |
| Corrente | 150 | 88 + upbeat: 60 (bars 0-81) **[partly found: 28 bars sit in no written-out repeat; once-through count not reliable]** | 2: 1:1 59%, 2:5 41% | A (1% chords, 3.75 busiest, bass 1.97) | mutopia-474: 11 signs, 0 small, 83.8%<br>tonic64-p1: 17 signs, 2 small, 94.7%<br>markpearse-6288669: 13 signs, 0 small, 84.4% | 38: 1, 2, 3, 4, 6, 8, 10, 11 ... (+30) |
| Sarabande | 57 | 28: 12 (bars 1-12) + 16 (bars 13-28) | 2: 1:1 74%, 2:5 26% | C (7% chords, 6.5 busiest, bass 1.43) | mutopia-474: 15 signs, 0 small, 93.4% (was 70.8% before the reader fix)<br>tonic64-p1: 16 signs, 13 small, 78.3%<br>markpearse-6288669: 15 signs, 0 small, 92.2% | 9: 5, 7, 12, 13, 14, 15, 20, 22 ... (+1) |
| Menuet I | 76 | 38: 16 (bars 1-16) + 22 (bars 17-38) | 2: 1:1 67%, 2:5 33% | B (0% chords, 2.0 busiest, bass 0.96) | mutopia-474: 0 signs, 0 small, 100.0%<br>tonic64-p1: 0 signs, 0 small, 99.7%<br>markpearse-6288669: 0 signs, 0 small, 100.0% | 1: 38 |
| Menuet II | 32 | 16: 8 (bars 1-8) + 8 (bars 9-16) | 4: 1:1 32%, 1:2 23%, 2:5 26%, 2:6 20% | C (51% chords, 1.5 busiest, bass 0.9) | mutopia-474: 0 signs, 2 small, 99.2%<br>tonic64-p1: 4 signs, 9 small, 94.7%<br>markpearse-6288669: 0 signs, 2 small, 99.2% | 2: 13, 14 |
| Menuet I da capo | 39 | 38: a written-out copy of Menuet I (100.0% of notes alike) | 2: 1:1 66%, 2:5 34% | B (0% chords, 2.0 busiest, bass 0.97) | mutopia-474: 0 signs, 0 small, -<br>tonic64-p1: 0 signs, 0 small, -<br>markpearse-6288669: 0 signs, 0 small, - | none flagged |
| Giga | 96 | 48: 16 (bars 1-16) + 32 (bars 17-48) | 3: 1:1 31%, 1:5 60%, 2:5 9% | B (0% chords, 3.0 busiest, bass 0.44) | mutopia-474: 2 signs, 0 small, 59.9% (was 0.9% before the reader fix; *simile* chords)<br>tonic64-p1: 2 signs, 0 small, 98.4%<br>markpearse-6288669: 2 signs, 0 small, 98.4% | 43: 2, 3, 4, 6, 8, 9, 10, 11 ... (+35) |

Tempo candidates found in the files (the typesetters' own marks are noted; none of these is Bach's text until read in the print): 
- Praeludium: bar 1 (file measure 0): word "Adagio" (typesetter's)
- Praeludium: bar 1: word ['Moderato'] in markpearse-6288669

### Partita No. 2 in C minor, BWV 826

Notes: verits99 score 787496 (CC0 by the dataset). Files: `data/sources/bach-826/`.

| Movement | File measures | Print bars once (halves, first time through) | Layers | D1078 fit | Second source: signs, agreement | Bars to read against the print |
|---|---|---|---|---|---|---|
| Sinfonia | 91 | 91: none written out | 2: 1:1 62%, 2:5 38% | C (3% chords, 6.0 busiest, bass 2.26) | mutopia-602: 4 signs, 0 small, 97.7% (was 7.3% before the reader fix)<br>markpearse-6296123: 6 signs, 0 small, 98.0% | 15: 1, 3, 5, 21, 25, 28, 41, 52 ... (+7) |
| Allemande | 65 | 32 + upbeat: 16 (bars 0-16) + 16 (bars 17-32) | 2: 1:1 54%, 2:5 46% | A (4% chords, 4.0 busiest, bass 2.93) | mutopia-602: 5 signs, 0 small, 98.2%<br>markpearse-6296123: 5 signs, 0 small, 98.2% | 10: 3, 4, 5, 6, 7, 11, 16, 19 ... (+2) |
| Courante | 50 | 24 + upbeat: 12 (bars 0-12) + 12 (bars 13-24) | 3: 1:1 52%, 1:2 20%, 2:5 27% | A (11% chords, 4.25 busiest, bass 1.33) | markpearse-6296123: 12 signs, 0 small, 95.6% | 7: 2, 5, 7, 8, 9, 12, 24 |
| Sarabande | 49 | 24: 8 (bars 1-8) + 16 (bars 9-24) | 2: 1:1 57%, 2:5 43% | A (4% chords, 4.0 busiest, bass 2.49) | markpearse-6296123: 1 signs, 0 small, 98.4% | 6: 3, 9, 10, 11, 12, 19 |
| Rondeaux | 113 | 112: none written out | 2: 1:1 57%, 2:5 43% | A (1% chords, 4.0 busiest, bass 1.95) | markpearse-6296123: 1 signs, 1 small, 99.4% | 4: 33, 81, 86, 88 |
| Capriccio | 192 | 96: 48 (bars 1-48) + 48 (bars 49-96) | 3: 1:1 39%, 1:2 24%, 2:5 37% | A (15% chords, 4.0 busiest, bass 2.42) | markpearse-6296123: 1 signs, 0 small, 99.7% | 4: 6, 18, 46, 65 |

Tempo candidates found in the files (the typesetters' own marks are noted; none of these is Bach's text until read in the print): 
- Sinfonia: bar 8: metronome mark quarter=60, sound=60 (typesetter's)
- Sinfonia: bar 30 (file measure 29): metre 4/4 to 3/4
- Sinfonia: bar 30 (file measure 29): word "Allegro" (typesetter's)
- Sinfonia: bar 30: metronome mark sound=132 (typesetter's)
- Sinfonia: bar 1: word ['Grave. Adagio.'] in markpearse-6296123
- Sinfonia: bar 8: word ['Andante.'] in markpearse-6296123

### Partita No. 3 in A minor, BWV 827

Notes: verits99 score 789831 (CC0 by the dataset). Files: `data/sources/bach-827/`.

| Movement | File measures | Print bars once (halves, first time through) | Layers | D1078 fit | Second source: signs, agreement | Bars to read against the print |
|---|---|---|---|---|---|---|
| Fantasia | 120 | 120: none written out | 2: 1:1 57%, 2:5 43% | A (0% chords, 4.0 busiest, bass 2.61) | pental-seven-files: 5 signs, 0 small, 98.3%<br>pental-whole-6302392: 6 signs, 0 small, 97.8% | 10: 11, 31, 44, 47, 55, 70, 85, 101 ... (+2) |
| Allemande | 33 | 17: 8 (bars 1-8) + 8 (bars 9-16) | 4: 1:1 47%, 1:2 20%, 2:5 22%, 2:6 10% | C (13% chords, 8.5 busiest, bass 2.79) | pental-seven-files: 14 signs, 0 small, 93.2%<br>pental-whole-6302392: 15 signs, 0 small, 92.6% | 9: 1, 2, 4, 11, 12, 13, 14, 15 ... (+1) |
| Corrente | 114 | 56 + upbeat: 20 (bars 0-20) + 36 (bars 21-56) | 2: 1:1 56%, 2:5 44% | A (1% chords, 4.0 busiest, bass 2.51) | pental-seven-files: 8 signs, 0 small, 98.1%<br>pental-whole-6302392: 9 signs, 0 small, 97.9% | 9: 10, 12, 16, 20, 23, 28, 34, 44 ... (+1) |
| Sarabande | 57 | 29: 12 (bars 1-12) + 16 (bars 13-28) | 3: 1:1 46%, 1:2 17%, 2:5 37% | C (19% chords, 5.75 busiest, bass 2.85) | pental-seven-files: 18 signs, 0 small, 91.3%<br>pental-whole-6302392: 18 signs, 0 small, 91.8% | 7: 1, 5, 10, 16, 20, 21, 24 |
| Burlesca | 80 | 40: 16 (bars 1-16) + 24 (bars 17-40) | 3: 1:1 53%, 1:2 12%, 2:5 36% | A (7% chords, 4.25 busiest, bass 1.9) | pental-seven-files: 11 signs, 0 small, 96.9%<br>pental-whole-6302392: 11 signs, 0 small, 97.2% | 5: 10, 12, 21, 26, 28 |
| Scherzo | 65 | 32 + upbeat: 12 (bars 0-12) + 20 (bars 13-32) | 2: 1:1 60%, 2:5 40% | A (7% chords, 4.0 busiest, bass 1.86) | pental-seven-files: 4 signs, 0 small, 96.1%<br>pental-whole-6302392: 3 signs, 0 small, 96.6% | 6: 2, 4, 11, 14, 28, 32 |
| Gigue | 101 | 50 + upbeat: 24 (bars 0-24) + 26 (bars 25-50) | 4: 1:1 35%, 1:2 19%, 2:2 9%, 2:5 37% | A (12% chords, 2.0 busiest, bass 1.48) | pental-seven-files: 2 signs, 0 small, 97.8%<br>pental-whole-6302392: 2 signs, 0 small, 98.1% | 14: 3, 6, 8, 12, 13, 14, 15, 18 ... (+6) |

Tempo candidates found in the files (the typesetters' own marks are noted; none of these is Bach's text until read in the print): 
- Fantasia: bar 1: word ['Allegro moderato.'] in pental-seven-files
- Fantasia: bar 1: word ['Moderato'] in pental-whole-6302392
- Allemande: bar 1: word ['Andante.'] in pental-seven-files
- Corrente: bar 0: word ['Allegro.'] in pental-seven-files
- Burlesca: bar 1: word ['Allegro.'] in pental-seven-files
- Burlesca: bar 1: word ['Allegro.'] in pental-whole-6302392
- Scherzo: bar 0: word ['Allegro vivace.'] in pental-seven-files
- Scherzo: bar 0: word ['Allegro vivace.'] in pental-whole-6302392
- Gigue: bar 0: word ['Molto Allegro.'] in pental-seven-files
- Gigue: bar 0: word ['Molto Allegro.'] in pental-whole-6302392

### Partita No. 4 in D major, BWV 828

Notes: verits99 score 790836 (CC0 by the dataset). Files: `data/sources/bach-828/`.

| Movement | File measures | Print bars once (halves, first time through) | Layers | D1078 fit | Second source: signs, agreement | Bars to read against the print |
|---|---|---|---|---|---|---|
| Ouverture | 128 | 110: 18 (bars 1-18) | 3: 1:1 51%, 1:2 14%, 2:5 35% | A (10% chords, 4.25 busiest, bass 1.78) | mutopia-2114 (private check, CC BY-SA): 27 signs, 7 small, 80.2% | 26: 6, 9, 18, 19, 25, 27, 33, 37 ... (+18) |
| Allemande | 113 | 56 + upbeat: 24 (bars 0-24) + 32 (bars 25-56) | 3: 1:1 67%, 2:5 20%, 2:6 13% | C (7% chords, 5.5 busiest, bass 1.83) | mutopia-2114 (private check, CC BY-SA): 7 signs, 0 small, 84.9% | 11: 8, 12, 16, 17, 20, 23, 31, 45 ... (+3) |
| Courante | 81 | 40 + upbeat: 16 (bars 0-16) + 24 (bars 17-40) | 2: 1:1 62%, 2:5 38% | A (12% chords, 3.0 busiest, bass 1.37) | mutopia-2114 (private check, CC BY-SA): 27 signs, 12 small, 67.7% | 6: 16, 25, 33, 37, 39, 40 |
| Aria | 106 | 52 + upbeat: 16 (bars 0-16) + 36 (bars 17-52) | 2: 1:1 56%, 2:5 44% | A (10% chords, 4.0 busiest, bass 2.09) | mutopia-2114 (private check, CC BY-SA): 7 signs, 0 small, 98.2% | 1: 5 |
| Sarabande | 77 | 38: 12 (bars 1-12) + 26 (bars 13-38) | 2: 1:1 72%, 2:5 28% | C (3% chords, 7.0 busiest, bass 1.81) | mutopia-2114 (private check, CC BY-SA): 4 signs, 1 small, 99.3% | 2: 28, 36 |
| Menuet | 57 | 28: 8 (bars 1-8) + 20 (bars 9-28) | 3: 1:1 55%, 2:5 31%, 2:6 14% | B (16% chords, 3.0 busiest, bass 1.4) | mutopia-2114 (private check, CC BY-SA): 6 signs, 0 small, 89.4% | 15: 3, 6, 13, 14, 15, 17, 18, 19 ... (+7) |
| Gigue | 192 | 96: 48 (bars 1-48) + 48 (bars 49-96) | 3: 1:1 42%, 1:2 16%, 2:5 41% | A (12% chords, 4.0 busiest, bass 2.28) | mutopia-2114 (private check, CC BY-SA): 0 signs, 0 small, 98.7% | 19: 6, 18, 23, 25, 29, 30, 32, 33 ... (+11) |

Tempo candidates found in the files (the typesetters' own marks are noted; none of these is Bach's text until read in the print): 
- Ouverture: bar 1 (file measure 0): word "Adagio" (typesetter's)
- Ouverture: bar 18 (file measure 35): metre 2/2 to 9/8
- Ouverture: bar 18 (file measure 35): word "Allegro" (typesetter's)
- Ouverture: bar 18: metronome mark sound=132 (typesetter's)
- Ouverture: words in mutopia-2114's LilyPond text: ['Mark_engraver', 'Span_arpeggio_engraver']
- Allemande: words in mutopia-2114's LilyPond text: ['Mark_engraver', 'Span_arpeggio_engraver']
- Courante: words in mutopia-2114's LilyPond text: ['Mark_engraver', 'Span_arpeggio_engraver']
- Aria: words in mutopia-2114's LilyPond text: ['Mark_engraver', 'Span_arpeggio_engraver']
- Sarabande: words in mutopia-2114's LilyPond text: ['Mark_engraver', 'Span_arpeggio_engraver']
- Menuet: words in mutopia-2114's LilyPond text: ['Mark_engraver', 'Span_arpeggio_engraver']
- Gigue: words in mutopia-2114's LilyPond text: ['Mark_engraver', 'Span_arpeggio_engraver']

### Partita No. 5 in G major, BWV 829

Notes: verits99 score 792431 (CC0 by the dataset). Files: `data/sources/bach-829/`.

| Movement | File measures | Print bars once (halves, first time through) | Layers | D1078 fit | Second source: signs, agreement | Bars to read against the print |
|---|---|---|---|---|---|---|
| Praeambulum | 95 | 95: none written out | 2: 1:1 59%, 2:5 41% | A (5% chords, 4.0 busiest, bass 1.9) | mutopia-421: 0 signs, 0 small, 99.7%<br>pental-6311957: 0 signs, 0 small, 99.4% | 10: 9, 10, 16, 32, 34, 35, 37, 39 ... (+2) |
| Allemande | 57 | 28 + upbeat: 12 (bars 0-12) + 16 (bars 13-28) | 2: 1:1 57%, 2:5 43% | C (4% chords, 6.0 busiest, bass 3.37) | mutopia-421: 10 signs, 4 small, 96.0%<br>pental-6311957: 11 signs, 4 small, 95.6% | 8: 8, 12, 13, 17, 18, 21, 24, 28 |
| Corrente | 130 | 97 + upbeat: 32 (bars 0-93) **[partly found: 65 bars sit in no written-out repeat; once-through count not reliable]** | 2: 1:1 54%, 2:5 46% | A (2% chords, 4.0 busiest, bass 2.66) | mutopia-421: 2 signs, 0 small, 98.6%<br>pental-6311957: 2 signs, 0 small, 97.9% | 7: 15, 22, 59, 65, 79, 83, 91 |
| Sarabande | 81 | 40 + upbeat: 16 (bars 0-16) + 24 (bars 17-40) | 3: 1:1 45%, 1:2 27%, 2:5 28% | B (23% chords, 3.0 busiest, bass 1.23) | mutopia-421: 4 signs, 22 small, 91.5%<br>pental-6311957: 4 signs, 20 small, 93.6% | 15: 6, 7, 9, 12, 13, 15, 16, 17 ... (+7) |
| Tempo di Minuetto | 104 | 52: 12 (bars 1-12) + 40 (bars 13-52) | 3: 1:1 44%, 1:5 46%, 2:5 10% | B (4% chords, 2.0 busiest, bass 0.3) | mutopia-421: 1 signs, 0 small, 96.6%<br>pental-6311957: 1 signs, 0 small, 97.3% | 4: 12, 15, 25, 48 |
| Passepied | 97 | 48 + upbeat: 16 (bars 0-16) + 32 (bars 17-48) | 3: 1:1 48%, 1:2 15%, 2:5 37% | B (22% chords, 4.0 busiest, bass 2.19) | mutopia-421: 6 signs, 5 small, 99.5%<br>pental-6311957: 6 signs, 4 small, 96.2% | 13: 2, 4, 11, 13, 14, 16, 22, 24 ... (+5) |
| Gigue | 129 | 64 + upbeat: 32 (bars 0-32) + 32 (bars 33-64) | 3: 1:1 39%, 1:2 21%, 2:5 39% | A (11% chords, 5.0 busiest, bass 2.63) | mutopia-421: 22 signs, 0 small, 97.6%<br>pental-6311957: 22 signs, 0 small, 97.2% | 11: 13, 14, 16, 17, 24, 25, 32, 44 ... (+3) |

Tempo candidates found in the files (the typesetters' own marks are noted; none of these is Bach's text until read in the print): 
- Praeambulum: bar 1: word ['Allegro vivace.'] in pental-6311957
- Tempo di Minuetto: words in mutopia-421's LilyPond text: ['5. Tempo di Minuetta']

### Partita No. 6 in E minor, BWV 830

Notes: verits99 score 795281 (CC0 by the dataset). Files: `data/sources/bach-830/`.

| Movement | File measures | Print bars once (halves, first time through) | Layers | D1078 fit | Second source: signs, agreement | Bars to read against the print |
|---|---|---|---|---|---|---|
| Toccata | 108 | 108: none written out | 3: 1:1 52%, 1:2 11%, 2:5 37% | C (11% chords, 6.75 busiest, bass 2.38) | markpearse-6311536: 22 signs, 4 small, 96.1% | 13: 2, 18, 34, 40, 45, 50, 65, 81 ... (+5) |
| Allemanda | 41 | 20 + upbeat: 8 (bars 0-8) + 12 (bars 9-20) | 2: 1:1 59%, 2:5 41% | C (3% chords, 6.0 busiest, bass 3.01) | markpearse-6311536: 9 signs, 1 small, 97.0% | 8: 1, 2, 3, 5, 8, 9, 12, 15 |
| Corrente | 233 | 116 + upbeat: 54 (bars 0-54) + 62 (bars 55-116) | 2: 1:1 72%, 2:5 28% | C (0% chords, 8.0 busiest, bass 1.92) | markpearse-6311536: 1 signs, 0 small, 99.1% | 9: 27, 30, 39, 43, 54, 90, 92, 97 ... (+1) |
| Air | 61 | 32 + upbeat: 12 (bars 0-12) + 16 (bars 13-28) **[partly found: 4 bars sit in no written-out repeat; once-through count not reliable]** | 2: 1:1 45%, 2:5 55% | A (6% chords, 2.0 busiest, bass 1.77) | markpearse-6311536: 1 signs, 1 small, 97.0% | 3: 12, 24, 27 |
| Sarabande | 73 | 36 + upbeat: 12 (bars 0-12) + 24 (bars 13-36) | 4: 1:1 46%, 1:2 20%, 2:5 21%, 2:6 12% | C (19% chords, 6.75 busiest, bass 1.89) | markpearse-6311536: 25 signs, 11 small, 83.1% | 12: 5, 6, 7, 12, 17, 18, 19, 20 ... (+4) |
| Tempo di Gavotta | 64 | 32: 12 (bars 1-12) + 20 (bars 13-32) | 2: 1:1 53%, 2:5 47% | A (0% chords, 3.0 busiest, bass 2.14) | markpearse-6311536: 1 signs, 1 small, 7.3% (14.0% no octave) | 9: 1, 3, 4, 10, 11, 14, 19, 26 ... (+1) |
| Gigue | 104 | 52: 24 (bars 1-24) + 28 (bars 25-52) | 3: 1:1 43%, 1:2 20%, 2:5 37% | A (13% chords, 3.0 busiest, bass 1.27) | markpearse-6311536: 12 signs, 0 small, 94.3% | 17: 1, 13, 21, 23, 24, 25, 30, 31 ... (+9) |

Tempo candidates found in the files (the typesetters' own marks are noted; none of these is Bach's text until read in the print): 
- Toccata: bar 1 (file measure 0): word "Andante" (typesetter's)
- Allemanda: bar 0 (file measure 108): word "Adagio" (typesetter's)
- Corrente: bar 0 (file measure 149): word "Adagio" (typesetter's)
- Tempo di Gavotta: bar 1 (file measure 516): word "Vivace" (typesetter's)


## Tempo changes the text requires (candidates for the tempo maps, D1147; no maps written)

Bar numbers are the print's, once through; "measure" is verits99's file measure (from 0). Words and metronome marks from verits99, markpearse and the others are the typesetters' own, **not Bach's text** until read in the print. Nothing was read in the print.

| Piece | What the files show | Candidate changes (to be read in the print) |
|---|---|---|
| Partita 2, Sinfonia (91 bars, no repeats) | verits99: a metronome mark at bar 8 and the word "Allegro" at bar 30 with the metre going 4/4 to 3/4 (measure 29). markpearse's file carries the words "Grave. Adagio." at bar 1 and "Andante." at bar 8. | Three sections: bar 1 Grave Adagio, bar 8 Andante, bar 30 Allegro (3/4). Whether the print has more (a ritardando into the end) is not verified. |
| Partita 4, Ouverture (file 128 measures; once through 110 + the slow section written out twice) | verits99: the typesetter's "Adagio" at bar 1; "Allegro" at bar 18 with the metre going 2/2 to 9/8 (measure 35); no further metre or word change to the end. The slow section is repeated in the file (18 bars, as a half). | Bar 1 slow (2/2), bar 18 fast fugal section (9/8). **A return to the slow style at the end is not marked in the file**: the print must be read for it (D1078's table: "check in print"). |
| Partita 6, Toccata (108 bars) | verits99: 2/2 from first to last measure, no metre change; the typesetter's word "Andante" at bar 1 only. markpearse: no tempo word in the Toccata. | None found in the file; whether the print has a slower opening or sections is **not verified**. D1078's note ("slow opening then a fugue") rests on general knowledge, not on these files. |
| English Suite 6, Prelude (195 bars) | verits99: the typesetter's "Allegro" at bar 1, "Adagio" at bar 37 (measure 36, one bar), "Allegro" again at bar 38; typesetter's metronome 72 then 132. | Bar 37 Adagio, bar 38 back to the fast tempo. A second Adagio near the end is **not** in the file; the print must be read. |
| Any others | No other metre change inside a movement in any of the 17 files (changes of a bar or two are the typesetter's layout of an upbeat and were dropped). The movement-start words (French Suite 1 Allemande "Andante", French Suite 2 Allemande "Adagio", Partita 1 Praeludium "Adagio", Partita 6 Allemanda and Corrente "Adagio", Tempo di Gavotta "Vivace") are the typesetter's labels. The sign-bearing files add editor-style words (priolin's English Suite 3: "Allegro", "Allegro moderato", "Andante sostenuto", "L'istesso tempo", "Molto allegro"; pental's Partita 3: "Allegro moderato", "Andante", "Molto Allegro"; Mutopia's French Suite 6 Polonaise "Allegretto Grazioso"): probably an edition's, not Bach's; not verified. | None from these files. Any ritardando or fermata at an ending is for the print. |

## Licences and what may ship

- **Shippable with credit**: verits99's files (CC0 by PDMX; the dataset is CC BY 4.0, credited), Mutopia public-domain pieces (Partitas 1, 2, 5, English Suites 1 and 2 dances), and the CC0 MuseScore files without a conflict flag. Their lists are in `signs/`.
- **Not shippable (private check)**: the lists derived from CC BY-SA Mutopia files (French Suites 3 and 6, Partita 4) are in `check/` folders, each with a `NOTE.md`; the manifest holds only their headline numbers. The Mutopia files themselves are not stored. **I did not copy any CC BY-SA file or list into a `signs/` or `mutopia/` folder.** Note that this page also quotes a few bar numbers and counts from those checks (in the tables above); they are facts about disagreement, not the lists.
- **Flagged**: markpearse's files (Partita 1 whole, Partita 2, Partita 6), pental's whole-suite files for Partitas 3 and 5, pental's French Suite 1 Menuet II: PDMX says `license_conflict = True`. Their files are kept in `pdmx-signs/` as research copies; **do not ship from them until the licence line on MuseScore has been read.**
- **Partita 1's oddity**: verits99's Partita 1 has MuseScore's own public-domain flag set to false, PDMX's licence field says cc-zero (the oddity D1148 (1) names); tonic64's six Partita 1 files have the same flag. Mutopia's public-domain file is the notes source, as ruled.
- Each verits99 file's "Harpsichord sound" twin (same notes, different playback) was compared with the main file: every measure holds identical notes in all 17 pairs. The twins are not kept.

## Decisions and questions for the owner

1. **Partitas 2 and 6: signs from markpearse's files carry a licence-conflict flag and the uploader's editorial comments.** Is it acceptable to use them only as a map of where signs sit (every sign then read against the print, as D1148 (3) already requires), never copying their text? Or does someone with a MuseScore log-in read the licence line first? (My view: the first is enough, since the print is read for every sign anyway; stated as a view, not a decision.)
2. **English Suite 3's whole sign-bearing file (priolin, CC0, no flag, 72 signs) was a bonus find.** Use it as the sign map for that suite? Same rule: every sign read against the print.
3. **Partita 1 from Mutopia**: the reader's octave error is fixed (1 December 2026); the Sarabande now agrees 93 per cent. The Giga cannot be taken from Mutopia as written (its left hand is abbreviated as *simile* chords): take verits99's notes for the Giga, Mutopia's as the check.

## Not verified

- Every note, bar, half, upbeat, metre and ornament sign against the print (Bach-Gesellschaft; the 1731 print for the Partitas): only files against files.
- The licence on any MuseScore page (403), and the file-internal licence text behind the conflict flags.
- That the halves found are the print's halves (found by comparing written-out copies; the build must check each against the print; the 7 not found are listed).
- Why Partita 1's Corrente differs 16 per cent between verits99 and both Mutopia and markpearse; why Partita 6's Tempo di Gavotta agrees only 7 per cent with markpearse (a barring or text difference); why Partita 4's Courante agrees 68 per cent with Mutopia's.
- That the signs counted are all of the print's: Mutopia typesetters left some movements bare (for example French Suite 6's Bourrée has none), and a MuseScore sign file may carry fewer or more than the print.
- Uploader names and licence data are PDMX's record; "twin" files were compared by notes only.
