# Print-check hand list (BG scans)

For a person, or a later and stronger check, to settle by eye. **Nothing here is confirmed, and no movement is marked as passed.** The scan comparison was tried (100 and 300 dpi) and dropped: the scans are binarised images with no text layer, and bar numbers and beat positions could not be fixed with certainty. No note is added or changed.

## What the "disputed bars" are

Each entry comes from `docs/catalogue/print-checks.json` (made by `tools/catalogue/print-check.cjs`). They compare the game with a Mutopia typesetting that names the Bach-Gesellschaft (a transcription of the print, not the scan). The differences may be faults in the game, in that transcription, or in the bar counting. **Bars are the game's bar numbers; beat positions are fractions of a whole note into the bar.**

## Where to look

BG scans: the Partitas are in `partitas.pdf` (PDF page = printed page minus 45; printed pages 46-112 are Partitas I-V; footer "B. W. III"); the English Suites are in the "Band 13" file (PDF page = printed page, as read from page headers). **Page numbers below were read from small contact sheets (movement titles at the page head), so each is the page where the movement starts, not a per-bar page.** Which page and system a given bar sits on was **not** worked out, except for the Praeludium (2 bars a system, no pickup assumed, unconfirmed). Count bars from the movement's first bar, repeats counted once as the game does.

Praeludium (BWV 825-1) assumed layout: p. 46 systems 1-5 = bars 1-10; p. 47 systems 1-4 = bars 11-18, system 5 = bars 19-20 and the final chord.

Not in this list: the 107 movements with no print in the repo (see print-checks.json for what each needs), and BWV 825-5, whose only agreement is on an empty list (it is listed below for a look, but the empty list means nothing was compared).

## bwv806-8 · English Suite I, Bourrée I

- Volume: BG vol. 13 (Band 13 file); starts p. 12, top.
- Status in the repo: differences.
- Disputed bars:
  - bar 5, 0.5 of a whole note in: print shows mordent on G5; the game has no ornament mark there
  - bar 6, 0.5 of a whole note in: print shows mordent on A5; the game has no ornament mark there
  - bar 48, 0 of a whole note in: print shows mordent on A4; the game has no ornament mark there
  - bars 47: the print transcription and the notes the game uses differ in notes, and no ornament sign explains it

## bwv806-9 · English Suite I, Bourrée II

- Volume: BG vol. 13; starts p. 13, top.
- Status in the repo: differences.
- Disputed bars:
  - bars 16-17, 20, 26, 37: the print transcription and the notes the game uses differ in notes, and no ornament sign explains it

## bwv807-5 · English Suite II, Bourrée I

- Volume: BG vol. 13; starts p. 26, top.
- Status in the repo: differences.
- Disputed bars:
  - bars 23, 27, 45-46, 55: the print transcription and the notes the game uses differ in notes, and no ornament sign explains it

## bwv807-6 · English Suite II, Bourrée II

- Volume: BG vol. 13; starts p. 27, about system 4.
- Status in the repo: differences.
- Disputed bars:
  - bars 5, 13, 16, 24: the print transcription and the notes the game uses differ in notes, and no ornament sign explains it

## bwv807-7 · English Suite II, Gigue

- Volume: BG vol. 13; starts p. 28, top.
- Status in the repo: differences.
- Disputed bars:
  - bars 13, 24, 36, 41, 60, 63: the print transcription and the notes the game uses differ in notes, and no ornament sign explains it

## bwv825-1 · Partita I, Praeludium

- Volume: BG vol. 3; pp. 46-47.
- Status in the repo: differences.
- Disputed bars:
  - bar 19, 0.13 of a whole note in: print shows prall on Bb4; the game has no ornament mark there [p. 47, system 5, unconfirmed]
  - bar 19, 0.63 of a whole note in: print shows prall on Bb4; the game has no ornament mark there [p. 47, system 5, unconfirmed]
  - bars 8, 10-11, 14-16: the print transcription and the notes the game uses differ in notes, and no ornament sign explains it
    (Praeludium bars → page/system, unconfirmed: 8 = p. 46, system 4; 10 = p. 46, system 5; 11 = p. 47, system 1; 14 = p. 47, system 2; 15 = p. 47, system 3; 16 = p. 47, system 3)

