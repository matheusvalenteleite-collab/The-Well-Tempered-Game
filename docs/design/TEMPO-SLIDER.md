# Full tempo control: a tempo slider on every piece card (D1460, design and prototype; 5 Dec 2026)

## Cover note for the owner

**What you would see:** on the piece card (right column), the TEMPO button becomes a slider. Its centre is the tempo the game plays today; drag left for slower, right for faster, or tap ‹ › for one small step. It reads the number in the piece's own beat ("♩. 53 · 108%"); tapping the number puts it back at the centre.
**Range:** from 40% (very slow, study) to up to 200% of today's tempo, in steps of 5% (steps of a percentage, not ±5 BPM: 5 BPM is 10% of a slow fugue and 4% of a fast one). Today's SLOW and FAST stay as small marks on the bar. The right end stops earlier on busy pieces, where the busiest line would pass 10 notes a second; the bar is tinted where it passes 5.5 and 7.5 notes a second.
**Pre-made sounds (POP CHOIR, CAPELLA · RECORDED, DDSP):** a recording cannot be stretched, so for those the slider turns into today's three buttons SLOW · NORMAL · FAST. Preludes get the slider too (they have no tempo control now).
**Try it:** https://matheusvalenteleite-collab.github.io/The-Well-Tempered-Game/dev/tempo-slider/ once the dev branch is deployed; until then it is `public/dev/tempo-slider/index.html` on the dev branch. It is a mock-up beside the game, not in it: no sound, no gameplay change.
**My recommendation:** build it as described; scoring and the drums follow the played tempo (section 5). Slower runs on drums and fast runs need your ear before they ship (section 7).
**One question:** should a run slower than 85% of the default stay apart from your best score, as SLOW does now for the fugues (D356)? I recommend yes.

---

## 1. How tempo works today (what a free tempo touches)

