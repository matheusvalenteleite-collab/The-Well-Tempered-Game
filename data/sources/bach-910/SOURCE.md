# Source: Bach, Toccata in F-sharp minor, BWV 910

Fetched 5 December 2026 from the Mutopia Project, in `mutopia/1814/` (`mutopia/mutopia.json` keeps the page's fields). Read by
`tools/touch/more-bach.ts` (`BATCH2_A`) into `data/touch/more-bach.json`, shown only in the developer view's MORE tab, in the section FANTASIAS AND FUGUES
(D1820, batch 2 of the All of Bach plan), as `bwv910`. **Provisional until ornament check.**

| game id | piece | Mutopia page | typeset by | source edition | licence |
|---|---|---|---|---|---|
| bwv910 | Toccata in F-sharp minor, mixed metres, 204 bars | https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1814 | Imre Polik | Bach-Gesellschaft, 1853 | Public domain |

## Rights

Public domain (the typesetter's dedication, stated in the file's `copyright` field and footer). No share-alike duty. Credit
line: typesetter and edition, "PUBLIC DOMAIN · PROVISIONAL UNTIL ORNAMENT CHECK".

## Read

From the LilyPond file (`bwv910.ly`; `tools/touch/lily_json.py`): the right hand `upper` and the left hand `lower`; further
streams of a staff (`upper:1`, `lower:2`...) go to the staff's voice or to band voices (D363 divisi). Lines 1578+1219 + band 1372 = 4169 (the LilyPond has 4176 notes, 3 of them graces kept as ornaments: 4173 plain). Where two
streams strike the same pitch at the same instant (a unison between the hands) the reader keeps one note: 4 unison doublings merged.
No repeat volta, no upbeat. The Mutopia MIDI agrees with the LilyPond on only 6.7 % of attacks (its timing differs); it is not a witness.

## Checked against

| witness | licence | result |
|---|---|---|
| PDMX (MusicXML) | various | none found for BWV 910 at this size (see BWV-IMPORT-BATCH2.md) |

So **no independent second source has been compared and no disagreeing bars could be listed.** Ornament signs are kept as
printed in the Mutopia file (`keepOrnaments`); they have not been compared with the print's scan. Tempo is an editorial
guess (D1820).