## bwv825-2 · Partita I, Allemande

- Volume: BG vol. 3; starts p. 48, top.
- Status in the repo: differences.
- Disputed bars:
  - bars 5, 7, 21, 35: the print transcription and the notes the game uses differ in notes, and no ornament sign explains it

## bwv825-3 · Partita I, Corrente

- Volume: BG vol. 3; starts p. 50, top.
- Status in the repo: differences.
- Disputed bars:
  - bar 64, 0 of a whole note in: print shows prall on A4; the game has no ornament mark there
  - bar 83, 0.58 of a whole note in: print shows prall on D4; the game has no ornament mark there
  - bars 1-4, 6, 8, 10-12, 16-17, 21-27, 57-60, 62-63, 65-68, 70-77, 84: the print transcription and the notes the game uses differ in notes, and no ornament sign explains it

## bwv825-4 · Partita I, Sarabande

- Volume: BG vol. 3; starts p. 52, top.
- Status in the repo: differences.
- Disputed bars:
  - bar 2, 0 of a whole note in: print shows mordent on Ab4; the game has no ornament mark there
  - bar 19, 0.38 of a whole note in: print shows prall on F#4; the game has no ornament mark there
  - bar 27, 0.63 of a whole note in: print shows mordent on A4; the game has no ornament mark there
  - bars 5, 7, 13-15, 20, 22-23: the print transcription and the notes the game uses differ in notes, and no ornament sign explains it

## bwv825-5 · Partita I, Menuet I

- Volume: BG vol. 3; starts p. 53, top.
- Status in the repo: agrees (the print transcription shows no ornament sign and the game has none: agreement on an empty list).
- Disputed bars: none listed.

## bwv825-6 · Partita I, Menuet II

- Volume: BG vol. 3; starts p. 54, top.
- Status in the repo: differences.
- Disputed bars:
  - bars 13-14: the print transcription and the notes the game uses differ in notes, and no ornament sign explains it

## bwv825-7 · Partita I, Giga

- Volume: BG vol. 3; starts p. 54, below Menuet II.
- Status in the repo: differences.
- Disputed bars:
  - bars 2, 8-15, 17-47: the print transcription and the notes the game uses differ in notes, and no ornament sign explains it

## bwv826-1 · Partita II, Sinfonia

- Volume: BG vol. 3; starts p. 56.
- Status in the repo: differences.
- Disputed bars:
  - bars 1, 5, 21, 25, 28, 41, 52, 59, 68, 70, 82, 84: the print transcription and the notes the game uses differ in notes, and no ornament sign explains it

## bwv826-2 · Partita II, Allemande

- Volume: BG vol. 3; starts p. 60, top.
- Status in the repo: differences.
- Disputed bars:
  - bars 3, 5, 7, 11, 16, 19-20, 26: the print transcription and the notes the game uses differ in notes, and no ornament sign explains it

## bwv829-1 · Partita V, Praeambulum

- Volume: BG vol. 3; starts p. 102.
- Status in the repo: differences.
- Disputed bars:
  - bars 9, 32, 39-40, 61: the print transcription and the notes the game uses differ in notes, and no ornament sign explains it

## bwv829-2 · Partita V, Allemande

