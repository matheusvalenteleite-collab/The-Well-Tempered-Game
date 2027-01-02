# Round 4: the big choruses on synthesized sounds (D1125; 30 November 2026; workshop/listening/mass-chorus-sound/)

The owner's wish: for the Mass's pieces with many voices, a conservative sound that keeps polyphony clear, "simpler synthesized
sounds". Nothing is a default; the page only compares four sounds on two passages.

1. New patches (src/touch/sound.ts), used only by the 10+ line pieces, seated by family (tools/touch/octaves/family-seats.ts
   `FAMILY_SEATS` and `FAMILY_PLACES`, written to src/touch/seats/more-bach.ts by `node --experimental-strip-types
   tools/touch/octaves/seats.ts`): SWITCHED-ON `anaVoice` (soft triangle), `anaString` (filtered saw and narrow pulse), `anaWind`
   (soft square), `anaBrass` (saw, quick attack, edged), `anaTimp` (short pitched thump), `anaBass` (firm triangle, saw and pulse
   bass); SID 64 `sidVoice`, `sidString`, `sidWind`, `sidBrass`, `sidTimp`, `sidFloor`. Dry, synthesized (no recordings). Places:
   voices middle (pan within +-0.14), strings left (-0.6 to -0.25), winds right (0.25 to 0.6), brass and timpani behind on the right
   (0.6 to 0.8, level 0.84), continuo middle. Levels set so each family's single notes measure alike on the phone model (two
   600 Hz high-passes, ebur128): voices, strings, winds about -35 LUFS, brass 1 LU under, the bass -39, the timpani as loud as a
   phone allows (a thump's fundamental is under a phone speaker's reach). The seat table gains `analog` and `sid64` rows for the
   twelve choruses only (additions); data/touch/more-bach.json is unchanged.
2. `node render-chorus.cjs <port> <piece> <alto line> <out> <from bar> <to bar> <sounds...>` (a vite dev server on `<port>`,
   restarted after any source edit: a stale module graph makes `setPreset` miss the engine's copy): the whole piece offline
   through the real engine (phone context, 32 kHz stereo, Herr Bach's demonstration on the alto, no drums), at the game's
   NORMAL tempo (Kyrie I quarter 66, Osanna 83 per beat), the passage kept (Kyrie I bars 50-65, where all 13 lines sound; Osanna
   bars 80-95, the 16 bars with most of the 20 lines) plus the whole piece's `stolen` and `stolenOwn` counts.
3. `node encode-chorus.cjs <render dir> <out> <sound:tag...>`: each clip matched to -20 LUFS integrated (ffmpeg ebur128, stereo),
   limiter -1 dBFS, 1.5 s fade, MP3 96 kbps stereo. Also the bass band (under 200 Hz) against the whole, in dB, before matching.

Whole piece on a phone (cap 32 for the synthesized sounds, 28 for ORCHESTRA & ORGAN's sustained recordings in a big chorus):

| sound | Kyrie I notes cut | sung/continuo cut | Osanna notes cut | sung/continuo cut |
|---|---|---|---|---|
| SWITCHED-ON, family timbres | 17 | 0 | 1878 | 0 |
| SID 64, family timbres | 24 | 0 | 1979 | 0 |
| CLASSIC CHIP | 5 | 0 | 1896 | 0 |
| ORCHESTRA & ORGAN | 2483 | 813 | 2462 | 5 |

(The Osanna's cut notes are accompanying instruments and doublings, which give way first, D1096.) Bass band against the whole: Kyrie
-5.6 / -6.4 / -8.2 / -9.6 dB, Osanna -8.4 / -9.1 / -11.6 / -11.5 dB, in the table's order: audible on all.

**Re-rendered (D1146).** K1-K4 and O1-O4 re-rendered with every real line by the band (silent stand-in line for the demonstration). The table above is the old measure: now Kyrie I notes cut 1 / 1 / 1 / 92 (sung/continuo 0 / 0 / 0 / 31), Osanna 1995 / 2042 / 1993 / 2508 (sung/continuo 0 / 0 / 0 / 1); bass band -6.5 / -7.0 / -7.8 / -10.1 (Kyrie), -9.4 / -9.7 / -11.2 / -12.1 (Osanna). Most of the old ORCHESTRA & ORGAN cuts were the demonstration's retriggers.
