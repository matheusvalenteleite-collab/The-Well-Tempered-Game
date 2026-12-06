# Play-screen geometry (for the avatar mock-up overlay)

Source-read only (no live run: `npx vite build` fails here, node_modules incomplete). Verify numbers live with the probe at the end.
"The play screen" = the MusicBox (`src/touch/MusicBox.tsx`) in "bars" layout (`tb-bars`, BenchApp.tsx:1065), with PlayArea (`src/touch/PlayArea.tsx`) below/over it for the thumbs.

## 1. Direction and hit line
- Notes travel RIGHT TO LEFT (MusicBox.tsx header comment L3: "time running right to left past a fixed playhead"); notes appear at the right, are struck at the line, leave to the left.
- The yellow line: `g.fillStyle = tok("--tg-playhead"); g.fillRect(playX, 0, 1, h);` MusicBox.tsx:790-791 (in `paintClassic`; colour `--tg-playhead: #fff3a6`, touch.css:25). A gold line also drawn by other paint code; this is THE playhead.
- Constants: `const PX = 2` (canvas px = 2 CSS px, L36), `BARS_SHOWN = 3` (L38), `PLAYHEAD = 0.25` (L39; box-zoom.ts:59 `BOX_PLAYHEAD`).
- Formula (L373-379, canvas px; CSS = x PX):
```ts
const vis = (fr.bars ?? BARS_SHOWN) * fr.barTicks;
const cl = fr.clear.l / PX, cr = fr.clear.r / PX;   // the roll runs UNDER the two side bars
const wi = w - cl - cr;
const span = (vis * w) / wi;
const t0 = fr.now - PLAYHEAD * vis - (cl / wi) * vis;
const xOf = (tick) => Math.round(((tick - t0) / span) * w);
const playX = xOf(fr.now);                          // = cl + 0.25 * wi
```
- So the line sits at 25% of the box BETWEEN the side bars (box = roll minus bars). Bars are `--tb-bar: 0.22` of the area each (bench.css:24,26,50): box = middle 56% of the screen; the canvas (roll) is wider than the box (margin -0.22/0.56 each side). With 0.22 bars, at 932 wide: box left ~205, box width ~522, **line x ~ 205 + 0.25*522 = ~336 CSS px (~36% of 932)**, ignoring safe-area insets (`--tg-sal/--tg-sar`). Bars shown `fr.bars` is 1.5-4 (box-zoom chooseBars), so notes/px scale varies per piece, but the line does not move.
- Line height: full canvas height (y 0..h). Roll height = the box area (HUD header above, legend footer overlaid at bottom, ~16-46 px).
- Best live source of the exact x: `__wtgGame.rows.xOf(__wtgGame.viewNow)` (play-area coordinates, BenchApp.tsx:1221: `r.left - a.left + ((tick-(now-0.25*span))/span)*r.width`, `r = rollRect()` = roll clipped to the box, MusicBox.tsx:286). Or compute from `rollRect()`: x = r.left + 0.25*r.width (viewport coords).

## 2. Pitch -> y, lanes, colours
- ONE SHARED pitch axis for all voices (no lanes per voice in the box): y is a function of the note's staff STEP (`LaneNote.step`, 7 per octave, letter+octave; LaneNote in touch/lanes.ts:13-18; also `OtherNote.step`, voice-mode.ts:72). Note blocks of all voices overlap on one ladder.
- Ladder (box-zoom.ts:342-362, used by MusicBox L393 and BenchApp `boxRows`):
```ts
function ladderRows(h, lo, hi) {            // h = ladderHeight(cssH, floor) = round(floor(cssH/2) * (1-floor)) in canvas px
  const rows = hi - lo + 3;                 // a step of room either side
  const r = Math.max(2, Math.floor(h / rows));
  const top = Math.floor((h - r * rows) / 2);
  return { a: top + (hi + 1) * r, rowH: r };
}
// canvas: yOf(step) = Math.round(a - step * rowH)  (MusicBox:~396 `lin`); block height bh = max(2, round(rowH))
// CSS touch rows (touchRows, box-zoom.ts:359): yOf(step) = (a - step*rowH + rowH/2) * 2   (centre of the row), rowH CSS = rowH*2
```
  Public helper: `ladderGeometry(lo, hi, cssH, floor, from, mix)` (MusicBox.tsx:78) returns `{yOf, rowH}` in CSS px relative to the roll. Chromatic notes are lifted ~1/3 row (`altOf(step, midi)*shift`, D332).
