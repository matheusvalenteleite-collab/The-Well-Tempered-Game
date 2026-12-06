# Discreet per-voice mixer: research (6 Dec 2026)

Honest note first: standard web search only. Sources are mostly official pages and help centres; they describe behaviour in words, not pixels. Where a detail (exact opacity, blur) is not in a source, I say "not stated" and give my own suggestion, marked (suggestion). Nothing was seen on a real phone.

## 1. Translucent / glass controls on mobile

**Apple Liquid Glass (iOS 26)**
- Look: a see-through material that bends and reflects what is behind it; used for buttons, switches, sliders, tab bars. Colour is taken from the content under it and adapts light/dark. Exact opacity and blur radius: not stated.
- Gesture: normal taps and drags; controls "morph" to show more options when needed.
- Why discreet: Apple calls it a separate functional layer floating above content that "gives way to content"; content scrolls and peeks through. Apple's own warning: if the glass hurts legibility, reduce it. Also: use colour sparingly in controls so content shines.
- Sources: https://www.apple.com/newsroom/2025/06/apple-introduces-a-delightful-and-elegant-new-software-design/ ; https://developer.apple.com/design/human-interface-guidelines/materials.md ; https://developer.apple.com/documentation/technologyoverviews/liquid-glass.md

**visionOS ornaments**
- Look: a small glass-backed strip of controls attached to an edge of a window (not inside the content). Buttons inside are borderless, because the glass already frames them.
- Gesture: look-and-pinch; each button reacts with a soft highlight.
- Why discreet: stays on the edge, outside the main content; Apple warns that too many ornaments steal focus.
- Source: https://developer.apple.com/design/human-interface-guidelines/ornaments.md

**Android Material 3 vertical slider**
- Look: a thin vertical track with a thumb, meant for volume/brightness. Material guidance: every touch target at least 48 dp (about 48 px at normal density), with 8 dp gaps; the touch area may be bigger than the visible shape.
- Why useful here: proves a slim visible line can sit inside a fat invisible touch area (our 44 px rule).
- Sources: https://developer.android.com/reference/kotlin/androidx/compose/material3/VerticalSlider.composable ; https://support.google.com/accessibility/android/answer/7101858

**YouTube-style side-swipe gestures (volume right half, brightness left half, in full screen)**
- Look: no control visible at all; a brief indicator appears only while dragging. Note: found only as third-party/VLC-style tools and older articles; official app support is not confirmed.
- Gesture: vertical drag anywhere in a screen half.
- Why discreet: zero resting pixels.
- Sources: https://android.gadgethacks.com/how-to/get-sliding-gestures-for-seamless-volume-control-youtube-0171165 ; https://www.apkmirror.com/apk/applisto/touch-controls-for-youtube/touch-controls-1-2-14-release/

(I did not find solid detail on Spotify or the iOS Control Center slider itself; the Control Center slider is a tall rounded bar whose fill rises with your finger, but I could not source it.)

## 2. Minimal music mixers and stem players

**Ableton Note (iPhone)**
- Look: a mixer that is hidden until a button at the bottom is tapped; per track: a level fader, M (mute), S (solo).
- Why discreet: collapsed by default.
- Sources: https://ableton.com/note/manual ; https://www.musicradar.com/news/ableton-note-app-iphone-ableton-live

**Moises / LALAL.AI stem mixers**
- Look: one row per stem with a slider and M/S buttons (Moises on web/desktop: slide bar beside each track; LALAL.AI app: M and S as in a studio program). Opaque, list-style: the "heavy panel" to avoid, but it shows the expected vocabulary.
- Sources: https://help.moises.ai/hc/en-us/articles/9268298305948-How-to-change-the-song-s-volume-on-Moises ; https://www.lalal.ai/blog/stem-mixer/

**Loopy Pro**
- Look: mixer can be shown/hidden; channel strips with volume, balance, mute, solo per colour. Users ask for a "reduce motion" option because showing/hiding the mixer is visually intense: lesson: keep the reveal animation calm.
- Sources: https://loopypro.com/manual ; https://roadmap.loopypro.com/feature-requests/p/add-reduce-motion-setting-uxue

**GarageBand Live Loops**
- Look: grid of coloured cells; tap a cell to start/stop. Colour = track. No mute/solo found in sources.
- Source: https://support.apple.com/guide/garageband-iphone/chsb722a0c39/ios

