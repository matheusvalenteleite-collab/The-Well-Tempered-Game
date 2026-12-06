# Mixer for LISTEN: lessons from the old app (read-only study, 6 Dec)
Paths are under the dev checkout (src/...). Line numbers as of dev head.

## 1. The old mixer (src/ui/SoundDesk.tsx, 277 lines) and how it reached the audio
One "strip" per voice (SoundDesk.tsx:156-205), then drums, continuo, master:
- Name + instrument button (picks the strip to edit below): :173-176.
- PAN knob, -1..1, shows C / L40 / R25 (Knob.tsx, SVG, drag up/down, double-click resets): :177-178.
- VOLUME fader, vertical, dB scale with level meter beside it (Fader.tsx:26-78): linear gain 0..1.5, dB-squared travel; dB readout: :179-180.
- Numbered ACTIVATOR (on/off of the line; for cantus it is mute): :181-184, `active/activate` :137-155.
- SOLO "S": :185 -> `setMix(s, x, {solo})` (audio/sound.ts:97). Mute/solo rule `audibleGain` (sound.ts:102-107): any solo silences the unsoloed.
- Octave stepper per line (-3..+3): :119-125. Canon shift stepper: :111-117.
- Master strip: style select (D111), tuning button, master fader + meter: :247-262.
- Editor under the desk: SynthRack per voice (per-voice sound, reverb, etc.), DrumBox, ContinuoBox, MasterBox (master reverb mode + mix knob, delay modes/time/feedback/mix: MasterBox.tsx:10-44).
- Meters: requestAnimationFrame loop writes bar heights straight into the DOM (SoundDesk.tsx:89-105), fed by `engine.levels()` (audio/engine.ts:152-169: one AnalyserNode per strip, peak in dB).
- Fold to one line: :212-218.
Audio path: the UI holds a plain `SoundState` object (`mix[strip] = {volume, pan, mute, solo}`), calls `engine.setSoundState(state)` (engine.ts:140-148) -> `applyMix` (engine.ts:177-187): per strip a GainNode -> StereoPannerNode -> master (engine.ts:189-205), changed with `setTargetAtTime(..., 0.02)` so no clicks, live while playing. `setGates` (:171-175) is a second mute layer.

## 2. What worked, what would not fit a sideways phone
Worked: mute+solo with the "any solo silences the rest" rule; a 20 ms glide so switching never clicks; live meters (shows which line is sounding, no words needed); strip colour = the voice's ink; values kept as plain data; one level scale (0..1.5) with a double-click/centre reset.
Does not fit (932x430 / 667x375, two thumbs):
- Desk is 5-12 strips x (knob + tall fader + readout + 2 buttons + stepper); a fader needs ~120 px of height, the whole screen is 375-430 px and the music box needs it.
- Knobs are drag-up/down at 150 px per full turn and need precision; thumbs cover the knob. Mouse wheel, keyboard, double-click reset have no phone equivalent.
- Tiny dB ticks and readouts: words/numbers, unreadable at thumb distance, and "no words in play".
- Pan, octave, synth rack, tuning, style, delay: too many things; sound design belongs to the sound picker, not LISTEN.
- Fader hit zone ~10 px wide; D1295's rule for LISTEN is every control 44 px or more.

## 3. How LISTEN works today
- Lives in src/bench: BenchApp.tsx `startListen` (:1318-1334), `lsJump` (:1338, jump = fade 60 ms, rebuild game at tick), state `lstn` / `lsView`; transport UI src/bench/ListenTransport.tsx (ListenSides :80+ with voice-follow button/list, ListenMap scrubber :19+); pure helpers src/bench/listen.ts; design doc docs/design/LISTEN-MODE.md (design A).
- Audio: LISTEN is an ordinary ProtoGame run with `played=[ls.voice]`, `fail:false` (BenchApp.tsx:834); the "followed" voice is sounded by the band like the others (LISTEN-MODE.md:84). NO per-voice GainNode exists in the chip: all band notes enter one `bandIn` bus (touch/chip.ts:242-245); `chip.mine` is the player's bus (:247). Per-voice level is applied PER NOTE when the note is scheduled: step.ts:233 `bal = trims[voice] * entry gain * labGain[voice] * ...` and again on subject layers step.ts:404.
- The automatic balance: `trims` = bandTrimDb per piece/sound/voice (proto-game.ts:296, bass kept within BASS_GAP_DB = 6 dB of the loudest voice, touch/bass-phone.ts:24; piece levels sound/piece-levels.ts), plus the subject's entry lift (step.ts:233 entryGain). It sits BELOW any user factor, so a user factor multiplies on top of it.
- Existing hooks:
  - `g.labGain[voice]` and `g.mix[voice]`: a per-voice multiplier array, read at each note (step.ts:233, :404). MY FUGUE already sets it from `gains(readMix(...))` (BenchApp.tsx:839-843). Not set in LISTEN today.
  - `o.mute` (voice indices): notes of a muted voice not sounded (step.ts:195-196; practice.ts has `mute`, `solo`, `balance` fields :10-47, TOOLS panel).
  - MY FUGUE mixer data: src/bench/takes/myfugue.ts (MixVoice {level 0..1.5 step .25, mute, solo}; `gains()` :49-52; localStorage per piece, key "tb-myfugue-mix-v1"; clampLevel :46) and its UI in TakesPanel.tsx:170-240 (row per voice: M, S, - level +).
  - Recorded bands (RECORDED_SOUNDS, listen.ts:118; recordedUrl, BenchApp.tsx:863) are audio files: per-voice level/mute is NOT possible there (a file is one mix); only the live band can be mixed.
