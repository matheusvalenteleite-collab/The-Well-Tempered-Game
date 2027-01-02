# Keyboard suites: reading the print by eye

> ## HANDOFF (1 December 2026, second session's work)
> **Read first:** CLAUDE.md, this file, D1151 and D1195 (docs/decisions/D1100-D1199.md). Data files and docs only: do not touch `src/`, `tools/touch/more-bach.ts`, `data/touch/*.json`; take no D-numbers (ask the coordinator); push to `claude/wtc-touchscreen-game-pzwxs4` after fetch and merge, never force; full tier before a push to dev.
> **PAUSED by the owner, 1 Dec: low priority** (relayed by the coordinator). English Suite 4 (BWV 809) is done (twelfth run, section at the end). **Resume at English Suites 5 and 6, then French Suites 2 and 4** (BG 13.2 PDF = page + 175; Suite IV was PDF 216-227, so Suite V starts at about PDF 228). Fast method: dump each movement, scan for verits99's written-out trills, match the print's wavy marks to them in order (see the twelfth run). Gigue brackets ruled (D1252, choose best): play the bracketed "(tr)" signs, kept flagged as editorial in the data.
> **Done:** Partita 5 (spot check, Allemande), Partita 4 (all seven movements, every page by eye: `data/sources/bach-828/signs/print/read.tsv` and `signs.json`; summary in the Partita 4 section below), Partita 6, Partita 2, Partita 1, Partita 3 spot-checked.
> **Next, in this order (D1195):** (1) *(Partita 5's spot check is done: Allemande, headings and metres; see the Partita 5 section below.)* (2) **English Suites 4-6 and French Suites 2 and 4** (no sign source at all; BG 13.2: PDF = page + 175; English Suite I p. 3, II p. 16, III p. 30, VI p. 68, IV and V between 30 and 68; French I p. 89, II 94, III 100, IV 106, V 112, VI 120). (3) The other French and English Suites and the disagreement bars (Partita 4's disagreement bars cannot be read: the only second source is Mutopia's share-alike file, which the repo does not store).
> **Method that works (as before, plus):** `curl -L -o bg3.pdf "https://archive.org/download/bach-gesellschaft-ausgabe/BGA%20Band%2003.pdf"`; `pdftoppm -r 300 -gray -f N -l M -png`; look at a whole page first (a short trill shows as a small wavy mark above the staff even at page scale), then cut each system whole (a crop 2130 px wide, y-bounds taken from the page view: the automatic staff finder failed on these scans); zoom on any sign whose kind matters with a montage of 130x90 px tiles enlarged 3x (this is what separated plain short trills from the one mordent in Partita 4's Courante and showed that a vertical line through a sign in the Menuet is the stem). `print_signs.py resolve` wants the pitch column to be one pitch, `chord` or `?` (write the detail in the note), the bar an integer, and does not like a `none` row without a real bar.
> **Rules found:** as in the earlier handoff; and: the print's plain short wavy line is the short trill (`prall`); a wavy line with a diagonal stroke is the mordent (Partita 4 Courante bar 5 only); verits99's written-out trills mostly agree with the print's signs (play the sign); where the print has a sign and verits99 has none (Ouverture 95, 96) the print wins. **verits99's bar numbers drift from the print's** in Partita 4's Ouverture (its second ending shares a number; from p. 84 on it can be one or two bars off) and in the Allemande's second half: match by pitch and position, never by bar number alone.
> **Open Partita 3 points:** unchanged (Allemande bars 1 and 7, Scherzo bar 12 and 32).
> **Report to the coordinator only when a whole suite is done or a ruling is needed.**

Research and data only (D1148 and D1151 are binding; no D number taken). Follows KEYBOARD-SUITES-SOURCES-PASS.md.
Nothing in `src/`, `data/touch` or `data/tempi` was touched. First run 1 December 2026 (Partita 2's first three
movements, signs only); second run 1 December 2026 (the rest of Partita 2, and its disagreement bars).

## The work under D1151, counted (second run)

| Part of the scope | Count |
|---|---|
| Pages of print | about 215: BG 3 pp. 46-136 (Partitas, about 90 pages), BG 13.2 pp. 3-127 (English and French Suites, about 125) |
| Movements | 121 (17 suites; the 8 da capos the files write out are copies, not counted) |
| (a) every sign read: movements with fewer than two independent sign sources | 106 movements, about 4,950 bars once through. Every suite except Partitas 1 and 5: Partitas 2 and 6 by D1151's name; Partita 3 (both sign files are pental's), Partita 4 and French Suites 3 and 6 (one share-alike Mutopia file each), English Suites 1-3 and French Suite 1 (one source, and only for some movements), English 4-6 and French 2 and 4 (none) |
| (b) bars where the note sources disagree | 620 bars (the pass's lists; counting the bars a sign explains too, 785) |
| (c) tempo words and metre changes | every movement's heading (121); the files' metre changes: Partita 2 Sinfonia, Partita 4 Ouverture, English Suite 6 Prelude |
| (d) spot checks where two sources agree | Partitas 1 and 5 (15 movements): about 3 movements |

**Done so far: Partita 6's Toccata (pp. 117-121, fourth run), Partita 2 whole** (6 movements, 14 printed pages, 379 bars; every sign and every disagreement bar
except three, below) **and Partita 6's Allemanda** (2 pages, 20 bars). **Remaining:** about 200 pages: the rest of
Partita 6 (Toccata pp. 116-121, then Corrente, Air, Sarabande, Tempo di Gavotta, Gigue, pp. 124 on), then Partitas
1, 3, 4, 5, the French Suites, the English Suites. At this run's pace (one partita with its disagreement bars per
run) that is about 15 more runs.