**djay neural mix**: per-stem faders and solo icons (https://help.algoriddim.com/user-manual/djay-ios/neural-mix/overview). Not found: Endlesss, Koala, Fadr, BandLab, Bandcamp details.

## 3. Mixers living on the visualisation itself

**Blob Opera (Google Arts & Culture)**
- Look: four big soft coloured blobs (one per voice). 
- Gesture: drag a blob up/down = pitch; forward/back = vowel. No sliders, no labels.
- Why discreet: the picture IS the control; nothing extra on screen.
- Sources: https://artsandculture.google.com/experiment/blob-opera/AAHWrq360NcGbw ; https://experiments.withgoogle.com/blob-opera

**The Orchestra (Touch Press / Philharmonia)**
- Look: a "stage" map of the orchestra sections; **hold a finger on a section to hear it alone** (solo by press-and-hold), release to return. Reviewers wanted a proper mute/solo mixer, so hold-to-solo is good but incomplete.
- Sources: https://en.wikipedia.org/wiki/The_Orchestra_(app) ; https://ask.audio/articles/review-using-the-orchestra-for-ipad-in-the-music-classroom

**Spatial (Dolby Atmos style) panners**
- Look: a top-down field; each source is a coloured ball you drag around the listener; position = pan and distance/level. Boris Sequoia: each source takes its track colour, with its own meter and solo/mute switch. Fender Studio Pro: drag a blue bubble, optional snap.
- Sources: https://fenderstudiopromanual.fender.com/en/Content/Spatial_Audio_Topics/Mixing_Spatial_Audio.htm ; https://cdn.borisfx.com/borisfx/Documentation/sequoia-2026/en/Content/New%20Surround%20Panner%20dialog.htm

**Bloom (Eno/Chilvers)**: touch-only, almost no interface; developers avoided clutter; runs itself when idle. https://en.wikipedia.org/wiki/Bloom_(software). Reflection and LSO/Berlin apps: nothing usable found.

## 4. Gesture-only / auto-hiding controls
- YouTube-style side swipes (above): no resting pixels.
- The Orchestra: press-and-hold on the thing itself.
- Ableton Note / Loopy: mixer behind one button.
- visionOS ornament: lives on the edge, outside the content.
No solid source found for "ghost controls that fade in on touch" as a named pattern; the idea combines the above.

## Top 4 ideas for this game (ranked)

1. **Drag the voice's own line (the "string")**. In LISTEN, the lanes of coloured note-lines already scroll. Press on a voice's colour band (for example a thin translucent tab at the screen's right edge, same colour, 44 px wide, about 25% opacity, no label) and drag up/down: level. The line's own thickness/brightness swells with level, so the music itself shows the mix. Mute = flick the tab down to the bottom (line goes thin and ghost-grey, shape only); solo = press-and-hold the tab 0.4 s (as in The Orchestra): the others dim to outlines while held, and a second hold latches it. Cost: nothing extra on screen.
2. **Blob-style edge beads**. Each voice is a small coloured bead (about 18 px drawn, 48 px touchable) resting on a faint vertical groove at the screen edge, like Blob Opera's blobs. Bead height = level; bead swelling = louder. Drag to set level; drop at the bottom = mute (bead becomes a hollow ring); double-tap or hold = solo (other beads shrink to hollow rings). Beads are drawn with 30-40% opacity and a soft blur so lines show through.
3. **Glass ornament on demand**. One tiny glass dot in a corner (Liquid Glass / visionOS idea). Tap: a slim frosted strip (blur plus about 35% tint, rounded) fades in at the edge with one vertical slider per voice in its colour, 48 px wide each; mute by dragging to zero, solo by pressing the slider's thumb for a moment. Fades out after about 2 s idle. Note: with 5 voices at 667x375 the strip needs about 5 x 48 = 240 px plus gaps, so it must be a horizontal strip or sit in the lower margin.
4. **Orbit/field disc (pan plus level)**. A hold on empty space opens a translucent ring (radial menu, about 120 px) with a coloured dot per voice; distance from the centre = level, angle left/right = pan (as in Atmos top-view panners). Pull a dot outward off the ring = mute; press-and-hold a dot = solo. The ring melts away on release. Best for adding pan and reverb later, but needs the most learning and the most screen.

Caveat: all four need a check at both phone sizes with the hit-test tools; no words anywhere, so state (muted/solo) must be shown by shape (hollow ring, thin line, dimmed others), never text.
