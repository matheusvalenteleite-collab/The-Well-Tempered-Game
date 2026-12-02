# The Gloria pilot's sung lines (D1313; CAPELLA 2 for the Baroque orchestra session's D1312/D1318)

Mass in B minor, BWV 232, no. 4 *Gloria in excelsis Deo* (game id bwv232-04), the whole movement (bars 1-100, the game's final ritard
included), sung by `capellaRec` (CAPELLA · RECORDED = CAPELLA CHOIR's line-up and singers), one file per sung line:
v9 Soprano I, v10 Soprano II, v11 Alto, v12 Tenore, v13 Basso; three tempo steps (tempo-steps.ts stepTempi): slow 62, default 83, fast 113.

- **Format:** FLAC, 48 kHz, 24-bit, stereo (each line at its seat's pan, as capella-seats.ts places it).
- **Timing:** sample 0 = 0.500 s before tick 0 (the first downbeat of bar 1): tick 0 is sample 24000 in every file. The pre-roll
  holds the breaths and consonants sung before the beat. Notes exactly where the game schedules them at that step; the singers'
  ±8 ms ensemble scatter (step.ts VOX_RUN.jitterMs) set to 0 for these renders. Each JSON: `preroll`, `sr`, `bpm`, `secs`.
- **Dry:** the preset's church (`fx`) removed for the render (a dry tail of 0.2 s against 1.8 s wet).
- **Quality:** rendered at 48 kHz (the game's own renders run at 32 kHz, which cut everything above 16 kHz), UNSLIM (full-length,
  full-rate recordings), MIX=computer (no phone filter, no voice cap: no note cut), TUNING=1 (A = 415).
- **Articulation:** capellaRec's own (music-articulation.ts ARTICULATION_BY_SOUND, D1318: words, metre, every release halved, the
  melismas joined) with the print-and-words reading (D1309).
- **Levels:** the live mix's, D1305's voices-forward included (integrated loudness, ebur128, each file alone): S I -22.9/-23.1/-23.2,
  S II -23.2/-23.3/-23.5, A -23.2/-23.4/-23.5, T -22.5/-22.6/-22.7, B -22.6/-22.8/-23.0 LUFS (slow/default/fast); peaks -9.2 dBFS or lower.
- **Rendered by:** tools/touch/listening-session/render.cjs on claude/capella-recorded (771b8eb1), with two local fixes: the
  `st` declared twice (the STEP tempo renamed `stp`) and `PREROLL`; TO_BAR=100 (MAXS alone stopped at bar 99).
