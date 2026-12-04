# How the game knows each piece (4 Dec 2026)

Plain-English map, written from the code and docs. Research only: nothing was built, nobody listened.

## 1. Where each kind of knowledge lives

| Knowledge | Where | Notes |
|---|---|---|
| Notes and voices, WTC (48 preludes, 48 fugues) | `data/wtc/` (fugues.json, preludes.json, later-subjects, ledbetter-sections), read by `src/wtc/library.ts` | Licence-clean editions, true voices for fugues; preludes are one keyboard stream whose strands are inferred. |
| Notes and voices, the game's playable pieces (all works) | `data/touch/pieces.json` (WTC), `concertos.json`, `chorales.json`, `more-bach.json`, plus `*-entries.txt` (where each subject enters) | `src/touch/pieces-source.ts` loads them; the id (e.g. `bwv537`) is the key everything else uses. |
| Tempo | `data/tempi/*.csv` (measured from recordings) turned into `tempi.json`, `preludes.json`, `tempo-maps.json`; `src/touch/tempi.ts`, `tempo-map.ts` | One standard tempo per piece (median of recordings), not an instrument matter. |
| Ornaments | `data/wtc/ornaments.json` (signs from the print); `src/music/ornaments.ts` (Bach's own table); `src/touch/ornament-play.ts` | Written trills are always played. Per-sound trill style (organist's, lip trill) is separate. |
| Which sound a piece starts with | `src/touch/piece-sound.ts` (PIECE_SOUND, `soundFor`) | Per-piece choice of default sound. |
| Articulation, layer 1: a reading of the piece | `data/touch/readings.json` (WTC I, up to three authors per fugue), `capella-readings.json` (Mass); code in `src/touch/readings.ts`, `whole-reading.ts`, `capella-readings.ts` | Printed marks (Busoni, Bach's print). |
| Articulation, layer 2: "by the music" | `src/touch/music-articulation.ts`: table `MUSIC_ARTICULATION` (piece id -> which rules, which sounds) and `ARTICULATION_BY_SOUND` (a sound's own override, e.g. the recorded Gloria) | This is the per-piece, per-sound override. |
| Articulation, layer 3: the instrument tables | `src/touch/practice.ts` (D309): harpsichord, piano, organ only | Everything else borrows one (plucked: harpsichord; sustained: organ). Also `phrasing.ts`, `wind-art.ts`, `bow.ts`, `classical-vib.ts`. |
| What the player's gestures do | `src/bench/articulation.ts` (legato, held notes, scoring), `bowing.ts`, `guitaring.ts` | The band's notes are shaped by layers 1-3; the player's are never shortened for them. |

## 2. Articulation status, by piece

| Pieces | Layer 1 reading | Layer 2 by the music | Layer 3 table |
|---|---|---|---|
| 48 WTC fugues | Yes (Busoni etc., D385-D394) | No | Yes |
| WTC I and II preludes | No (II/1 has "period rules", D1166, on period sounds only) | No | Yes |
| Art of Fugue (19) | Yes, "The Print" (D871) | No | Yes |
| Organ fugues 537, 542, 543, 544, 578 | No | Yes, on PIPE ORGAN and BACH BRASS only | Yes |
| Mass in B minor (27) | Yes (printed marks plus words rule) | Yes, on the CAPELLA sounds only; recorded Gloria has its own gentler setting | Yes |
| Inventions, Sinfonias, Goldberg, suites, concertos, motet, cantata, other organ works, chorales | No (Goldberg's 1741 print "to follow", D867, never done) | No | Yes (only this) |

By instrument: researched own table = harpsichord, piano, organ. Winds have researched "by the piece" tongue and vibrato (D1182/D1183) but borrow the organ's table for which notes join. Strings, brass, voices, harp, guitar, lute, synths and the jazz/pop bands have no researched table of their own. CHORINHO's C-major prelude has its own study (INSTRUMENTS-REPORT). Strings have no bowing plan (every joined band note is a new bow, D424). Modern articulation for piano and STRING CONSORT is not started (D1188; D1350 only a design).

Full detail: `docs/ARTICULATION-REPORT.md`, `docs/INSTRUMENTS-REPORT.md`, `docs/STRINGS-GAMEPLAY-REPORT.md` (one line there, "pizzicato cannot be chosen", means no gesture; the five stop buttons exist).

## 3. Knowledge at hand but not used

- **Guitar quartet clips and the C-sharp minor fugue (inbox, 4 Dec).** The clips were built by `tools/playback/vaquero/quartet-pre.js`, a listening-page script. It does not call the game's articulation code (`articulationFor`/`musicLengths` in music-articulation.ts, or `decide` in practice.ts); a grep for "articul" in it finds nothing. So the clips carry only whatever the script itself does, which matches the owner's "articulation absent". Line-up B, which had more, sounded better. The same script also has no checker that the lower guitars sound as guitars; line-up A on the C-sharp minor fugue sounded like a piano, which is a machine-check failure to root-cause.
- **No GUITAR QUARTET sound exists yet in the game's tables:** guitar and lute borrow the harpsichord's table (plucked rule), with no study of their own; classical guitar technique (rest strokes, slurs, campanella, rasgueado limits) is not in the code.
- **Layer 2 is built but switched on for six groups of pieces only.** Every other piece, including all 48 fugues' band parts and the preludes, could use it and does not (ARTICULATION-REPORT's "one thing to decide").
- **Readings exist for the WTC fugues but are not applied to other sounds' families** beyond the organ table (e.g. guitars play the WTC fugue with the harpsichord table, not a plucked reading).
- Research notes not wired in: `docs/research/` (ORGAN-FUGUES, MASS-B-MINOR-ARTICULATION, KEYBOARD-SUITES-PRINT-READING, etc.) and `docs/INSTRUMENT-PROJECT.md` owner notes per instrument.

## 4. How a new instrument gets its articulation today

1. Add the sound (preset in `presets.ts`/sound files, an entry in the sound picker and `piece-sound.ts`; never behind a settings switch).
2. It automatically gets layer 3 by family: plucked sounds take the harpsichord table, sustained ones the organ table (`families.ts`, `practice.ts`).
3. To give it more, add its id to the `sounds` list of a `MUSIC_ARTICULATION` row (layer 2) or an `ARTICULATION_BY_SOUND` row; for a real table, add one in practice.ts.
4. Any sound change needs a listening page with A/B clips, machine-checked first (notes present, each part alone sounds as notes, variants differ, no masking), and the owner's approval.

## 5. Developer mode

Open the game with `?dev=1` in the address (`src/bench/config.ts`; the "lite" build forces it off). It shows what is not yet for players: the tutorial/lessons entry, the PRELUDE | FUGUE tiles for Book I preludes (D988), the INTERMEDIATE and ADVANCED rows marked UNDER CONSTRUCTION (D1005), and the ♪ LISTEN button beside PLAY, which plays the piece by the game with a transport (D1295, `ListenTransport.tsx`). It also exposes the running game object for tools. It does not show per-piece knowledge (what reading, table or articulation a piece has); nothing in the game displays that.

## The one decision for the owner

Should articulation by the music (the organ fugues' rule set, which he liked) become the default for every piece and sound without a reading, so the guitar quartet and the rest are tested with it from the next listening page?
