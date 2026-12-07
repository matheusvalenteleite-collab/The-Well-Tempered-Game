# Source: Bach, Sonata for viola da gamba and harpsichord in G major, BWV 1027 (four movements)

Fetched 7 December 2026 from PDMX (Zenodo 10.5281/zenodo.15571083), in `pdmx/`: **QmcGtmwTqQpgnuydsCY4f9eV16RyhhgVrscvAVmrQRtehV** (gamba + harpsichord,
MuseScore, **CC0**) as the source, and **QmZbpApuVJdxQQ8pm41PGygwgZheaDwaM56KanH2eHpsU1** (the harp-sound twin) kept as a cross-check. Read by
`tools/touch/more-bach.ts` (`GAMBA_SONATA_1027`) into `data/touch/more-bach.json`, shown only in the developer view's MORE tab, section GAMBA SONATA 1027
(Dnew-imports-dec7b-2), as `bwv1027-1..4`. **Provisional until checked against the print.**

| game id | movement | bars of the file | game bars |
|---|---|---|---|
| bwv1027-1 | I. Adagio, 12/8 | 1-28 (29 is a rest bar, left out) | 28 |
| bwv1027-2 | II. Allegro ma non presto, 3/4 | 30-142 (143 rest bar left out) | 113 |
| bwv1027-3 | III. Andante, 4/4, E minor | 144-161 | 18 |
| bwv1027-4 | IV. Allegro moderato, 2/2 | 162-304 | 143 |

## Read
Two parts: the gamba (part 0, one voice, sounding as written) and the harpsichord (part 1, two staves: right hand `1:1`, left hand `2:5`). Same layout as
BWV 1039. No repeat signs. Notes in the game (ties joined, lines + band): 1011 / 2241 / 528 / 2085; the file's own count (ties joined, graces left out)
is 1010 / 2241 / 528 / 2085. The one extra is file bar 20 of movement I: a trill on G4 is written as a tie that does not join (a G4 tied to a G4 with an F#4
between), so the last G4 is struck as its own written note; nothing was added.

## Grace note left out
In movement IV, file bar 169, a grace A5 stands before a G5 that is only the continuation of a note tied from bar 168. No note is struck there to
carry the ornament, so it is left out (`dropTiedGraces`, Dnew-imports-dec7b-2); dropping an ornament never adds a note.

## Checked against
The harp twin has the same notes. **Not independent** (same uploader). No other source was found: no independent second source; no disagreeing bars could be listed.
