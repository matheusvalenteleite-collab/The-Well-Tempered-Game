# The St Anne fugue (BWV 552/2): PDMX's file corrected from the Bach-Gesellschaft print (D1129)

The notes: PDMX's MuseScore 5081094 (CC0), `pdmx/5081094.mxl`, kept as fetched; the fugue is its measures 206-322 (bars 1-117 as printed),
part P1 only (P2 copies the pedal, P3 doubles a few bars: not read). The pedal is written at 16-foot pitch: read an octave up.

The voices: `pdmx/bwv552-2-voices.json`, the voice of each note, written by `tools/touch/st-anne-voices.ts` by matching PDMX's notes to a second
witness (the Humdrum kern encoding of the Novello edition, `bwv0552.krn`, which has no licence: used to check, not kept or credited, D366; only
the voice numbers are stored). PDMX and the kern agree on 2,556 of 2,593 notes; every difference was read in the print.

The print: Bach-Gesellschaft Band 3 (1853), pp. 254-260, "Fuga a 5 pro Organo pleno"
(https://archive.org/download/bach-gesellschaft-ausgabe/BGA%20Band%2003.pdf, PDF pages 270-276). The fixes are `ST_ANNE_FIXES` in
`tools/touch/more-bach.ts`. Places are given in quarter notes into the bar. Voices: Soprano, Alto, Tenor, Bass (manual), Pedal.

## Where PDMX differs from the print (41 fixes)

| bar | voice | PDMX | the print | fix |
|---|---|---|---|---|
| 33 | Bass | E♭4 a half note | a dotted half | length |
| 34 | Bass | last quarter D4 | E♭4 (on the second ledger line) | pitch |
| 36 | Soprano | F5 at beat 3 | E♭5 | pitch |
| 36 | Tenor | G4 a dotted half (over the F4 that follows) | a half | length |
| 41 | Tenor | B♭3 at +2 beside the D4 | D4 alone | B♭3 removed |
| 41 | Bass | G3 at +3 | A♭3 (flat written) | pitch |
| 46 | Bass | B♭3 struck at the bar | tied over from bar 45 | tie |
| 46 | Bass | a B♭3 quaver at +2 | none | removed |
| 48 | Tenor | last quaver E♭4 | D4 | pitch |
| 52-53 | Alto | G4 struck again at 52 +3 and 53 +0 | tied through to 53 +0.5 | two ties |
| 67 | Alto | F4 struck at the bar | tied over from bar 66 | tie |
| 68 | Tenor | missing E3 (+0) and F3 (+1, a unison with the bass, its own notehead); F3 at +3 | E3, F3, then G3 a half note at +3 | two notes added (printed), F3 → G3, a half |
| 68 | Bass | F3 a half note at +1 | a half tied to a quarter (3 quarters) | length |
| 70 | Alto | B♭4 at the bar | G4 | pitch |
| 73 | Tenor | C4 a quarter at +1, B3 a half at +2 | C4 a half, B3 a quarter at +3 | length, onset |
| 74 | Alto | missing C5 (half, +0) and B♭4 (quarter, +2) | both printed | two notes added (printed) |
| 78 | Alto | E♭5 at +1.5 | C5 | pitch |
| 81 | Tenor | a D4 at +4.5 beside the B3 | B3 alone | removed |
| 85 | Tenor | a D4 at +1.5 beside the C4 | C4 alone | removed |
| 85 | Tenor | a B♭3 at +4.5 | the D♭4 tied on | removed |
| 86 | Tenor | E♭4 at +4.25 | D4 | pitch |
| 89 | Tenor | D4 at +0.75 beside the C4; D4 at +5.5 beside the C4 | C4 alone, twice | two removed |
| 90 | Alto | E♭5 struck at the bar | tied over from bar 89 | tie |
| 90 | Tenor | a B♭3 at +2.5 beside the E♭4 | E♭4 alone | removed |
| 91 | Tenor | E♭4 struck at the bar | tied over from bar 90 | tie |
| 94 | Tenor | a B♭3 at +1.5 beside the E♭4 | E♭4 alone | removed |
| 96 | Tenor | a D4 at +3.5 beside the C4 | C4 alone | removed |
| 99 | Soprano | D5 at +1.5 | D♭5 (flat written) | pitch |
| 102 | Tenor | a B3 at +1.25 beside the D4; a D4 at +5.25 beside the B♭3 | D4, B♭3 alone | two removed |
| 103 | Tenor | a B♭3 at +0.5 beside the D4; a B♭3 at +4.25 beside the D4 | D4 alone, twice | two removed |
| 103 | Soprano | B♭4 at +1.25 | A4 | pitch |
| 113 | Alto | B♭4 struck again at +4.5 | tied (a dotted half) | tie |
| 114 | Soprano | B♭4 at +1.25 | C5 | pitch |

Also left out by the voice map (not fixes: a second layer writing the same note again): bar 86, a C4 at the bar (the tenor's C4 is
written in two layers); bar 110, a D4 at +1.

## Where the two editions differ and the print agrees with PDMX (kept as PDMX has it)

| bar | voice | the print (= PDMX) | the kern (Novello) |
|---|---|---|---|
| 24 | Bass | one F4 notehead (tied, the tenor's) at +6 | a second F4 half note, the bass's |
| 32-33 | Tenor | B♭4 tied over the bar | struck again |
| 81 | Alto | B4 at +4: natural (the bar's earlier natural) | B♭4 |
| 92-93 | Tenor | A♭4 tied over the bar | struck again |
| 96-97 | Alto | B♭4 tied over the bar | struck again |
| 101 | Soprano | B4 at +0.75: natural (the bar's first note) | B♭4 |
| 108-109 | Alto | A♭4 tied over the bar | struck again |

The final chord: part P1's last bar is the print's (five notes); PDMX's fuller ending is only in its doubling part P3, not read.

## Ornament signs (D206)

PDMX has five signs in the fugue (no grace notes). Checked against the print:

| bar | voice | PDMX | the print | kept as |
|---|---|---|---|---|
| 58 | Soprano | inverted mordent on A5 (+4) | the short wavy line | W, kept |
| 61 | Tenor | inverted mordent on D4 (+1) | the short wavy line | W, kept |
| 81 | Soprano | inverted mordent on D5 (+4) | no sign | dropped |
| 117 | Soprano | mordent on B♭4 (+0) | the mordent (wavy line with a stroke through it) | M, kept |
| 117 | Soprano | mordent on D5 (+1.5) | a hook from below, the wavy line, a stroke at its end: Bach's Doppelt-Cadence und Mordant | DR (D870), changed |

No sign in the print that PDMX lacks was found (the seven pages read at screen resolution; the kern encoding has no other sign either).

## Metre

4/2 (𝄵 in the print) bars 1-36, 6/4 bars 37-81, 12/8 bars 82-117, as in the print. PDMX writes 4/2 as 8/4; the piece says 4/2.
Section I's last chord falls on bar 37's first beat, the pedal's E♭ with it: the pedal is silent from there to bar 81.
