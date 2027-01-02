# Source: Bach, Fantasia and Fugue in A minor, BWV 904 (whole)

`open-scores/`: the LilyPond of Davide Madrisan's *open-scores* (https://github.com/madrisan/open-scores, folder
`src/johann-sebastian-bach/fantasie-und-fuge-BWV904/`, commit ae12fa76bb26014b91df036662feea458eb4e6b7), copied 28 December
2026 unchanged. Typeset 2022-2024; its header says it is based on the Bach-Gesellschaft Ausgabe (Leipzig: Breitkopf und
Härtel, 1890). Read by `tools/touch/more-bach.ts` into `data/touch/more-bach.json` (D2084).

| game id | piece | file | metre, bars | attacks |
|---|---|---|---|---|
| bwv904 | Fantasia | `parts/fantasie-und-fuge-BWV904-1-fantasie.ly` | 2/2, 111 | 1268 (1267 in the file, 2 restored, 1 duplicate out) |
| bwv904-2 | Fugue | `parts/fantasie-und-fuge-BWV904-2-fuge.ly` | 4/4, 80 | 1812 |

**Licence: Creative Commons BY-NC-SA 4.0** (the repository's README), https://creativecommons.org/licenses/by-nc-sa/4.0/:
credit, **non-commercial use only**, and what is made from it shared under the same licence. So the game's note data for BWV 904
is under CC BY-NC-SA 4.0 too, and must be taken out, or a freer edition found, if the game is ever sold. Whether an earlier
version of the repository carried a freer licence was not checked.

**Provisional until the ornament check.** Its signs (Fantasia: 4 short trills, bars 11, 41, 79, 110; Fugue: 9 trills and one
short trill) agree with the print, but no autograph or early copy was consulted. The arpeggio signs of the Fantasia's bar 21 are
in the print and not played.

## Changed

Fantasia, bar 5: the lower inner voice's two half notes E3 are missing in the typesetting. The print has them, so does the same
bar when the opening returns (bar 104), and so does the PDMX file below. Restored as chord notes. Bar 106: the
D5 held over from bar 105 is written a second time in the top line, a typesetting device for the stem; the print has one held note,
as bar 7 has, so the second is left out. Nothing else is changed, and no note is added that the print lacks.

## Checked against

- **The print**: Bach-Gesellschaft Ausgabe, Band 36 (1890), pp. 81-87 (IMSLP scan): metres, bar counts, ornament signs. Since D2174
  (2 Jan 2027) every note of all 191 bars, read by eye against the page images. Two places were wrong in the typesetting and are
  corrected: Fantasia bar 89, upper voice, third eighth, D4 (the file has C4); Fugue bar 10, alto, beats 2 and 3, G sharp (the
  file has G natural; the print has the sharp on beat 2). The arpeggio sign at Fantasia bar 21 is not played.
- **Itself**: Fantasia bars 1-10 return as 100-109 with the same notes, but for the two places
  above; bars 7-11 return transposed as 37-41.
- **PDMX, 5611031** (`pdmx/`, the file used until D2084; MuseScore user "nilianofts1", CC0; second witness for the Fantasia
  only): its 85 bars stop sounding at bar 74 of 111 and it has no fugue; it was wrongly presented as the whole Fantasia (D1683).
  Where the two differ (bars 3, 11, 12, 33, 39, 57, 66) the print agrees with open-scores; only in bar 5 with PDMX.
- The Fugue has no second digital witness.
