# Source: Bach's organ fugues, BWV 531-551 and 574-579, and the prelude of BWV 543 (research files; nothing in the game reads them yet)

Fetched 28-30 November 2026 by the second account's research session (docs/research/ORGAN-FUGUES.md). Kept here so a later
build need not download PDMX's 2 GB again. BWV 552 is left to the Clavier-Übung III session.

## Mutopia (LilyPond), `mutopia/`

Read from Mutopia's GitHub mirror (github.com/MutopiaProject/MutopiaProject, `ftp/BachJS/`), 28 Nov 2026. The game's reader
(`tools/touch/lily_json.py`) reads every file whole. `\score` numbers below are the reader's (0 = first in the file).

| work | file | typeset by, from | licence | fugue is |
|---|---|---|---|---|
| BWV 533, Prelude and Fugue in E minor | `BWV533/BWV533.ly` | Pierre Pouillon, from the Bach-Gesellschaft (via IMSLP), 2013 | Public domain (typesetter) | score 1, 36 bars |
| (same) | `BWV533/BWV533-voices-named.ly` | ours: the same file with its five unnamed `\new Voice`s named (FSOPRANO, FALTO, FTENOR, FTENORB, FBASSE, PED), so the reader keeps the fugue's voices apart; no note changed | Public domain | score 1 |
| BWV 536, Prelude and Fugue in A major | `BWV536/Prelude-et-fugue-en-la-majeur.ly` | Gérard Gréco, from the Bach-Gesellschaft, 2007 | **CC BY-SA 3.0** (credit line needed) | score 1, 182 bars, 3/4 |
| BWV 542, Fantasia and Fugue in G minor | `BWV542/bwv542.ly` | Urs Metzger, from Peters 8657, 2007 | Public domain (typesetter) | score 2, 115 bars |
| BWV 544, Prelude and Fugue in B minor | `BWV544/bwv544.ly` | Urs Metzger, from Peters 8657, 2009 | **CC BY-SA 3.0** (credit line needed) | score 1, 88 bars |

Also on Mutopia, not kept (outside this task): BWV 549's prelude only (Pierre Pouillon), BWV 565, BWV 568.

## PDMX (MusicXML), `pdmx/BWV<nnn>-<musescore id>.mxl` with `.metadata.json`

