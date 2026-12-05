# Add a piece: from a BWV number to a playable piece (recipe, written during batch 1, D1540)

Now a skill: `.claude/skills/add-piece/SKILL.md` (D1591) is the working version; this page keeps the PDMX route and the history. Provisional: written from the keyboard-suite import.

## Steps
1. **Source.** `data/sources/bach-<bwv>/` holds `pdmx/*.mxl` (CC0 MuseScore notes), `mutopia/*.ly` (signs, public domain), `manifest.json` (the movements cut into ranges, halves, bars, second-source disagreements). Fetch/cut with `tools/suites/pdmx_fetch.py` and `tools/suites/sources_pass.py`.
2. **Spec.** A `Spec` in `tools/touch/more-bach.ts` (fields: `xml`, `xmlDir`, `xmlByIndex`, `xmlPrint`, `xmlPickup`, `xmlRanges`, `xmlVoices`, `keepOrnaments`, `repeats`, `voiceNames`, `playable`, `entries:false`, `credit`). For suites the specs come from `python3 tools/suites/make_suite_specs.py [bwv ...]` → `tools/touch/suite-specs.json`. List EVERY layer 1..8 of each staff in `xmlVoices` or notes are silently dropped.
3. **Ornament check** (not done for the suites; label stays "provisional until ornament check" in the credit and SOURCE.md). Mutopia signs go in via `mutopiaSigns`; it needs the `bach-<bwv>/signs/*.signs.json` layout, not wired for suites.
4. **Build the data:** `npx tsx`-style runs of the tools, in this order: `tools/touch/more-bach.ts` → `data/touch/more-bach.json`; `tools/touch/extras-index.ts`; `tools/tempi/more-bach.ts`; `tools/touch/voice-ease.ts`; `node tools/touch/octaves/seats.ts`.
5. **Menu:** `src/bench/lite.ts` (section by id prefix; MORE only unless the owner says otherwise).
6. **Tempo:** a reference in `tools/tempi/more-bach.ts` (suites: the `SUITE_DANCE` table). **Sound:** `src/touch/piece-sound.ts` (`PIECE_SOUND`). No sound change ships without the owner's ear.
7. **Tests to update:** `test/d363-band-voices.test.ts` (`WITH_BAND`), `test/more-bach.test.ts` (counts, section titles), `test/d343-minimal.test.ts` (count), `test/d640-all-pieces.test.ts` (totals: take them from the failure, AFTER regenerating seats). Add a piece test (see `test/d1540-keyboard-suites.test.ts`).
8. **Before push:** `npm ci` if node_modules is missing; `npx tsc --noEmit -p .`; `npm run test:full | tail -30`; `npx vite build`; fetch and merge the dev branch just before pushing, never force.

## What went wrong
- tsc TS2688 / tests failing at once: `node_modules` missing → `npm ci`.
- Notes missing: layers not in `xmlVoices`.
- D343 index mismatch: regenerate `extras-index.json`, then raise the D343 count.
- D454: the baked voice-ease scores → rerun `tools/touch/voice-ease.ts`.
- D641 `soloVoices`/D640 totals: run `seats.ts` first, then read the totals; a guess made before regenerating was wrong.
- D1085's section assertion matched every "suite" piece → filter by the 816 id prefix.
- Dense chords: unisons of two layers are merged (D363); the notes-kept check must allow it (count between distinct onset+pitch and all).
- Pushes are refused when another session pushed first: fetch, merge, push again.
- `sleep` is blocked by the harness; use a background run and its notification.
