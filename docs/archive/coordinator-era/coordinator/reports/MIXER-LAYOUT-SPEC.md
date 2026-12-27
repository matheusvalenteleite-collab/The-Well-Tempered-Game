# Per-voice mixer in LISTEN: layout spec ("glass strip" + optional effects face)
Read-only study, 6 Dec 2026, dev head (WTC 3.88). Nothing in the repo was edited (to measure I ran `npm ci` and `npx vite build` inside the scratchpad copy; git status there is clean, node_modules and dist are ignored). Line numbers are the dev copy's.

Screenshots (I/1, 4 voices, LISTEN at the start; the "-voicelist" ones have the voice list unfolded):
- /tmp/claude-0/s/297527436416/scratchpad/reports/listen-932x430.png
- /tmp/claude-0/s/297527436416/scratchpad/reports/listen-667x375.png
- /tmp/claude-0/s/297527436416/scratchpad/reports/listen-932x430-voicelist.png, listen-667x375-voicelist.png

How to reach LISTEN: play.html?unlock=all, click the intro away, pick a tile (`#tile-wtc1f01`), then `#sel-listen` (Selection.tsx:311; PlayPop.tsx:178 `#pop-listen` is the other entry; the thumb-reach tool does exactly this, tools/touch/thumb-reach.cjs:117-125).

