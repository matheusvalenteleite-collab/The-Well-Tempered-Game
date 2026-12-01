# LISTEN mode tools (D1290-D1294; docs/design/LISTEN-MODE.md)

- `render-jumps.cjs` + `jumps.json`: phase 0's listening page (D1294): each case heard from bar `from` for 5 s, then a jump to the
  bar with the most notes held across it (or `to`), heard for 9 s; three variants A (today), B (carried notes, faded jump),
  C (carried notes, the room left ringing). Every line by the band (`Options.allBand`). Also reports, per variant, how many held
  notes sounded at the landing and B's note-by-note check after the jump.
  usage: `npx vite --port 5300` (a server that does not reload), then `PORT=5300 node render-jumps.cjs <out dir> [case ...]`.
- Encode: `node data/sources/schuebler/listening/encode.cjs <out dir> <page dir> piano-A piano-B …` (-20 LUFS, 96 kbps).
- `jumps-page.html`: the page (copy it as `index.html` beside the mp3s and publish).
