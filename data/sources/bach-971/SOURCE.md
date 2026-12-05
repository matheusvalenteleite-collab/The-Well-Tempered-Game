# Source: Bach, Italian Concerto in F major, BWV 971 (all three movements)

Fetched 5 December 2026 from the Mutopia Project, in `mutopia/1826/` (`mutopia/mutopia.json` keeps the page's
fields). Read by `tools/touch/more-bach.ts` (`ITALIAN_CONCERTO`) into `data/touch/more-bach.json`, shown only in the
developer view's MORE tab, section ITALIAN CONCERTO (D1590), as `bwv971-1`, `bwv971-2`, `bwv971-3`. The movements are
**provisional until ornament check**.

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

## Checked against

| witness | licence | result |
|---|---|---|
| PDMX (MusicXML) | various | none usable: the two scores found are fragments (290 and 1151 notes against 2311 in movement I) |

So **no independent second source exists yet and no disagreeing bars could be listed.** Ornament signs are kept as
printed in the Mutopia file (`keepOrnaments`); they have not been compared with the Bach-Gesellschaft scan.
Tempi (112, 60, 176 quarter notes a minute) are editorial guesses (D1590).
