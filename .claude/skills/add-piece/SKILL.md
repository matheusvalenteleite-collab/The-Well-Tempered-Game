---
name: add-piece
description: Import a Bach piece (e.g. "add BWV 903", "add BWV 971") into The Well-Tempered Game as a provisional piece in the developer-only MORE tab. Use when asked to add, import or bring in a piece from a BWV number. Covers finding a licensed source, getting every note in, MORE-only placement, the provisional label, repeat/upbeat/metre checks, disagreeing bars, tests and SOURCE.md. Proven on BWV 971 (D1590).
---

# add-piece: from a BWV number to a provisional piece in the MORE tab

Walls (never break): **whole works only; never add a note** (ornaments come only from the print; written trills are played); **nothing visible to players** (MORE tab, developer view only, never in the main game or a settings switch); **no sound change** (the piece takes the existing default sound); **provisional** until the ornaments are checked against the print. Decisions are D-number rows in `docs/decisions/` (take your block from `docs/decisions/BLOCKS.md` after `git fetch`). Report to the owner in plain English.

Run from the repo root. `npm ci` first if `node_modules` is missing (otherwise tsc TS2688 and tests fail at once).

## 1. Source found, licence noted
Prefer, in order: **Mutopia** (LilyPond + MIDI; signs and ornaments as printed), then **PDMX** MusicXML (CC0 MuseScore notes; see `tools/suites/pdmx_fetch.py`).
- Find the Mutopia id: search `https://www.mutopiaproject.org/cgibin/make-table.cgi?searchingfor=BWV+<n>`; the piece page gives the FTP folder.
- `python3 -I tools/addpiece/fetch_mutopia.py <bwv> <mutopia-id> <ftp-path>` (ftp-path like `BachJS/BWV971/piano/piano`). It unpacks to `data/sources/bach-<bwv>/mutopia/<id>/`, writes `mutopia.json` and **prints the LICENCE**.
- Licence rules: public domain / CC0 → fine. **CC BY-SA 3.0** → fine with precedent: the credit line names typesetters, edition and "CC BY-SA 3.0", and SOURCE.md says so; **tell the owner** (share-alike). CC BY-NC (or anything non-commercial or no-derivatives) → a check only, never shipped. Unknown licence → stop and ask.
- Write `data/sources/bach-<bwv>/SOURCE.md` (model: `data/sources/bach-971/SOURCE.md`, `bach-903/SOURCE.md`): table game id / piece / page / typesetter / edition / licence; Rights; Read; Checked against. It must say "provisional" and the licence by name (a test reads it).

## 2. Spec: the notes in
Add a `Spec` to `tools/touch/more-bach.ts` (SPECS list; a movement set can be built by a `.map`, see `ITALIAN_CONCERTO`). Mutopia fields: `dir`, `mutopia`, `lyDir:"mutopia/<id>"`, `ly:"piano-lys/piano.ly"`, `score` (0-based index of the movement in the .ly), `mid` (its MIDI), `lyVoices:["upper","lower"]`, `voiceNames`, `entries:false`, `keepOrnaments:true`, `collection`, `number`, `bwv`, `key`, `short`, `title`, `credit`.
- `lyVoices` folds every stream into its staff by prefix (`upper:1`, `lower/v5` → upper, lower). Chord tones and extra streams become **band voices** (D363 divisi): nothing is dropped.
- **Which MIDI is which movement:** the .ly's scores and the MIDI files are not named alike; try each, and take the one whose agreement (printed by the build) is ~100 %. The MIDI is made from the same .ly, so it is a consistency check, never a witness.
- Credit format: `MUTOPIA PROJECT · TYPESET BY <names> FROM THE <EDITION> (<year>) · <LICENCE> · PROVISIONAL UNTIL ORNAMENT CHECK`.
- PDMX route: see the `xml*` fields and `docs/catalogue/ADD-A-PIECE.md` (list EVERY layer in `xmlVoices` or notes go missing).

## 3. Build the data (in this order)
```
npx tsx tools/touch/more-bach.ts            # data/touch/more-bach.json
npx tsx tools/touch/extras-index.ts
npx tsx tools/tempi/more-bach.ts            # after adding a tempo (step 5)
npx tsx tools/touch/voice-ease.ts
node tools/touch/octaves/seats.ts
```

