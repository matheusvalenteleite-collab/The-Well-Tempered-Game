# Singers rendered in advance (research, D1320-D1324; the game does not use these)

- `dump.cjs`: Kyrie I (bwv232-01) from a running vite dev server (port 5300) to JSON: notes, underlay with vox.ts's German-Latin reading, tempo map (secAt), A = 415 Vallotti.
- `ds_render.py`: one voice, given bars, through a DiffSinger voicebank (Chiaki, or a singer of the UFR pack); downloads are never committed (header says where).
- `mix.py`: renders to a stereo clip with a plain room; parts panned and levelled alike. `judge.py`: pitch and voicing of each note against the score (pyin).
- Pages: 1 https://claude.ai/artifact/1txLWTQ4M5qrP2mCaBbei9, 2 https://claude.ai/artifact/UV6B6bXWzhjqtv6kb7RLrU. Write-up: docs/research/SINGERS-ROUTES.md.
