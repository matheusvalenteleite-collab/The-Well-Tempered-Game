# The instrument listening session (D1165, 1 Dec 2026)

One clip per instrument (25 sounds), two pieces each: A (a free choice, default sound) and B (a WTC fugue with researched
articulation). Page: https://claude.ai/artifact/KvWUeW39abytuQvo93rxRo (a private artifact; its mp3s live there).

- `pieces-A.json`, `pieces-B.json`: [sound, piece, force?]; a third item `1` renders a piece on a sound that is not its default.
- `render.cjs`: every real line by the band (the silent stand-in line, tools/touch/render-check/standin.cjs, D1140/D1146), the
  piece's own default sound and home drums, bar 1 to the last bar ending within `MAXS` (70) seconds, on a phone context.
  `UNSLIM=1 SUF=-full` renders the harpsichord (or any sound) without its slim memory policy (Preset.slim), for A/B.
  usage: `LIST=pieces-B.json PORT=5300 node render.cjs <out dir> [piece ...]` on a dev server that does not reload.
  `READING=<wtc-reading/2 file>` plays the piece by that reading (D1166); `NO_READING=1` with no reading at all (D1187: a before/after
  against the game's reading).
  D1189: `FROM_BAR=28 TO_BAR=40` renders a passage; `ARTIC=subject,metre,words` gives the piece the band's articulation by the
  music (music-articulation.ts: D1169's S and M, D1189's words) on that render only; `PAD=<s>` lengthens the offline buffer.
- `mass-kyrie1-print.py` (D1189): Kyrie I's print and words readings, docs/wtc/readings/mass/ (README there).
- Encode with data/sources/schuebler/listening/encode.cjs (-20 LUFS, 96 kbps stereo): `node encode.cjs <in> <out> <names...>`.
- `page-template.html` + `build-page.cjs`: the page (needs the per-piece JSON the renderer writes next to each f32).
