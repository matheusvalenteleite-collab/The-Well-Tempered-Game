# LISTEN mixer ("glass strip"): build brief

**Status (owner, 6 Dec): a rough draft only.** The owner is not yet satisfied with the mixer. This is the result of initial work, kept as the starting point for its own backlog project, not a build order.

Pre-build pack, 6 Dec 2026, second account (Tureck). Written against dev at WTC 3.88 (17ddaeb1). **No build until the primary account's coordinator approves and grants a builder slot.** Line numbers are dev's at 3.88: re-grep before editing.

Sources (read these for detail; this brief is the summary a builder works from):
- Audio: `docs/coordinator/reports/MIXER-AUDIO-SPEC.md`
- Layout and gestures: `docs/coordinator/reports/MIXER-LAYOUT-SPEC.md` (screenshots alongside: `listen-*.png`)
- Effects: `docs/coordinator/reports/MIXER-EFFECTS-CATALOGUE.md`
- Mock-up, on the real LISTEN screen: `docs/coordinator/mockups/glass-strip.html` (published: https://claude.ai/artifact/A6zwdKTgYvt3nU66wiBteL). Earlier rejected/explored: `listen-desk.html` (too heavy), `discreet-mixer.html` (four ideas; owner chose 3, the glass strip).

## What the owner chose
- A per-voice mixer in LISTEN only. The bass may be muted or soloed there (his exception to "the bass stays audible"; every other mode unchanged).
- The glass strip: a 44 px glass dot; tap opens a frosted, see-through strip, one vertical slider per voice in the voice's ink; bottom = silence (hollow knob); hold a knob 450 ms = that voice alone (released on lift, not stored); the strip melts away 2 s after the last lift.
- A second, optional effects layer, "something they do easily but can easily avoid": a flip dot beside the main dot, visible only while the strip is open. Echo must be among the effects.

## Phases
1. **Levels** (the strip, mute, solo, storage). Loudness only: the player's gestures are free (D1383), so no listening page is needed, but run the machine checks on a render.
2. **Effects face** (flip dot; near/far, room, pan, smooth echo). Changes sound: **needs a machine-checked A/B listening page and the owner's ear before it ships.** Build behind no switch: if not ready, it stays on the branch.

## Audio (Option B: a per-voice bus)
Why not per-note gain (`labGain` / `o.mute`): heard about a beat late (look-ahead), leaves tails, and `o.mute` also drops the voice from game logic.

1. `src/touch/chip/play-types.ts`: add `Voicing.vox?: number` and `Play.vox?: number` (+4).
2. `src/touch/chip/curves.ts` `voicing()` (:9): pass the voice index through (+3). Copy to `Play.vox` in `Chip.note` (chip.ts:471-500).
3. New `src/touch/chip/voice-bus.ts` (~90 lines): `voiceBus(chip, vox, dest)` returns a lazy GainNode keyed by dest then voice (pattern: `BandRoom.buckets`, room-make.ts:53-113); `setVoiceMix(levels|null)` with a 20 ms `setTargetAtTime`; send-return gains per voice for `send`, `fxSend`, `echoSend`; `clear()`.
4. `src/touch/chip.ts` `busOfPlain` (:361, called at :354/:357): wrap the destination in `voiceBus(vox, dest)` when `vox` is set and `voiceMix` is non-null (+~25). Field `voiceMix: number[] | null`, **set to null at every non-LISTEN game start** (this keeps the bass guard D645 and the automatic balance intact).
5. `src/touch/chip/chains.ts` `bandChain()` (:21-56): clear the voice buses next to `laneMine.clear()` (+3).
6. **Sends gotcha:** room/fx/echo sends tap the note before `busOf`, so a bus gain alone leaves a muted voice ringing in the reverb and echo. Pass `vox` to the send helpers in `patch-note.ts` (:420-427), `sampled-note.ts` (:432-453), `sing-note.ts` (:155-158), `voice-note.ts` (:196-198) (+2 each) so the sends go through the voice's send-return gain.
7. Do not use `Play.into` (bypasses lanes). Recorded players carry no voice and stay on the master. Drums get their own bus and fader (owner, 6 Dec: see the rulings at the end).
8. Solo: all other voice gains to 0, not stored; restore on lift.
9. Level range 0 to 1.5 (mute = 0). Overs at 1.5 are caught by the master squeeze/limit/tanh ceiling; check the ceiling on a 5-voice render with one voice at 1.5.

Effects on the same buses (phase 2), each one value 0..1 per voice:
| face | sound | nodes (per voice unless noted) |
|---|---|---|
| near/far | up = close, dry, bright, full; down = softer, duller, wetter | bus gain + one lowpass Biquad on the voice bus + room send gain, driven together |
| room | more space, longer ring | room send gain; one **shared** reverb (the existing convolver, or a short algorithmic one; no large impulse buffers: old iOS Safari crashed). Cap the tail |
| pan | left/right, centre default | StereoPannerNode on the voice bus (on top of the per-note voicing pan). Weak on a mono phone speaker |
| echo (smooth) | 30-120 ms, 1-2 soft repeats | per-voice `echoSend` gain into the existing shared echoBus (chip.ts:1653-1705) |

No per-voice convolvers (about 10 on a phone: too heavy). Never: octave doubling (adds notes), sustain, tremolo on classical instruments. Chorus and saturation are for synthesized sounds only, later.

## Recorded bands
Master-only (owner, 6 Dec): if `recordedUrl(f.id, soundId, bpm, null, phone, {})` (bench/game/recorded-band.ts:111) is non-null, the strip shows a single master slider. Check the url, not `g.recBand` (it loads late). POP CHOIR and DDSP STRINGS have per-singer stems (`stemUrls`, :124): per-singer sliders are a later option.

## Layout (screen px; full table in MIXER-LAYOUT-SPEC.md §5)
| | 932×430 | 667×375 |
|---|---|---|
| main dot `#ls-mix` (`ls-btn ls-mixdot`) | l834 t380, 44×44 (4 px left of ❚❚) | l569 t325 |
| flip dot `#ls-mix-fx` (`ls-btn ls-mixfx`), only while open | l786 t380 | l521 t325 (1 px clear of the box, 9 px from the map's end) |
| strip `#ls-mixer`: right / bottom edge | x926 / y374 | x661 / y319 |
| strip height (slider touch box) | 200 (48×176) | 176 (48×152) |
| strip width | 52n+16: 2 = 120, 3 = 172, 4 = 224, 5 = 276 | same |
| 6-9 voices: one row that scrolls sideways | 304 wide, 5 whole + a half | 252, 4 whole + a half |
| 10+ lines (`f.families`, BIG_CHORUS = 10) | one slider per family (≤5, 276); tap a knob opens that family's lines, a ringed dot at the left end goes back | same |

Style: padding 12/10, slider pitch 48 + 4 gap, knob 26 drawn with a 3 px ring, track 4 px, radius 24, `rgba(22,26,36,.32)` fill, 1 px `rgba(255,255,255,.16)` border, backdrop blur 12 px with `-webkit-backdrop-filter`. A thin tick marks 100%. Flip dot shows 1-4 rings for the effect in force; no words anywhere (names only as `aria-label`).

Behaviour to build in on purpose:
- The 2 s fade **pauses while any finger is down** and restarts on lift. Closed = `visibility:hidden; pointer-events:none` (also stops the blur costing GPU over the roll). Fade 0.35 s; off under `prefers-reduced-motion`.
- Mount the strip as a **sibling** of `.ls-col` (inside, its touches re-show the section name). z-index above the columns (20), **below the scrub badge**.
- `touch-action: pan-x` on the scrolling row, `none` on each slider; hold cancels if the finger moves 5 px; `-webkit-touch-callout:none; user-select:none` (iOS loupe on hold).
- Flip dot cycles: levels → near/far → room → pan → echo → levels.
- Only in LISTEN; PLAY FROM HERE hands off to a run without it.

## Storage
`src/bench/listen-mix.ts` (~60): key `wtg-listen-mix-v1`, `{ [pieceId]: { lv: number[], fx?: { near:number[], room:number[], pan:number[], echo:number[] } } }`, levels clamped 0-1.5; solo not stored; try/catch around localStorage. Pattern and clamp helpers: `bench/takes/myfugue.ts` readMix/saveMix (separate key, MY FUGUE untouched). Apply at `startListen` / `lsJump` in BenchApp.tsx; null outside LISTEN.

## Files, estimate
New: `touch/chip/voice-bus.ts`, `bench/listen-mix.ts`, `bench/ListenMixer.tsx` (~150) + ~40 lines CSS in bench.css. Changed: play-types, curves, chip.ts, chains.ts, the four note builders, BenchApp.tsx (~+30: mount in LISTEN, recorded check, apply mix). About 400 lines for phase 1, ~150 more for phase 2.

## Tests and tools
- `test/listen-mix.test.ts`: clamp, round trip, bad JSON gives empty.
- `test/voice-bus.test.ts` (offline render): mute = silence for that voice **including its send tails**; 1.5 = 1.5× peak; other voices unchanged; `voiceMix` null = bit-identical to today.
- Source test (via `test/chip-src.ts`): every connection to `bandIn` passes `busOf`; `voiceMix` is nulled at non-LISTEN start.
- Keep `d645-bass-phone` and `d640-all-pieces` green. `npx tsc --noEmit -p .`, `npm run test:full`, `npx vite build`.
- `tools/touch/thumb-reach.cjs` finds the two dots by `.ls-btn` with no edit. Add: open `#ls-mix`, measure each `.ls-slider` (≥44×44, hit at centre, on screen) and `#ls-mixer`; exempt them from the over-the-box test but assert the strip's rect misses `#ls-here, #ls-close, #ls-bar, #ls-tempo, #ls-map, #ls-play, #ls-mix, #ls-mix-fx`; after 2.6 s the strip has `pointer-events:none` and does not steal `#ls-tempo`. Add a 5-voice fugue and a MORE BACH tile to the LISTEN loop (:116; wtc2f09 has only 4 lines), and check the scrolling row shows 5 (932) / 4 (667) whole sliders and moves on a sideways drag.
- `tools/touch/selection-overlap.cjs`: no change needed.
- Phase 2 listening page, machine-checked before the owner hears it: each clip holds the part it tests (note counts); each tested voice rendered alone sounds as notes at the written pitches (no hiss, silence or wrong instrument); B differs from A where it claims; no voice masks the others (not loudness alone). Clips: each effect at off / middle / full on one inner voice of a 4-voice fugue, plus the bass at near/far "far".

## Existing bug to fix alongside (separate commit)
The unfolded LISTEN voice list (`#ls-voice-N`, ListenTransport.tsx:172-180) is 48 px per voice from y6 and does not scroll: it covers ⏮ ⏭ from 8 voices at 932 (7 at 667) and runs off screen from 9. Give it the same scrolling window.

## Owner's rulings (6 Dec, tap cards)
1. A beat-long, rhythmic echo counts as adding notes: build **only the smooth, short echo**.
2. Recorded bands: **one master slider** for now; per-singer sliders for POP CHOIR later.
3. **Drums get their own fader** on the strip (one more slider, last in the row, in the drum colour). Drums therefore need their own bus: route the drum players through a `voiceBus` keyed `DRUMS` (not the master). Solo treats drums as one more line: holding a voice silences the drums too; holding the drum knob leaves the drums alone. Pieces without drums show no drum slider. Width counts it as one more slider.
4. Near/far on the bass: **no clamp**.
