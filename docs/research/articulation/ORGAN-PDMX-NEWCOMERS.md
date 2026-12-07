# Articulation research: the organ pieces imported from PDMX (BWV 531, 540, 549, 569, 572; 533 from Mutopia)

Research only (7 Dec 2026; second pass over the first note of the same day). No engine, data or sound change. Format as `docs/research/ORGAN-FUGUES.md` and the band's articulation rules in `src/touch/music-articulation.ts` (D1173: E by the interval, S the subject planned once, M the metre; lengths only, never loudness).

## In plain words

None of these ten movements has an articulation entry; the older organ fugues (537, 542, 543-2, 544, 578) do (`MUSIC_ARTICULATION`, the band on PIPE ORGAN and BACH BRASS). **Bach marks next to nothing in organ music** (no slurs or staccato in the sources used here; the PDMX files carry only ornament signs), so every proposal rests on the shape of the music and on organ habit, and is a hypothesis for the owner's ear. Proposal in one line: **the four fugues (531-2, 540-2, 549-2, and 533-2) can take the existing E+S+M plan unchanged**, as the five older fugues do; the preludes and the Toccata are free figuration over held bass, where E alone (no subject plan) is the sensible start; 572 needs its three sections told apart first. Nothing is built; each would be a listening page first.

## (a) Recurring figures, counted from the game data (each voice separately)

Counts are from `data/touch/more-bach.json` (7 Dec). "Quick" = the voice's commonest note value (the figuration unit, a sixteenth in most; the 572 right hand's is the 12/8 sixteenth). "Step run" = four or more quick notes in a row by step; "repeats" = a note struck again at the same pitch; "leaps" = intervals of a fifth or more (octave+ in brackets); "long" = notes four times the quick value or longer. "Right hand 2" is the second upper layer (alto); in 540 and 549 the pedal and left hand are the 16-foot-corrected lines.

| Piece | Voice | Notes | Quick x count | Step runs (notes) | Repeats | Leaps (oct+) | Long |
|---|---|---|---|---|---|---|---|
| 531-1 Prelude | RH | 357 | 223 | 14 (121) | 7 | 45 (9) | 15 |
| | RH2 | 144 | 60 | 4 (19) | 1 | 18 (1) | 21 |
| | LH | 234 | 125 | 6 (32) | 8 | 36 (12) | 20 |
| | Pedal | 246 | 194 | 1 (12) | 5 | 67 (20) | 10 |
| 531-2 Fugue | RH | 764 | 624 | 55 (305) | 38 | 91 (29) | 54 |
| | RH2 | 358 | 223 | 25 (121) | 45 | 32 (16) | 57 |
| | LH | 617 | 367 | 40 (226) | 29 | 88 (34) | 87 |
| | Pedal | 74 | 38 | 2 (8) | 3 | 34 (23) | 16 |
| 540-1 Toccata | RH | 1418 | 919 | 79 (448) | 23 | 190 (25) | 139 |
| | RH2 | 476 | 318 (eighths) | 2 (10) | 18 | 58 (13) | 4 |
| | LH | 1523 | 1090 | 87 (487) | 25 | 307 (51) | 130 |
| | Pedal | 945 | 659 | 50 (200) | 2 | 195 (50) | 176 |
| 540-2 Fugue | RH | 594 | 372 (eighths) | 36 (217) | 5 | 30 (2) | 95 |
| | RH2 | 429 | 235 | 19 (122) | 2 | 25 (4) | 97 |
| | LH | 722 | 431 | 32 (202) | 10 | 55 (10) | 69 |
| | Pedal | 212 | 87 (quarters) | 10 (74) | 0 | 30 (10) | 24 |
| 549-1 Prelude | RH | 146 | 101 | 8 (39) | 29 | 6 | 23 |
| | RH2 | 93 | 44 | 2 (12) | 19 | 2 | 26 |
| | LH | 100 | 47 | 2 (12) | 17 | 7 (1) | 25 |
| | Pedal | 128 | 105 | 1 (7) | 0 | 29 (6) | 19 |
| 549-2 Fugue | RH | 569 | 407 | 42 (234) | 16 | 31 (3) | 19 |
| | RH2 | 234 | 151 | 10 (52) | 9 | 7 (1) | 20 |
| | LH | 480 | 224 | 24 (123) | 14 | 43 (10) | 51 |
| | Pedal | 112 | 94 | 6 (25) | 0 | 7 (2) | 8 |
| 569 Prelude | RH | 503 | 292 (eighths) | 5 (24) | 15 | 35 (8) | 41 |
| | RH2 | 477 | 263 | 6 (29) | 17 | 29 (8) | 33 |
| | LH | 480 | 267 | 4 (18) | 5 | 58 (27) | 23 |
| | Pedal | 286 | 161 | 0 | 6 | 97 (44) | 54 |
| 572 Pièce d'Orgue | RH | 1426 | 576 (12/8 sixteenths) | 79 (338) | 73 | 195 (78) | 339 |
| | RH2 | 352 | 174 (dotted quarters) | 8 (40) | 39 | 14 (6) | 36 |
| | LH | 650 | 170 | 12 (69) | 25 | 61 (6) | 294 |
| | Pedal | 352 | 167 (dotted quarters) | 16 (80) | 32 | 39 (21) | 58 |