## 1. What is on the LISTEN screen now (screen px, measured, scale 1)
The screen is three bands: two thumb columns (`.ls-col`, width = (W - safe areas) x 0.22: CSS bench.css:1359, `--tb-bar` bench.css:24) and the music box between them (`.tg-box`), plus the full-width roll behind. Mounted at BenchApp.tsx:2135 (`<ListenSides>`; the map goes into the box's legend slot at BenchApp.tsx:1996 as `<ListenMap>`).

| control (id, source) | 932x430 (l,t,r,b = w x h) | 667x375 |
|---|---|---|
| left column `#ls-left` (ListenTransport.tsx:166; bench.css:1359-1360) | 0,0,205,430 | 0,0,147,375 |
| voice-follow button `#ls-voice` (:168) | 6,6,50,50 = 44x44 | same |
| voice list when unfolded `#ls-voice-N` (:172-180; bench.css:1380-1382) | 44x44 each, 4 px gap, from y54: 4 voices end at y194 | same (194) |
| previous / next section `#ls-prev`, `#ls-next` (:182-187) | 6,380,50,424 / 56,380,100,424 | 6,325,50,369 / 56,325,100,369 |
| right column `#ls-right` (:190) | 727,0,932,430 | 520,0,667,375 |
| PLAY FROM HERE `#ls-here` (:192) | 733,6,876,50 = 143x44 | 526,6,611,50 = 85x44 |
| quit `#ls-close` (:195) | 882,6,926,50 = 44x44 | 617,6,661,50 |
| BAR n / N `#ls-bar` (:200), words, 8 px | 733,56,926,67 | 526,56,661,67 |
| section name `#ls-name` (:203; fades 3 s) | 733,70,926,82 | 526,70,661,82 |
| tempo slider `#ls-tempo` (:220-262; bench.css:1389) | 733,92,926,136 = 193x44 | 526,92,661,136 = 135x44 |
| (pre-recorded bands: three-step `#ls-steps`, :265-276, same slot) | same slot | same |
| pause/play `#ls-play` (:208) | 882,380,926,424 = 44x44 | 617,325,661,369 |
| scrubber map `#ls-map` (:24-136; bench.css:1369-1370) | 213,382,719,426 = 506x44, in the box foot | 155,327,512,371 = 358x44 |
| music box `.tg-box` | 205,0,727,430 (title bar y0-26, notes below) | 147,0,520,375 |
| roll (`.tg-roll`, notes, no pointer events) | 0,26,932,430 | 0,26,667,375 |

Free space (rectangles nothing sits on, controls closed):
- Right column, below the tempo slider and above the foot row: **x733-926, y142-374 (193 x 232) at 932**; **x526-661, y142-319 (135 x 177) at 667** (foot row = pause button, y325-369).
- Left column, between voice button and the skip row: x6-199, y56-374 at 932 (x6-141, y56-319 at 667), but the voice list unfolds into it (see the bug below).
- Box middle: all of it but the title bar (y0-26) and the map (foot); that is the music, not free.
- Foot row of the right column: x527-876 free at 932 except it is under the map's right end; at 667 only x521-613 (92 px) between the map's end (512) and the pause button (617).

Existing bug found on the way (not the mixer's): the unfolded voice list is 48 px per voice from y6, so it runs into the skip buttons (y380 at 932, y325 at 667) from 8 voices (932) / 7 voices (667), and off the screen from 9 voices (bottom 50+48(n-1) = 434 for 9, 482 for 10); it does not scroll. The mixer's scrolling window (below) would suit it too.

## 2. Where the dot and strip go
Recommendation: everything on the RIGHT, stacked over the pause button (the right thumb already lives there), none of it on the left where the voice list unfolds.
- Glass dot: 44 x 44, immediately LEFT of the pause button in the foot row, 4 px gap (the same gap the voice list uses).
- Strip: right edge = the right column's inner edge (the quit button's right edge: x926 / x661), bottom edge 6 px above the foot row, growing LEFT and UP. At 932 it has the column's 193 px plus the box's right part; at 667 only 135 px (two sliders) before it enters the box. The strip is see-through, so entering the box's right edge costs notes you can still see through the blur; it never touches the map (the strip stays above the foot row) or the tempo slider (7 px clear).
- It fades 2 s after the last touch and is then `pointer-events:none` and `visibility:hidden` (this also stops the blur costing the phone's GPU every frame over the animated roll).

Strip width at 48 px per slider, 4 px between, 10 px side padding: **w = 52n + 16** (n whole sliders).

| voices | w | left edge at 932 (box right edge 727) | left edge at 667 (box right edge 520) | enters the box by |
|---|---|---|---|---|
| 2 | 120 | 806 | 541 | 0 / 0 |
| 3 | 172 | 754 | 489 | 0 / 31 |
| 4 | 224 | 702 | 437 | 25 / 83 |
| 5 | 276 | 650 | 385 | 77 / 135 |
| 9 | 484 flat; use the window below (304 at 932, 252 at 667) | 622 | 409 | 105 / 111 |
| 10+ (Mass) | families: at most 5 sliders = 276 | 650 | 385 | 77 / 135 |

What to do when it does not fit (my pick, in order):
1. 2-5 voices: one row, all sliders (the table). At 667 five sliders cover 36% of the box width, only while open; accept, because the glass is see-through and it fades.
2. 6-9 voices: ONE ROW THAT SCROLLS SIDEWAYS, showing 5 sliders at 932 and 4 at 667 plus half of the next one as the cue (peek = +28 px: widths 304 and 252). Slider order = score order, the followed voice scrolled into view and ringed. Touch: `touch-action: pan-x` on the strip, the slider handles vertical drags itself (the browser keeps horizontal movement for the scroll and sends pointercancel, so no JS direction guessing). Not two rows: with 176-200 px of height two rows leave about 60 px of travel, too short to set a level.
3. 10+ lines (`f.families` set, families.ts BIG_CHORUS = 10): FAMILY GROUPS. The first face has one slider per family (sung voices, woodwinds, strings, brass, continuo: at most 5, so 276 px), in the family's own ink (voice-inks.ts:19-31, families.ts FAMILY_HUES). Moving it scales all its lines; hold = solo the family. A plain TAP on a family's knob swaps the strip to that family's lines (scrolling window as in 2), and a 44 px dot at the strip's left end (the ring of the family just opened) goes back. No words. The 20-line choir never needs 20 sliders on screen.
Not recommended: shrinking sliders below 44 (D1295), a second strip, or sliding the whole box aside.

## 3. Gestures: what exists, what the mixer adds, which effects gesture
In LISTEN now:
- Scrubber: pointer down/move/up with pointer capture on `#ls-map`; the jump comes on release; a badge "BAR n / N · section" shows above the map while dragging (ListenTransport.tsx:103-133; badge bench.css:1374: `bottom: calc(100% + 4px)`, left 12-88% of the map).
- Tempo slider: horizontal drag with capture, applies on release (:240-251).
- Voice follow: tap to unfold, tap a voice to follow it (:168-178). Skip and pause: plain taps.
- A pointer-down anywhere in either column re-shows the section name for 3 s (`onPointerDown={p.touched}`, :166, :190; BenchApp.tsx:1312-1316).
- Roll and box: nothing. The game's thumb events return early while LISTEN is on (BenchApp.tsx:1766, `lstn.current ? undefined`); the roll has `pointer-events:none` (bench.css:50). So no tap, drag or hold exists in the middle and none can be stolen from the notes.
- Two thumbs at once are fine: each control captures its own pointer.

The mixer adds (all inside its own element, so none clash): dot tap = open (and keep open); slider vertical drag = level; drag to the bottom = mute (hollow knob); hold still 450 ms = solo (cancel the hold if the finger moves 5 px, as the mock-up does); sideways drag on the strip = scroll (only when it scrolls).
Three things to build in on purpose:
a. The 2 s fade timer must PAUSE while any finger is down on the strip and restart on lift (the mock-up restarts it on move only, so a still hold of a solo would fade under the finger).
b. Mount the strip as a sibling of `.ls-col`, not inside it, or its touches re-show the section name for 3 s (harmless but visible). Give it z-index above 20 (the columns) and below the scrub badge (the badge, at the far right of the map at 932, reaches x about 580-735 and y354-378 and would sit under the strip's lower left corner if both are used by two thumbs).
c. `-webkit-touch-callout:none; user-select:none` on the sliders, or an iOS hold for solo pops the text-selection loupe.

Effects layer gesture, three proposals:
- Swipe up on a slider: REJECT. That is the slider's own gesture (a vertical drag is volume).
- Double-tap the knob: REJECT. Hidden, delayed by the double-tap wait, collides with hold = solo, and with "tap = open the family" in big choruses.
- A small second dot ("flip") beside the main dot: **CHOOSE**. It is a plain 44 px tap target, appears only while the strip is open (so it is easy to avoid and costs nothing when ignored), nothing else uses a tap there, and the tools can test it like any control. Tapping it turns the strip over: the SAME sliders now set the selected effect per voice (so it opens per voice, one slider each, in the voice's ink); each further tap on the flip dot steps to the next effect (room, then place/pan, then tone; the catalogue is reports/MIXER-EFFECTS-CATALOGUE.md), shown as 1, 2 or 3 small rings on the dot, no words. A last step turns back to levels. No extra height or width. If the owner later wants several effects per voice at once, the alternative is a per-voice flyout (tap the voice's ringed head), which costs 44 px more strip height (does not fit at 667) or a side panel; I do not recommend it for phase 1.
Flip dot position: 4 px left of the main dot, so x786-830 at 932 and x521-565 at 667. At 667 that is 1 px outside the box (box right edge 520) and 9 px from the map's end (512): it clears, but with no margin. If the box ever widens, move the pair to a column above the pause button and drop the strip's height by 48 at 667 (too tight), so keep the order dot-left-of-pause.

## 4. Rules and how the tools test a new control
- No words drawn over music: the dot, the flip dot, knobs, rings and the hollow mute mark carry no text; names only as `aria-label`s. The existing controls' words (BAR n, section name, PLAY FROM HERE) live in the columns, never on the roll (ListenTransport.tsx:1-3); the strip lies over the roll's edge, so it holds none.
- 44 px (D1295; stated at ListenTransport.tsx:3): dots 44x44; each slider's touch box is the full 48 x (strip height - 24); the 26 px knob is only the picture. The 44-minimum rule counts the touch box, not the glyph.
- No strobe: fade is a 0.35 s opacity transition, `prefers-reduced-motion` turns it off (mock-up line 43). Backdrop blur 16 px in the mock-up; on a phone use 10-12 px and `-webkit-backdrop-filter`.
- Loudness: the player's gestures are free (D1383); the mixer sets listening levels, never tied to the score. One thing to tell the owner: "the bass stays audible" is a rule about the game's automatic balance; a mute of the bass by his own finger is his choice, and hold = solo already silences the rest. Do not clamp it.
- Nothing hidden behind a switch: the dot is on the LISTEN screen itself, in LISTEN only, never in a run (PLAY FROM HERE hands off to a run without it).

thumb-reach (tools/touch/thumb-reach.cjs:108-159, the LISTEN loop, both sizes, I/1 and wtc2f09):
- It finds controls with `document.querySelectorAll('.ls-btn, .ls-map, .ls-tempo')` (:129) and for each requires width and height >= 44, `elementFromPoint` at the centre to be the control, inside the screen, and (except the map) not over the box (`c.r > box.l && c.l < box.r` fails, :139).
- So: give the main dot and the flip dot `class="ls-btn ls-mixdot"` / `"ls-btn ls-mixfx"` with ids `ls-mix` and `ls-mix-fx`, and the tool tests them with NO edit (this is why the flip dot must stay clear of the box at 667).
- The strip needs three additions to the tool, because it is meant to overlap the box and is closed at first: (1) after the existing loop, click `#ls-mix`, wait 400 ms, then run the same measurement over `.ls-slider` (ids `ls-slider-0`...; each at least 44 x 44, hit at its centre, inside the screen) and over the strip `#ls-mixer`; (2) exempt `.ls-slider` and `.ls-mixer` from the "over the box" test but add: the strip's rect intersects none of `#ls-here, #ls-close, #ls-bar, #ls-tempo, #ls-map, #ls-play, #ls-mix, #ls-mix-fx`; (3) after 2.6 s the strip is gone: `getComputedStyle(#ls-mixer).pointerEvents === 'none'`, as the existing check does for the section name (:153), and the closed strip must not steal the hit on `#ls-tempo` (its centre is the control: the loop already does that when the strip is closed).
- Add a >5-voice piece to the LISTEN loop (:116 lists `['wtc1f01','wtc2f09']`; wtc2f09 has 4 lines despite the comment "Mass-sized worst case"): a 5-line fugue for the widest un-scrolled strip, and a MORE BACH tile (needs `?unlock=all`, already used) for the scrolling window and the family face. Also assert the scrolling window shows 4 (667) / 5 (932) whole sliders and that a sideways drag moves it.
selection-overlap.cjs (D1303) needs NO change: it checks the piece cards' right column on the selection screen (`#sel-right`, `.sel-*`; selection-overlap.cjs:1-12), not LISTEN. If the mixer ever gets an entry on a card, it would be tested by the same selector automatically.

## 5. Recommended geometry (screen px; l = left, t = top)
Common: strip padding 12 top/bottom, 10 sides; slider pitch 48 wide, 4 px gap; knob 26 px drawn, 3 px ring; track 4 px, inset 13 px from the slider's ends; corner radius 24; fill rgba(22,26,36,.32) + 1px rgba(255,255,255,.16) border + backdrop blur 12 px. (The mock-up is docs/coordinator/mockups/discreet-mixer.html lines 27-33, 114-124.)

| element | 932 x 430 | 667 x 375 |
|---|---|---|
| main dot `#ls-mix` | 44x44 at l834, t380 (x834-878, y380-424) | 44x44 at l569, t325 (x569-613, y325-369) |
| flip dot `#ls-mix-fx` (visible only while open) | 44x44 at l786, t380 | 44x44 at l521, t325 |
| strip right edge | x926 (the quit button's right edge) | x661 |
| strip bottom edge | y374 (6 px above the foot row) | y319 |
| strip height | 200 (top y174); slider box 176 tall, travel 150 | 176 (top y143); slider box 152 tall, travel 126 |
| strip left edge, n = 2 / 3 / 4 / 5 | 806 / 754 / 702 / 650 | 541 / 489 / 437 / 385 |
| scrolling window (6-9 voices) | 304 wide, 5 whole sliders + half; left edge 622 | 252 wide, 4 whole + half; left edge 409 |
| family face (10+ lines) | 276 (5 sliders), left 650 | 276, left 385 |
| distance to the tempo slider above | 38 (y136 to y174) | 7 (y136 to y143) |
| distance to the map / pause button | map ends x719 (strip starts y174-374 above the foot row); pause button below | map ends x512; pause button below |
| slider touch box | 48 x 176 | 48 x 152 |

Check list for the build: dots 44 x 44 hit at their centres; the strip's rect is clear of every other control (the table above); closed strip `pointer-events:none`; fade 2 s after the last lift, paused while a finger is down; the scrub badge z-index above the strip.
