## Where things stand (2 Dec 2026, the other account's session: every sound except the Baroque ensemble; D1280-D1289)

**2 Dec, later (D1287):** TOMITA's trills studied; the listening page (A today, B the envelope repair, C B plus each band ornament as one
tone): https://claude.ai/artifact/Lk4P9XEPZ38eJ9D8Za4evz. **The owner chose C; shipped in WTC 3.74 (D1288)**: `fit` on every synth, `oneTone` on TOMITA. The switches are `SYNTH_TRILL.fit` / `.oneTone` in
`src/touch/synth-lab.ts` (off). When the owner picks: set the default, render once more to confirm, then the player's own shaken trill as
one tone (if C wins) and every other instrument's trills (item 1's second half). Free number: D1289.

**Order changed by the owner (2 Dec, later): "quartet should jump the queue": item 2, GUITAR QUARTET (docs/BACKLOG.md, HIGH PRIORITY), comes before item 1's remaining steps.** **Handoff.** Used: D1280-D1286; free: D1287-D1289. Built on dev (D1286, the owner's picks): TRAVERSO's breath C, BOSSA NOVA's prelude
drums B. **Next, in this order:**
1. **TOMITA's trills (the owner, 2 Dec: "horrible … we keep on finding problems with trills in the game")**: render TOMITA's trills
   (its default pieces; the unfinished fugue, fugue 11) and find what goes wrong (speed, the scoop/slide and echo on each repeated
   note, the synth's envelope restarting, the click fix); then the tracker's "trills and ornaments on every instrument" (D1164's organ
   trills the model). A listening page before any change.
2. **GUITAR QUARTET** (D1283-D1285; **round 6: the owner picked clip C, D1289; the build is now a HIGH PRIORITY item in docs/BACKLOG.md**): the owner chose round 5's clip 3 (https://claude.ai/artifact/KFtfbyAUPKkatQhLGMTCUW: Vaquero's
   guitar with the hands). The sketch exists only in the render's PRE: patches copied from `c27` with `sample: "cvGuitar"` (+1.5 dB
   shelf over 3 kHz) for the upper two players and `"cvGuitarLow"` (−2 dB over 2.5 kHz) for the lower two, `SAMPLED[k].pedal`
   `{ short: 0.2, shortTau: 0.04, tau: 0.28 }`, room `salon` 0.35, seats −0.3/−0.1/+0.1/+0.3, slim `{ rate: 32000, pluckedS: 6,
   stride: 1, oneLayer: true }`, no drums (kept as tools/playback/vaquero/quartet-pre.js, D1289). **Round 6 (D1289):** vibrato on long notes
   built (classical-vib.ts, only the quartet's guitar sets carry it) and the spread as `humanize` on the four patches; page
   https://claude.ai/artifact/FNTKD9jVZn1uF895ZAZcUJ (A/B/C/D, C proposed), waiting for the owner's pick. Then the real preset (presets.ts,
   piece-sound/the picker, credits: Carlos Vaquero, CC BY-NC 4.0; the 2-, 3- and 5-voice line-ups; the guitars' `extend` as the
   D633 test requires), a listening page before it ships.
Render tips: a dev server on its own port; `PRE=<js>`, `DRUMS=none`, `BY_SOUND=1` in tools/touch/listening-session/render.cjs; restart the
server after editing a module PRE imports (Vite's hot reload otherwise gives the page a second copy); encode with
data/sources/schuebler/listening/encode.cjs; never run transcode.mjs with `--force` (it re-encodes every sample in the game).
After GUITAR QUARTET, the tracker's order: PSYCH's soprano and alto, SUPER 16-BIT's harpsichord, the few-voice/many-voice audit,
CLASSIC CHIP's voices, then the redesigns (MUZAK low priority, D1283).