Readings (the figures are counts; the readings are mine):

- **Notes re-struck: 549-1 is the piece of repeated notes** (29 + 19 + 17 in the three upper voices out of 339 notes), and 572's right hand has 73. The old doc's note that 549's fugue subject has "a leap and repeated notes" holds for the prelude's figuration at least. For repeated notes E already lets go a quarter of the note early (at most an eighth); that is the right organ answer (a repeated organ note needs a gap to be heard) and needs no new rule.
- **The pedal of 531-2 is a line of 74 notes, 34 of them leaps and 23 of those octaves or more**: a bass of arrival notes, not a melody; the old fugues' E handles it (a leap 15%).
- **540-1's pedal (945 notes, 195 leaps, 2 repeats) and 540-2's pedal (212 notes, 127 steps)** are two different bass lines: the Toccata's is a walking, leaping figure; the fugue's is long notes and stepwise runs (74 notes in 10 runs).
- **569 has the fewest step runs of all** (5, 6, 4 and 0 against 40-80 in the fugues and 540's Toccata): it is a prelude of eighth-note arpeggios and broken chords; few notes need joining by run.
- **572's right hand** is the busiest voice of the group (1426 notes, 576 at the quickest value); it also holds the most long notes (339), which fits the Gravement's chords (below).

### Proposals (Bach's marks: none found)

Format: figure; proposal; basis. "Basis" is one of: *the music's shape* (counted above), *organ habit* (from memory; uncertain), *what Bach marks* (nothing in these files).

**BWV 531, Prelude (C).** Bach marks: none. Figures: the right hand's step runs (14 runs, 121 of 357 notes) over a pedal of leaps (67, 20 of them octaves). Proposal: E alone (steps 5%, leaps 15%, repeats 25%), no subject plan; the pedal's octave leaps are fresh strikes, as the old fugues' pedal. Basis: the music's shape. Uncertain: organ habit for the 4-bar pedal solo opening that I did not check against the print.

**BWV 531, Fugue (C).** Bach marks: none. Figures: the subject is built on repeated notes (the research dossier measured a 33-note subject, 13 entries; the data has 38, 45, 29 and 3 re-struck notes in RH, RH2, LH, pedal, so the repeat is a fugue-wide motif, not only the subject). Proposal: E+S+M as the old five fugues: the subject's repeats and quarter-note steps planned once from the first statement (S), the repeated notes let go a quarter early. Basis: the music's shape; the S plan is the owner's pick for the older fugues (D1164) and is untested here. Needs a listening page first (standing rule).

**BWV 540, Toccata (F).** Bach marks: none. Figures: step runs (RH 79, LH 87) joined; the pedal, 945 notes, mostly sixteenths (659); held pedal-points (176 long notes). Proposal: E; the pedal's long notes held to the next change; no subject plan (a toccata has no subject); the opening canon between the hands treated by E per voice. Basis: the music's shape; the previous doc's "sixteenth sequences joined in groups of four" is the same idea and is uncertain (organ habit).

**BWV 540, Fugue (F).** Bach marks: none. Figures: a double fugue; in half and quarter notes (372 eighths in RH, 87 quarters in the pedal; the lowest repeat counts of any piece: 5, 2, 10, 0). Proposal: E+S+M for the first subject, as for the old fugues; the second subject (sixteenths?) is not found by the game's analysis and needs giving by hand (`theme`, D751; from ORGAN-FUGUES section 2). Basis: the music's shape. Uncertain whether the second subject is better joined than detached; the old doc said joined (hypothesis).

**BWV 549, Prelude (c).** Bach marks: none. Figures: repeated notes (29, 19, 17 in the manual voices). Proposal: E; the prelude's repeats re-struck short with the 25% rule. Basis: the music's shape.

**BWV 549, Fugue (c).** Bach marks: none. Figures: 569 notes in RH of which 407 are quickest-value; step runs (42, 234 notes) over a pedal that enters late and is rare (112 notes). Proposal: E+S+M; the pedal's first entry with the subject (the dossier's bar 40) given the same S release as the manual entries. Basis: the music's shape.

