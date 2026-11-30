# The five fugues read against the Neue Bach-Ausgabe (30 November 2026)

The owner downloaded IMSLP's scans of the Neue Bach-Ausgabe (NBA IV/5 and IV/6, ed. Dietrich Kilian, Bärenreiter, 1972 and
later) into Google Drive ("Saved from Chrome": `IMSLP869926…BWV537`, `IMSLP870028…BWV542`, `IMSLP870033…BWV543` (twice),
`IMSLP870034…BWV544`, `IMSLP873637…BWV578`). A modern critical edition: **used here only as a private check, never as a
source** (D366); the scans are not kept in the repository. The Bach-Gesellschaft scans and the two typeset files were not
downloaded.

Method: the disputed places (`*-disputes.txt` here, from `disagree.py`: notes the reference file has and no other witness has,
and notes every other witness has and the reference lacks, octave doublings left out) were read in the scan, page by page,
at 110-400 dpi. Bars are the files' own bars (for 537 the file counts the opening upbeat as bar 1: **file bar N = NBA bar N−1**).
Beats in quarters from 1. "Ref" = the file proposed as the game's source.

## BWV 578 (ref: PDMX 4197871, Antoine Portes, CC0) — confirmed

All 15 disputed bars read. **The reference is right at every one**: the other two files (2604101, 633296) write trills out as
notes and misread b. 42 (E♮, not E♭), 48 (B♮, not B♭), 50 (A, not C), 61 (F♮, not F♯; the print spells A♭ where the file has
G♯, the same key), 62-63 (B♭3 and A3 low, under the left hand's treble clef), 64-65 (the left hand's G4 F♯4 G4 A4 D4, D4,
which they drop).

Ornaments against the print (signs as printed):

| bar, beat | note | print | ref file | fix |
|---|---|---|---|---|
| 1, 3 | B♭4 | mordent (wavy line with stroke) | mordent | — |
| 2, 2 | A4 | short trill (wavy line, no stroke) | none | **add** |
| 7, 2; 13, 4; 18, 4; 19, 3 (held to b. 21); 21, 4; 27, 2; 34, 2; 42, 2 (two); 43, 1 | | tr | trill | — |
| 27, 4 | D3 (pedal) | mordent | trill | **mordent** |
| 65, 3 | D4 | mordent | trill | **mordent** |

## BWV 542 (ref: Mutopia, Urs Metzger, after Peters) — confirmed

The two independent scores (Mutopia and PDMX 3901996) disagree in 16 bars. Read in the print: b. 16, 38 (the D tied over),
55, 62 (two notes), 64, 109, 113: **Mutopia right every time**; PDMX wrong. Not read: 67, 77 (inner notes), 83, 86, 93, 103,
110 (an inner note); the pedal's octave at 21 and 68 (D2 or D3) not settled at the scan's size. Given 8 of 8, Mutopia is
taken as right in the rest; a build may glance at those seven.

Ornaments: b. 110 F♯4 (prall/mordent-like sign): in both files and the print. **b. 77: the print has a trill (tr, over the
long G5 held into b. 78); Mutopia lacks it: add.** b. 32 (PDMX's trill on F5): not seen in the print's crop; leave out.

## BWV 537 (ref: PDMX 2699226, Samuel Ricke, public domain) — usable with 8 fixes

The file against the MIDI (LordBlaa) disagrees in 27 bars; most are the MIDI's written-out trills (b. 102-104) and re-struck
ties. The pitch disputes, read in the print (file bar = NBA bar + 1):

| file bar, beat | file | print (= fix) |
|---|---|---|
| 32, 2 (left hand) | E3 | **E♭3** (explicit flat) |
| 34, 2 (left hand) | G♯3 | **G3** |
| 35, 3 and 4.5 | A4, A5 | A♮4, A♮5: file right (the MIDI's G♯ wrong) |
| 41, 2.5 (alto) | G♯4 | **A4** (♮) |
| 47, 3 and 4 | E4, B♭3 | file right |
| 65 (alto, left hand) | A4 @2, A4 @3; E♭5 D5 C5 @3.5-4.5 | **B♭4 @2, C5 @3**; the three high notes are strays: **remove** (the left hand's line is E♭4 D4 C4 B♭3 A3) |
| 91, 1.5 | B4 | **B♭4** |
| 115, 4 (pedal) | B2 | **B♭2** (explicit flat) |
| 122, 1.5-3 (top) | E♭5 D5 C5 D5 | **F5 E♭5 D5 E♭5** |

Ornaments: **b. 102 (NBA 101-102): the trill is on the top note E♭5, not G4** (and on the left hand's C4, which the file has
right). The pedal's octave: written at 16' pitch in the file, raised an octave (as before).

## BWV 543 fugue (ref: PDMX 5081090, CC0) — not yet usable as it is

The two MIDI files agree with each other against the file in **58 bars** (`543-disputes.txt`). Sampled in the print: b. 19
(C5 D5, not E5 F5), b. 136 (C♮5 and F♯5, not C♯5 and F5): **the MIDIs right both times**; the file's errors look like
misread accidentals and lines a step off. Some of the 58 are the MIDIs' playing style (b. 150-151: a written-out final
flourish; ties re-struck), not errors. So: **every one of the 58 bars needs reading in the print before 543 can be built**
(about an hour of careful work for a build session; this list is its map). A cleaner alternative: the CC BY 4.0 typeset
file on IMSLP (`PMLP111731-bach_bwv543.zip`, not downloaded). The prelude (94.7-95.2% against the same MIDIs) was not checked
bar by bar; expect the same kind of errors.

## BWV 544 fugue (ref: Mutopia, Urs Metzger, CC BY-SA) — spot-checked, no second file

No second machine-readable witness. Spot-checked against the print: b. 35-36 (every note of four voices, including the
accidentals C♮6, G♯5, D♯4, C♮5) and b. 88 (the close, B C♯ D G♯, A♯ with its prall, B): **all match**. Ornaments: the only sign
in the file (b. 88's prall on A♯4) is the print's; no other sign was seen in the fugue at the contact-sheet scale (**not
verified bar by bar**). The same typesetter's 542 was right at every disputed bar, which supports trusting 544.
