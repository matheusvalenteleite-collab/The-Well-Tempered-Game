# Keyboard suites: reading the print by eye

Research and data only, 1 December 2026 (D1148 is binding; no D number taken). Follows
KEYBOARD-SUITES-SOURCES-PASS.md. Nothing in `src/`, `data/touch` or `data/tempi` was touched.

## Summary (plain English)

- **The scans are reachable** (archive.org's Bach-Gesellschaft set; links and page numbers below). The 1731 print
  of the Partitas was not looked for further: IMSLP downloads do not work from here, as before. The BG edition
  (Band 3, 1853) was made from that print, so it stands in for it.
- **Done: Partita 2's first three movements** (Sinfonia, Allemande, Courante): every sign read from the print,
  put on verits99's notes: 33 rows (17 short trills, 4 mordents, 1 *tr*, 2 arpeggios, 6 fermatas, plus 3 flags).
  Confidence: good for the signs' presence and place; four rows are marked unsure (which note exactly).
- **What the reading found that matters for the build:**
  1. Sinfonia bar 77: the print has **E natural** under the trill; verits99 writes the trill out with **E flat**
     (Mutopia agrees with the print). A wrong note in verits99.
  2. Allemande bar 10 (F#5, beat 3½) and probably Courante bar 16 (A♭4, beat 5): **verits99 writes trills out where
     the print has none.** Under the "never add notes" rule these should be played plain.
  3. verits99 writes most trills out as notes; the build must replace them by the print's sign on the main note
     (the sign lists give the main note).
  4. Mutopia's Partita 2 signs (Sinfonia, Allemande) all agree with the print; the print adds the Sinfonia's *tr*
     in bar 5 (left hand) and the fermatas.
- **Tempo words and metre (D1147 candidates), read in the print:** Partita 2 Sinfonia: "Grave. Adagio." bar 1,
  "Andante." bar 8 (double bar), fermatas on bar 28's first beat (end of the Andante, a free run follows), 3/4 from
  bar 30 (double bar) **with no tempo word**, a fermata on the last chord. Allemande, Courante: no words.
  **Partita 6 Toccata: no tempo word anywhere and ¢ throughout** (pp. 116-120 checked); the fugal middle starts
  (p. 117, fourth system) without a word, and the opening's runs and chords come back at the end (p. 120, last
  two systems) also without a word. Any slow opening or sectional tempo there is an editor's, not Bach's.
- **Lily reader fixed** (step 1): see KEYBOARD-SUITES-SOURCES-PASS.md. Partita 1's Giga cannot come from Mutopia
  (its left hand is written as *simile* chords); take verits99's notes, Mutopia's pitches as a check.
- **Remaining** (not started): Partita 2 Sarabande, Rondeaux, Capriccio (pp. 63-69); Partita 6 signs (pp. 116 on);
  Partitas 1, 3, 4, 5; the manifest's disagreement bars (620) outside the movements done; English Suites 1-6 and
  French Suites 1-4 and 6 (BG 13.2); Partita 4 Ouverture's ending and English Suite 6 Prelude's Adagio. The tooling
  makes resuming mechanical (below). At about 3 to 4 printed pages an hour of careful reading, all 17 suites are
  roughly 230 pages more.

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

Disagreement bars of the manifest in these three movements: not re-read one by one beyond the signs above (the
bars with signs explain most of them, since verits99 writes ornaments out); the rest remain for the next pass.

## Partita 1 (BWV 825): BG 3 pp. 46-55, PDF pages 62-71 (all eight movements read)

File: `data/sources/bach-825/signs/print/read.tsv`. Method: each system cropped at 300 dpi and read whole (signs show clearly); positions
to the nearest half beat; pitches taken from Mutopia's/tonic64's lists where they carry the same sign, otherwise "?" or unsure.
Every sign Mutopia (public domain) lists in these three movements is in the print where Mutopia has it; the print adds a few.

| Movement | Signs read | What the print adds or contradicts |
|---|---|---|
| Praeludium (21 bars) | 18 short trills, 2 fermatas (final chord) | Signs in bars 10 (left hand) and 11 (two, right hand) that Mutopia lacks |
| Allemande | 10 short trills, 2 fermatas, 1 faint unsure mark (bar 33) | tonic64's trill on B3 (bar 27, left hand) is there; **the print has 18 + 20 bars, not the manifest's 16 + 16** (halves misplaced) |
| Corrente | 13 short trills, 1 fermata, 1 unreadable slashed chord (bar 28) | **the manifest's once-through bar map does not follow the print after bar ~28**: Mutopia's bars 64 (two A4 signs) sit at print bar 50 |

Signs print as "w", "n" or three-humped; all are the short trill (prall). 
| Sarabande | 15 short trills, 1 unsure (bar 24 L, a hooked sign), 2 fermatas | **28 bars (12 + 16, the second half's repeat written out varied), not the manifest's 32 (8 + 24)**; Mutopia's bar numbers agree with the print's here |
| Menuet I | none | (neither Mutopia nor tonic64 has any) |
| Menuet II | 4 small notes (acciaccature before chords; bars 8, 15 sure, 11 and 12 unsure) | |
| Giga (print: Gique) | 2 short trills (bars 5, 7), 1 fermata | 16 + 32 bars by my count (manifest: 16 + 24); tonic64 numbers the second trill one bar early |

No tempo word anywhere in Partita 1 (Praeludium, Allemande, Corrente, Sarabande, Menuets, Giga).
New sign kind for the build: `small` (a printed small note, acciaccatura-like), Menuet II only.

### Partita 2: the last three movements (Sarabande, Rondeaux, Capriccio), read 2 December

| Movement | Signs read | Notes |
|---|---|---|
| Sarabande (p. 63) | 1 short trill (bar 4, three-humped, note unsure), 1 arpeggio (bar 7's last chord), 2 fermatas (end) | markpearse's trill "B4" at bar 4 is on C5 by the print; no tempo word |
| Rondeaux (pp. 64-65) | 1 short trill (bar 1, D5), 2 fermatas (last chord) | the print has the trill only in the first refrain; verits99 and markpearse's later "small note" at bar 85 is not a sign in the print |
| Capriccio (pp. 66-69) | 1 short trill (bar 47 left hand, markpearse: mordent), 2 fermatas | no tempo word; 48 + 48 bars |

So Partita 2 is complete: every movement read. Remaining unsure: the stroke on Courante 13-14 and Sinfonia 29 (see above), Sarabande 4's note, Capriccio 47's sign kind.

## Unsure list (not guessed)

- Sinfonia 29: the note under the short trill (F♯5 or G5); the stroke on beat 3.
- Courante 6 left hand beat 5: which note carries the trill.
- Courante 13 beat 5: which inner-voice note carries the mordent.
- Courante 14 left hand beat 1: mordent or plain short trill.
- Courante 16 beat 5: that the print has no sign there.
- Partita 6 Toccata: the bar number where the opening style returns (p. 120, sixth system; not counted).
