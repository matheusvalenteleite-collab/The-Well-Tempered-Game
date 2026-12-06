# Source: Bach, Prelude and Fugue in A minor, BWV 895

Fetched 5 December 2026 from the Mutopia Project, in `mutopia/492/` (`mutopia/mutopia.json` keeps the page's fields). Read by
`tools/touch/more-bach.ts` (`BATCH2_A`) into `data/touch/more-bach.json`, shown only in the developer view's MORE tab, as the section PRELUDE AND FUGUE IN A MINOR
(D1820, batch 2 of the All of Bach plan), as `bwv895-1`, `bwv895-2`. **Provisional until ornament check.**

| game id | piece | Mutopia page | typeset by | source edition | licence |
|---|---|---|---|---|---|
| bwv895-1 | Preludio, A minor, 13 bars | https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=492 | Andreas Scherer | Naumann, Breitkopf und Härtel, 1890 | Public domain |
| bwv895-2 | Fuga, A minor, 34 bars | same | same | same | Public domain |

## Rights

Public domain (the typesetter's dedication, stated in the file's `copyright` field and footer). No share-alike duty. Credit
line: typesetter and edition, "PUBLIC DOMAIN · PROVISIONAL UNTIL ORNAMENT CHECK".

## Read

From the LilyPond file (`bwv895-lys/bwv895.ly`; `tools/touch/lily_json.py`): the right hand `upper` and the left hand `lower`; further
streams of a staff (`upper:1`, `lower:2`...) go to the staff's voice or to band voices (D363 divisi). Prelude 101+69 + band 105 = 275; fugue 264+221 + band 307 = 792 (the LilyPond has 794). Where two
streams strike the same pitch at the same instant (a unison between the hands) the reader keeps one note: 2 unison doublings merged in the fugue.
No repeat volta, no upbeat. The Mutopia MIDI agrees 100 % (same file; not a witness).

## Checked against

| witness | licence | result |
|---|---|---|
| PDMX (MusicXML) | various | none found (see BWV-IMPORT-BATCH2.md) |

So **no independent second source has been compared and no disagreeing bars could be listed.** Ornament signs are kept as
printed in the Mutopia file (`keepOrnaments`); they have not been compared with the print's scan. Tempo is an editorial
guess (D1820).
