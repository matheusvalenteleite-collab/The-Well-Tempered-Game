# The St Anne prelude (BWV 552/1): PDMX's file corrected from the Bach-Gesellschaft print (D1141)

The notes: PDMX's MuseScore 5081094 (CC0), `pdmx/5081094.mxl`, kept as fetched; the prelude is its measures 1-205, part P1 only (P2 copies the
pedal). 2/2 (C-barré in the print). The pedal is written at 16-foot pitch: read an octave up.

The lines: `pdmx/bwv552-1-voices.json`, the line of each note, written by `tools/touch/st-anne-prelude-voices.ts` from the notes alone (no second
witness of the prelude exists). PDMX spreads the chords over seven layers that come and go, so the layers are not lines. The tool keeps the pedal staff
as the pedal and divides the manual notes into four steady lines (Soprano, Alto, Tenor, Bass), one note at a time each, by a search that keeps every
note in a line where it can, moves each line by the smallest steps, keeps a layer's run of single notes in one line and the lines in order. Where five
manual notes sound at once (14 places: bars 3-4, 50, 52, 68, 101, 129, 146, 149, 174-177, 205; the five-part chords and the doubled thirds), the
inner note no line can take is kept as a band-only note of the nearest line (D363): it sounds, but no player plays it. A note struck twice at one
onset and pitch (14: two layers' noteheads on one key) sounds once. Every other note of the file sounds.

The print: Bach-Gesellschaft Band 3 (1853), pp. 173-183, "Praeludium pro Organo pleno"
(https://archive.org/download/bach-gesellschaft-ausgabe/BGA%20Band%2003.pdf, PDF pages 189-199). **Page 178 (bars 95-115) is missing from this
scan** (PDF page 194 is a second copy of p. 187, the "Christe" page), and from the other copy on archive.org
(`BachGesellschaftalmostCompleteMusicOfJ.s.Bachscores/BgaBand03.djvu`, the same scan): those bars are checked only against their parallels in the
print (the echoes 113-117 = 34-38 a fourth up; 111 as 32). The fixes are `ST_ANNE_PRELUDE_FIXES` in `tools/touch/more-bach.ts`; places in sixteenths into the bar.

How it was checked: every page read at 250 dpi, the soprano and the pedal against PDMX bar by bar; zoomed where they or the line rebuild looked
doubtful; PDMX's own returns compared note for note (bars 1-32 with 174-205, the echoes 33-52 with 112-131 a fourth up), each difference read in the print.

## Where PDMX differs from the print (13 places)

| bars | voice | PDMX | the print | fix |
|---|---|---|---|---|
| 1, 30, 203 | Soprano | the held note 5 sixteenths, then a three-note run in sixteenths (+5, +6, +7) | the run in thirty-seconds (three beams) after the held note, into beat 3 | the held note to +6.5; the run at +6.5, +7, +7.5, each a thirty-second |
| 32, 111 (p. 178) | Soprano | E♭4 (C5) 5 sixteenths at +8, the run at +13-15 | the same figure into the bar | the held note to +14.5; the run at +14.5, +15, +15.5 |
| 34, 36, 38, 113 (p. 178), 115 (p. 178), 117 | Soprano / Alto | the echo's four-note run in sixteenths after the rests (+12-15) | four thirty-seconds (three beams) before the bar | the run at +14, +14.5, +15, +15.5 |
| 22, 195 | Alto, Bass | D4 at +0 (3 sixteenths) and D4 at +11, beside the left hand's G3 and B♭3 | the line G3 (left hand) F4 E♭4 D4 E♭4 B♭3 (left hand): no D4 at either place | both D4s removed |
| 174 | Tenor | a second D4 at +5 beside the left hand's C4 | F4 (tied) G4 F4 E♭4 D4, then C4 B♮3 A♮3 G3 | the D4 at +5 removed |
| 123 | Tenor | C4 at +12 | D4 (below the staff, no ledger line), as bar 44 a fourth up | pitch |
| 180 | Tenor | B♭3 struck at the bar | tied over from bar 179 (as bars 6-7) | tie |
| 185 | Soprano, Alto | D5 and F4 struck at the bar | tied over from bar 184 (as bars 11-12) | two ties |

The thirty-second runs: the print writes them under-filled (a quarter tied to a thirty-second and three thirty-seconds, or a half and a quarter rest
and four thirty-seconds: six or fourteen sixteenths where eight or sixteen are due), as the French overture style notates them; PDMX filled the beat
with sixteenths. The game plays the print's thirty-seconds at the end of the beat, the note or rest before them held on (the dotted figure's usual
reading). Rhythm only: no pitch changes, no notes added.

## Checked and kept as PDMX has it

- Bar 173: the left hand's D2 at +8 (the print's natural sign is a reminder after bar 172's D♭).
- Bars 2-3 against 175-176: different on purpose (bar 175 leads back to the reprise; 176's chord struck anew, as printed).
- Bar 11-12 and 6-7: tied in both PDMX and the print.

## Ornament signs (D206)

PDMX has 45 signs and 4 grace notes in the prelude. Checked against the print (bars 1, 4-6, 12, 19, 23, 25, 31, 33-40, 45, 47, 116-119, 175-179, 185 read;
the others by their returns: 178-204 = 5-31):

| bar | PDMX | the print | kept as |
|---|---|---|---|
| 12, 185 | two inverted-mordent marks on the alto's E♭4 (+8) | one short wavy line | W (one sign) |
| 104 (p. 178) | two trill marks on E♭5 | (page missing) | T (one sign: the mark written twice) |
| all others | inverted mordents, mordents (bars 4, 49, 175, 177), trills (25, 198), the echoes' four acciaccaturas (B♭4 in 45 and 47, E♭5 in 124 and 126) | as PDMX | kept |

## Loudness

PDMX writes "piano"/"forte" at the echoes (bars 34-40, 113-119), as the print does. They are registration (a change of manual): the game reads no
level from them (the owner's rule: loudness is never tied to the score).