## Summary (plain English)

- **Partita 2 is read.** Signs: 45 rows in `data/sources/bach-826/signs/print/read.tsv` (and `signs.json`); the
  disagreement bars: 52 rows in `notes.tsv` next to it.
- **verits99's notes for Partita 2 have real mistakes**, all found where the other files disagree, and in every case
  but one the other file (markpearse or Mutopia) agrees with the print. The build must take the print's notes:
  - **Wrong pitches** (21 rows, plus the first run's bar 77): Sinfonia bars 1, 23 (three notes), 29, 41, 52 (whole third beat, both hands),
    59 (six notes), 77 (the first run), 84; Allemande 5; Courante 5; Sarabande 3, 19; Capriccio 6, 18, 46.
  - **Notes missing** in verits99 (8): Sinfonia 59 (left hand C4), Allemande 10 (two inner notes), 16 (the cadence's
    bass G2), Courante 11 (two bass notes), Rondeau 81, 86.
  - **Ties** (6, two unsure): Sinfonia 62, Allemande 7, Courante 2 (unsure) (verits99 ties where the print strikes
    again); Allemande 6, Courante 24, Courante 9 (unsure) (the print ties where verits99 strikes again).
  - **Ornaments verits99 writes out that the print does not have** (to be played plain, never add notes): Allemande
    10 and 26, Courante 2 and probably 16, Rondeau 33 and 88; and a small note in Rondeau 83 that belongs in bar 85.
- **Partita 6's Allemanda** (files in `data/sources/bach-830/signs/print/`): 19 sign rows (six arpeggios, six short
  trills, two mordents, an appoggiatura, a fermata; markpearse has none of the arpeggios); verits99 wrong in 6 of the
  14 disagreement bars (bars 2, 5, 10, 12, 15, 19: an accidental each time, markpearse right), an extra note in bar
  10, ornaments written out the print lacks in bars 4 and 17, a small note the print lacks in bar 2.
- **Signs, Partita 2's six movements:** Sarabande one short trill (bar 4); Rondeau one (bar 1 only; the refrain's later
  entries are plain) and an appoggiatura in bar 85; Capriccio one mordent (bar 47); fermatas at every end.
- **Tempo words and metre:** Partita 2: only the Sinfonia's (first run). Sarabande 3/4, Rondeau 3/8 (BG heads it
  "Rondeau."), Capriccio 2/4: no words, no changes. Partita 6 Toccata: no word, ¢ throughout (first run).
- From the first run: Sinfonia bar 77's E natural, Allemande bar 10's invented trill, Mutopia's Partita 2 signs all
  agree with the print.
- **Tooling:** `print_signs.py diff BWV "Movement"` (new) lists, for each disagreement bar, the notes only verits99
  has and the notes only the other file has, so the print is read for exactly those.

## The scans

| Volume | File (archive.org, collection `bach-gesellschaft-ausgabe`) | Printed page → PDF page |
|---|---|---|
| BG 3 (1853), Clavierwerke I: Clavierübung I-IV | https://archive.org/download/bach-gesellschaft-ausgabe/BGA%20Band%2003.pdf | PDF = page + 16 |
| BG 13 (13.1-13.3 in one file); 13.2 = Clavierwerke II (year not checked), English and French Suites, marked "B.W. XIII (2)" | https://archive.org/download/bach-gesellschaft-ausgabe/BGA%20Band%2013.pdf | for 13.2: PDF = page + 175 |