- Range `lo..hi` (steps): `stepRange(f)` (voice-mode.ts:121) = min/max `n[3]` over EVERY note of the whole piece (`f.voices[v][i] = [on, dur, midi, step, ...]`). The box then zooms (box-zoom.ts: min 60% of range, >=10 steps, eased 1.3 s) so the LIVE range is `frame.lo/hi` (BenchApp.tsx:1005, from `zoomer.view(ms)`); do not assume the piece range. The ladder fills the roll height.
- Voice colours: `inkOf(voice, count)` (voice-inks.ts:30); voice 0 = top. Fixed tables: 2: `#5cb2ff #5fe08a`; 3: `#5cb2ff #ff8c4a #5fe08a`; 4: `#5cb2ff #ff8c4a #c78bff #5fe08a`; 5: `#5cb2ff #7fe3e0 #ff8c4a #c78bff #5fe08a`; 6-8: first of the 9-table then ivory `#ecead9` for the lowest; 9: `#5cb2ff #ff8c4a #c78bff #5fe08a #ff6f91 #7fe3e0 #b8e04a #d9a066 #ecead9`; 10+ by family (`showFamilies`). Exported from MusicBox.tsx as `inkOf` (BenchApp.tsx:40). The player's own voice is drawn in its ink plus gold/"YOU" label.

## 3. Reaching live state (play.html)
- Global: `window.__wtgGame` = the `ProtoGame` (BenchApp.tsx:852), set only if `APP.dev` (`?dev=1`) OR (`APP.lite` and `unlocked()`): play.html is lite, so `?unlock=all` (as canon-stills uses) + `localStorage['tb-unlock-all']='1'` exposes it. Also always set: `globalThis.__bench = g` (BenchApp.tsx:893, the same game, no condition) and `__kimiko` (with-Kimiko only). Prefer `__bench`.
- On the game `g` (proto-game.ts): `g.f` (TouchFugue: `f.voices[v]` = notes `[on, dur, midi, step, ...]`, `f.barTicks`, `f.voiceNames`, `f.key`, `f.id`); `g.tracks[k].notes` (LaneNote[] of the PLAYED voice(s), state pending/hit/miss), `g.tracks[k].voice`; `g.others` (OtherNote[] of the rest, each with `.voice`, `.on/.dur/.midi/.step`); `g.voice`; `g.now` and `g.viewNow` (ticks; viewNow is the drawn playhead time, delay-compensated); `g.tps` / `g.tpsNow` (ticks per second); `g.bpm`; `g.rows` (the live pitch->y: `{yOf(step), stepAt(y), rowH, lift?, xOf(tick)}`, in play-area (.tg-play) coordinates, set each frame BenchApp.tsx:1065, may be null); `g.tickAt(audioCtxTime)` (proto-game.ts:655). Audio time itself: the AudioContext `ch.ctx` is not on a global except `__kimiko.ctx` (Kimiko mode); the tick is what you need: `g.viewNow`.
- Voice colours: call `inkOf` from page code is not possible (module-scoped); copy the table above, or read the legend DOM (`VoiceLegend` swatches).
- Reaching a bar in Playwright (tools/touch/canon-stills.cjs): addInitScript patches the audio clock:
```js
await ctx.addInitScript(() => {
  localStorage.setItem('tb-unlock-all','1');
  window.__skip = 0;
  const d = Object.getOwnPropertyDescriptor(BaseAudioContext.prototype,'currentTime');
  Object.defineProperty(BaseAudioContext.prototype,'currentTime',{ get(){ return d.get.call(this) + window.__skip; } });
});
// context: viewport 932x430, isMobile:true, hasTouch:true, deviceScaleFactor:2; launch args ['--autoplay-policy=no-user-gesture-required']
await p.goto('http://localhost:5310/play.html?unlock=all');
for (let i=0;i<10 && await p.$('#intro');i++){ await p.mouse.click(W/2,H/2); await p.waitForTimeout(1200); }   // intro screens
const x = await p.$('#install-hint-x'); if (x) await x.click().catch(()=>{});
await p.click('#tab-book-'+tab);                       // GOLD | INV | I | II | MORE ...
const pick = (await p.$('#tile-'+id)) ? '#tile-'+id : '#card-'+id;   // e.g. bwv988-03, bwv773, wtc1f02, bwv1079-3b
await p.$eval(pick, el => { el.scrollIntoView({block:'center'}); el.click(); });
await p.evaluate(() => { window.__t0 = performance.now(); });
await p.click((await p.$('#sel-play')) ? '#sel-play' : '#play');   // selection card's PLAY, else the pop's #play
await p.waitForTimeout(2500);
// target = (bar-1) * quartersPerBar * 60 / bpm + LEAD_S(4.5)
await p.evaluate(tg => { window.__skip = tg - (performance.now()-window.__t0)/1000 - 0.25; }, target);
await p.waitForTimeout(250);
```
  Tempo per piece comes from tempi.ts `tempoOf`; the stills table lists (file, id, tab, bar, bpm, quarters-per-bar). Not-a-clock alternative: read `__bench.viewNow` and poll.
