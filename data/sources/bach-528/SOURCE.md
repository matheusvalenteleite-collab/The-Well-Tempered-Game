# Source: Bach, Trio Sonata No. 4 in E minor, BWV 528 (all three movements)

Fetched 5 December 2026 from the Mutopia Project, in `mutopia/780/` (`mutopia/mutopia.json` keeps the page's fields).
Read by `tools/touch/more-bach.ts` (`TRIO_SONATAS_MUTOPIA`) into `data/touch/more-bach.json`, shown only in the developer
view's MORE tab, section TRIO SONATA 4 (D1700), as `bwv528-1`, `bwv528-2`, `bwv528-3`. **Provisional until ornament check.**

| game id | movement | Mutopia page | source edition | licence |
|---|---|---|---|---|
| bwv528-1 | I. Adagio – Vivace, E minor, 4/4 (4 bars) then 3/4, 65 bars | https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=780 | Neue Bach-Ausgabe BA 5057 | Public Domain |
| bwv528-2 | II. Andante, 4/4, 45 bars | same | same | Public Domain |
| bwv528-3 | III. [Un poco] Allegro, 3/8, 97 bars | same | same | Public Domain |

## Rights
Public domain (the Mutopia page says so). Credit lines name the project and the edition anyway.

## Read
LilyPond voices `right`, `left`, `feet` (three staves: right hand, left hand, pedal), `lyVoices`. Notes 459/470/309,
549/505/301, 559/528/288 (lines), no band voices, equal to `tools/touch/lily_json.py --as-written`. No `\repeat`,
`\partial` or `\alternative` in the files. Movement I's metre change (4/4 to 3/4 at bar 5) is set by `meters`. The Mutopia
MIDI (`SonataIV.mid`, `-1.mid`, `-2.mid`) agrees 99.9-100 %; it comes from the same file and is not a witness.

## Checked against
Not yet: a second witness (a PDMX file) is looked for in docs/reports/BWV-IMPORT-BATCH3.md.
