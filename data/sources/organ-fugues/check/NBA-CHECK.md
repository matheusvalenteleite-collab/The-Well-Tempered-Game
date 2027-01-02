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


**Corrected 2 Jan 2027 (D2177), against the Bach-Gesellschaft's print:** these readings below were mistaken and are no longer followed.
BWV 578 bar 50 (C, not A). BWV 537 file bars 65 and 122 (the file is right). BWV 543 bars 19 (inner part), 66-68 (the alto's last note is a semiquaver),
69, 85 (the D's length), 122 (the F's length), 135 (the left hand's last note is E). See "Against the old print" in ../SOURCE.md.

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

## BWV 543 fugue (ref: PDMX 5081090, CC0): usable with 35 bars of fixes (all read, 1 December 2026)

Every one of the 58 bars where both MIDI files disagree with the file was read in the print (6/8; beats in quarters, a bar =
3 quarters; pitches as sounding, the file's pedal raised an octave as before). **35 bars need a fix, 23 are right as they are**
(there the MIDIs re-strike ties or write ornaments out as notes). The errors are of three kinds: stray doubled notes (a hidden
second layer in the MuseScore file: b. 49, 51, 63-68, 83-85, 91-94, 114, 120-121), notes a step or a third off (19, 31, 59, 78,
87, 109, 121, 132, 135-136, 138), and two rhythm errors (69; the close, 150-151). Every ornament sign in the file is in the
print (b. 43, 50, 62, 80, 81, 94, 126-127), except **b. 151's "mordent", which is the closing fermata: remove**.

- b19 FIX top: E5@2 F5@2.25 -> C5 D5; inner C4@2.5 B3@2.75 C4@3 -> D4 C4 D4; C4@3.75 B4@3.75 -> D4 A4 (MIDI right; print read 30 Nov)
- b23 FILE RIGHT (MIDI rhythm)
- b25 FILE RIGHT (MIDI re-strikes a tie)
- b26 FIX add E4@1 (alto 16th)
- b27 FIX E4@1 is tied from b26 (hold, do not strike); D#4@2.5 tie: file right
- b31 FIX alto A4@1 -> B4 (dotted quarter); add A4@2.5
- b32 FIX pedal C@1.75 -> C# (print: sharp)
- b40 FILE RIGHT (pedal G#; MIDI re-strikes the tied C5)
- b42 FILE RIGHT (A4 tied)
- b43 FILE RIGHT on notes (MIDI writes out two mordents: print has mordent over G#4 @3 and under B3 @3)
- b47 FILE RIGHT (C4 tied)
- b48 FILE RIGHT (B3 tied)
- b49 FIX remove the stray D4@1.5 (alto has B3 alone)
- b50 FILE RIGHT on notes (MIDI writes out two mordents: print has mordent over D#5 @1.5 and under F#4 @1.5)
- b51 FIX alto is D#4 E4 B3 C4 A3 B3 from 1.25: remove the strays B3@1.5 and D#4@1.75
- b56 FILE RIGHT (alto B4 tied, A4 @3, G4 @3.5)
- b57 FILE RIGHT (F#4 tied)
- b59 FIX left hand 1-1.5: D4 C4 D4 -> B3 A3 B3
- b62 FILE RIGHT on notes (MIDI writes out the mordent on B4 @1.5; print has it)
- b63 FIX remove the stray B3@3.5
- b64 FIX remove the stray B3@3.5
- b65 FIX remove the stray B3@3.5
- b66 FIX alto: remove the stray D4@3.5; G4 moves from 3.75 to 3.5 (an eighth)
- b67 FIX alto: remove the stray D4@3.5; A4 moves from 3.75 to 3.5 (an eighth)
- b68 FIX alto: remove the stray D4@3.5; B4 moves from 3.75 to 3.5 (an eighth)
- b69 FIX top: C5 held 1-1.75 (dotted eighth); then E5 D5 C5 B4 A4 at 1.75 2 2.25 2.5 2.75, B4 at 3 (the file has them half a beat early)
- b70 FILE RIGHT (ties re-struck by the MIDI)
- b75 FILE RIGHT (A3 tied)
- b78 FIX top @3.75: E5 -> F5
- b80 FILE RIGHT on notes (MIDI writes out the mordent on F5 @2; print has it)
- b81 FILE RIGHT on notes (MIDI writes out the mordent on E5 @2; print has it)
- b83 FIX remove the stray Bb3@3
- b84 FIX remove the stray B3@3
- b85 FIX remove the stray D4@3 (the alto's D4 is tied over)
- b87 FIX top @2.75 3.25 3.75: B4 -> A4
- b91 FIX remove the strays B3@1.25 D4@1.5 B3@1.75 D4@2 (the line is G3 G4 A3 G4 B3 G4)
- b92 FIX remove the strays B3@1.25 D4@1.5 B3@1.75 D4@2
- b93 FIX remove the strays B3@1.25 D4@1.5 B3@1.75 D4@2
- b94 FIX remove the stray B3@1.25; the mordent on D5 @1.5 is in the print (MIDI writes it out)
- b104 FILE RIGHT (left hand G#3)
- b109 FIX top @1.25: C5 -> A4
- b112 FILE RIGHT (A3 tied)
- b114 FIX remove the stray D4@1.5 (alto B3 alone); E4@2.5 is tied: file right there
- b120 FIX remove the stray D4@1.5
- b121 FIX remove the stray D4@1.5; alto @3.5: D4 -> E4
- b122 FIX left hand @1: D3 -> F3 (dotted quarter, tied over to 2.5); pedal @3.75: G -> A
- b123 FILE RIGHT (E3 tied)
- b126 FILE RIGHT on notes (MIDI writes out the ornaments over G#4 @1 and A4 @2.5: print has wavy-line-with-stroke signs, mordents)
- b127 FILE RIGHT (G#3; ornaments over B4 @1 and C5 @2.5 as in b126)
- b130 FILE RIGHT (A4 tied)
- b132 FIX alto @1.5: G4 -> E4
- b135 FIX top @3: F5 -> E5; left hand @3.75: G#3 -> D3 (print: C4 B3 C4 A3 C4 D3; the MIDI's E3 is wrong too: moderate confidence)
- b136 FIX (read 30 Nov) top @2.5 and 3.5: C#5 -> C5; @3: F5 -> F#5
- b138 FIX left hand @1.75: C3 -> E3
- b139 FILE RIGHT (left hand D4)
- b146 FILE RIGHT (print: natural on G5 @3.75; moderate confidence)
- b150 FIX rhythm: from 2.5 the run is three sextuplet groups (six notes to an eighth: G#3 B3 E4 D#4 B4 F4, thrice), not 32nds
- b151 FIX the close: pedal E @1 (quarter), E @2 (eighth), A @2.5 (fermata); manuals: eighth rest, chord @1.5, chord @2, A-minor chord @2.5 with fermata (the file has the run spilling over and the chords a beat late)

## BWV 543 prelude (same file, bars 1-53): usable with 11 bars of fixes

The 20 bars where both MIDIs disagree with it, read in the print: 11 fixes (mostly the same stray doubled notes), 8 right, 1
uncertain (b. 25, a re-struck B4: minor, by ear). No ornament signs in the prelude.

- b5 FIX remove the strays D4 @2.667 and 2.833 (one line only)
- b6 FIX remove the strays D4 @1.167 1.333 2.667 2.833
- b14 FIX right hand @2.5 3.5 4.5: C4 -> D4, E4, E4
- b16 FIX remove the doubled B-flats (Bb3 @3.167 3.333 4.167 4.333); moderate confidence
- b18 FILE RIGHT (E4 @2.333)
- b21 FIX beat 2: A3 D4 @2.167 2.333 -> B3 E4
- b23 FILE RIGHT (the tremolo: F4 and G#3 under every note; the MIDI simplifies; moderate confidence)
- b25 UNCERTAIN top B4 re-struck @2 (MIDI) or held (file): minor, by ear
- b31 FIX remove the strays D4 @2 2.25 2.5
- b32 FILE RIGHT (pedal A tied)
- b33 FILE RIGHT (left hand D4 @1; the C5 is tied over)
- b34 FIX remove the strays D4 @1 1.125 1.25 1.375
- b35 FIX remove the strays B3 @2.625 2.875; the pedal G is right
- b36 FIX @3: B4 -> A4
- b37 FILE RIGHT (read at 400 dpi; the MIDI's rhythm differs)
- b40 FILE RIGHT (D5 tied)
- b43 FIX pedal @1.5: E -> D (an octave below the D on beat 1)
- b44 FIX alto @1.5: G4 -> G#4; remove the stray B3 @2.25
- b49 FILE RIGHT (left hand C4 C#4 D4)
- b52 FILE RIGHT (left hand D5 C#5; the MIDI has them an octave low)

## BWV 544 fugue (ref: Mutopia, Urs Metzger, CC BY-SA) — spot-checked, no second file

No second machine-readable witness. Spot-checked against the print: b. 35-36 (every note of four voices, including the
accidentals C♮6, G♯5, D♯4, C♮5) and b. 88 (the close, B C♯ D G♯, A♯ with its prall, B): **all match**. Ornaments: the only sign
in the file (b. 88's prall on A♯4) is the print's; no other sign was seen in the fugue at the contact-sheet scale (**not
verified bar by bar**). The same typesetter's 542 was right at every disputed bar, which supports trusting 544.