**Tempi per piece.** `data/tempi/*.json` hold a record per piece (`normal`, `median`, quarter notes a minute; `unit`/`unitBpm` for the meter's beat; `busiest`, the busiest line's notes a second). `tempoOf(id)` (tempi.ts) is what PLAY plays: `normal`, or the FAST step for pieces that open on FAST (D594: I/24, II/22, ten Art of Fugue pieces, two Inventions/Sinfonias), or a prelude's `slow` where it is slow-only (D980: I/5, I/21). Three steps, `SLOW · DEFAULT · FAST` (tempo-steps.ts `stepTempi`): SLOW 0.75× (chorales 0.8×), FAST 1.4× within 7.5 notes a second and at least 1.3× (D481). A D199/D204 SLOW (62%) is no longer played (D208).
**Where the choice lives.** `BenchApp.tsx`: `tempoSteps` (per piece, localStorage `tb-lite-tempo-v1`), `step`, `tempi`, `bpm = tempi[step]`; the card's `TEMPO` knob cycles the three (`Selection.tsx` `#sel-tempo`), and a second button `#pop-tempo` in the pop-up does the same. D863: leaving a piece forgets the step. Preludes show no knob (D861), except I/5 and I/21, which show their slow tempo fixed.
**Scoring and the crowd.** Judging windows are in milliseconds (D351), so a faster tempo is harder by itself and a slower one easier; the crowd's meter follows hits, not time. A WTC fugue played at SLOW is kept apart (D356: `apart`, `recordLiteSlow`), never its best and never what opens anything. Difficulty, stars and tiers are measured at the recordings' median (`standardTempo`) and do not move.
**LISTEN's slider (D1336, built 2 Dec).** `listen.ts` `rateAt/xOfRate/rateBpm`: 0.5× to 1.6× of the game's tempo, centre marked and snapped, each half linear, applied on release (the engine fixes tempo at build; one jump like any other, D1296). `ListenTransport.tsx` `TempoSlider`. Pre-made sounds (`RECORDED_SOUNDS`: capellaRec, popChoir, ddspStrings, ddspYou) show three steps instead (`TempoSteps`).
**Pre-made sounds.** `recorded-band.ts`: one file per tempo step and voice; `recordedStep(id, bpm)` matches a bpm to a step *exactly*, otherwise the live band plays. So a free tempo needs no change there: any bpm that is not a step falls back to the live band, which is why the card must offer only the three steps while a pre-made sound is chosen.
**Ornaments and trills.** Written trills are always played; their speed is set per second (`trillUnit(60/bpm, MECH.trillPerSecond)`, ornament-play.ts), mordents by `mordentUnit(60/bpm)`, free ornaments by thresholds that scale with the beat (free-ornament.ts). So they follow any tempo by construction; the edges (a trill under a quarter note at 200%) need a check, see section 6.
**Tempo maps (D1083/D1129/D1147).** Pieces that change tempo themselves (the St Anne fugue, Bach's Adagio/Largo words) are a map of factors over the reference tempo; a global factor multiplies all of it, so the slider scales the whole map.
**Not on the slider.** Sounds made in advance keep three steps (above); KIMIKO's piano (D219/D272: her recording sets the tempo); BASICS and the tutorial (`inv01` at 60, lessons by `tempoOf(...)×pct`); recorded takes and MY FUGUE (a take plays at its own tempo, D457). Preludes and every piece with a tempo record get the slider.

### Found while reading: places that read the piece's default tempo, not the one played
About ten call sites compute from `tempoOf(f.id)` instead of the bpm of the run: the drummer (`score-drums.ts:568`, `drum-presets.ts:93`, `rock-drums.ts:130`, `soundlab/summary.ts:60`), `chip/texture.ts:53`, `canon-ribbon.ts:69`, `world-sfx.ts:482` (`tpsOf`), `fugue-morph.ts:79`, `proto-game.ts:280` (the choro style), `HowTo.tsx:56`. I have not tested what each does today at SLOW or FAST (a drummer keyed to the default beat would drift). A free tempo makes every one of them matter, so step 1 of the build is an audit that gives each the run's bpm.

## 2. The design

**Control.** One slider, `TEMPO`, on the piece card where the knob is; same control for fugues, preludes, MORE BACH, chorales, Art of Fugue, Goldberg, etc. The centre is what PLAY plays today (`tempoOf`), so every piece opens exactly as now and a player who never touches it notices nothing.
**Range.** `FLOOR` 40% of the centre, but never under ♩ 20 (the engine's own floor in `rateBpm`); `CEIL` 200%, lowered where the busiest line at the ceiling would pass 10 notes a second, never under 150%: `ceil = clamp(10 / busiestAtCentre, 1.5, 2.0)`. Examples at the centre: I/1 fugue ♩ 49: 40% to 200% = ♩ 20 to ♩ 98; I/10 (busy, 5.5 notes a second): 40% to 180% = ♩ 33 to ♩ 149; II/22 (opens FAST, ♩ 164): 40% to 150%. Today's SLOW (0.75) and FAST (1.3-1.4) both lie well inside; "slower than the current slow" is down to 40%; "faster than the current fast" up to 1.5-2× where the load allows.
**Step.** 5% of the centre tempo (33 stops at most), by percentage because the owner's "+5/-5 BPM" example is 10% of a slow fugue and 4% of a fast one. The reading is in the meter's own beat (`stepBeat`: "𝅗𝅥 83", "♩. 44"), rounded; the tempo played is the nearest whole quarter-note tempo. A finer step would not be heard and the bar is too short to drag finer (section 4).
**Centre in the middle.** As the owner asked (LISTEN, 2 Dec): the centre is the middle of the bar; each half is linear, so the right half has finer stops than the left (16-20 stops against 12). A mark at the centre, small marks where today's SLOW, NORMAL (on pieces that open on FAST) and FAST sit. The word shows at the centre ("DEFAULT"), at the far left ("STUDY") and within 2.5% of an old mark ("· SLOW", "· FAST"); elsewhere the percentage.
**Where.** In `.sel-knobs` on the card's right column, full width, above SOUND (SOUND becomes full width too; today they share a row). Its height is 44 px (reading line and bar, with ‹ › at the bar's ends). The piece's picture above shrinks by about 26 px to make room (it is `flex: 1 1 auto; min-height: 70px`), so at 667×375 nothing else moves; the gap above PLAY stays at 8 px or more.
**Gestures.** Drag the bar (coarse); ‹ › one step (fine; hold repeating is an option in the build); tap the number to return to the centre; arrow keys for the developer view. The tempo is applied at PLAY, nothing plays on dragging in this design (an audition on release is possible, but it is a sound behaviour: parked, not proposed).
**Memory.** As today (D863): the chosen rate is kept for the piece on the device and forgotten when another piece is chosen. No migration: the old steps were forgotten the same way.
**Pre-made sounds.** While POP CHOIR, CAPELLA · RECORDED or DDSP is the sound, the control is today's three buttons, each showing its beat ("SLOW ♩ 62 · NORMAL ♩ 83 · FAST ♩ 113"); the nearest one is on. Back on a live sound the slider returns at the rate it had. No change to `recorded-band.ts`: `recordedStep` already falls back to the live band for any other bpm. (Today's `RECORDED_SOUNDS` set decides; one shared function, `usesSteps(sound)`.)
**LISTEN.** Keeps its slider (0.5-1.6 over the card's tempo). In the build both take their range from one function (`tempo-range.ts`), so LISTEN's ends respect the same absolute floor and ceiling and the two cannot disagree. LISTEN's centre stays the card's tempo.

## 3. Keeping very fast tempos playable for thumbs

1. **The ceiling is by load, not a flat number** (10 notes a second for the busiest line, 200% at most). That line is the piece's busiest, not necessarily the player's voice (a player can pick an easier voice), so the ceiling is conservative for most voices.
2. **The bar says so before the player is there:** the bed is plain up to 5.5 notes a second (the game's own limit, D312), brown to 7.5 (today's FAST limit, D481), red beyond. Colour only, no words in play (the card is not play; it is allowed here, and it is not a tag drawn on the music).
3. **Windows already clamp to neighbours** (D290: no window narrower than the gap between notes); the build re-runs the hit-timing checks for the fastest passage of every piece at its ceiling.
4. **Nothing is done for the player automatically beyond that:** the owner's rule is that the player chooses a challenge (D481). If a run at a fast tempo fails, the existing end-of-run flow stands.

## 4. Fit at the two phone sizes (mock-up measured)

| | 932×430 | 667×375 |
|---|---|---|
| slider block | 44 px high, full column width | 44 px high |
| bar (between ‹ ›) | 114 px wide | 61 px wide |
| ‹ › | 20×22 px | 20×22 px |
| gap between SOUND and PLAY | 23 px | 8 px |
| overlaps / outside the column | none | none |

At 667 the bar is only 61 px wide, so dragging is coarse (about 2 px a stop): drag to the neighbourhood, then ‹ › for the exact stop. That is a real limit of the card, not of the design; the slider block cannot widen without taking the column from the picture and the voices. The hit-test run is in `public/dev/tempo-slider` (it measures the real card CSS with the slider in place); the build runs `selection-overlap.cjs` and `thumb-reach.cjs` as usual. The mock-up's ‹ › are 20 px wide (the card's own small knobs are 22 px high at 5-7 px type); if you find them too small to hit on the phone, the answer is a single wider pair at the cost of a shorter bar, not a taller block.

