# LISTEN per-voice mixer: audio engineering spec (dev copy, WTC 3.88)

Read-only analysis. Code at /tmp/claude-0/s/297527436416/scratchpad/dev. Paths below are relative to its src/.

## Decisions the owner must make (plain English)
1. Recommended build: a real mixing channel per voice (Option B), so a slider moves at once and a muted voice leaves no echo tail. Option A (changing each note's loudness) is a beat late and leaves tails.
2. Recorded bands (CAPELLA RECORDED, POP CHOIR, DDSP STRINGS) are one audio file: the strip shows MASTER only. Say yes or no. (POP CHOIR is stored as one file per singer, so per-singer sliders are possible later.)
3. The effects layer (echo/reverb per voice) changes sound: it needs a listening page with A/B clips before it ships. The sliders themselves only expose the player's freedom (D1383) and need no listening page, but a loudness-only change still gets machine checks.
4. Solo: should drums stay at master level when one voice is soloed? Recommended yes.
5. Bass may be muted or soloed in LISTEN only; every other mode keeps the bass guard (D645) and the automatic balance. The stored mix must reset outside LISTEN.

## 1. Audio graph, a band note to the speakers, in LISTEN
LISTEN = ordinary ProtoGame (BenchApp.tsx:834) with allBand, carry, fail:false; `accompaniment()` (touch/voice-mode.ts:93) returns all voices, so every voice goes through the band path.

Per note (bench/game/step.ts):
- Level `bal` (step.ts:233) = trims[voice] (proto-game.ts:296; bandTrimDb / soloTrimDb, touch/player-lift.ts:60-130) x entryGain x g.labGain[voice] (proto-game.ts:181-190) x n.as.gain x bandPhraseDb. Goes into Play.level (step.ts:341). `o.mute` skips the voice (step.ts:195-196). Layers read labGain again at step.ts:404; continuo at :312; allBand at :422.
- Note builders: peak = pt.level x v.gain x (p.level ?? 1) x 0.5 (touch/chip/patch-note.ts:34). Pan from `voicing()` (touch/chip/curves.ts:9; Voicing in play-types.ts:15-25).
- Chip.note (touch/chip.ts:471-500) then `busOf` / `busOfPlain` (chip.ts:350-377): roomMaker bucket (BandRoom.band, touch/room-make.ts:53-113), then lane or `bandIn` (chip.ts ~242; connections in touch/chip/chains.ts:21-56 `bandChain`), then chain | top lowpass | direct, then master.
- Master: 0.4 x volume x pieceK, then soften (lowpass 6500), then squeeze (compressor -18 dB, ratio 4), then limit (-10 dB, ratio 20), then trim 0.7, ceilIn 0.5, ceiling (tanh soft clip, 4x oversample), then gate (D1293 jump fade, gain 1), then destination (chip.ts:95-251).
- Room: master feeds the room convolver, wet 0.16, then squeeze. Per-note `send` (chip.ts:860-900) goes to roomIn (`sends` gain); `fxSend` to the preset's effect; `echoSend` (chip.ts:1653-1705) to echoBus.
- Recorded band: recIn goes to limit; recBus (gain 1/0.4/REC_CHAIN) goes to afterSoften then squeeze (chip.ts:254-269).
- BASS_GAP_DB = 6 (touch/bass-phone.ts:24) is a measurement/test rule only (d645-bass-phone.test.ts), not a runtime clamp. The automatic balance is the trims above, not a limiter, apart from the master squeeze/limit.

Gotcha: sends (room, fx, echo) tap the note's `pan ?? dyn` node BEFORE busOf. A bus gain therefore does not scale a note's reverb/fx/echo. A muted voice would still ring through its sends unless the sends are scaled too.

## 2. Option A against Option B
A (labGain / o.mute): no audio-graph change, but it acts on notes scheduled ahead (look-ahead, about a beat), so a slider is heard late; does not touch notes already sounding or their tails; mute via o.mute would also drop the voice from the game's logic. Not recommended.

B (per-voice bus), recommended:
- `Voicing.vox` (voice index), copied to `Play.vox` in Chip.note. `busOfPlain` wraps its destination in `voiceBus(vox, dest)`: GainNode only (no panner: the pan stays per note, and pans by voicing() are untouched). Buses are lazy, keyed by dest then voice (same pattern as BandRoom.buckets, room-make.ts:53-113). 20 ms setTargetAtTime on changes.
- Every connection to bandIn passes busOf, so one choke point: patch-note.ts:420-427 (synths), sampled-note.ts:432-453 (samples, SoundFonts), sing-note.ts:155-158, voice-note.ts:196-198 (voices). Drums and the recorded players do not carry a voice: they stay at master (solo keeps drums). Do NOT use `Play.into` (play-types.ts:134): it bypasses lanes.
- Sends: add per-voice send-return gains (a voice's send, fxSend and echoSend each pass a `vox` gain before the shared bus) so mute/level scale tails as well; the effects layer is the same gains with their own value.
- Lifetime: create lazily; clear in `bandChain()` next to `laneMine.clear()` (chains.ts:21-56). The chip holds `voiceMix` (array of levels, null = off) and sets it to null at every non-LISTEN game start, so a stored mix never leaks into play (this is the bass-guard and balance protection).
- Breaks: nothing in the automatic balance (it works on per-note level before the bus; the bus multiplies after it). The bass-guard test measures a non-LISTEN render, so voiceMix = null keeps it intact. Level 150% = gain 1.5 on the bus: the master squeeze/limit/ceiling catch overs, so no clipping, but check the ceiling's tanh.
- Solo: set all other voice gains to 0 (not stored), restore on release.

## 3. Reverb/echo reuse
- Room convolver (REVERBS, ECHOES in touch/chip/rooms.ts; impulses from `impulse()` in curves.ts; scenery rooms) is already in the chain: one shared convolver, the per-voice cost is only a gain node per voice (about 10 gain nodes). Echo: echoBus (chip.ts:1653-1705) is one shared delay; per-voice send gains only. A truly per-voice convolver would be about 10 convolvers: too heavy on a phone; do not.
- Effects layer, first version: per-voice "room" and "echo" amounts scaling the voice's existing send gains. Needs the listening page.

## 4. Detecting a recorded band
`recordedUrl()` in bench/game/recorded-band.ts:111-121 (returns null when no recording applies); `bandFor(id, sound)`; `RECORDED_SOUNDS` (bench/listen.ts:118); `g.recBand` set when the file arrives (BenchApp.tsx ~863-880: it is late-loaded, so check the url, not recBand alone); `lsView.steps` (BenchApp.tsx:1329). Rule: strip is master-only if `recordedUrl(f.id, soundId, bpm, null, phone, {})` is non-null. Prepared stem sets (`.stems`, POP CHOIR, DDSP STRINGS) are the later per-singer option (stemUrls, :124).

## 5. Voice counts
2 to 4 for most WTC fugues, up to 5; the big choruses (BIG_CHORUS = 10, touch/families.ts:16) 10+ lines grouped in families, coloured by `familyInks` (families.ts; touch/voice-inks.ts:19-27 `showFamilies`). Strip must handle 2-5 sliders at 44 px minimum width (D1295) and, for a big chorus, one slider per family (sliders for 10+ lines do not fit a 667x375 screen): the bus keys stay per voice, the UI writes the family's voices together.

## 6. Storing the mix per piece
Pattern: bench/takes/myfugue.ts readMix/saveMix (KEY "tb-myfugue-mix-v1", record piece id to MixVoice[], LEVEL_MAX 1.5, LEVEL_STEP .25, try/catch around localStorage). New key: `wtg-listen-mix-v1`, record `{ [pieceId]: { lv: number[], fx?: {room:number[],echo:number[]} } }` (levels 0-1.5; mute = 0; solo is not stored). Reuse the myfugue clamp helpers; separate key so MY FUGUE is untouched.

## 7. Rule conflicts
- D1383 (4 Dec): the player's loudness gestures are free: supports the sliders (up to 150%).
- D508 / D858: balance guarding the polyphony. The sliders are the player's choice and only in LISTEN; the automatic balance (trims) stays in place underneath.
- D645: bass within 6 LU of loudest voice, measured and tested: unchanged because the test runs without a voiceMix. CLAUDE.md "bass stays audible": the owner allows an exception for LISTEN only (muting/soloing the bass).
- D1291/D1295/D1302: LISTEN is developer-view only (`full`), controls at least 44 px, no words drawn in play (use dots/icons; section names only in the LISTEN panel). D1293: gate at the very end: do not touch.
- No words/tags drawn: label sliders with the voice's ink colour (voice-inks), no text.

## 8. Build plan
New:
- src/touch/chip/voice-bus.ts (about 90 lines): voiceBus(chip, vox, dest), setVoiceMix(levels|null), send-return gains, clear.
- src/bench/listen-mix.ts (about 60): readListenMix/saveListenMix (the key above).
- src/bench/ListenMixer.tsx (about 150): frosted strip, sliders (drag vertical, bottom = mute, hold = solo), effects toggle; CSS about 40 lines in the existing stylesheet.
Changed:
- touch/chip/play-types.ts (+4: Voicing.vox, Play.vox); touch/chip/curves.ts voicing() (+3 pass vox); touch/chip.ts (about +25: busOfPlain wrap, voiceMix field, reset in start); touch/chip/chains.ts (+3 clear); patch-note.ts, sampled-note.ts, sing-note.ts, voice-note.ts (+2 each: pass vox to send/fxSend/echoSend); bench/BenchApp.tsx (about +30: mount strip in LISTEN, recorded-band check, apply mix at startListen/lsJump, null outside LISTEN).
Estimate: about 400 lines.

Tests (node:test, `test/*.test.ts`, source read through test/chip-src.ts and game-src.ts; add new files to test/full-tier.txt only if exhaustive):
- test/listen-mix.test.ts: clamp 0-1.5, key/format round trip, bad JSON returns empty.
- test/voice-bus.test.ts (offline audio context render): mute = silence for that voice including its send tail; 150% = 1.5 x peak; others unchanged; voiceMix null = bit-identical to today.
- source test: every connection to bandIn goes through busOf (grep via chip-src.ts), and voiceMix is nulled at non-LISTEN start.
- Keep test/d645-bass-phone.test.ts and d640-all-pieces green. Run `npx tsc --noEmit -p .`, `npm run test:full`, `npx vite build`, thumb-reach and selection-overlap at both phone sizes.
Machine check for the effects listening page per CLAUDE.md (note counts, each part alone, A differs from B, no masking).
