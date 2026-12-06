# Study app inventory (read-only survey, 6 Dec 2026)

## 1. Where it lives
- The "study app" is NOT gone from the repo. It is the older counterpoint app: entry `counterpoint.html` -> `src/main.tsx` -> `src/ui/Root.tsx` (about 664 KB in `src/ui/`, 60 files).
- D1051 (code audit, owner: "no longer a product") stopped PUBLISHING it: `index.html` now redirects to `play.html`. The code, data and tests stayed, developer-server only (`npx vite`, then counterpoint.html). The `--mode artifact` build still targets counterpoint.html.
- Branches: only 3 remote branches exist (wtc-touchscreen-game-pzwxs4 = dev, second-account-batch, batch2-keyboard). The deploy branch `fux-gradus-two-voice-dataset-ouu87h` is NOT in this clone; its name shows the app began as the Fux two-voice dataset project. All three contain src/ui. Last commit touching src/ui or counterpoint.html: 8ab4a603 (2 Dec 4, a trivial brief edit); dev head e4bb1121.
- In the shipped game (play.html / touch.html / bench.html): shared plumbing only. src/touch and src/bench import from `src/game` (29 imports), `src/music` (23), `src/counterpoint` (16), `src/audio` (5), `src/ui` (1). The study apps' screens, exercises, mixer UI and chorale lessons are not reachable by players. `lab.html` (src/bench/lab) is a different thing: the game's own mechanics lab.
- Build check: no node_modules in this clone, so I could NOT run build/tsc/tests here. tests exist for most of it (see below); CLAUDE.md says the full tier passes before every push, so the code type-checks and is tested as of the dev head.

