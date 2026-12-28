# Q3. The quality standard: build spec (6 Dec)

Implements D1984-D1987 (owner's answers to Q2). For a builder slot. Four jobs, in order; each job is its own branch and merge.

## Job 1. The machine gate (D1984)
- **One field.** Each piece gets `mainGame: boolean` in its record (the place `liteTabOf` reads today). The tab lists in `src/bench/lite.ts` (`LITE_TABS`, `liteTabs`, `MORE_SECTIONS`) are derived from it, not kept by hand. MORE = every piece with `mainGame: false`.
- **The gate test** (`test/main-game-gate.test.ts`, quick tier). For every piece with `mainGame: true`:
  1. licence is CC0, PD or CC BY-SA (anything NC fails; exceptions only by a listed owner decision number);
  2. not provisional;
  3. a default part exists, within thumb reach (the same measure `tools/touch/thumb-reach.cjs` uses, as a pure function);
  4. the tab it appears in matches its field.
- **Catalogue.** Regenerate `docs/catalogue/catalogue.json` from the piece data in the build, so it cannot go stale again (today 833 of 960).
- No change a player can see except Job 2's.

## Job 2. CHORALES out of the main game for now (D1985)
- Set `mainGame: false` on the 368 chorales and the two stray ids (`CHORALE 26`, `CHORALE 98`, empty fields: drop them or fix them, and say which). The CHORALES tab goes; the chorales appear as one section, CHORALES, inside MORE.
- Saved bests and stars for chorales stay in storage untouched, so they come back when the chorales do.
- **Re-sourcing (separate job, after Job 1).** A Sonnet helper finds a public-domain or CC0/CC BY-SA edition of the four-part chorales and checks its licence wording; the import then follows the add-piece skill. When every chorale passes the gate, they return to the main game (`mainGame: true`).
- **Point for the coordinator, not a blocker.** MORE ships on the live site behind the ricercar, so moving NC-SA material there takes it out of the main game but not off the site. The owner chose "for now"; the re-sourcing ends the question. The 13 NC pieces already in MORE (Q1) are in the same position.
- The owner asked why there are more chorales than BWV numbers. The coordinator is answering; the builder does not need it.

## Job 3. Recording tempos first (D1986)
- A Sonnet helper gathers tempos from 10 or more published recordings per piece for AOF, the Inventions and Sinfonias, and the Goldberg: track length against bar count and repeats taken, the same method as the WTC tempos (n=80 for some pieces). Output: one CSV per collection under `docs/tempo/`, with the source of each recording. No code change.
- Pieces with too few recordings keep the editorial tempo, marked as such.

## Job 4. The ear cards (D1986)
- A listening page under `tools/touch/listening-session/`, one batch of about 20 pieces at a time. The first batch is the 81 non-WTC main-game pieces, starting with AOF, INV and GOLD once Job 3 has their tempos.
- **Per piece:** the current default (A) and two or three candidates, each changing one thing (the sound, the tempo from Job 3's spread, or the voice). WTC pieces: sound and voice only.
- **His tap:** keep A, a candidate, or "none of these". Stored with the artifact's database as {piece, sound, tempo, voice, choice}, read back by a session into the piece's defaults (a level refit, no new sound, so no further listening step needed beyond the card itself).
- **Machine checks before he hears it** (CLAUDE.md): note counts per clip, each part alone sounds as notes, candidates differ from A where they claim to, no line masks the others.
- The question of which stars (Q2 q5) is asked on the first batch's page, as the coordinator planned.

## The examiner (D1987)
For each piece about to get `mainGame: true` (and for the re-sourced chorales), a fresh Sonnet session that never touched it audits correctness only: source and licence, every note against the source (bar counts, repeats, upbeat), playability of the default part. One page per batch, in `docs/reviews/examiner/`. It never comments on sound, tempo or voice.

## Checks before merge
`npx tsc --noEmit -p .`, `npm run test:full`, `npx vite build`, thumb-reach and selection-overlap at both phone sizes.
