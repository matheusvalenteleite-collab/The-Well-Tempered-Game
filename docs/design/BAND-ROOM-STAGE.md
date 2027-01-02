# Band-room gameplay stage: mock-ups (D1790-D1795, 5 Dec 2026, Mizler)

Mock-ups only; nothing is built. Artifact: https://claude.ai/artifact/U6hUAEfc1nwFThwtSQHqDh
Shots: `docs/archive/before-clean-version/design/shots/stage-{A,B,C}-{932,667}[-world].png` (`-world` adds the piece's imp / rain).

## Owner's brief (5 Dec)
The band room is the basis of the future gameplay background: you see the group playing, yourself included, without getting in the way of the lanes. Long term the picture changes dramatically: the chosen instruments are always the background, in sync with the music including the player's part. The imp can stand on the stage with the band; on the rain piece it rains on the band.

## What the current stage does (src/touch/stage-bg.ts, stage/*)
Each fugue has a pixel-art journey scene under a veil (alpha about .4, .62 in QUIET), darkest in the middle band behind the notes. Modes FULL / QUIET / OFF. Slow motion, no flashing. It does not show the player's band.

**Kept:** the veil logic, the dark middle band, slow motion only, STAGE FULL / QUIET / OFF, the per-piece world as an overlay.
**Replaced:** the journey scene as the default picture, by the chosen band (the sprite kit of the band room), the player's own figure included.

## Layout wall
At 932x430 the notes box is about x 22-78%, the play line at about 36%; the wings (0-22%, 78-100%) are the thumb zones. No figure, prop or world element enters the box. No words, no strobe.

## Variants
- **A. Wings.** Band split to both wings (left x 6 / 16.5, right 83.5 / 94), veil .5; the imp stands at the right edge with the band, outside the box.
- **B. Back row.** Four small figures on a riser behind the box, veil .62: the whole band in one line, but behind the lanes.
- **C. Pit light.** Dark room; the player's figure lit (.62), the others dim (.2); the same wing positions as A.

## Legibility (orange note vs the brightest 1% of the background; same at both sizes)
| Variant | Mean luminance | Brightest 1% | Contrast | Worst pixel |
|---|---|---|---|---|
| A | .011 | .015 | 6.6:1 | 6.3:1 |
| B | .007 | .011 | 7.0:1 | 6.1:1 |
| C | .005 | .006 | 7.6:1 | 7.3:1 |

All pass (above 6:1). B is lowest in the worst pixel because its figures sit behind the box.

## Imp and rain
The imp stands with the band in the wing (height about 10% of the frame), never in the box. Rain falls over the wings and the band only, slowly, as pixels with no flash.

## For the owner to decide
1. Which variant (recommendation: A; C if he wants the player singled out).
2. May B's figures sit behind the box at all?
3. Per-piece world props (rain, imp) as in the mock-up: wings only?
4. The long-term study: figures animated in sync with the notes, the player's own figure following his thumbs. Needs a plan before any build.

## Default scenes per sound (owner, 5 Dec night)
### Rooftop: BEATLES and ABBEY ROAD (D1796)
Grey winter sky, terraced London roofs and chimney pots in the distance, two brick stacks flanking the wings, a parapet, combo amps with cloth grilles, cables across the leads, the drummer on a small plywood riser. Wing layout of variant A; the middle stays still and dark (veil .95 in the box area), the clouds drift very slowly. Invented pixel players only: no likenesses, logos or band names. Shots: `docs/archive/before-clean-version/design/shots/scene-rooftop-{932,667}.png`. Orange note vs brightest 1% of the background: 6.3:1 (932) and 6.1:1 (667); worst pixel 4.5/4.3 (the chimney-top edge by the box).

### Clubs: BERLIN SCHOOL and the other synths (D1797-D1799)
Two looks, both in the wing layout with the box area dark under the veil (about .93). Shots: `docs/archive/before-clean-version/design/shots/scene-berlin-{932,667}.png`, `scene-detroit-{932,667}.png`.
- **Berlin minimal:** bare concrete panels, polished floor, two long cool strip lights, a pale beam in each wing, a modular case on a table. Sparse and cold. Contrast 7.7:1 (both sizes), worst pixel 4.0-4.1.
- **Detroit:** brick warehouse, steel beams, bare warm bulbs on cords, concrete floor, trestle tables with drum machines and sequencers, hanging cables. Warmer and busier, all of it in the wings. Contrast 7.6:1, worst pixel 4.1-4.3.
- **Lights are slow:** the strip lights and bulbs breathe at about 0.12 Hz (one swell every eight seconds), never a flash; no strobe, no light synchronised to the beat faster than the player's own note glow. The Detroit machines' LEDs are static.
- The names of the "other synth" sounds will come from the sound session; until then the five club figures are the BERLIN SCHOOL roster.

## Band inside the notes box (5 Dec night, owner: "the player is never looking at the thumb buttons; the band should be inside the music box, in the background but still visible")

Mock-up only; page https://claude.ai/artifact/2pRziNYz9uaEK2z3G9ZXwG, shots `docs/archive/before-clean-version/design/shots/inbox-<treatment><scene>-<932|667>.png` (treatment G/N/S, scene R rooftop, B Berlin club, D Detroit warehouse).

The scene and the band move from the wings into the box (x 22-78%), behind the notes. Every treatment is capped so the brightest 1% of the box is at or below about #282828, which keeps the orange note at 6:1 or better. A gamma tone-cap (SVG filter on the room) squeezes the picture into the dark range; it keeps dark detail visible, which a plain dark veil does not.

| Treatment | What it does | Top-1% contrast (both sizes) |
|---|---|---|
| G, Ghost band | Full-colour band, tone-capped; faint 9px sway | 6.2-6.9:1 |
| N, One-colour band | Same, but one tint per scene (blue / cyan / amber); hue and shape carry visibility | 6.2-6.9:1 |
| S, Backlit silhouettes by register | Figures are black shapes on a slow-breathing glow, placed at the height of their register (bass low, treble high) | 6.2-6.4:1 (worst pixel 6.1) |

Notes: there is no empty pitch region (lanes fill y 16-89%), so "figures where the notes aren't" became "figures at their register's height" in S. Lights breathe at about 0.12 Hz only; no strobe, no words.

**Guide lines:** under the cap the lane lines were about 1.4:1 against the background (unreadable). Boosted to blue rgba(95,130,235,.9), width .3u: now 3.8-4.6:1. The game layer would need the same change.

Club mapping (provisional): Berlin concrete club for BERLIN SCHOOL, BERLIN MINIMAL and the other synths; Detroit warehouse for DETROIT TECHNO; rooftop for the Beatles/Abbey Road default.