## 4. MORE only, provisional
- Menu: `src/bench/lite.ts`, add `[<bwv>, "<NAME>"]` to `SUITES_B1` (section found by the id prefix `bwv<bwv>-`). Do not add to any main tab. Check `liteTabOf(id) === "MORE"`.
- The credit says PROVISIONAL (above); SOURCE.md says provisional; the label stays until someone compares the ornaments with the print.

## 5. Tempo and sound
- Tempo: reference entries in `tools/tempi/more-bach.ts` (quarter-notes a minute; mark them editorial guesses in a D-row).
- Sound: `src/touch/piece-sound.ts` needs an entry per id (a test requires it): use the existing default (`harpsichordSampled` for keyboard), so **no sound changes**.

## 6. Checks (the heart of it)
`npx tsx tools/addpiece/check_import.ts bwv<bwv>-` prints lines + band notes per movement. Compare with the LilyPond's own count (`python3 -I tools/touch/lily_json.py FILE.ly <score> --as-written`; its note count excludes nothing but zero-length graces, which are kept as ornaments). **Equal = no note added, none lost.** The build's printed "notes a/b" counts lines only; ignore it for this.
- **Repeats:** grep the .ly for `\repeat volta`, `\alternative`; `\repeat unfold` is just a written-out figure. Set `repeats` on the Spec only for a real volta.
- **Upbeat:** grep `\partial`; a pickup needs the first bar short (check `bars[0]`).
- **Metre:** grep `\time`; compare with the bar count and the `meter` in the data.
- **How much of the print to read (D2165):** the disagreeing bars, the ornaments, and a random sample of the agreeing bars; the whole piece only if the sample shows errors, or the two copies aren't independent, or there is only one.
- **Disagreeing bars:** needs a second witness. `python3 -I tools/addpiece/pdmx_find.py PDMX.csv "BWV <n>" <expected notes>`; rows marked WHOLE (within 5 %) can be compared bar by bar (`tools/suites/align.py`), and the disagreements listed in SOURCE.md and read from the print (see BWV 903 in `data/sources/bach-903/SOURCE.md`). If none is whole, SOURCE.md says "no independent second source; no disagreeing bars could be listed" and the owner is told.

## 7. Tests
Run singly with plain `node --test test/<file>.test.ts` (no tsx loader). Expect these to need updating:
- `test/d343-minimal.test.ts` (count of extras), `test/more-bach.test.ts` (keyboard count, section titles and lengths), `test/d363-band-voices.test.ts` (`WITH_BAND`), `test/d640-all-pieces.test.ts` (totals: **regenerate seats first, then take the numbers from the failure**), `test/d1540-keyboard-suites.test.ts` if suites are touched.
- Add `test/d<n>-<piece>.test.ts` (model: `test/d1590-italian-concerto.test.ts`): sections in order, MORE-only, credit and metres, note totals (lines + band), SOURCE.md carries the licence and "provisional".

## 8. Before pushing
`npx tsc --noEmit -p .` · `npm run test:full 2>&1 | tail -30` (over 2 minutes: run it in the background; `sleep` is blocked) · `npx vite build`. Then: log D-rows; commit; `git fetch`; `git pull --no-rebase`; push to the dev branch, **never force**. No PR unless asked.

## What went wrong (read before starting)
- tsc/tests failing at once: `node_modules` missing → `npm ci`.
- Notes missing: PDMX layers absent from `xmlVoices`; or (Mutopia) a stream prefix not in `lyVoices`.
- The wrong MIDI for a movement: use the agreement percentage.
- "bwv…: sound" test: add the `PIECE_SOUND` entry.
- D343 / more-bach / d363 / d640 count tests fail after a new piece: expected; update them (step 7), d640 after seats.
- D454 baked voice-ease scores: rerun `voice-ease.ts`.
- Unisons of two layers struck together merge (D363): the notes-kept check must allow a count between distinct onset+pitch and all.
- Pushes refused when another session pushed first: fetch, merge, push again.
- A Mutopia page's text can carry HTML entities and trailing handles; `fetch_mutopia.py` cleans them, but read `mutopia.json` before copying credits.
