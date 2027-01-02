# Where the code is

For whoever opens the code for the first time. The names are historical ("bench" was the trial page the game grew out of; "touch" the first finger prototype), so this says what each holds. They are not renamed: some eighty decision rows and the unmerged branches cite them.

- `src/bench/`: **the game as the player sees it.**
  - `BenchApp.tsx`: the main screen, the hub that holds the state. Its parts are in `main-screen/`: `play-take.ts` (one playing from the first to the last note), `title-card.tsx`, `selection-screen.tsx` (a piece's card), `settings-screen.tsx`, `pause-screen.tsx`, `result-screen.tsx`, `computer-keys.ts`, `midi-input.ts`, `choice.ts` (the chosen piece, voice and sound, and keeping them), `words.ts`, `workshop-settings.tsx` (switches no player sees).
  - `ErrorScreen.tsx` (shown when the game breaks; the loops report to it through `src/touch/fatal.ts`), `MissingSound.tsx` (an instrument that could not be downloaded), `screen-lit.ts` (no dimming in play).
  - `proto-game.ts` and `game/`: the rules of play (notes, strikes, points). `paint-proto.ts`: drawing the play screen.
  - `lite.ts`, `Selection.tsx`, `LiteGrid.tsx`: the lists of pieces and choosing one. `protos.ts`, `mechanics.ts`: what the thumbs do on each kind of instrument.
  - `howto/`, `basics/`: HOW TO PLAY and THE BASICS. `takes/`: MY FUGUE. `run-log/`: the record of a playing.
- `src/touch/`: **the music and the sound.**
  - `chip.ts` and `chip/`, `sound.ts` and `sound/`, `sampled.ts`: the instruments. `band/`, the `drum-` files: the band and the drums.
  - `phrasing.ts`, `readings.ts`, `ornament-play.ts`: how the written notes are played.
  - `stage-bg.ts` and `stage/`: the backdrops. `MusicBox.tsx`, `box-variants.ts`, `box-fx.ts`: the moving notes.
- `src/wtc/`, `src/music/`, `src/audio/`: reading the scores, and small helpers.
- `src/workshop/`: the developer's pages; the game never uses them (`test/workshop-apart.test.ts`).

Tests that read a split file's source do so through `test/*-src.ts`.