- Catch: labGain acts on notes at scheduling time (about one beat ahead), so a change is heard within ~a beat, not at once; notes already ringing stay. A real per-voice GainNode would be instant but does not exist.

## 4. Reuse map
As is: `Mix` data idea and `audibleGain`/`gains()` logic (myfugue.ts:48-52); `readMix/saveMix/clampLevel` (per piece, per device); `g.labGain` / `g.mix` / `o.mute` hooks; `inkOf(v,n)` voice colours (touch/voice-inks.ts); the 20 ms-glide principle; the meter idea (rAF to DOM).
Adapted: the M / S / level row of TakesPanel.tsx:216-236 (resize to 44 px, no numbers); Fader.tsx's dB<->position maths (`posOfGain/gainOfPos`, :17-19) for a thumb-sized horizontal fader (HFader.tsx is a ready horizontal slider, but 10 px track, mouse-oriented: drop wheel/keys/double-click); engine.levels() meter idea -> chip master analyser per voice (needs new taps); MasterBox reverb mode list if a room control is ever wanted (the game has its own rooms: touch/chip/rooms.ts, BandRoom).
New: the LISTEN panel itself and its place in ListenTransport's columns; live level change in LISTEN (reuse labGain mutation plus the game's rebuild on release if a quick effect is needed); the bass floor guard; per-voice live meter/ink pulse if wanted; a per-voice GainNode (only for design 3).
Not reusable: SoundDesk's props web (50 props tied to study-app state: Fux, versions, continuo, drums, tuning), SynthRack, Knob (drag-up/down, unsuitable on a phone), pan (the game pans by voicing(): no per-voice pan state; adding it means a new multiplier, touch/voicing).

## 5. Three designs for LISTEN (smallest first)
Rule common to all: the user's factor MULTIPLIES the automatic trims (never replaces them); the bass voice has a floor (suggest a user cut stops at -6 dB below its automatic level, never mute, never solo-away of the bass unless the owner decides otherwise; boosts are free). The bass floor is one clamp at `labGain[bass]`. Nothing is written on the music box: controls live in the ls-left / ls-right columns (outside the roll), as ink-coloured blobs, no text.
1. TAP A VOICE: the existing voice list in the left column (ListenTransport.tsx:109-116) gets a second gesture: tap a voice's coloured chip to mute/unmute it (chip dims), long-press for solo (others dim). Uses `o.mute` / labGain 0 with a ~1 beat delay; bass chip refuses mute (nudge in feedback only by a small shake of the chip, no words). Smallest build: about a day. Risk: mixes "follow this voice" (what the roll shows) with "hear this voice"; needs two clearly different taps; no gradual levels.
2. ONE FADER PER VOICE: a fold-out strip of 2-4 vertical (or horizontal at the foot) ink-coloured sliders, 44 px thick, beside the scrubber; drag sets 0..150 % (myfugue.ts scale, 100 % notch); M and S as the strip's end buttons; saved per piece (reuse readMix/saveMix). While music plays it unfolds over the map's area or the side column, translucent, and folds itself 3 s after the last touch (like the section name, D1295); the roll stays visible. Risk: the box is crowded at 667x375 (selection-overlap and thumb-reach tests needed); a thumb on a slider may cover the roll; ~1 beat latency of labGain feels laggy unless a per-voice node is added; the bass floor must show as a slider that stops, not as a word.
3. FULL DESK-LITE: design 2 plus a ROOM control (reverb amount via the existing band room/send, per voice or master) and a PAN dot (left-right, centre default), a master and a preset row (e.g. "bass up", "subject forward" as ink icons). Needs a per-voice GainNode + StereoPanner + send in the chip (a new bus layer between the voice and `bandIn`, chip.ts:242), so instant changes and meters. Biggest build (days) and the highest risk: it touches the sound engine (any sound change needs the owner's listening page, CLAUDE.md), pan interacts with each instrument's own voicing, recorded bands cannot take it, and it adds exactly the clutter section 2 warns against. Recommend only after 1 or 2 is tried.
Recommendation: build 1 first (tap/long-press), then add 2's sliders if the owner wants gradations; skip pan/room for LISTEN. Owner's call before any build; recorded-band sounds (Capella etc.) should show the mixer as unavailable (dimmed, no words) or switch to the live band.
