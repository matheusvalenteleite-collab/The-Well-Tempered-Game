# Instrument gestures: what is next after Batch 3's release (handoff, 1 Dec 2026, evening)

Read this, then `CLAUDE.md`, `docs/BACKLOG.md` ("Instrument gestures, by batches", "PSYCH guitar: plain at the tap, effects by
gesture", "Gestures idea: JAZZ QUARTET's piano"), `docs/design/GESTURES-MAP.md`, and decision rows D1152-D1153, D1158, D1170,
D1178, D1190, D1193, D1197.

## The owner's standing words for this work
- "having horizontal and vertical dynamics that can really let the player improvise on sound is something that should be a
  strong priority" (24 Nov).
- On round two: "too shy … be more creative and don't restrict yourself to such shy and boring ideas"; on round three: "i like
  your ideas. everything is better now. i specially like the echo space delay features" (1 Dec).
- "all waiting for my ear is approved, and wherever there's doubt choose best. make everybody proceed with their work" (1 Dec).
  The standing rule still holds: a sound change ships after the owner has heard a listening page; when he says "choose best",
  choose, say what you chose, and ship once he has heard it (or as he says).
- He never presses anything on GitHub: merge deploy PRs yourself by the API (D1196; CLAUDE.md).

## Where Batch 3 stands (live since WTC 3.61-3.63)
- Released to players: SWITCHED-ON, GAME BOY, TOMITA (D1190), the rhythms on the beat grid (D1197). Code: `src/touch/synth-lab.ts`
  (SYNTH_LAB: the candidates and defaults; LAB: the numbers), `src/touch/chip/hands-bold.ts` (handsChain, handsBold),
  `src/touch/chip/vcf.ts` (the Moog ladder and multimode filter, an AudioWorklet), `src/touch/synth-hands.ts` (the reader,
  HANDS_RELEASED, HANDS_SCOPE), `src/bench/synthing.ts`, `src/bench/proto-game.ts` handsCtx (beat, grid, the band's chord).
- Lab only: CLASSIC CHIP, SID 64, VOCAL SYNTH (round one's). They wait for the instrument project (SID 64 rebuild or retire, a new
  voice engine, CLASSIC CHIP's voices); then a bold round like round three.
- Tools (tools/touch/gesture/): `render-hands.cjs` (a passage through the game, gestures driven; job fields `lab`, `mech`,
  `breathAir`, `smoothStop`, `patchMods`, hands `amps`, `flickDir`, gesture `sweep`), `showcase.cjs` (held notes with a gesture
  rising evenly: every stage heard; the owner asked for this), `calib-synth.cjs SET=bold` (loudness and timbre by gesture, phone
  model and full band), `batch3c-page.cjs` (a page; copy it). Restart the dev server after editing src (vite's ?t= duplicates
  module instances: a lab set by the harness then does not reach the engine).
- The engine faults found on the way are fixed or handed over: the stop click (D1180, on since D1194), the breath (D1191 TOMITA;
  the rest by the instrument project).

## What to do next, in this order (the owner: "choose best")
1. **PSYCH's guitar, plain at the tap, effects by gesture** (approved to prototype 28 Nov; BACKLOG has the sketch). Today the
   fuzz is baked into the recording (k2Fuzz on rockGuitar2). Batch 2's guitar hands (src/touch/guitar.ts, src/bench/guitaring.ts:
   pick place, hard pick, push = a quarter-tone bend, joins = hammer-on/pull-off, slide = glide) are live on every guitar and
   must keep working. Design to propose and prototype: the tap a clean or lightly crunched guitar (a cleaner recording or the
   recording through a gentler stage), a long hold growing a tape delay (reuse TOMITA's throw, `throwOn` in hands-bold.ts, which
   the owner loved), the sway bringing in fuzz in proportion, a to-and-fro shake adding wah, the slide smeared by the echo, the
   lift letting the effects ring out. Colour and sustain, never level (D508). A showcase and a listening page first.
2. **BERLIN SCHOOL** (Batch 3, not built). The owner liked "a bit of a dub vibe" on fugue 2 and asked whether to improve it toward
   dub or make a separate DUB instrument (docs/INSTRUMENT-PROJECT.md: the owner decides; the instrument project holds the
   instrument's sound). Gestures that fit either way: echo throws and drop-outs by gesture (the throw again), D1153 (3)'s
   lingering knob. Coordinate with the instrument project before touching the sound itself.
3. **SUPER 16-BIT** (Batch 3, not built): a console (D1153 (4)), free to try anything; its line-up is under the instrument
   project's review (the harpsichord too loud, few-voice vs many-voice design): build the gestures on the player's note only.
4. **JAZZ QUARTET's piano** (the owner's idea, BACKLOG): a design for the owner first, with the two rule questions written there.
5. Later: Batch 4 (voices and winds: after the instrument project's voice engine), Batch 5, the USER'S MANUAL (players are not
   told the gestures exist: no words in play).

## Still open from Batch 3 (BACKLOG)
- Not measured on a real phone: TOMITA's throw (a ping-pong echo per note, ringing 5 s) and SWITCHED-ON's ladder (a worklet per
  note) may cost frames in fast passages. A frame-rate check on a phone-like profile (Playwright CPU throttling) is cheap.

## Coordination
- Other sessions: the instrument project (D1181-D1189, D1210-D1219), the organ fugues (D1200-D1209), the many-voice session
  (D1220-D1229), the print reading (no numbers). The gesture work's block is D1190-D1199 (D1199 is the last free one): take
  D1230+ only after agreeing a new block with the instrument session (send_message), and write it into CLAUDE.md.
- Tell the instrument session before touching anything outside the gesture files; full test tier before every push.
