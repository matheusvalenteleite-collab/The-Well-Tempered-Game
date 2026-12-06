# Atlas LISTEN: one track panel, and the game's own play view (design review, 6 Dec)

Owner's asks (6 Dec): (1) mixer and instrument choice in one panel, Ableton style; (2) more drums control: any sound can take any drums, or none; (3) Atlas LISTEN's picture must be the game's play screen itself, drawn by the game's own code, so he can work on the game by watching Atlas; (4) "many instruments have no drum sounds right now in Atlas LISTEN".

**Prototype (static, clickable):** https://claude.ai/artifact/6CYr81dnvZ15fGwfpjFEzW. Two layouts:
- **A, mixer strips**: Ableton's Session mixer. Vertical strips under the game view.
- **B, track rows (pick)**: Ableton's track headers. One row per voice: colour tab, name, instrument picker, a level bar you drag sideways (with the meter inside it), pan, M and S. The DRUMS row is the same, and its picker holds the kits. On a laptop the rows sit to the right of the game view (300px), so the game view keeps its full height. On a narrow window they drop under it as a compact block.
- **Why B:** instrument names read in full, and it costs 300px of width instead of 190px of height. The game view is wide (932:430), so on a laptop the spare room is at the side, not below.

## What exists now
- `main.tsx` has two separate panels: the per-voice instrument buttons (`al-mixer`, `fitFor` ranges, `engine.setMix`) and LEVELS (`levels.tsx` over `src/touch/chip/mixer.ts`: level, pan, mute, solo, meter per voice plus a `DRUMS` strip, id -1).
- The picture is `ListenMap` (`src/bench/ListenTransport.tsx`), an outline. It is not the game's play view.
- `main.tsx:45` calls `applyLiteDrums(false)`, so the drum library's backing is off in Atlas.

## Drums: how hard is an independent choice? Easy (about half a day)
All the hooks already exist:
- `setBacking(on)` (`src/touch/sound.ts`) turns the drum-library drummer on. `setDrumStyle(pieceId, style)` / `forgetDrumStyle` (`src/touch/drum-library.ts`) picks the style for this visit only, with nothing stored. `chip/drums.ts:348` then plays `drumStyleFor(piece)` under **any** sound and stands in for the band's own drummer ("never two drummers"). Style `none` (NO DRUMS) is silence.
- The menu is `drumMenuFor(piece, sound)`: HOME first, then the sound's family, then every style, with `home` and `fits` flags. It is the same list the game's DRUMS grid uses (D453, `Selection.tsx DrumGrid`). Reuse it as the DRUMS row's STYLES tab.
- **Band kits.** Seven presets carry their own groove (`presets.ts`: jazzQuartet brushJazz, salsa salsaBand, chorinho choroBand, abbeyRoad abbeyRock, beatles beatlesRock, krautrock motorik, bossaNova bossaNova). Each already has a library twin (BRUSHES, SALSA, CHORO, ABBEY ROAD, BEAT GROUP, MOTORIK, BOSSA). Choosing a band's drummer under another sound is therefore just `setDrumStyle` with that twin; no new audio code. If an exact match turns out to be needed (a twin isn't the band's own fills), add a "band:<preset>" pseudo-style later.
- **Three small catches:**
  1. A recorded take (`recordedUrl` in `engine.prepare`/`build`) bakes in the sound's own drums. Skip the recording whenever the drum choice is not the default, as is already done when the mixer or voice mix is active.
  2. `export.ts renderPiece` must carry the drum choice (backing on/off and style) into the offline render.
  3. `setDrumStyle` is per piece and in memory only. Never call `chooseDrumPreset`/`setLiteDrums`, which write to localStorage, or Atlas would change the game's stored choice. Atlas and the game share an origin.

