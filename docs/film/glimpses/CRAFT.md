# CRAFT: making game clips (living how-to)

Scripts: `tools/film/glimpse/` (capture.cjs, build.cjs, page.html). Needs `npx vite build` then `npx vite preview --port 5310`, Playwright Chromium, ffmpeg.

## Recipe that works (round 1, 5 Dec)
1. **Film mode = LISTEN mode** (D1295, developer view). Enabled by `localStorage tb-unlock-all=1` in the headless browser only. The game plays itself, draws the music box, section name, BAR n / N, scrub strip.
2. **Capture**: `node tools/film/glimpse/capture.cjs <outdir> <tileId> <seconds>` (e.g. `wtc1f12`). Context must have `hasTouch:true` (the title click does nothing without touch), viewport 932x430, chromium arg `--autoplay-policy=no-user-gesture-required`.
3. **Picture**: CDP `Page.startScreencast` (jpeg q90), frames saved with epoch timestamps (~57 fps raw). `Element.prototype.requestFullscreen` and `screen.orientation.lock` are stubbed in an init script; without that stub the game asks for fullscreen and the frames come out 573x430 or 800x600 (squashed or wrong layout).
4. **Sound**: init script replaces the `BaseAudioContext.destination` getter with a GainNode feeding the real destination and a MediaStreamAudioDestinationNode; MediaRecorder (opus webm) records it. Real game audio, no stand-in. Recording starts at `__rec()`; frames from that instant on are aligned (screencast timestamps are epoch seconds).
5. **Build**: `node tools/film/glimpse/build.cjs <dir> <startSec> <durSec> <gainDb> <out.mp4>`: concat frames with their true durations, fps=30, fade in 0.5 s, fade out 1.5 s on picture and sound, +6 dB gain (raw capture peaks near -10 dB), libx264 crf 24, yuv420p, aac 128k, faststart. 26 s is ~2.3 MB.
6. **Gain**: pick it from the raw peak (volumedetect on audio.webm): gain = -3.5 - peak; a fixed +6 dB clipped Goldberg 13.
6. **Checks**: ffprobe size 932x430; volumedetect overall (mean about -20 dB, peak below -3 dB, never 0); per-second mean volume, no second below about -45 dB except the faded edges; extract a frame mid-clip and look at it (the game must fill the frame, bars counter moving).
7. **Publish**: page.html with a JS array of glimpses; mp4s uploaded as assets of the artifact (`Artifact` publish with `url`, `file_path`, `asset:true`); republish page with the `/_blob/<id>` urls. URL in `URL.txt`.

## Failed
- Playwright `recordVideo`: the game lands in the top-left (about 572x307 of 932x430), grey elsewhere. Unusable.
- Screencast with maxWidth/maxHeight, or with `Emulation.setDeviceMetricsOverride`: wrong frame sizes. Fixed by the fullscreen stub above (cause: the game's fullscreen request resizes the viewport).
- No-touch context: right frame size but the title click never advances.

## Choosing excerpts
Choose for sound first (a full phrase, cadence at the end), then look (several coloured voices on screen, a named section). Bar to seconds: bar length = beats x 60 / tempo; the capture logs "BAR n / N" every 0.2 s in `bars.json`, so cut on bar lines.

## Open improvements (one per round)
Start the clip later than the first note onset trim; cut exactly at a bar line with the fade across the barline; crop for phones; 60 fps; pick the stage and sound via the selection UI (`#sel-sound-knob`, `#sel-stage-*`) in capture.cjs (not yet scripted).

- Tabs: after clicking `#tab-book-X`, wait 2.5 s before looking for tiles (600 ms was too short). INV works (bwv772-801: inventions 772-786, sinfonias 787-801). MORE and CHORALES show no `[id^=tile-]` (different layout, still to investigate).

## R5 notes
- **Build bug (fixed in build.cjs):** never put `-ss` after `-i` together with fade filters: the fades see the uncut timestamps and the clip goes black and silent a few seconds in. Cut audio with input `-ss` on a wav (`ffmpeg -i audio.webm a_full.wav`), cut picture with `trim=start=S:duration=D,setpts=PTS-STARTPTS` before `fade`. Always check frames at 8, 14 and 20 s and per-second means, not only the overall mean (the broken clip still showed mean -22.5 dB).
- Pick the cut from bars.json (bar start times) so it lands on bar lines; Contrapunctus 3 runs about 3.3 s per bar.
- AOF ids bwv1080-01..14; sounds seen: 1080-01 Berlin School, 1080-03 Tomita, 1080-09 Psych. GOLD: 988-05 Game Boy, 988-18 Psych, 988-25 Vocal Synth.


## Page bug (6 Dec): "UNDEFINED" labels
Cause: the template had `const G=[/*GLIMPSES*/];` and the fill step inserted a whole JSON list, giving `[[...]]`, so every `g.piece` etc. was undefined (rounds 1-5 all affected). Fixed: template is now `const G=/*GLIMPSES*/[];` and the fill replaces `/*GLIMPSES*/[]` with the list. Before each publish, load the filled page in headless Chromium and check that no figure's text contains "undefined" (scratchpad chk.cjs idea: list `figure` innerText).

## Whole pieces (6 Dec)
- `tools/film/glimpse/capture-whole.cjs`: same as capture.cjs but screencast every 2nd frame (~30 fps, ~200 MB of jpegs per 85 s: delete the capture folder after the build) and it stops by itself 6 s (TAIL=) after the last bar. Usage: `[TAB=INV] node capture-whole.cjs <outdir> <tileId> 200`.
- Build: `node build.cjs <dir> 0 <seconds up to the end bar> <gain> out.mp4`, gain = -3.5 - raw peak. 85 s came to 6.8 MB (crf 24): fine under the 20 MiB asset cap; pieces over ~4 min need a lower crf budget or go to the repo archive only.
- Archive: docs/film/archive/ (one mp4 per piece + INDEX.md with piece, catalogue id, sound, tempo, bars, length, date).
- Numbering: G = glimpses, W = whole pieces; never renumber.
