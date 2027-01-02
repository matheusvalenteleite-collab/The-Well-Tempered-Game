# Batch 3, next step: the owner's reactions and what to do (handoff, 1 Dec 2026)

> **DONE, kept for the record (1 Dec 2026).** Rounds two and three answered these comments (D1170, D1178); the owner picked, and SWITCHED-ON, GAME BOY and TOMITA were released to players (D1190, WTC 3.61). The voice analysis this file asks for moved to the instrument project (docs/INSTRUMENT-PROJECT.md: VOCAL SYNTH and SOLO VOICES), as did SID 64 and CLASSIC CHIP's sound. What is left of Batch 3 is in docs/BACKLOG.md, "Instrument gestures, by batches".

Read this, then `CLAUDE.md`, `docs/BACKLOG.md` ("Instrument gestures, by batches"), `docs/design/GESTURES-MAP.md` and decision rows D1152, D1153, D1158, D1159.

## Where things stand
- Batch 3 (flick = the attack's bite, push = the tone knob, shake = the motion) is built on dev for SWITCHED-ON, CLASSIC CHIP, SID 64 and VOCAL SYNTH, behind `MECH.synth` (developer view: SETTINGS › SYNTH & CHIP HANDS, off for players). Not deployed. Not built: GAME BOY, SUPER 16-BIT, BERLIN SCHOOL, TOMITA.
- Code: `src/touch/synth-hands.ts` (the reader and the numbers), `src/touch/chip/hands.ts` (the sounds), `src/bench/synthing.ts` (the thumbs), test scenes in `src/bench/test-scenes.ts`.
- Listening page the owner heard (private): https://claude.ai/artifact/GDVr66jTdYUGxrUawzG3cr (source `workshop/listening/batch3-gestures/`).
- Tools: `tools/touch/gesture/calib-synth.cjs` (measures every gesture on the phone model and a computer), `render-hands.cjs` (renders clips through the real game), `batch3-page.cjs` (builds the page).
- Two tests in `test/d640-all-pieces.test.ts` fail on dev; they are not ours (the organ-fugue merge; `tools/touch/octaves/seats.ts` needs re-running).

## The owner's reaction after listening (verbatim; half-baked first impressions, think about them)
> In general, I thought the gesture products were a bit too shy. Playing with sideways and vertical motion is advanced technique in this game, so I thought its rewards would be more sound changing than what you suggested.
>
> Let me make comments as I listen (these will be half-baked initial impressions, and not completely authoritative; think about them and tell me what you think before building another listening page).
>
> Switched-on flick: didn't like it at all; sounds more like a glitch than a musical effect. Think up different ideas of a kind of fitting effect on the sound that is triggered by sideways flicks. Some kind of ornament or embellishment that Wendy Carlos would have chosen.
>
> Push being a filter knob is an idea which makes sense. However, I thought switched-on's push sound sample was a bit too shy as well, and not musically very attractive. Think of Wendy Carlos or a professional moog player, maybe someone like Jean Michel Jarre, or Klaus Schulze, or others. Do we have better filters to choose from? More sophisticated?
>
> Analogous remarks apply to Shake.
>
> Analogous remarks apply to SID 64 and Classic Chip. Let's be more creative. Also, consider arpeggiator features being triggered by some of the mechanics (this is a half-baked idea, not sure if feasible or even a good idea).
>
> For Vocal Synth, the idea that these mechanics will trigger syllabic changes seems to me great. But it's badly worked out. You didn't do a very good job. Indeed, the basic synthesizer here needs to be improved (I was never happy with either of the voice-based instruments we have, can we add to this project an analysis of them, suggestions of improvement or modification of synth/samples, etc?). Then, we may try out the flick push and shake dynamics. I like that shake is vibrato, but a harder shake might do something more interesting like an ornament or embellishment or phrase, i dunno.

## What to do
1. **First, answer the owner in a short plain-English message and WAIT; build nothing yet.** Give your view of each comment, concrete new designs, a build order, and ask about the conflicts below.
2. **Then build** the bolder versions behind the same switch, with test scenes and a new listening page (publish it as a private Artifact so the owner can listen without a deploy: write an HTML fragment, publish with `root` = the clips' folder and `files` = the mp3 names; load the `artifact-design` skill first). Measure each gesture on the phone model and a computer before the owner hears it.
3. **Write the voice analysis the owner asked for**: `docs/design/VOICE-INSTRUMENTS.md`, covering how VOCAL SYNTH (formant synthesis: `src/touch/chip/sing-note.ts`, `vocLa…vocDa`, `VOWELS`/`CONSONANTS` in `src/touch/sound/patch-types.ts`) and SOLO VOICES (recorded singers, `src/touch/sampled.ts`) are built, what is wrong with them, and improvement options with costs (better glottal source, formants and consonants, choir ensemble, retuned samples, articulatory models; mind licences and the size budget, D560). Voice-engine candidates need an A/B listening page before the gesture work on VOCAL SYNTH.

## Starting ideas (challenge them, don't adopt them)
- **Bolder, not louder**: loudness stays within about 1 LU on the phone model (D508); timbre, motion and pitch behaviour may change a lot. Last time's flicks were about +3 dB in one band, too little.
- **SWITCHED-ON flick**: not a spit. Think Carlos: a portamento scoop into the note from below, a slow singing filter swell, a gentle sforzando or fall-away, a detuned-unison bloom.
- **SWITCHED-ON push**: a real Moog ladder filter (nonlinear, resonance and drive; an AudioWorklet rather than biquads), multimode morph (LP→BP→HP), formant or phaser colour; slow, big, musical sweeps in the manner of Carlos, Jarre (EMS/ARP sweeps, sample-and-hold) and Schulze (Moog sweeps over sequences). Offer the owner a few filter candidates to hear.
- **Shake**: vibrato is the floor; a harder shake could add sample-and-hold filter motion, a phaser sweep, ring modulation or a rhythmic gate.
- **CLASSIC CHIP**: duty sweeps, pitch dives, bit-crush, the NES delayed echo channel, tremolo, hard sync; it already has an arpeggio sweep on big slides (reuse it). **SID 64**: ring mod, hard sync, resonant bandpass sweeps, PWM sweeps, Hubbard-style delayed vibrato.
- **VOCAL SYNTH**: my vowel morph was a filter move, not syllables. Make push step through real syllables (la, ma, ro…) with their own consonants; the flick picks the consonant by stroke direction; the voice engine first.

## Rule conflicts to ask the owner about
- **"Never add notes"** against arpeggios and against a hard shake that triggers "an ornament, embellishment or phrase". Options to offer: (a) arpeggios built only from the harmony already written and sounding in the piece, behind their own flag; (b) timbre or rhythm on the same pitch only (gating, tremolo, filter figures); (c) drop it.
- Confirm that timbre may change dramatically while loudness stays within about 1 LU.
- Confirm that on these four sounds the sway keeps replacing the old wah, messa di voce and vibrato-by-distance.

## Practical traps
- `npm ci` first (no `node_modules` in a fresh container). Calibration and rendering need `npx vite --port 5311 --host 127.0.0.1`; do NOT edit `src/` while one runs (the page reloads and the run dies). Playwright is at `/opt/node-tools/node_modules/playwright`; ffmpeg is installed.
- Example: `PORT=5311 ONLY=son,voc node tools/touch/gesture/calib-synth.cjs <outdir>` (add `DESKTOP=1` for the computer numbers).
- Before any merge: `npx tsc --noEmit -p .`, `npm run test:full` (about 6 min), `npx vite build`, `node tools/touch/thumb-reach.cjs` (with `npx vite preview --port 5310`, run in the background).
- Decision numbers: another session may have taken D1160; check the end of `docs/decisions/D1100-D1199.md`. Do not deploy or bump the version unless the owner asks. Push to the dev branch; merge, never force.