PDMX: Long, Novack, Berg-Kirkpatrick and McAuley, Zenodo DOI 10.5281/zenodo.15571083 (dataset CC BY 4.0); files extracted from
its `mxl.tar.gz` and `metadata.tar.gz`. Search of `PDMX.csv`: every row naming BWV 531-551 or 574-579 in its title, song name,
subtitle or tags (40 rows), and Bach organ titles without a number. **Rows found only for 531, 532, 537, 540, 541, 542, 543, 546,
549, 578.** Kept here: the organ (or keyboard) scores; left out: arrangements for brass, clarinets, flutes, saxophones, viola duet
(BWV 546's only two files), and two small fragments. Every kept file is CC0 or Public Domain by its metadata.

| file | MuseScore user | licence | what | fugue at bar position |
|---|---|---|---|---|
| BWV531-5244939 | user 5199981 ("Professional production score" series) | CC0 | organ, 3 staves, prelude + fugue | 41 (74 bars) |
| BWV532-2064621 | hmscomp | CC0 | **a piano version** (pedal folded into the left hand, doubled in octaves): not usable as it is | 108 (137 bars) |
| BWV537-2699226 | Samuel Ricke, 2016 | Public domain | organ, fantasia (6/4) + fugue (2/2); pedal written an octave low | 49 (131 bars) |
| BWV540-5170793 | user 5199981 | CC0 | organ, toccata (3/8) + fugue (2/2); pedal an octave low | 439 (170 bars) |
| BWV541-5081093 | user 5199981 | CC0 | organ, prelude (3/4) + fugue (4/4); pedal given twice (two parts) | 83 (83 bars) |
| BWV542-3901996 | unregistered | CC0 | the fugue alone, organ; pedal an octave low | 1 (115 bars) |
| BWV543-5081090 | user 5199981 | CC0 | organ, prelude (4/4) + fugue (6/8); pedal an octave low | 54 (151 bars); prelude 1-53 |
| BWV543-6016838 | user 3420186, "(WIP)" | CC0 | unfinished (about a third of the notes); not used | |
| BWV549-5205642 | user 5199981 | CC0 | organ, prelude + fugue | 30 (59 bars) |
| BWV578-4197871 | Antoine Portes | CC0 | organ, three staves: **the reference for 578** | 1 (68 bars) |
| BWV578-4793595 | owielacht | CC0 | organ; 99.5% the same notes as 4197871 (a copy, not an independent witness) | |
| BWV578-2604101 | SpaceGuru5 | CC0 | organ; independent | |
| BWV578-633296 | hmscomp | CC0 | piano version; independent | |

"Pedal an octave low": the file writes the pedal at 16-foot pitch (MIDI 24-50 instead of the pedal's 36-62). A build raises it
an octave (the check's `shift`), as it would for the Mutopia files' doubled MIDI staves. Not a note error.

The user name of the series marked "user 5199981" is offensive; it is not repeated here. CC0 needs no credit line, so it would
never show in the game.

## How checked

`fugue-check.ts` (here) reads a file with the game's readers, groups the written layers into the fugue's voices (`check/specs.json`
says which layers are which voice) and runs the game's fugue analysis (`src/wtc/fugue.ts`: `subjectAndAnswer`, `findEntriesByHead`,
`findTransformed`). `check/compare.py` compares a score's (onset, pitch) pairs with other files at their best time offset and
octave, and lists the notes all the others agree on against it.

```
node data/sources/organ-fugues/fugue-check.ts dump  <file> [score]
node data/sources/organ-fugues/fugue-check.ts check data/sources/organ-fugues/check/specs.json [id ...]
node data/sources/organ-fugues/fugue-check.ts seq   data/sources/organ-fugues/check/specs.json <id> > a.json
node data/sources/organ-fugues/fugue-check.ts midiseq <file.mid> > b.json
python3 -I data/sources/organ-fugues/check/compare.py a.json b.json [c.json ...]
```

Results (onset + pitch; "shared" = in both files):

| fugue | reference | against | agreement |
|---|---|---|---|
| 542 | Mutopia | PDMX 3901996 (pedal raised) | **99.4%** both ways |
| 542 | Mutopia | two MIDI files (below) | 84-87% each; 98.9% of Mutopia's notes are in at least one; only 20 notes (bars 47-92) are in both MIDIs and not in Mutopia |
| 578 | PDMX 4197871 | PDMX 2604101, 633296 | 99.2%, 97.0% of the reference's notes (the others add octave doublings) |
| 537 | PDMX 2699226 (pedal raised) | MIDI by "LordBlaa" | 98.8% |
| 543 fugue | PDMX 5081090 | MIDI by Dean Lampe; MIDI bwv543.mid | 96.2%; 96.5% (that file holds three times the notes: doubled registration) |
| 543 prelude | PDMX 5081090 | the same two | 94.7%; 95.2% |
| 549 | PDMX 5205642 | MIDI by Dean Lampe | 92.1% |
| 533 | Mutopia | MIDI by Dean Lampe | 85.5% (not looked into) |
| 541 | PDMX 5081093 | MIDI (Dave's J.S. Bach Page) | 79.5% (not looked into; the prelude's doubled pedal part may be the cause) |
| 532 | PDMX 2064621 (piano) | MIDI (Dave's J.S. Bach Page) | 71.8% (the piano version's added octaves) |
| 531, 536, 540, 544 | | no second witness found | not cross-checked |

## Checked against (not kept here; rights unclear)

All in the public GitHub repository github.com/ianbacus/midi-and-guitar-tabs, folder `tabber/data/input_files/`:
`Bach_Fugue_BWV542.mid`, `bwv542f.mid` (both step-entered, makers not named), `Bach_Fugue_BWV578.mid` (trills played out; 66%
against the reference), `bwv537.mid` (made by LordBlaa@aol.com), `jsbwv532/533/541/543/549.mid` (sequenced by Dean Lampe, 1996,
"courtesy of Dave's J.S. Bach Page"), `bwv543.mid`, `bwv539.mid` ("Midi by Gary Bricault, Copyright (c) 2000"),
`bwv539_1.mid`, `bwv539_2.mid` ("Copyright 1996 by Jim Michmerhuizen. All rights reserved"). As for the trio sonatas (D366's
precedent), these are cross-checks only, never shipped.

## Not machine-readable without a human step (IMSLP, behind its "verify you are human" download page)

Licences as IMSLP lists them; contents **not opened**. NC ("NonCommercial") licences have no precedent in the project.

| work | file | by | licence |
|---|---|---|---|
| 538 | WIMA.fe8a-bwv538.zip (complete) | Michel Rondeau | CC BY 3.0 |
| 538 | WIMA.754c (toccata only) | Patrick Roose | CC BY-NC-SA |
| 541 | PMLP111724-BWV541-lilypond.zip | Pietro Brenna, 2018 | CC BY-NC-SA |
| 543 | PMLP111731-bach_bwv543.zip | Kapurai, after Rust (BG) | CC BY 4.0 |
| 544 | PMLP111732-bach_prelfug544_typeset.zip | Jean-Pierre Coulon, 2019 | CC BY-SA 4.0 |
| 545 | PMLP111733-BacBWV545.zip | Michel Rondeau (an orchestration) | CC BY-SA 4.0 |
| 550 | WIMA.2333-fugaBWV550.zip | J. de Groot | CC BY-NC-SA |
| 576, 579 | WIMA.187d, WIMA.802a | Gayk Aboyan | CC BY-NC-SA |
| 577 | WIMA.ee9e-BWV577-xml.zip (MusicXML) | Michel Rondeau | CC BY-SA 4.0 |
| 532, 578 | WIMA.ae41, WIMA.40b5, WIMA.24f7 | Michel Rondeau | CC BY 3.0 |
| 539 | PMLP111717-bwv539.mid (synthesized) | | |

Work pages: https://imslp.org/wiki/Prelude_and_Fugue_in_C_major,_BWV_531_(Bach,_Johann_Sebastian) and the like (one per work,
named as in the report's table). And the Bach-Gesellschaft scans (Band 15, 1867, and a later organ volume; which holds which work not verified), public domain.
