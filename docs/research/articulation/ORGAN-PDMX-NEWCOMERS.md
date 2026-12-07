# Articulation research: organ pieces imported from PDMX (BWV 531, 533, 540, 549, 569, 572)

## In plain words

Ten organ movements entered MORE BACH from PDMX (MuseScore, CC0) and Mutopia (533). They are labelled provisional. The data holds notes, bars, metre and ornament signs; it holds no slurs or staccato. This file proposes articulation by the authority order: Bach's own marks (none survive in these prints, and the autographs are lost for most), then the music's shape, then the organ's habits. Everything below is a hypothesis for the owner's ear. No engine, code or data change is made by this file.

Proposal in one line: organ touch, not string bowing. Prelude figuration and fugue subjects are detached by default (the organ has no dynamic accent, so articulation is the only phrasing); stepwise runs and written-out ornaments are joined; pedal is lighter and more detached than the hands; the last chord of a section is held, not clipped.

## Sources

| Source | Status |
|---|---|
| `docs/reports/BWV-ORGAN-PDMX-IMPORT.md`, `data/touch/more-bach.json`, `data/tempi/more-bach.json`, `data/sources/bach-531/540/549/569/572/pdmx/*.mxl` | Seen. |
| `data/sources/bach-533` (Mutopia, Pierre Pouillon, Bach-Gesellschaft edition) | Seen in the data; its LilyPond/XML not scanned for ornaments. |
| Treatises (Quantz, C. P. E. Bach, Türk), Butt on organ articulation, Walther | Not read. Anything attributed to them is from memory and a hypothesis. |
| IMSLP, Bach Digital | Not reached. No autograph claims here. |

## The pieces (game data)

| Piece | Metre, bars | Editorial tempo (quarter/min) | Note |
|---|---|---|---|
| 531-1 Prelude (C) | 40 | 60 | |
| 531-2 Fugue | 74 | 72 | |
| 533-1 Prelude (e), 5 voices | 4/4, 31 | 83 | 2 W in the data |
| 533-2 Fugue (e) | 36, 3 voices | 84 | |
| 540-1 Toccata (F) | 3/8, 438 | 83 (eighth = 166) | pedal read an octave up |
| 540-2 Fugue | 170 | 104 (half = 52) | |
| 549-1 Prelude (c) | 29 | 72 | organ copy used |
| 549-2 Fugue | 59 | 76 | |
| 569 Prelude (a) | 152 | 84 | |
| 572 Pièce d'Orgue (G) | 12/8, 203 | 80 (dotted quarter = 53) | |

BWV 541 was skipped by the importer (165 of 188 bars present). Metre and bar counts for 531, 549 and 569 not restated here beyond the table: see the import report.

## Shape of the music, and a proposal for each

**531 Prelude and Fugue (C).** Prelude: a pedal solo opening and manual figuration over held bass; hands in running sixteenths. Proposal: sixteenth runs joined by step, detached at leaps; pedal notes short and clear (heel-toe habit, hypothesis). Fugue: subject in even quarters and eighths; proposal as the little fugues, quarters detached, eighth steps in pairs joined (hypothesis).

**533 Prelude (e), 5 voices.** The "Cathedral" prelude is a slow-moving five-part texture with a dense final cadence. Proposal: long notes held full value; short ornamental notes joined; breath before each new entry. The two W in the data are the printed short trills (to be played, per the owner's rule). Fugue: running eighth countersubject, subject detached.

**540 Toccata (F).** 438 bars of 3/8, the longest piece in the group: pedal pedal-points, canon between the hands, then sequence chains. Proposal: sixteenth sequences joined in groups of four; pedal-point notes held to the next change; chords in the closing section held with no gap. Fugue: a double fugue; first subject in even eighths (detached), second subject in sixteenths (joined). Hypothesis only.

**549 Prelude and Fugue (c).** Early (Arnstadt/Weimar, date unverified). Prelude: figuration over pedal; fugue subject with a leap and repeated notes. Proposal: repeated notes re-struck short; leap preceded by a small breath.

**569 Prelude (a).** A single long movement in free style over a written bass. Proposal: arpeggiated and stepwise figures joined; the long pedal tones sustained.

**572 Pièce d'Orgue (G).** Three parts: Très vitement (12/8), Gravement (five-voice, chords with suspensions), Lentement. The game stores it as one piece of 203 bars at 12/8. Proposal: the quick opening in two-note slurs on stepwise motion and clean detachment at leaps; the Gravement section legato across suspensions (the dissonance joined into its resolution), with the pedal sustained; the Lentement as the Gravement, softer. (French terms are on the page of the print; the section boundaries in the game data are not verified here.)

## Printed ornaments: did they reach `more-bach.json`?

Method: read the ornament marks in the MusicXML (trill-mark = T, mordent = M, inverted-mordent = W) with their onsets and matched each to an entry in the data within two ticks. Combined data signs (WT, TW) count as two marks on one note.

| Piece | In the XML | In the data | Result |
|---|---|---|---|
| 531 | 6 | 6 | all present |
| 549 | 31 | 31 | all present |
| 569 | 20 (by position) | 15 entries | all positions found; the difference is combined signs |
| 540 | 32 W | 25 + 4 + 1 (WT) | **2 W missing** |
| 572 | 11 W | 7 | **4 W missing** |
| 533 | not scanned | 2 W | unchecked |

**Missing ornaments (report only; the data is not changed):**

- **BWV 540 Toccata, 2 short trills (W):** bars 272 and 336, staff 3, voice 9 (probably the pedal), at tick 781440 and 965760 counted from the start of the file. Cause not investigated; the Toccata and Fugue are in one XML, so offsets were counted from the Toccata.
- **BWV 572, 4 short trills (W):** bars 36, 70, 77 and 122, staff 2 (left hand), voice 6; ticks 376320, 637440, 691200, 1036800. Cause not investigated: could be a placement difference, a voice the reader merged, or a dropped mark.

Not found: no T or M marks absent anywhere. The checks used the XML as the print; the printed edition itself was not compared (provisional label stands).

## Open owner questions

1. Should the two missing 540 trills and four missing 572 trills be added from the XML (the owner's rule: written trills are always played)?
2. 540 pedal at 16-foot pitch read an octave up: is that how he wants to hear the pedal (a data question, not articulation)?
3. 572: split the three sections into separate pieces so each can have its own touch and tempo?

## Confidence

Ornament counts: high (counted from the file). Articulation proposals: low, from the shape of the music and from memory of organ practice; nothing here is verified against a source.