## 2. Knowledge (rules, datasets, analyses)
Fux (Gradus ad Parnassum, 1725)
- `src/counterpoint/rules/` (first..fifth species, rhythm, modern-additions, types): 7 rule files, about 70 KB. The precepts as checkable code, each with a rule id.
- `docs/fux/rules.md` 8 KB (precepts with 1725 page refs and rule ids); `catalogue.md` 20 KB (every exercise, page, mode); `teaching-order.md`, `terminology.md`, `structure.md`, `open-questions.md`.
- `data/fux/two-voice` 3.4 MB, `three-voice` 276 KB, `four-voice` 272 KB: Fux's own solutions as data (from MarkGotham/species). Rule: "every rule is cleared by Fux's own solutions" (D39).
- `src/counterpoint/curriculum/` (first, second, third-fourth species, 24 KB): teaching order and lesson text.
- `src/counterpoint/three-voice*.ts`, `four-voice.ts` (about 80 KB): checkers for 3 and 4 voices, all species.
- `src/counterpoint/choices/` (17 files, about 150 KB): "choices" model: for any line, the options a composer had, scored, with habits, motives, hints, alternatives, cantus profile, trio features. Studies in `docs/fux/*-study.md`, `choices-audit.md`, `difficulty.md`; reports from `tools/lab/*-study.ts`.
- `src/counterpoint/compare-fux.ts` 8.5 KB: compares a player's line with Fux's own.
- `src/game/exercise-tips.ts` 12 KB, `rule-demos.ts`, `hints-context.ts`; `src/ui/Hints.tsx` 12 KB: plain-language hints and rule demonstrations.
Bach chorales
- `data/chorales/bach` 22 MB (370 chorales, analysed: roots, figures, cadences, local keys); `kittel` 7.6 MB (Kittel's Bach-style chorale exercises); `study.json` 2.1 MB; `level1..5.json` 2.5 MB total; `cadence_plans.json` 452 KB; `local-keys.json` 480 KB; `concordance.json`; `kittel_bach_comparison.json`; `listening.json`.
- `docs/chorales/PRINCIPLES.md` 17 KB (Bach's habits as counts: fundamental bass motion, sevenths, etc.), `KIRNBERGER.md` 17 KB, `CADENCE-PLANS.md` 15 KB, `BACH-COUNTS.md` 13 KB, `KITTEL-BACH.md`, `CONCEPT.md`, `PLAN.md`; `docs/chorales-lab/` (cadence study, confounds).
- `src/chorale/` 76 KB: level1..6 exercises (level5 13 KB, level6 8 KB), `convention.ts`, `habits.ts`, `listening-notes.ts`, `study-data.ts`, `workbench.ts`.
- `tools/chorales/` 24 Python scripts (import, validate, analyse, Kirnberger categories, bass/voice/figure/cadence plans); npm scripts `chorales:*`.
- `data/playback/chorale-commentary.json`, `chorale-fermatas.json` (240 KB): verbal commentary and fermatas per chorale.
Other
- `src/continuo/` 176 KB (+README): figured-bass realization (voicing, partimento, figuration, enrichment, own audio). Dev harness `continuo-dev.html`.
- `src/wtc/` (answer.ts, countersubject.ts, entries.ts, exposition.ts, harmony.ts, keyplan.ts, reduction.ts, structure.ts...): fugue analysis of the 48 WTC pieces; `docs/PIECE-KNOWLEDGE-REPORT.md`.
- `src/music/ornaments.ts` 14 KB (ornament realization from the print).

## 3. Tools
- `src/ui/App.tsx` (69 KB, two-voice exercise screen), `TrioApp.tsx` (52 KB), `QuartetApp.tsx` (50 KB): write a line against Fux's cantus, with live rule feedback and hints. Builds with dev server.
- `src/ui/ChoraleWorkbench.tsx` (45 KB) + `ChoraleStudy.tsx` (22 KB) + `ChoraleDiminution.tsx` (21 KB) + `ChoraleApp.tsx`: chorale levels 1-6, workbench for harmonising/embellishing a chorale line, diminution exercises.
- `src/ui/SoundDesk.tsx` (16 KB), `Fader.tsx`, `HFader.tsx`, `Knob.tsx`, `MasterBox.tsx`, `SynthRack.tsx`, `DrumBox.tsx`, `ContinuoBox.tsx`: THE MIXER (D40, D46, D100): strips per voice with volume, balance, mute, solo, per-strip synth, drums, continuo, master, tuning. Wired to `src/audio/engine.ts` (46 KB mixer-aware engine) and `src/audio/chorale-performance.ts`.
- `src/ui/ScoreTools.tsx`, `PartsTools.tsx` (12 KB): versions of the line (O, I, R, RI, canon; D47) each on its own staff and strip.
- `src/ui/SavedPieces.tsx` (D49): save a piece with its whole mixer, synths, tempo.
- `src/ui/FermataEditor.tsx`, `FuxRef.tsx`, `FuxComparison.tsx`, `Scans.tsx` (page viewer of the 1725 print; its images deleted, D1075), `Tour.tsx`, `Tutorial.tsx` + `TutorialParts.tsx` (35 KB), `ListeningGuide.tsx`.
- `src/ui/WtcApp.tsx` (46 KB), `WtcStudy.tsx` (70 KB), `PreludeApp.tsx`, `PlanApp.tsx`, `AnswerApp.tsx`: fugue study, prelude and harmony, tonal answer exercises.
- `src/lab/` (Lab, Write, Trio, Wtc, Habits, Harmony .tsx, 168 KB) + `lab/index.html` + `vite.lab.config.ts` + `tools/build-lab-artifact.mjs`: the "choices lab" page (separate from the game's lab.html). Builds with its own config.
- Analyzers (run with node/python): `tools/lab/*-study.ts`, `choices-report.ts`, `difficulty-report.ts`, `study-report.ts`; `tools/fux_import/*` (dataset build/validate); `tools/chorales/*`.
- Game-side relatives that DO ship: the game's mixer ("My Fugue" mixer, D720, M/S/levels per voice, MP3 export D722) and sound picker are rewrites in src/bench/takes and src/touch, not the study app's code.
- Tests: `test/fux-dataset`, `second-species`, `compare-fux`, `rule-demos`, `m1-rules`, `trio-verdict`, `trio-staves`, `continuo*`, `chorale-*` (level1/2/5/6, study, listening, commentary, performance), `d1006`, `d679`, `d728`, `d1143`.

## 4. Top 5 to bring into the game (all without adding a note to Bach)
1. Bach's chorale habits as "why that note": from PRINCIPLES/KIRNBERGER/cadence plans and the chorale commentary, the game could say, on request in the piece card, what a cadence or a falling-fifth bass is doing, so the player hears the harmony behind the line they play.
2. Chorale mode on the touch game: the 370 chorales (already analysed, with fermatas and commentary) as whole pieces to play with thumbs, with the performance engine (chorale-performance.ts) giving breath at the fermatas.
3. The Fux rule checkers as a listening-only "Is this line legal?" feedback in the free-play and improvisation gestures: the game quietly marks parallel fifths or a dissonance not prepared in what the player invents, never altering Bach's own notes.
4. The mixer's solo/mute/balance logic (D40/D46) and per-voice strips folded into the game's My Fugue mixer: let the player solo the bass or the subject while the notes stay exactly Bach's.
5. Fux's own two-voice solutions and the "compare with Fux" check as a short practice mode (cantus given, the player plays the second voice by thumb), a gentle apprenticeship that leads into the fugues.
Also worth a look: the continuo realizer (figured bass under chorales), and the voice-leading "choices" model for hints.