## Default per sound, and the "no drums" report
- **What the game does by default.** DRUMS is off unless the player turned it on (`LiteDrums.tsx liteDrums()`, key `tb-lite-drums`, off by default). With it off, only the seven bands above drum, each with its own groove. CLASSIC CHIP's `drums: "chipMarch"` plays only when `drumsOn`, and the lite page forces that off (`applyLiteDrums` → `setDrums(false)`). With DRUMS on, every sound drums: HOME = `homeFor(piece, sound)`, or the piece's stored choice `chosenStyle(piece)`.
- **What Atlas does now.** It forces backing off (`applyLiteDrums(false)`), so only the seven bands drum. The groove call (`game/step.ts:182`, `allBand`) runs whether a recording plays or not, so those seven are not silenced.
- **Bug check.** Reading the code, I found no sound that drums in the game's default and is silent in Atlas. The gap the owner hears is the game with his DRUMS switch ON. There every sound drums (HOME or his pick), but Atlas forces it off. That is a mismatch with *his* game rather than with the default, and it explains "many instruments have no drums". Not verified by ear, because sessions can't hear. A render check should confirm it: note onsets on the drum strip for each of the seven bands in Atlas. CLASSIC CHIP is the same in both (silent unless DRUMS is on).
- **Proposed Atlas default.** Mirror the game exactly. Read `liteDrums()` and `chosenStyle(piece)` read-only. If the switch is off, the DRUMS row shows "OFF (as the game)" and the seven bands keep their own drummer. If it is on, the row shows HOME or his stored pick. Any change made in Atlas is per visit only. The row's menu = OFF + every library style (STYLES tab, HOME/FITS marked) + BAND KITS tab (the seven, listed by band name).

## The game's own play view in Atlas: how, what blocks it, effort
- **How the game draws LISTEN.** `BenchApp.tsx` (about lines 930-1016) builds a `Frame` every animation frame from its ProtoGame (`g.viewNow`, `g.notes/others`, the zoom `BoxZoom`, marks, entries, pops, bursts, `listen: true`). `<MusicBox frame hud legend>` (`src/touch/MusicBox.tsx`) paints it: the roll, `paintStage` (stage-bg.ts and `src/touch/stage/` worlds), the fx. MusicBox paints at its container's size, so it can live in any box.
- **Atlas is already close.** `engine.ts` runs the same listen ProtoGame (`allBand`) and steps it in its own frame loop (`engine.ts:352`). The missing piece is only the Frame-building and the MusicBox mount.
- **Plan:**
  1. Lift BenchApp's listen Frame-building into a pure function `listenFrame(g, f, ls, zoomer, marks, opts)` in `src/bench/game/listen-frame.ts`. BenchApp calls it unchanged, so there is a single source and the strict link is guaranteed.
  2. Atlas's engine calls the same function each frame into a `frame` ref and mounts `<MusicBox>` with the game's HUD (title, key) and legend.
  3. Import the game's CSS (`touch.css`, `bench.css`, already imported) and size the box at the game's 932:430 aspect.
  4. Keep `ListenMap`/the seek bar under it for scrubbing.
- **What blocks it:**
  - (a) The Frame-building is inline in a 2000-line component, closing over `marks`/`boxPlan`/`boxFloor`/stage flags. Extracting it touches BenchApp, so it needs the full test tier and the 932×430 and 667×375 hit-tests.
  - (b) Pixel size. MusicBox draws at `PX = 2` CSS px per canvas pixel. On a laptop box twice the phone's size, the blocks get finer than on the phone. To look *exactly* like the game, add an optional scale (`PX` 3 or 4 when the box is over about 1.5× the phone height). That is a one-parameter change in MusicBox, and the game's default stays 2.
  - (c) `rollFoot` measures `.tg-legend`/`.tb-stops-side` in the DOM. Atlas must render the same legend element, or pass `floor`.
  - (d) The side panels (SOFT/STRONG, stats, the pause key) are BenchApp's play chrome, not MusicBox. Show the roll only (my recommendation, since LISTEN has no player), or lift those too (more work).
  - (e) Module-global state (stage worlds, fx state) assumes one box per page. That's fine, because Atlas has one.
- **Effort:** about 1 to 1.5 days for one builder, including the BenchApp extraction with tests, plus about half a day for the track panel and the drums row. A Sonnet builder can do the extraction. The visual result needs one screenshot check at laptop and at half-screen widths, because this is a new visual.

## Build plan (after the owner picks)
1. `listen-frame.ts` extraction plus BenchApp on it (no behaviour change; full tier; hit-tests).
2. Atlas: MusicBox mount at 932:430, with an optional PX scale; ListenMap stays as the seek strip.
3. `tracks.tsx` replaces `al-mixer` plus `levels.tsx`. It has rows (layout B), the instrument picker per row (existing `fitFor`/`flip`), and level/pan/M/S (existing mixer.ts). The DRUMS row has a picker (STYLES = `drumMenuFor`, BAND KITS, OFF), set through `setBacking` plus `setDrumStyle`, never stored.
4. Engine: skip recorded takes when the drum choice differs from the default; carry the drum choice into `renderPiece`.
5. Tests: a drums-row test in the style of d453; an Atlas default that equals the game for each sound (with the switch off and on); a render check that each of the seven bands has drum onsets in Atlas.
6. Rebuild Atlas LISTEN (`npm run atlas:listen && npm run atlas`) and republish.