Screenshots (this folder, `docs/design/tempo-slider/`): `default-932.png`, `default-667.png` (opened on I/1); `fast-drag-*.png` (I/10 dragged to the right end: 180%, ♩ 149, the bar's red zone); `study-*.png` (the left end, STUDY); `recorded-*.png` (a pre-made sound chosen: three steps).

## 5. Scoring and the crowd

- **Judging windows stay in milliseconds** (D351), so nothing in the verdicts changes; a faster tempo is harder, a slower one easier, as now.
- **Best score.** Runs at 85% of the centre or faster count to the best, grade and what they open, as DEFAULT and FAST do today. Runs slower than 85% are kept apart (D356's SLOW rule, now by the number: 85% is halfway between today's SLOW at 75% and the centre). D356 applied to WTC fugues only; I keep that (other pieces never kept SLOW apart). **This is the one question.**
- **Result card** names the tempo as a beat and a percentage ("TEMPO · ♩. 53 · 108%"), replacing "SLOW/DEFAULT/FAST" (`BenchApp.tsx` `phase.tempo`), with "KEPT APART FROM YOUR BEST" where it applies.
- **Difficulty, stars, tiers:** unchanged (measured at the recordings' median). The ranking does not move.
- **Crowd:** by hits, not time; no change.

## 6. Everything the build must change or check (steps)

1. **The run's bpm everywhere** (the audit in section 1): drums, chip texture, canon ribbon, world sfx, fugue morph, choro style, HOW TO. A test that fails if a module computes beats from `tempoOf` while a run's bpm exists.
2. **`tempo-range.ts`**: floor, ceiling, step, stops, readout, `usesSteps(sound)`; LISTEN's `rateAt` and the card use it; unit tests for every piece's range (floor ≥ ♩ 20; ceiling by load; centre one of the stops).
3. **Selection card** and the pop-up's `#pop-tempo`: the slider; `BenchApp` keeps a rate per piece instead of a step; storage key bumped.
4. **Scoring `apart`** by the 85% rule; result card wording; pt/es strings (STUDY, DEFAULT/PADRÃO/NORMAL stay).
5. **Preludes** get the slider (blocked pieces by `tempoOf`'s centre; I/5 and I/21 centre on their slow tempo, which is already their `tempoOf`).
6. **Edge checks (machine, before any ear):** every written trill and mordent at the floor and the ceiling: notes played ≥ the written ornament's minimum and none lost (no note ever added); every piece's fastest bar at its ceiling: judging windows not narrower than D290's clamp; tempo-mapped pieces at both ends; final slowing and fermatas scale (they are in time or in beats? to confirm in step 1); the full tier, tsc, the two hit-tests.
7. **Not a sound change but heard:** the drummer at ♩ 20-35 and at 150-200% (half-time, double-time or the style's own?); the live band's articulation and the ornament rates at the ends. Per the standing rule, **no sound change ships without your listening**: a listening page with the same passage at 40%, 70%, 100%, 140% and 180%, checked by machine first. Only the slider itself (silent) could ship before.
8. **Release:** a deploy with the slider and the audit's fixes, version bump by 0.01; the exact path in the release note: "pick a piece (any tab), the TEMPO bar on the right under YOUR VOICE".

## 7. What I did not do

No gameplay change, no deploy, no sound. The slider is not in the game. I did not test the drummer or the engine at the new tempi; section 1 lists what to test. The ceiling's 10 notes a second and the floor's 40% are my choices (not data): both are one constant in `tempo-range.ts` and can move after you try the extreme ends.

## Decisions

Claimed D1460-D1469 (BLOCKS.md). D1460 is the design row in `docs/decisions/D1400-D1499.md`.

## Files

- `docs/design/TEMPO-SLIDER.md` (this note), `docs/design/tempo-slider/*.png` (screenshots).
- `public/dev/tempo-slider/` : `index.html` (the mock-up; the slider's CSS block marked "THE SLIDER" is what moves into `selection.css`), `touch.css`, `bench.css`, `selection.css` and the two font files, copied from the build (they are the real stylesheets, so the card is the real card). Reopen after a CSS change by copying the build's files again.

## 9. Build notes and the audit (D1470, 5 Dec 2026)

**Built, on the dev branch (not deployed, no version bump).** The owner's go-ahead: "Yes about tempo work" (D1470), with slow runs kept apart from the best score.
**Path to the slider:** play.html (the game), pick a piece on any tab (WTC, Art of Fugue, Inventions, Goldberg, MORE BACH, chorales; a key's PRELUDE too): the TEMPO bar is in the right column under YOUR VOICE, above SOUND; the same bar is in the PLAY pop-up. The bench (non-lite) pages show it dimmed, as the old knob was locked there.
**Files:** `src/bench/tempo-range.ts` (range, stops, ceiling, 85% rule, pre-made fallback, storage key `tb-lite-tempo-v2`), `src/bench/TempoBar.tsx` (the control), `src/touch/played-tempo.ts` (the tempo a run is played at), CSS in `selection.css`. Tests: `test/d1470-tempo-range.test.ts`.
**Differences from the design as written:** (1) the floor is the larger of 40% and the share that still rounds to ♩ 20 (I/1: 40% is ♩ 20, as the design's example); (2) on a narrow card (667) the centre reads "100%" where the wide card reads "DEFAULT" (the word did not fit beside a three-digit tempo in ♪. pieces: selection-overlap caught it); (3) the 85% rule is by the rate chosen, not the rounded tempo; (4) a piece that opens on FAST (I/24, II/22, ten Art of Fugue pieces, Inventions 10, Sinfonia 6) has that tempo as its 100% centre, so its old DEFAULT step (about 71%) is now under 85% and its run is kept apart; the old SLOW/DEFAULT marks sit on the bar; (5) LISTEN keeps its own slider (0.5-1.6 over the card's tempo); sharing its floor and ceiling with the card is not done (see BACKLOG).

### The audit: who read `tempoOf(id)` instead of the tempo played

| Module | Reads for | Now | Heard? |
|---|---|---|---|
| `score-drums.ts` `clockOf` (and its plan memo) | the drummer's beat length for score-style drums | `playedTempo`; plan memo keyed by tempo | yes: fills, grid |
| `drum-presets.ts` `factsOf` | the beat length for every kit preset; fill plans | `playedTempo` | yes |
| `rock-drums.ts` `formOf` | rock/abbey drum fills (memo keyed by tempo) | `playedTempo` | yes |
| `chip/texture.ts` `textureGain` | the texture's loudness curve (a held note's share falls with seconds) | `playedTempo`; memo keyed by tempo | yes: the texture's level at slow/fast |
| `world-sfx.ts` `tpsOf` (used by `chip/sfx.ts`, `chip/drums.ts`) | the world's effects' clock | `playedTempo`; `sfxPlan` memo keyed by tempo | yes |
| `canon-ribbon.ts` `unitOf` | the canon ribbon's segment length (about 2¼ s) | `playedTempo`; memo keyed | seen, not heard |
| `fugue-morph.ts` | the morphs' timing (seconds to ticks) | `playedTempo`; memos keyed | seen |
| `proto-game.ts` choro style | CHORINHO's flute pace | the run's `bpm` (`o.bpm`) | yes |
| `soundlab/summary.ts` | the Sound Lab's text | `playedTempo` | no |
| `HearSubject.tsx` | the subject's playing and the "♩ =" shown | `playedTempo` | yes (follows the card) |
| `HowTo.tsx` | a how-to clip at the piece's own default | **left on `tempoOf` on purpose**: a demonstration clip, not a run | no change |
| `basics/material.ts`, `lessons.ts`, `lab/LabApp.tsx`, `soundlab/lab-engine.ts` | the tutorial and the labs: their own tempo | not on the slider (design section 1) | no change |
| `difficulty.ts` | measures at `standardTempo` | unchanged on purpose | no change |

`playedTempo(id)` is `tempoOf(id)` until BenchApp sets the tempo of the piece shown (and forgets it when another piece is chosen), so at the centre every module computes exactly what it did. Test: no listed module mentions `tempoOf`; the drummer's beat, the ribbon unit and the memo keys are checked.
**Edge checks done by machine (test file):** every written ornament of the 96 fugues and 48 preludes (realised at the floor, the centre and the ceiling of its piece): the written main note ends it, every part lies inside the note, no part under 25 ms, nothing sounds outside the note (so no note is added or lost by tempo). The tempo-mapped pieces take the played tempo as their reference (`defaultBpm` is the step's own tempo). Judging windows keep D290's clamp (milliseconds, not tied to tempo).
**Not done:** a full hit-timing sweep of the fastest bar of every piece at its ceiling; LISTEN sharing `tempo-range.ts`.
