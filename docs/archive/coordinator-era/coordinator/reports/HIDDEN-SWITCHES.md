# Hidden switches audit (read-only, dev checkout, 6 Dec 2026)

## Summary
The game has one big "hidden" door: the developer view (7 taps on the version label, passphrase, `unlock.ts`). Almost
everything the owner is meant to try lives behind it, and that is a deliberate, approved arrangement (D343, D988, D1295).
So the real offenders are narrower: things that are NOT even reachable from the developer view (only by URL parameter,
the Lab, or a render harness), things finished but still gated, and a few dead switches. Genuine preferences in SETTINGS
(language, PLAY ON, STAGE, CANONS & FUGUES, WORLD SOUNDS, drums on/off, tempo steps, organ room, registration, consort
stops) are fine and not listed.

Counts: bring out 5 (one a bug: 1-5), decide with owner 3 (8, 14, 15), remove 3 (DDSP pair, 16, 17), keep hidden 11 (6, 7 SID, 9-13, 18-21).

Notes on method: static reading of `src/` (grep for URLSearchParams, localStorage keys, `unlocked()`, `APP.dev`,
`DEVELOPER_ONLY_SOUNDS`, `TRIALS`, `PROTOTYPES`, `POP_SOUNDS`) plus BACKLOG top 130 lines and the D-rows. Nothing run.

## Table