**BWV 569 Prelude (a).** Bach marks: none. Figures: eighth-note arpeggios, 15, 17 and 5 repeated notes in the manuals; a pedal of 97 leaps (44 octaves or more) that holds the long notes (54). Proposal: E; the pedal's long notes sustained as written, the arpeggios detached at leaps; no subject plan. Basis: the music's shape; uncertain: the previous doc suggested the arpeggiated figures be "joined", which E's 15% leap rule would not do.

**BWV 572 Pièce d'Orgue (G).** The print names three sections (Très vitement 12/8, Gravement 2/2, Lentement; bars 1-28, 29-185 and 186 on in `tools/touch/more-bach.ts`; the section names are on the print, the bar boundaries from the file). Bach marks: the section names only. Figures: the Très vitement is the 12/8 sixteenth figuration of the right hand (79 step runs); the Gravement is five voices of long notes with suspensions (LH 294 long notes of 650; RH 339 of 1426; pedal 167 dotted-quarters). Proposal: Très vitement: E (12/8 beats grouped by M); Gravement and Lentement: **joined**, E without the shortening of steps, so the suspension's dissonance runs into its resolution; the pedal sustained. The three sections are one piece in the game (one tempo for all: the old doc's question 3, split or not). Basis: the music's shape, with the French section names. Uncertain: the 17th-century French tempo reading of "Gravement" is organ habit (not verified).

**BWV 533, Prelude and Fugue (e) (Mutopia, Bach-Gesellschaft).** Unchanged from the first pass: Prelude (5 voices) long notes held full value, short ornaments joined; Fugue E+S+M with the subject given by hand. 533's source is Mutopia, not PDMX; its ornaments were not rechecked here.

## (b) Ornament check: source file vs. game data

Method as the first pass (marks counted from the MusicXML, matched to the data). T = trill, M = mordent, W = inverted mordent (short trill), signs as `data/touch/more-bach.json` writes them. "Plays" = the player's own line offers the ornament (the shake plays it) and the band and computer keys always play it (standing rule); in the data a sign sits on one voice's note.

| Piece | XML | Data signs now (dev) | Result |
|---|---|---|---|
| 531-1 / 531-2 | 6 | M 1 / W 4 + T 1 (all RH) | all present |
| 549-1 / 549-2 | 31 | M 10 + W 2 / W 5 + T 14 | all present |
| 569 | 20 (by position) | W 10, WT 4, TW 1 (15 entries) | all positions found; the difference is combined signs |
| 540 (Toccata + Fugue) | 32 W (+ M in the fugue) | Toccata W 25 + WT 1, Fugue M 7 + W 4 | **2 W missing on dev** (bars 272 and 336, the pedal, written at 16-foot pitch) |
| 572 | 11 W | W 7 | **4 W missing on dev** (bars 36, 70, 77, 122, the left hand) |
| 533 | not scanned | 2 W | unchecked |

**Already fixed on the branch `claude/organ-trills-import-tempi` (Dnew-organ-trills-tempi-1, not on dev):** the six lost trills are restored: 540's two by moving the sign with the voice's octave shift (the pedal read an octave up), 572's four by `bandOrnaments: true` so a sign on a note the band takes stays on it (D1102). Counts locked there against the PDMX files (540: 32, 572: 11) in `test/dnew-organ-trills-tempi.test.ts`. Nothing is duplicated here; once that branch merges, the table's two "missing" rows read all present. No T or M mark is missing anywhere. By voice, the signs are mostly on the right hand (531: 5 of 5; 569: 11 of 15) so the band's other voices carry few; the one exception is 549-1, where 6 of 12 are in the pedal.

Not checked: the printed edition itself (the file is the print here; the provisional label stands). 

## Open owner questions

1. Add E+S+M for the three new fugues (531-2, 540-2, 549-2) to `MUSIC_ARTICULATION`? A listening page first (A/B clips by machine check) before it ships.
2. 572: split the three sections so each takes its own touch and tempo?
3. Subject of 540-2's second theme and of 533-2: give by hand (`theme`)?

## Confidence

Counts: high (from the game data; "quick" is each voice's commonest note value, so its meaning differs by piece). Ornament counts: high (from the files). Articulation proposals: low (shape of the music and memory of organ practice; no treatise read, no printed edition compared, nothing verified). Marked uncertain above: organ habit claims, the 572 section tempo reading, the second subject's touch.
