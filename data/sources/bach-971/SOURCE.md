# Source: Bach, Italian Concerto in F major, BWV 971 (all three movements)

Fetched 5 December 2026 from the Mutopia Project, in `mutopia/1826/` (`mutopia/mutopia.json` keeps the page's
fields). Read by `tools/touch/more-bach.ts` (`ITALIAN_CONCERTO`) into `data/touch/more-bach.json`, shown only in the
MORE BACH, section ITALIAN CONCERTO (D1590), as `bwv971-1`, `bwv971-2`, `bwv971-3`. Read whole against the
Bach-Gesellschaft print on 1-2 January 2027 (D2174): no longer provisional.

| game id | piece | Mutopia page | typeset by | source edition | licence |
|---|---|---|---|---|---|
| bwv971-1 | [Allegro], F major, 2/4, 192 bars | https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1826 | Boris Dušek and Jay Anderson | Bach-Gesellschaft, Breitkopf & Härtel 1853 (Plate B.W. III) | CC BY-SA 3.0 |
| bwv971-2 | Andante, D minor, 3/4, 49 bars | same | same | same | CC BY-SA 3.0 |
| bwv971-3 | Presto, F major, 2/2, 210 bars | same | same | same | CC BY-SA 3.0 |

## Rights

Creative Commons Attribution-ShareAlike 3.0 (https://creativecommons.org/licenses/by-sa/3.0/). Attribution is carried in
each movement's credit line (typesetters, edition, "CC BY-SA 3.0"). Share-alike: the notes derived from this file are
offered under the same licence; the coordinator is told (D1592). Same precedent as the other Mutopia CC BY-SA imports.

## Read

From the LilyPond file (`piano-lys/piano.ly`, scores 0, 1, 2; `tools/touch/lily_json.py`): the right hand `upper` and
the left hand `lower`, each folded into its staff by prefix; chord tones and extra streams go to band voices (D363
divisi). Lines plus band notes equal the LilyPond's notes: I 1044+936+331 = 2311; II 606+282+194 = 1082 (the file's
1084 counts two zero-length graces, kept as ornaments); III 1046+1130+549 = 2725. No repeat volta, no upbeat; the only
repeats are written-out figures (`\repeat unfold`). Metres 2/4, 3/4, 2/2 as printed. The Mutopia MIDI agrees 99.9 / 99.8 /
100 %; it is made from the same file and is not a witness.

## Checked against the print (D2174, 1-2 January 2027)

**Every bar of the three movements read against the Bach-Gesellschaft print** (Band 3, 1853, printed pp. 139-153, from a
scan of the volume), notes, lengths and signs. Before that the machine compared the file with a second
typed copy (open-scores, `italienisches-konzert-BWV971`, CC BY-NC-SA: used as a check only, nothing taken from it;
`tools/addpiece/compare_copies.py`). In II, bar 9, and III, bar 137, both copies had the same wrong note: that is why the whole was read.
The corrections are `BWV971_FIXES` and `BWV971_ORN` in `tools/touch/more-bach.ts`; the file here is as downloaded.
Places are whole notes from the barline.

| movement | bar | file | print |
|---|---|---|---|
| I | 16 and 178, last sixteenth, right hand | B♭4 | C5 |
| I | 52, first beat, left hand | G2 beside the C3 | C3 alone, two stems |
| I | 72, first eighth, right hand | F4 | G4 |
| I | 96, first beat, left hand | E4 an eighth | E4 a sixteenth |
| I | 112, 116, 135, 137 | trill | long shake with a hook from below |
| II | 6 and 30, at 5/8, left hand | C4 | C♯4 |
| II | 9, at 1/8 and 1/4, left hand | E3 E3 | C3 C3 |
| II | 17, at 1/2 | hook not told apart; no sign in the left hand | F5: long shake with a hook from above, on the tied note's second half; B♭3: short shake |
| II | 20, at 1/16 | C5 | A4 |
| II | 26, at 11/16 | D4 | F4 |
| II | 32, at 1/2 | G5 struck again | G5 tied |
| II | 34, last beat, four times | E5 | E♭5 |
| II | 36, last beat, twice | F4 | F♯4 |
| II | 37, second beat, twice | C5 | C♯5 |
| II | 46, at 5/32 | F4 | D4 |
| II | 48, first note | C♯5 | G♯4 |
| III | 22, at 3/8 | F4 | G4 |
| III | 69, 70, 71, 72, at 7/8 | nothing | C5, an eighth, struck again |
| III | 75, at 3/4 | nothing | B4, a quarter |
| III | 103, at 3/4 | C5 | C♯5 |
| III | 105 and 117, at 3/4 | no sign | F♯4 with a mordent |
| III | 110, first note | C6 | A5 |
| III | 137, at 3/4 | A5 | C6 |
| III | 139, at 1/2, left hand | G3 | G♯3 |
| III | 149, at 3/4 | nothing | G♯4, a quarter |
| III | 153, first beat | nothing | F4, an eighth |
| III | 191, first beat | an F5, an eighth | a rest |

The signs the file writes `\upprall` (II 26, 44, 48; III 96, 106) agree with the print; the game's reader used to drop them (D2174).
Not sure: the small mark above III 171's F4 is taken for a flaw of the scan. The 1735 print itself was not consulted.
Tempi (112, 60, 176 quarter notes a minute) are editorial guesses (D1590). The print's forte and piano are the change of manual.