- Live probe to confirm numbers (run after the skip):
```js
await p.evaluate(() => { const g = window.__bench, r = document.querySelector('.tg-roll').getBoundingClientRect(),
  pa = document.querySelector('.tg-play').getBoundingClientRect();
  return { playX: g.rows.xOf(g.viewNow) + pa.left, roll: r, lo: g.rows.yOf(0), rowH: g.rows.rowH, now: g.viewNow, tps: g.tpsNow }; });
```

## 4. Canvases and overlay safety
- Two canvases: (a) the roll canvas inside `<div class="tg-roll">` in `<section class="tg-box">` (MusicBox.tsx:329-333), pixelated, `PX=2` (canvas is half-res, css-sized w*2); this is where notes and the yellow line are. In the "tb-bars" wide mode the roll is wider than the box (bench.css:50: negative margins, `pointer-events: none`) and runs UNDER the translucent side bars (the bars are the thumb zones, painted over it). (b) `<canvas class="tg-targets">` in `.tg-play` (PlayArea.tsx:118; `position:absolute; inset:0; pointer-events:none; z-index:1`, touch.css:377), dpr<=2, repainted every frame with `clearRect`: draws the keys/targets.
- `.tg-roll { overflow:hidden; position:relative }` (touch.css:97, 201), plus `.tg-roll::after` vignette/inset shadow (bench.css:204, pointer-events none). A child absolutely positioned INSIDE `.tg-roll` is clipped to the roll and sits under the vignette. The roll's own children (`.tb-bach` z-index 6, `.tg-card`) restore pointer-events.
- Legend footer overlays the roll's bottom (`.tg-legend` absolute z-index 3, 16-46 px; bench.css:1248), side legends/gloss z-index 6 fixed (bench.css:843,853), stops z-index 12 (1025), `.tb-lite-top` z-index 20.
- Safe overlay: a `position:fixed; inset:0; pointer-events:none; z-index:8` canvas (append to `document.body` or `#root`) is not clipped by anything and does not intercept touches; keep z-index under 12 if it must stay below the registration stops, and use CSS px = viewport px (position by `rollRect()`-style getBoundingClientRect of `.tg-roll`/`.tg-box`). Avoid putting it inside `.tg-roll` (clipped, below vignette) or `.tg-play` (its pointer handlers; `.tg-targets` already pointer-events:none). Do not call `getContext` on the existing canvases (they are repainted/resized every frame).
