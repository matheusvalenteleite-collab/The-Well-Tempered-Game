# The listening assortment with a tempo dial (spec, 1 Dec 2026; the owner, through the coordinator)

A listening page for the owner's pleasure and analysis: the game's playback on every instrument, on many pieces, some of them
unusual pairings, with a tempo dial 0-5 on every clip. It succeeds the instrument listening session
(https://claude.ai/artifact/KvWUeW39abytuQvo93rxRo; renderer and page in `tools/touch/listening-session/`, see its README).
**Nothing in the game changes**: this is a page only. Take no decision numbers.

## What the owner chose (the owner's answers, 1 Dec)
- **Pieces: the bigger mix.** Every one of the 25 instruments in `tools/touch/listening-session/pieces-A.json` with 3-4 pieces:
  (1) its usual piece (its default, as in pieces-A), (2) a WTC fugue it suits, (3-4) one or two **unusual pairings**: a piece
  from another world on this sound (e.g. the organ on a CHORINHO piece, GAME BOY on a Mass movement, SOLO VOICES on a keyboard
  suite movement, BACH BRASS on a Goldberg variation). About 80-100 clips. Choose the pairings for variety and surprise across
  the whole page: every area of the game appears somewhere (WTC preludes and fugues, inventions, the Art of Fugue, the Musical
  Offering, Goldberg, the organ works, the Mass, the suites, CHORINHO's pieces). The owner said "choose best": choose, and list
  the choices on the page.
- **Tempo dial 0-5, the game's tempo in the middle, made by real renders** (not stretched in the browser): every clip rendered
  six times, the game itself playing at each speed, so notes, ornaments, trills and reverb behave as in play. Steps:
  **0 = 0.50×, 1 = 0.70×, 2 = 0.85×, 3 = 1.00× (the game's tempo; the page's default), 4 = 1.25×, 5 = 1.60×.** Find how the
  game scales tempo (the piece's tempo map; the renderer's `render.cjs` must gain a `TEMPO=<factor>` variable) and scale the
  whole piece, tempo changes included. Pitch never changes.
- **Clips: about 70 s from bar 1, phone mix** (as the earlier page: `MAXS=70`, a phone context, every real line by the band,
  the piece's home drums). At every tempo the clip covers about 70 s of sound (so the slow steps reach fewer bars).

## The page
- One card per instrument (grouped: keyboards and organ; strings, winds and ensembles; bands; synths and chips; voices), each
  with its 3-4 pieces; for each clip: the piece's name (invented names for WTC pieces, as in the game), a play button and the
  0-5 dial (six buttons or a slider). Changing the dial while a clip plays switches to the same moment, proportionally, at the
  new speed, and keeps playing.
- A global dial too ("set every clip to …"), and a short note at the top: what the dial's numbers mean, that everything is the
  phone mix, and which pairings are unusual.
- Works on an iPhone in portrait and landscape (the owner listens on a phone); mp3, so Safari plays it.

## Size (a real constraint)
~90 clips × 6 tempos ≈ 540 files. At the earlier encoding (96 kbps stereo, ~840 KB per 70 s) that is ~450 MB, too much for
one artifact (an artifact version holds at most 256 MB; 15 MB per file). So: encode mono 64 kbps mp3 at -20 LUFS (~560 KB a clip;
check by ear on two clips that it is not audibly worse on a phone), and **split into two or three pages** if still over ~200 MB
(e.g. I: keyboards, organ, strings, winds, ensembles; II: bands; III: synths, chips and voices), each page linking the others.
Upload the mp3s to the artifact's asset store (the `assets` capability), several per call.

## How to work
- Read CLAUDE.md (the owner's rules), this file, and `tools/touch/listening-session/README.md`. Render on a dev server that does
  not reload. Spot-check by listening to (looking at the levels of) a few clips at steps 0 and 5 before the full run.
- Data and tools only: you may add to `tools/touch/listening-session/` (a `pieces-C.json` for this page, the TEMPO variable);
  do not change `src/`. If you push, push to `claude/wtc-touchscreen-game-pzwxs4` after `npm run test:full`, fetch and merge
  first, never force.
- Deliver: the page link(s) to the owner, with one line on what is in it.
