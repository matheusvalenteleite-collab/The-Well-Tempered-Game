# The organ fugues' listening pages (1 December 2026; D1156, D1157)

1. `npx vite --port 5321 --strictPort` (restart it before rendering, D1140).
2. `node render.cjs 5321 clips.json <dir>` and `solos.json` (578's lines alone, the bass check); `prelude-clips.json` for the 543 prelude's line
   (its piece `bwv543-1-line.json`, written by `node tools/touch/bwv543-prelude-line.ts`).
3. `python3 -I measure.py <dir>` (phone model, bass gaps); `node encode.cjs <dir> ../../../../workshop/listening/organ-fugues <names>` (-20 LUFS, MP3).

render.cjs is the Schübler harness (every line by the band) with per clip `preset`, `tuning` [temperament, A], `reed` (the pedal an octave
down on a page-only Posaune 16′), `detached` (the band's notes released early), `pieceFile`, `bandMute`.