Where things start (printed pages, from the scan's OCR and checked on the page where read):
BG 3: Partita I p. 46, II p. 56 (Allemande 60, Courante 62, Sarabande 63), III p. 70, IV p. 82, V p. 102, VI p. 116
(Toccata 116-121). BG 13.2: English Suite I p. 3 (Allemande p. 5), II p. 16, III p. 30, VI p. 68; French Suite I
p. 89, II p. 94, III p. 100, IV p. 106, V p. 112, VI p. 120 (English IV and V between pp. 30 and 68, not located).
Scan quality: 300 dpi bilevel, clear; signs legible when a system is cut in thirds at full resolution.

## How it was read, and how to resume

1. Render a page's systems: `pdftoppm -r 300` and cut each grand staff in two or three (the scratch script used
   is described here, not kept: find the staves by their five evenly spaced lines; crop each system with ~140 px
   above and below; use the leftmost staff start over all systems, since a movement's first system is indented).
2. `python3 -I tools/suites/print_signs.py dump BWV "Movement" A B` lists verits99's notes by print bar (R/L,
   position in quarter notes from the bar's start) to place what is seen.
3. Write the reading in `data/sources/bach-BWV/signs/print/read.tsv` (movement, bar, staff, position, pitch or
   `chord` or `?`, sign, sure y/n, note). Then `python3 -I tools/suites/print_signs.py resolve BWV` writes
   `signs.json` there, each sign on verits99's note, or flagged ("pitch not in verits99's bar", "ambiguous").
   A sign on a note verits99 writes out as an ornament is put on the nearest note of the main pitch.
4. For the disagreement bars: `python3 -I tools/suites/print_signs.py diff BWV "Movement"` prints, per bar, the notes
   only verits99 has and the notes only the second file has (stored public files only; share-alike Mutopia files are
   not stored, so for French Suites 3 and 6 and Partita 4 the bars are known but not the notes). Read those places
   in the print and write `notes.tsv` (columns in its header). Each `dump`/`diff` call takes about half a minute;
   dump a movement once to a scratch file. A zoom helper that labels the staff lines with their pitches (find the
   five-line groups in a crop, write F5 D5 B4 G4 E4 or A3 F3 D3 B2 G2 beside them) makes pitch reading reliable.

Signs used: `prall` (the short wavy line without stroke, Bach's Trillo; a three-humped one is noted), `mordent`
(wavy line with a vertical stroke), `tr`, `arpeggio`, `fermata`, `none` (the print has the note plain where
verits99 writes an ornament out), `stroke` (unclear mark).

## Partita 2 (BWV 826): BG 3 pp. 56-63, PDF pages 72-79

File: `data/sources/bach-826/signs/print/read.tsv` and `signs.json`.

| Movement | Bar | Staff | Beat (quarters from bar start) | Note | Sign | Sure | Remark |
|---|---|---|---|---|---|---|---|
| Sinfonia | 5 | L | 1 | B♭2 | tr | y | under the chord; verits99 writes it out |
| Sinfonia | 23 | R | 1.5 | F♯5 | prall | y | |
| Sinfonia | 28 | R, L | 0 | B♭5; chord | fermata | y | end of the Andante |
| Sinfonia | 29 | R | 0.5 | F♯5 or G5 | prall | sign y, note n | Mutopia F♯5 |
| Sinfonia | 29 | R | 2 | B♭4 | stroke | n | a small mark, maybe a speck |
| Sinfonia | 77 | R | 2 | **E♮5** | prall | y | verits99 has E♭ (wrong) |
| Sinfonia | 90 | R | 2 | B♮4 | prall | y | |
| Sinfonia | 91 | R, L | 0 | final chord | fermata | y | |
| Allemande | 2 | R | 2 | B♮4 | prall | y | |
| Allemande | 9 | R | 0.5, 2.5 | C5, D5 | prall | y | |
| Allemande | 10 | R | 0.5 | E♮5 | prall | y | |
| Allemande | 10 | R | 2.5 | F♯5 | **none** | y | verits99 writes a trill the print lacks |
| Allemande | 31 | R | 0 | F♯5 | prall (three humps) | y | |
| Allemande | 32 | R | 0.5; 2 | chord | arpeggio; fermata at the end | y | |
| Courante | 4 | R | 0 | B♮4 | prall | y | |
| Courante | 6 | R | 0 | F5 | prall | y | |
| Courante | 6 | L | 4 | ? (B♭3 or C4) | prall | n | |
| Courante | 7 | R | 0 | chord | arpeggio | y | |
| Courante | 10 | R | 0 | F♯5 | prall | y | |
| Courante | 11 | R | 4 | A4 | prall (three humps) | y | |
| Courante | 13 | R | 4 | G4 or F4 | mordent | n | |
| Courante | 14 | L | 0; 4 | C4; G3 | mordent | n; y | the first may be a plain short trill |
| Courante | 16 | R | 2 | E♭5 | mordent | y | |
| Courante | 16 | R | 4 | A♭4 | **none** | n | verits99 writes a trill; none seen |
| Courante | 19 | R | 3 | D5 | prall | y | |
| Courante | 22 | R | 0 | B♮4 | prall (three humps) | y | |
| Courante | 23 | R | 4 | D5 | prall (three humps) | y | |
| Courante | 24 | R | 3 | end | fermata | y | |

Disagreement bars of these three movements: read in the second run, see the next section.

## Partita 2, second run: Sarabande, Rondeau, Capriccio (BG 3 pp. 63-69, PDF 79-85) and every disagreement bar

Signs (in `read.tsv`): Sarabande bar 4 short trill on B natural 4 (beat 2), fermata at the end. Rondeau bar 1 short
trill on D5 (the refrain's other four entries, bars 9, 33, 41, 73, are plain), bar 85 a small note D5 before the
C5/Bb4 chord, fermata at the end. Capriccio bar 47 a mordent on the left hand's Ab2 (beat 2), fermata at the end.
Everything else in these three movements is plain. No tempo words.

The disagreement bars of all six movements are in `notes.tsv` (52 rows: what the print has, what verits99 has, the
verdict). Of the 39 bars read, verits99 is right in 13 (the other file wrong), wrong or incomplete in 25, and one is
a layout question only;
where verits99 is wrong, the other file (markpearse, or Mutopia in the Sinfonia's first half) has the print's notes in
every case. A verits99 pattern worth knowing for the other suites: it often repeats a bar's first beat in its last
(Sinfonia 52, Courante 5), drops an accidental that holds through the bar (Sinfonia 41, 52, Sarabande 19), and
misreads a staff when the clef changes (Sinfonia 59).

## Partita 6, fifth run (1 December 2026): Corrente, Air, Sarabande p. 129

- **Corrente** (BG 3 pp. 124-127, 3/8, upbeat, no tempo word; 116 bars, first half 1-54 on pp. 124-125): one short trill (bar 28, F#4), the final fermata,
  one faint mark (bar 12, left hand, probably a speck). Disagreement bars (11 rows in `notes.tsv`): verits99 wrong in bars 27 (C#3), 39 (F natural), 109 (A5 at the
  last 32nd); markpearse wrong in bars 30, 43, 92 (unsure); bar 54's B4 and bars 97 unread. **Question for the owner:** bars 113-115 have slashed stems beside
  32nd runs (a repeat shorthand, not the Toccata's slashed half notes); verits99 writes the runs out. Nothing entered until you say.
- **Air** (p. 128, cut time, upbeat, 32 bars, no tempo word): one three-humped trill (bar 3, over B5 by position, A5 by markpearse), the final fermata. verits99's bar 12
  adds the opening upbeat to the half bar before the repeat (extra; the build must not add it). Bar 24 (the print's first ending, slashed stems): a question as above.
- **Sarabande** (pp. 129-131): **only the first half of p. 129 entered.** Seen but not entered (positions not placed): arpeggios at the start of the second half and in the
  fourth and fifth systems; short trills in bars 11 (left hand), 14, 15 (three, left hand) and 17; slashed half-note chords in bar 1. The page is dense, so it
  needs a run of its own. Not read: pp. 130-131, the Tempo di Gavotta (pp. 132-133 by my count) and the Gigue (pp. 134-136).
- Dumps and diffs are done for the Sarabande, Gavotta and Gigue (`print_signs.py dump/diff 830`), but not stored.

## Partita 6, sixth run (1 December 2026): Sarabande, Tempo di Gavotta

- **Method that works for the dense movements:** `print_signs.py signs BWV "Movement"` (new) lists every sign markpearse has by print bar and position; I count each system's signs in the print against that list. Where the counts and places agree the print confirms markpearse; the extras are read by eye.
- **Sarabande** (pp. 129-130, 3/4, upbeat, 36 bars, no tempo word): 27 short trills, 4 arpeggios (bars 10 both hands, 16 right hand unsure, 18 both hands, 26 left hand), the final fermata, and a small note at the places markpearse has graces (bars 1-3, 11, 15, 22, 26, 35). **The print has 6 trills markpearse lacks** (bars 23 right and left, 27 twice, 30, 32 left). markpearse calls one sign in bar 31 a mordent; the print's looks like the others. verits99 wrong in bar 6 (F natural on the run's second note); verits99 right in bar 7 (C4) and bar 6's Ab4; bar 19's C#4 probably extra. Bars 5, 12, 15, 17, 18 not settled.
- **Tempo di Gavotta** (pp. 131-132, cut time, an upbeat; BG heads it "Tempo di Gavotta"): one short trill (p. 132, second system, first bar, not placed to a bar) and the final fermata. **A real discrepancy for the build:** verits99 writes every dotted eighth-and-sixteenth pair of this movement as triplet eighths (positions 0.667, 1.667); the print and markpearse have the dotted rhythm. Bars 1, 3, 4, 10, 11, 14, 19, 26, 30. Question for the owner below.
- **Next:** the Gigue (pp. 133-136), then Partitas 3-5 (spot checks), the French Suites, the English Suites.

## Partita 6, seventh run (1 December 2026): Gigue; Partita 6 signs complete

- **Gigue** (pp. 133-136, BG heads it "Gique."; no tempo word; 52 bars): 13 short trills seen (bars 2, 4, 8, 13 (unsure), 15 twice, 26, 28, 29, 32, 39, 47, 48) and the final fermata. markpearse has 10; five of the print's (2, 8, 26, 32, and bar 13's) it lacks; its signs in bars 21 and 46 are not in the print; verits99's written-out trills in bars 30 and 50 have no sign in the print either. The 12 of 13 bars where the print and a written-out trill agree: play the sign.
- **Not read:** the Gigue's 12 bars where the two note sources really differ (21, 23, 24, 31, 33, 38, 42, 43, 44, 46, 51, 52), and the Corrente's bars 54 and 97, the Sarabande's 5, 12, 15, 17, 18, the Air's bar 24 (see `notes.tsv`).
- **Partita 6 signs:** Toccata 22 trills, Allemanda 19 rows, Corrente 1 trill, Air 1 trill, Sarabande 27 trills and 4 arpeggios, Gavotta 1 trill, Gigue 13 trills; fermatas at the end of every movement.

## Rulings by "choose best" (owner, 1 December 2026; no D-number taken: a session that may take one should record these)

1. **Tempo di Gavotta (Partita 6):** the printed dotted rhythm, not verits99's triplets (the print never asks for triplets; never alter the print).
2. **Slashed stems, Corrente bars 113-115 and the Air's first ending:** read as the print's repeat shorthand; the build keeps verits99's written-out notes and neither adds nor removes any. Not verified bar by bar that the expansion matches; to be checked when the build reaches those bars.
3. **Order of the remaining reading:** rest of Partita 3, Partitas 4 and 5 (spot checks), then the suites without a sign source first (English 4-6, French 2 and 4), then the others.

## Partita 3 (BWV 827), eighth run (1 December 2026): spot check only (D1151 (d)); nothing entered in `read.tsv`

Sign sources: pental's seven files and pental's whole-suite file (both carry signs; `print_signs.py signs 827 "Movement"` lists them). BG 3 pp. 70-76 viewed, PDF 86-92 (pp. 70-75 looked at: Fantasia, Allemande, Courante; Sarabande to Gigue not yet viewed).
- **Fantasia** (p. 70-71): the print has 5 signs, the two pental sources have the same 5 (bars 52, 54, 65, 78, 96): agreed, accepted. Fermata at the end.
- **Allemande** (pp. 72-73): the print's signs are many (the pental lists have 15 rows) and the bar-1 sign on the first E5 is there; counts per system look consistent with pental-seven. The two pental files differ in two places: bar 1 (the whole-suite file lacks the sign the print has) and bar 7 (the whole-suite file has two signs, Eb5 and C#5, the seven-file lacks). I could not place bar 7's by eye; **open**.
- **Courante** (pp. 74-75): both pental sources agree (6 signs: bars 24, 30, 32, 40, 54, 55); the print shows signs in those places. Heading "Courante", 3/4, no tempo word.
- **Sarabande** (pp. 76-77, 3/4; triplet sixteenths are marked "3" in the print): about 30 short trills, matching pental's 31 rows by count. **Naming:** pental labels these "mordent", but the print's sign is the plain short wavy line with no stroke (the same as the Allemande's, Courante's and Scherzo's): **in Partita 3 pental's "mordent" is the print's short trill (prall).** The build must not play them as true mordents.
- **Burlesca** (p. 77, 3/4): about 18 short trills, matching pental (both files agree).
- **Scherzo** (p. 79, 2/4): signs seen at bars 19 and 20 (agree with pental) and one at the end of the first half (about bar 12) **that neither pental file lists**; pental-seven's bar 32 A4 sign is **not in the print** (none seen in the last system). Open: bar 12's place.
- **Gigue** (pp. 80-81, 12/8; BG heads it "Gique."): one short trill (bar 44, matches both pental files) and the final fermata.
- **Tempo words:** none in Partita 3 (Fantasia, Allemande, Courante, Sarabande, Burlesca, Scherzo, Gigue); metres 3/8, C, 3/4, 3/4, 3/4, 2/4, 12/8.
- **Not viewed:** Partitas 4 and 5; the French and English Suites.

## Partita 4 (BWV 828), ninth run: page map only (1 December 2026); superseded by the tenth run below

BG 3 pp. 82-101, PDF = page + 16 (98-117), seen at contact-sheet size: Ouverture pp. 82-87 (heading "Ouverture."; a slow opening and a fast fugal section, with a metre change, not read), Allemande pp. 88-91, Courante pp. 92-93, Aria pp. 94-95 (second half starts on 94-95), Sarabande pp. 95-97, Menuet pp. 97-98 (heading "Menuet."), Gigue pp. 98-101 (heading "Gique."). **Why no signs:** the only sign source is Mutopia's share-alike file, which the repo does not store, so there is nothing to count against and D1151 (a) calls for every sign to be read by eye (about 20 pages). That is a run of its own, like Partita 6. First look (p. 82, Ouverture, bars 1-17 or so): about 12 short trills on the page, over the slow section's dotted chords, cut time (¢), no tempo word on the page heading; not placed bar by bar. The Ouverture alone is dense enough (pp. 82-87) to need a session of its own.

## Partita 6 (BWV 830): BG 3 pp. 116-136, PDF = page + 16

Allemanda (pp. 122-123): signs in `read.tsv`, disagreement bars in `notes.tsv`. BG heads it "Allemande". Common time,
no tempo word. The Toccata (pp. 116-121) is the next movement to read; its last page was looked at only for the
ending (fermata on the final chord).

Toccata (BG 3 pp. 116-121, fourth run, 1 December 2026): **read, pp. 117-121 whole.** Owner's ruling: the half-note chords that look
slashed are plain half notes (nothing entered); the hooked marks on stems are eighth-note flags, not small notes. The page-to-bar map by
verits99's numbering: p.116 bars 1-16, p.117 17-36, p.118 37-54, p.119 55-72, p.120 73-92, p.121 93-108 (verits99's bars match the print here).
- **Signs: 22 short trills (prall) and the final fermata** (`read.tsv`). Each sits on a plain eighth at the top of a beat (beat 0 or 2) in
  a run of sixteenths; verits99 writes each out as a four-note figure (upper note, main, upper, main). markpearse has the sign on the main
  note, one step below verits99's first note, and the print agrees with markpearse: bars 25 (unsure), 26, 27 (two), 28, 30 (two), 31, 41, 53, 54 (two),
  64, 69 (two), 70, 78 (two), 82 (two), 83; bar 35 beat 2 a further unsure sign. The build should play the sign, not verits99's notes. No other
  ornament on pp. 117-121; no arpeggio, no small notes.
- **Disagreement bars** (`notes.tsv`, 14 rows): verits99 wrong in bar 18 (F natural, not F#; markpearse right), bar 45 (D3 not Eb3, unsure), bar 34
  (an extra G4 at beat 1); markpearse wrong in bars 40, 65, 105 (unsure); markpearse right in bar 81 (C#2). Bar 50 is a tie question (G4 tied in from bar 49).
  **Not read:** bar 25's chord and bar 90's left-hand chord (unsure); the other disagreement bars on p.116 (bars 1-16).
- Tempo: no word, cut time, no metre change (done in the first run).

## Partita 1 (BWV 825): BG 3 pp. 46-55, PDF pages 62-71 (all eight movements read)

File: `data/sources/bach-825/signs/print/read.tsv`. Method: each system cropped at 300 dpi and read whole (signs show clearly); positions
to the nearest half beat; pitches taken from Mutopia's/tonic64's lists where they carry the same sign, otherwise "?" or unsure.
Every sign Mutopia (public domain) lists in the first three movements is in the print where Mutopia has it; the print adds a few.

| Movement | Signs read | What the print adds or contradicts |
|---|---|---|
| Praeludium (21 bars) | 18 short trills, 2 fermatas (final chord) | Signs in bars 10 (left hand) and 11 (two, right hand) that Mutopia lacks |
| Allemande | 10 short trills, 2 fermatas, 1 faint unsure mark (bar 33) | tonic64's trill on B3 (bar 27, left hand) is there; **the print has 18 + 20 bars, not the manifest's 16 + 16** (halves misplaced) |
| Corrente | 13 short trills, 1 fermata, 1 unreadable slashed chord (bar 28) | **the manifest's once-through bar map does not follow the print after bar ~28**: Mutopia's bars 64 (two A4 signs) sit at print bar 50 |
| Sarabande | 15 short trills, 1 unsure (bar 24 L, a hooked sign), 2 fermatas | **28 bars (12 + 16, the second half's repeat written out varied), not the manifest's 32 (8 + 24)**; Mutopia's bar numbers agree with the print's here |
| Menuet I | none | (neither Mutopia nor tonic64 has any) |
| Menuet II | 4 small notes (acciaccature before chords; bars 8, 15 sure, 11 and 12 unsure) | |
| Giga (print: Gique) | 2 short trills (bars 5, 7), 1 fermata | 16 + 32 bars by my count (manifest: 16 + 24); tonic64 numbers the second trill one bar early |

Signs print as "w", "n" or three-humped; all are the short trill (prall).
No tempo word anywhere in Partita 1 (Praeludium, Allemande, Corrente, Sarabande, Menuets, Giga).
New sign kind for the build: `small` (a printed small note, acciaccatura-like), Menuet II only.

## Unsure list (not guessed)

Partita 6:
- Allemanda 13: the rhythm of beat 3's small group of notes (E5 D5 G#5 A5).

Second run:
- Sinfonia 29: the inner voice's Bb4 at 1.625 or 1.75 (a rhythm detail).
- Sinfonia 68, 70, 82: the first pass flagged them against Mutopia only (verits99 and markpearse agree); the stored
  Mutopia file now reads only to bar 29 with the repo's LilyPond reader, so what differed is not known; not re-read.
- Courante 2: whether bar 1's bass C3 is tied into bar 2 (no tie seen).
- Courante 9: whether the arc joining the bass D3s is a tie (read so) or a slur.
- Capriccio 25: a tiny mark under the ledger line of D6 (beat 2), taken for a printing speck.

First run:
- Sinfonia 29: the note under the short trill (F♯5 or G5); the stroke on beat 3.
- Courante 6 left hand beat 5: which note carries the trill.
- Courante 13 beat 5: which inner-voice note carries the mordent.
- Courante 14 left hand beat 1: mordent or plain short trill.
- Courante 16 beat 5: that the print has no sign there.
- Partita 6 Toccata: the bar number where the opening style returns (p. 120, sixth system; not counted).

## Partita 4 (BWV 828), tenth run (1 December 2026): every page read by eye; the suite is done as far as the stored sources allow

Files: `data/sources/bach-828/signs/print/read.tsv` (77 rows, with the page notes as comments) and `signs.json` (resolved against verits99). BG 3 pp. 82-101, PDF 98-117. No tempo word in any of the seven movements (the movements' headings are "Ouverture.", "Allemande.", "Courante.", "Aria.", "Sarabande.", "Menuet.", "Gique.").

- **Metre changes.** Ouverture: ¢ (cut time) for the slow opening (bars 1-18), then **9/8** from the second ending on (the repeat sign after the first ending, then "9/8"; the fast fugal section). Allemande C; Courante 3/4 (the lower figure is blurred in the scan, three quarter-note beats to the bar); Aria 2/4; Sarabande 3/4; Menuet 3/4; Gigue 9/16.
- **Signs, by movement** (all plain short trills, `prall`, unless said):
  - **Ouverture:** about 18: bars 1, 2, 4, 6, 7, 8, 9, 12 (three humps), 17, 24 and 32, 33, 37, 94, 95, 96, 103, 111 (several approximate in place; pages 85-86 have none). The slow section's signs sit on the dotted figures; verits99 writes most of them out and the print's sign wins. Small notes (appoggiaturas) in bars 2, 16 and elsewhere. Fermata on the last chord.
  - **Allemande:** four trills on page 88-90 (bar 4; bar 28 has three signs, one of them a **mordent** on F#5 at beat 2); pages 89 and 91 have none; the sixteenth triplets are marked "3" and verits99 has them as triplets. Fermata at the end.
  - **Courante:** about 21 trills (pp. 92-93) and **one mordent** (bar 5, B4 at beat 2); fermata at the end.
  - **Aria:** seven trills, all on the first note of a bar (1, 4, 8, 17, 21, 24, 28); fermata at the end.
  - **Sarabande:** four trills (bars 1, 13, 15, 29) on the dotted figure; a printed figured-bass "6" over the left hand of bar 14 (a continuo figure, not to be played); fermata at the end.
  - **Menuet:** five trills (bars 1, 2, 4, 5 and the last of the fifth system); the sign over bar 4's E5 is a long trill with a slur. Fermata at the end.
  - **Gigue:** **no wavy sign at all** on pp. 98-101; small notes only; fermata at the end.
- **Not done:** the disagreement bars of Partita 4 (the second note source is Mutopia's share-alike file, not stored: the bars cannot be compared); the small notes were counted by page, not entered one by one (about 75 in the Gigue); some positions in the Ouverture are marked `sure n`.
- **Rows that did not resolve** (`signs.json` status other than "on verits99's note": 32 of 77, mostly the Ouverture's second half and the Courante, where verits99's bar numbers or positions differ from the print's): to be matched by pitch and position when the build reaches them.

## Partita 5 (BWV 829), eleventh run (1 December 2026): spot check (D1151 (d)); nothing entered in `read.tsv`

BG 3 pp. 102-115, PDF 118-131 (Praeambulum 102-105, Allemande 106-107, Courante 108-109, Sarabande 109-110, Tempo di Minuetto 110-111, Passepied 111-112, Gigue 112-115 by the contact sheet). Both sign sources (mutopia-421 and pental) carry signs.
- **Allemande (pp. 106-107, common time, an upbeat): checked sign by sign against the print.** The two sources agree except at bar 26 (pental has a mordent on C#5 at beat 3 that Mutopia lacks): **the print has it** (a sign with a stroke over the sharped note, then a short trill on A4 near the bar's end), so pental's list is right and Mutopia's is short by one. All 11 of pental's signs (bars 1 mordent, 2 short trill, 6 short trill, 10 mordent and short trill, 14 short trill and mordent, 22 mordent, 26 mordent and short trill, 27 short trill) are in the print where it puts them; I found none the sources lack. Counts per page: p. 106 seven, p. 107 four. The final fermata is at the end of p. 107.
- **Headings and metres** (read on the print): "Praeambulum." 3/4; "Allemande." C; "Courante." (BG's spelling; the suite's Corrente); "Sarabande."; **"Tempo di Minuetto." 3/4: the only tempo word in the suite**; "Passepied."; "Gique.". No other tempo word seen.
- **Not checked:** the Praeambulum, Courante, Sarabande, Passepied and Gigue signs (one of seven movements checked, a third with the Allemande's agreement of both sources; D1151 asks for about one in five). If the build wants more, the next best check is the Sarabande.

## English Suite 4 (BWV 809), twelfth run (1 December 2026): every page read by eye; the suite's signs are done

Files: `data/sources/bach-809/signs/print/read.tsv` (132 rows) and `signs.json` (131 of 132 resolve onto verits99's notes). BG 13.2 pp. 41-52, PDF = page + 175 (216-227). No second sign source exists, so every sign was read (D1151 (a)); there are no disagreement bars (one note source).
- **Headings and metres:** "Prélude." C; "Allemande." C (upbeat); "Courante." 3/2 (upbeat); "Sarabande." 3/4; "Menuet I." and "Menuet II." 3/4; "Gique." 12/8 (upbeat). **No tempo word anywhere**, no metre change.
- **Signs:** every sign is the plain short wavy line (`prall`), plus two lying-eight turns in the Prelude (bars 12 and 100) and nothing else: no mordent, no arpeggio. Prelude 19 (the opening's 8 and the recapitulation's 8 on the same figures, plus bars 22, 36, 75); Allemande 12; Courante 26 (a sign at nearly every beat-0 and beat-4 dotted figure); Sarabande 10; Menuet I 10; Menuet II 8 (the first ending carries the sign too); Gigue 40.
- **verits99 writes each of these as a long trill (3 to 23 notes), the print has the short sign: play the sign.** Where he writes a long trill the print has no sign for (Prelude bars 3, 17, 28, 39, 55, 84, 91, 105; Courante bar 11; Menuet II bars 15 and 17), those are `none` rows: played plain.
- **The Gigue's brackets (a ruling for the owner, not entered as a decision):** in the second half nine of the print's signs are printed in parentheses, "(tr)" (bars 31, 33, 34, 39, 40, 41). The Bach-Gesellschaft brackets what the editors added by analogy, not what the source has. They are the print's signs and are in `read.tsv` as `prall`, flagged in the note; the build can play them or not. My recommendation: play them (they sit on the same figures as the plain ones in the half's first bars and the bracket only says who wrote them).
- **Method that worked here and is faster:** `python3 -I tools/suites/print_signs.py dump BWV "Movement"` once per movement, then list verits99's written-out trills with a small scan (notes alternating X Y X within an eighth: a scratch script; the pattern is "pos pitch pitch pitch…"); the print's signs are an ordered subset of those candidates, so reading a page means matching each wavy mark to the next candidate. 131 of the 132 rows resolved onto verits99's notes this way. Page layout is not a bar count (BG pages have 21-23 bars here and some systems have 2 bars): count from the candidates, not from the page.
- **Not done in this suite:** the print's small notes (none clearly seen; the small flagged stems on pp. 43-44 are the right hand's second voice, real notes).

## English Suite 3 (BWV 808), 28 December 2026: every page read by eye, notes and signs (D2096)

File: `data/sources/bach-808/signs/print/edits.tsv`. BG 13.2 pp. 30-40, PDF = page + 175 (205-215). This suite uses a new kind of table: not the signs alone, but **every place where the print differs from verits99's file**, which drives the game's data directly (`tools/touch/print-edits.ts` explains the columns). It replaces `read.tsv` for suites still to be read.
- A row says what goes out (the file's written-out ornament or wrong note) and what comes in (the print's note, its length and its sign). The reader stops the build when a row does not match the file, so a mistyped row cannot pass unseen.
- The Prelude's trills at bars 22 and 202 carry a closing mordent sign, with the lower step a half tone.
- The Sarabande's second playing (bars 33-48 in the game) is Bach's own *Les agréments de la même Sarabande*, not a repeat.
- Gavotte I, bar 8: the print has two endings; the game has the second only.
- **Unsure:** the Sarabande, bar 41 (sign on G4), and Gavotte I, bar 18 (left hand, beat 2).
