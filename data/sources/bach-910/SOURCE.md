# Source: Bach, Toccata in F-sharp minor, BWV 910 (batch 2)

Fetched 5 December 2026 from the Mutopia Project, in `mutopia/1814/` (`mutopia/mutopia.json` keeps the page's fields).
Read by `tools/touch/more-bach.ts` (`BATCH2`) into `data/touch/more-bach.json`, shown only in the developer view's MORE
tab, section TOCCATA F♯ MINOR (D1680), as `bwv910`. **Provisional until ornament check.**

| game id | piece | Mutopia page | typeset by | source edition | licence |
|---|---|---|---|---|---|
| bwv910 | Toccata in F-sharp minor, 199 bars | https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1814 | Imre Polik | Bach-Gesellschaft 1853 | Public Domain |

## Rights

Public Domain (Mutopia's own marking). Nothing to share back.

## Read

From the LilyPond file (`bwv910.ly`, score 0; `tools/touch/lily_json.py --skip-keeps-dur`): upper and lower hands, extra
streams to band voices (D363 divisi). `\skip` does not change the duration the next bare note takes in LilyPond; the
reader's `SKIP_KEEPS_DURATION` flag (D1680, off for every earlier piece) follows that. 4171 notes against the file's 4176:
3 zero-length appoggiaturas kept as ornament graces and 2 unisons of two layers merged (D363). No repeat volta, no upbeat.
Metres 4/4 (bar 1), 3/2 (bar 19), 4/4 (bar 48), 6/8 (bar 135). The Mutopia MIDI agrees except for the three graces; it is
made from the same file and is not a witness.

## Checked against

| witness | licence | result |
|---|---|---|
| PDMX (MusicXML) | various | none: no BWV 910 row exists |

So **no independent second source exists and no disagreeing bars could be listed.** Ornament signs are kept as printed
(`keepOrnaments`); not compared with the scan. Tempo (80 quarter notes a minute) is an editorial guess.

## Checked against: second witness (Altnikol, 6 Dec)

- no second free score found (searched PDMX, Mutopia); docs/reports/WITNESS-BATCH2.md
