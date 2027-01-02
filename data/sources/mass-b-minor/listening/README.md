# How the Kyrie II listening page was made (workshop/listening/mass-kyrie-sound/; 29 November 2026; no game code changed)

1. `python3 -I strip_hidden.py ../pdmx/4266076.mxl <scratch>/clean/p1.xml`: kuwitt's Part 1 without its 372 invisible
   placeholder notes (the game's reader would play them; a reader fix is for the build).
2. `node --experimental-strip-types kyrie2.ts <scratch>` (from the repository root): Kyrie II made in memory by
   `tools/touch/more-bach.ts`'s own `build()`: measures 212-270 of the file (`xmlRanges` by index), the five lines S, A, T, B,
   continuo (parts 23, 26, 29, 31, 38); the doubling instruments left out of this test. 59 bars, 4/2, 15 entries found.
   Writes `<scratch>/out/kyrie2-piece.json`. (The script reaches the scratch folder by a relative path from data/sources/.)
3. `npx vite --port 5321 --strictPort`, then `node render-kyrie.cjs 5321 <piece.json> <out> 72 16 soloVoices vocalSynth
   orchestraOrgan baroqueBand stringConsort chamberOrgan super16 bachBrass`: bars 1-16 at half note = 72 through the real
   engine offline (tools/touch/audition/render.cjs's way: `registerPieces`, a phone context, Herr Bach's demonstration on the
   alto, no drums), stereo.
4. Each clip matched to -20 LUFS integrated (ffmpeg ebur128; measured as encoded: -20.5 to -20.6), a limiter at -1 dBFS, a
   1.5 s fade-out, MP3 96 kbps stereo.

## Round 2 (29 November 2026, after the owner chose A, SOLO VOICES, and asked for the doubling instruments)

5. `kyrie2-instr.ts`: the same bars, the instruments that double the voices (flutes I-II, oboes d'amore I-II, violins I-II,
   viola, bassoons; parts 5, 6, 7, 8, 15, 16, 17, 12; the second bassoon, identical to the first, left out), rendered alone on
   BAROQUE BAND, ORCHESTRA & ORGAN and STRING CONSORT (`render-kyrie.cjs`, the same settings).
6. A mock-up, since the game cannot yet play two sounds in one piece: SOLO VOICES' render plus an instruments' render, the
   instruments set 6 dB under the voices (by integrated loudness) or level with them, the sum matched to -20 LUFS as before.
   Bass band (under 200 Hz) against the whole: -18.2 dB voices alone, -14.6 to -16.7 dB with the instruments (the bassoons).

**Re-rendered (D1146, 30 Nov 2026).** render-kyrie.cjs and render-chorus.cjs now give Herr Bach a silent stand-in line (tools/touch/render-check/standin.cjs) and the band plays every real line; his taps against the harness's stand-in rows had sounded wrong notes (Kyrie I alto 65-70% right). The 8 sound clips are re-encoded; the band/ and game/ mock-ups are not redone. `OLD=1` renders the old way, for the measure. Render on a server that does not reload (a git worktree).