| # | Item | How reached now | Finished? | Recommendation |
|---|------|-----------------|-----------|----------------|
| 1 | **DRUMS control missing on the owner's own (unlocked) phone view** (BACKLOG 1 Dec "Next batch": "why no possibility of activating drums") | `src/bench/BenchApp.tsx:2455` passes `drums={!full ? {...} : undefined}`; unlocked device sees no DRUMS/STYLE knobs | Control exists and works for players (D344) | BRING OUT. Show it in the developer view too (the BACKLOG item says so). Natural place: the piece card, as for players. Looks like a bug, not a choice |
| 2 | **LISTEN mode** (play the piece by itself, transport in the thumbs' columns) | Developer view only: `Selection.tsx:67` (LISTEN beside PLAY), `BenchApp.tsx:1310`, `ListenTransport.tsx`; nothing on play.html | Phase 1 MVP built, tests exist (3 test files), D1295-D1298, BACKLOG 308 "waiting for the owner to try it". Owner asked for it "in main game" | BRING OUT once he has tried it: the button is already beside PLAY, so it is only a gate to remove. Ask him for a yes after trying |
| 3 | **WIND QUINTET** (`trialWinds`) | In no picker: `presets.ts:930` TRIALS; `presetById` finds it; only the Lab/render harness or a stored id reach it | Prototype; BACKLOG 6 Dec: owner chose WIND ENSEMBLE = WIND QUINTET, flute-focused, to be reworked (horn out, own oboe) | BRING OUT when reworked: straight into `POP_SOUNDS` (`PlayPop.tsx:46`), not another trial list. Until then say so to the owner: today he cannot try it without the Lab |
| 4 | **Book I PRELUDE \| FUGUE toggle and the tiles' P** | Developer view only: `BenchApp.tsx:265,2446-2447` (`preludes={unlocked()}`), D988 (owner: "ship book I preludes to main game developer mode") | Built, shipped to the developer view at the owner's wish; voice-separation check of implied-voice preludes still open (BACKLOG 79) | BRING OUT to players after that voice check and the fugal-prelude work (BACKLOG 99-104). Where: the same toggle on the card. Ask |
| 5 | **MORE BACH** (suites, partitas, batches 1-3, French Overture, chorales) | Developer view only (MORE tab; D1681-D1684 "PROVISIONAL, NOT HEARD") | Provisional; BACKLOG 11: "goes to the main game eventually; developer mode then gets a category for pieces not ready" | BRING OUT in stages as pieces pass the ornament/voice checks; keep a "not ready" category in the dev view. Ask the owner which first |
| 6 | **GUITAR QUARTET** | `presets.ts` PROTOTYPES (`guitarQuartet`); in no picker | D1390 built; owner 4 Dec: "Park ... do NOT add it to the game or picker yet" (BACKLOG 170) | KEEP HIDDEN (owner's later, explicit order overrides the 2 Dec rule). Re-offer when he un-parks it; then picker directly |
| 7 | **SID 64** and **DDSP STRINGS / + YOU** | `DEVELOPER_ONLY_SOUNDS` (`sound.ts:49`), `visible-sounds.ts`; shown only unlocked | SID 64: owner ("move it to developer mode for now", D1373, D1408). DDSP: owner "hated" them | SID 64: KEEP in dev view. DDSP pair: REMOVE (files and code) unless the owner wants to keep them as history |
| 8 | **CAPELLA 440** (comparison at today's pitch) | PROTOTYPES (`presets.ts`), `capella-sounds.ts` says "stays out"; not in any picker | A comparison the owner asked for, listening page only | KEEP HIDDEN; REMOVE after he has chosen between 415/440 (decision needed) |
| 9 | **REPEAT (DEV)** and **TEMPO MAP (DEV)** switches | Developer SETTINGS (`BenchApp.tsx:2339,2350`); `repeat.ts`, `tempo-map-flag.ts`; off for every player | Mechanism built, tests `d1081`, `d1083`; data missing: no half boundaries in the source files (D1661) | KEEP HIDDEN until the print data exists (then default on, no switch). Not owner-pending, it is blocked on data |
| 10 | **TILT (PARKED)** | Developer SETTINGS `BenchApp.tsx:2328`, `TILT_KEY` | Owner retired it (D1071: "didn't work") | KEEP HIDDEN (research only, owner's order) |
| 11 | **NEW MECHANICS / GUITAR HANDS / ORNAMENT SLURS / SYNTH & CHIP HANDS** off-switches (and SYNTH "ALL SIX") | Developer SETTINGS `BenchApp.tsx:2284-2317`; keys in `new-mech.ts` | All released to players already (D1060, D1066, D1190, D1193); the switches only turn them OFF for A/B | KEEP (A/B tools for the owner, not hiding anything). "ALL SIX" is round-one lab material: keep |
| 12 | **TEST SCENES** fold | Developer SETTINGS, `TestScenes.tsx`, D1069; test `d1069` | Finished, built for the owner | KEEP (tool for testing) |
| 13 | **BASICS INTERMEDIATE / ADVANCED (UNDER CONSTRUCTION)** | Developer view only, `basics.soon` (D1005) | Placeholders, unfinished | KEEP HIDDEN until built |
| 14 | **`?boxv=N`**, 16 other music-box drawings (design study) | URL parameter only, `box-variants.ts:25`; no menu entry | "Design study (not in play)"; no decision row found recording a verdict | DECIDE: either the owner views them (a one-tap page or artifact) and picks, or REMOVE the 16 variants. As is he cannot try them without typing a URL |
| 15 | **`?flagv=a/b/c/o`** entry-mark flag variants | URL parameter, `MusicBox.tsx:1306`; default "a" | Design-studio comparison; presumably settled (default a) | REMOVE if settled; else offer in dev view. Check with the owner |
| 16 | **`?trial=<id>`** BWV 54 alto trials | URL parameter, `sound/trials.ts:18`; `PIECE_TRIALS = {}` is empty (D912) | Dead: nothing to select | REMOVE (dead code, harmless) |
| 17 | **ACCORDION** preset | PROTOTYPES, in no picker; owner 2 Dec D1265: "out of every picker" | Rejected | REMOVE the code unless real samples are coming |
| 18 | **TRAVERSO** | `presets.ts:871`, only used for WITH KIMIKO; BACKLOG 6 Dec: "not a solo sound; joins band ensembles" | Pending band use | KEEP as is; no picker entry (owner's own plan) |
| 19 | **`?slide=d486` / `?slide=instruments`** slide-sound override | URL parameter, `slide-sound.ts:78`; "auto" by instrument family since D501 | Settled: owner's per-family design | KEEP as developer tooling (tests use it) |
| 20 | **`?dev=1`** tutorial entry points; **`?unlock=all`** opens every tier; **`?lab`** + `tb-lab` flag | `config.ts:13`, `stages.ts:61`, `BenchApp.tsx:2684` | Developer tooling | KEEP hidden (not for the owner to "try", for sessions and tests) |
| 21 | **Labs and studios**: `lab.html` (+ `?glenn=1`, `?pilot=glenn`), `soundlab.html`, `continuo-dev.html`, `counterpoint.html`, LabApp | Separate pages, linked from developer SETTINGS (THE LAB) | Research tools (D376, D441), not player features | KEEP hidden. Anything proven there should graduate into the game by its own decision |
| 22 | **READING chip: FIGURE RULES / THE GAME'S** (`tb-figures-v1`) | In the piece card for everyone since D1651 | Released | Nothing to do; was the model of how to do it |

## What to tell the owner first
1. His own phone view has no DRUMS control (item 1): a bug against his 1 Dec request.
2. He cannot try WIND QUINTET at all outside the Lab (item 3); the rework is planned, but the rule asks us to say so.
3. Four finished or provisional things sit behind the developer view waiting for his word: LISTEN, preludes, MORE BACH,
   and the `?boxv` design study. Each needs a yes (or a no) rather than more waiting.

## Not flagged on purpose
Language (EN/PT/ES), PLAY ON, STAGE, CANONS & FUGUES ribbon, WORLD SOUNDS, DRUMS on/off and presets, tempo steps,
registration pistons, organ room, consort stops, saved best scores, ratings: genuine preferences or progress, all visible
to players in the settings panel or the card.