- Volume: BG vol. 3; starts p. 106, top.
- Status in the repo: differences.
- Disputed bars:
  - bar 1, 0.94 of a whole note in: print shows mordent on D5; the game has no ornament mark there
  - bar 2, 0.63 of a whole note in: print shows prall on F#5; the game has no ornament mark there
  - bar 3, 0 of a whole note in: print shows small-note:appoggiatura on E4; the game has no ornament mark there
  - bar 10, 0.5 of a whole note in: print shows mordent on G#5; the game has no ornament mark there
  - bar 10, 0.88 of a whole note in: print shows prall on E5; the game has no ornament mark there
  - bar 14, 0.75 of a whole note in: print shows mordent on B5; the game has no ornament mark there
  - bar 22, 0.5 of a whole note in: print shows mordent on E4; the game has no ornament mark there
  - bar 26, 0.88 of a whole note in: print shows prall on A4; the game has no ornament mark there
  - bar 27, 0.75 of a whole note in: print shows small-note:appoggiatura on G4; the game has no ornament mark there
  - bar 15, 0 of a whole note in: the game has ornament "grace" but the print transcription shows no sign there
  - bars 8, 13, 17-18, 21, 24, 28: the print transcription and the notes the game uses differ in notes, and no ornament sign explains it

## bwv829-3 · Partita V, Corrente

- Volume: BG vol. 3; starts p. 108, top.
- Status in the repo: differences.
- Disputed bars:
  - bar 32, 0.25 of a whole note in: print shows prall on E5; the game has no ornament mark there
  - bars 59, 91: the print transcription and the notes the game uses differ in notes, and no ornament sign explains it

## bwv829-4 · Partita V, Sarabande

- Volume: BG vol. 3; starts p. 109, about system 4.
- Status in the repo: differences.
- Disputed bars:
  - bar 0, 0.06 of a whole note in: print shows small-note:grace on A4; the game has no ornament mark there
  - bar 1, 0 of a whole note in: print shows small-note:grace on A4; the game has no ornament mark there
  - bar 2, 0 of a whole note in: print shows small-note:grace on A3; the game has no ornament mark there
  - bar 2, 0.5 of a whole note in: print shows small-note:grace on B4; the game has no ornament mark there
  - bar 4, 0 of a whole note in: print shows small-note:grace on G4; the game has no ornament mark there
  - bar 16, 0.25 of a whole note in: print shows small-note:grace on A5; the game has no ornament mark there
  - bar 18, 0.5 of a whole note in: print shows small-note:grace on F#5; the game has no ornament mark there
  - bar 20, 0 of a whole note in: print shows small-note:grace on C5; the game has no ornament mark there
  - bar 22, 0 of a whole note in: print shows small-note:grace on E5; the game has no ornament mark there
  - bars 6, 9, 13, 15, 23, 26-27, 29, 31, 37: the print transcription and the notes the game uses differ in notes, and no ornament sign explains it

## bwv829-5 · Partita V, Tempo di Minuetto

- Volume: BG vol. 3; starts p. 110, system 5.
- Status in the repo: differences.
- Disputed bars:
  - bars 15, 25, 48: the print transcription and the notes the game uses differ in notes, and no ornament sign explains it

## bwv829-6 · Partita V, Passepied

- Volume: BG vol. 3; starts p. 111, system 5.
- Status in the repo: differences.
- Disputed bars:
  - bar 1, 0 of a whole note in: print shows mordent on G4; the game has no ornament mark there
  - bar 2, 0 of a whole note in: print shows small-note:grace on B4; the game has no ornament mark there
  - bar 7, 0 of a whole note in: print shows prall on C5; the game has no ornament mark there
  - bar 17, 0 of a whole note in: print shows mordent on D5; the game has no ornament mark there
  - bar 29, 0 of a whole note in: print shows mordent on G5; the game has no ornament mark there
  - bar 39, 0 of a whole note in: print shows mordent on G4; the game has no ornament mark there
  - bar 28, 0 of a whole note in: the game has ornament "grace" but the print transcription shows no sign there
  - bars 11: the print transcription and the notes the game uses differ in notes, and no ornament sign explains it

## bwv829-7 · Partita V, Gigue

- Volume: BG vol. 3; starts p. 112, system 5.
- Status in the repo: differences.
- Disputed bars:
  - bars 13-14, 16-17, 24-25, 49: the print transcription and the notes the game uses differ in notes, and no ornament sign explains it

