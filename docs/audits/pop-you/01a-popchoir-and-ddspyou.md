# 01a: POP CHOIR's pipeline and the DDSP STRINGS + YOU precedent

Labels: READ = code/docs at file:line; MEASURED = a number with the command to repeat. No source file was changed.
(D1377 is not a row of its own: its level lesson is inside row D1376, `docs/decisions/D1300-D1399.md:54`.)

## PART 1: POP CHOIR

### 1.1 Registration, name, picker path
- READ: preset `popChoir`, name "POP CHOIR" = a clone of SOLO VOICES with `pieces: undefined` (`src/touch/sound/presets.ts:976`). It sits in the PROTOTYPES list, not PRESETS; it survives `playerSound` only through `OFFERED_PROTOTYPES` (`src/touch/sound.ts:42`).
- READ: offered per piece by `pieceExtraSounds` (`src/bench/capella-sounds.ts:29-37`): `POP_CHOIR_PIECES = Object.keys(POP_CHOIR_INDEX)` (:23), sound `["popChoir","POP CHOIR"]` (:24). On the Mass it is appended after CAPELLA's sounds (:36).
- READ: picker group VOICES = `["vocalSynth","soloVoices","popChoir"]` (`src/bench/SoundSelect.tsx:22`). Exact path (D1360, D1365): piece › SOUND › VOICES › POP CHOIR.
- READ: blurb `sound-blurbs.ts:163` ("AI pop singers: Saiun, Mimosa, Luther, Tiger Royal"); audition clip list `sound-blurbs.ts:206`; tuning A = 440 equal `instrument-tuning.ts:65`; no drums `drum-library.ts:191` (`["none"]`); LISTEN's three-step mode `listen.ts:118` (RECORDED_SOUNDS).
- READ: `CREDITS` (`src/touch/sound/credits.ts:135`) has no popChoir entry (grep "Saiun" in src finds only the blurbs and a comment); D1360 says "credits in the picker's blurb", D1346 requires credit by exact name.
- Offered on 38 pieces: MEASURED `grep -c . tools/playback/popchoir/offered.txt` (40 lines = 2 comment lines + 38 ids); `ls public/recorded/popchoir | wc -l` = 38. Not all WTC: I/8, I/14, II/16-24 absent; bwv772 included (offered.txt). `src/bench/game/pop-choir-pieces.ts` is generated (`python3 -I tools/playback/popchoir/build.py --register`), 38 entries `{lines, seconds:{slow,default,fast}}`.

### 1.2 Stem files
- READ: path `public/recorded/popchoir/<id>/<step>-solo-v<k>.ogg`, step in slow|default|fast, k = line index 0..lines-1 (top line = 0); plus `index.json` per piece (per step: lines, files{solo-vK:{peak_db,kb}}, len). Shared room `public/recorded/ir/pop-plate.wav` (`recorded-band.ts:46`, `POP_ROOM`). Format E (D1363/D1364): Opus 16 kbps mono 24 kHz in Ogg, dry, levelled, each starting PRE_S = 0.5 s before tick 0, ending END_RING_S = 3.5 s after the end (`tools/playback/popchoir/build.py:1-22`).
- READ: three recorded speeds = SLOW, NORMAL (file name "default"), FAST = the piece's own `stepTempi(id)` (`recorded-band.ts:122-125` `recordedStep`: a bpm matches only within 1e-6). Fugue I/1: 37, 49, 69 bpm (D1360).
- MEASURED `du -sh public/recorded public/recorded/popchoir public/recorded/wtc1f02` -> 278M, 145M, 2.3M. `find public/recorded/popchoir -name '*.ogg' | wc -l` -> 390 (= 3 steps x sum of lines). Fugue I/1: `du -sh public/recorded/popchoir/wtc1f01` -> 3.5M (12 files, 176-447 KB each). Lines per piece 2-5.
- READ: the test `test/d1360-pop-choir.test.ts:61` forbids anything else in a piece's folder (only `<step>-solo-v<k>.ogg` + `index.json`).

### 1.3 How the game mixes the stems live
- READ: the clock. `recordedUrl(id, sound, bpm, played, phone, {mute, backs})` (`recorded-band.ts:107-120`) returns `recorded/popchoir/<id>/<step>-<who>.stems`, `who` = `all` (nobody played: LISTEN) or `v<k>` (exactly one played voice that is in `r.voices`). `stemUrls` (:123-130) turns it into one url per line and `skip` = k (null for "all"). `loadRecorded` (:199-218) fetches and decodes every line's track plus the room; a phone decodes at 24 kHz (`decoder`, :185), a computer at its own rate; one set is kept in `cache` at a time.
- READ: skip mechanism = `RecordedBand` constructor (`recorded-band.ts:313-322`): `audio.bufs.forEach((b,k) => { if (k === audio.skip) return; ...})`. The player's line gets no source in the band. Every other line k plays through `lineChain` (:241-268): per-line gain -> (phone only: highpass 120 Hz, `PHONE_HP_HZ`, :238; and on the LOWEST line a +6 dB high shelf from 700 Hz, `PHONE_BASS_SHELF`) -> StereoPanner at the line's seat -> `chip.recordedIn()`; the same filtered signal also goes to the room send.
- READ: seats = SOLO VOICES' row by line count, `POP_PANS` (`recorded-band.ts:48-53`): 2: -0.1/0.1; 3: -0.15/0/0.15; 4: -0.18/-0.06/0.06/0.18; 5: -0.2/-0.08/0.04/0.16/0.06.
- READ: room. `roomSend` (:271-283): mono send -> ConvolverNode (normalize=false) on `pop-plate.wav` -> gain so the wet energy is `WET_DB` under the dry: computer 13 dB, phone 15 dB (:259; same numbers in build.py:33). One room under every line (including the player's own, in `PreparedLine`). Applied inside the band's own graph, before `chip.recordedIn()`.
- READ: levels. The stems are levelled alike (voiced RMS) and the whole set targeted at `TARGET_LUFS = -16.5` (computer mix, peaks under -1 dBFS in both mixes) at build time (`build.py:30-31,5-15`); the game applies no per-line gain beyond the seats. `recordedIn()` is a bus with gain `1 / 0.4 / REC_CHAIN` (`src/touch/chip.ts:262-268`) so it meets the live band's loudness after the master's soften (REC_CHAIN measured +3.3 dB, comment at chip.ts ~255). Each source fades in over 8 ms on start (`recorded-band.ts:393-396`).
- READ: tuning: stems rendered at A = 440 equal; preset tuning forced to that (`instrument-tuning.ts:65`).
- READ: sync. `RecordedBand.frame` (:331-369), called each frame (`src/bench/game/step.ts:122`): file place = `timeAt(tick) - timeAt(0) + PRE_S`; if the playing position and the clock part by more than `DRIFT_S` = 25 ms (WAIT FOR ME holds, a jump) it fades out over `HALT_S` 0.3 s and restarts when the clock runs steadily (two frames, same anchor); a restart a few ms before the stop point resumes at the stop point (the clock is moved up, `g.anchorAt -= d`). Pause: `stopAll` (`repeat.ts:109`). End: 3.5 s ring. Live band notes at or after `fromTick` are not sounded live (`step.ts:195`, `covers`).
- READ: the Opus pre-skip: `encoderLead` (:296-298) reads 312/48000 s only where the browser left it in (duration longer than the index.json `len` by >4 ms).

### 1.4 The player's own line ("unmasked", prepared-line.ts)
- READ: BenchApp, when the recording is ready, builds `g.prepLine = new PreparedLine(ch, buf, buf.skip)` if `!ls && isStems(buf) && buf.skip !== null` (`src/bench/BenchApp.tsx:861`). It plays the player's own stem (`stems.bufs[skip]`) through the same seat, phone filters and room as the band (`prepared-line.ts:92-98`), via `chip.recordedIn()`.
- READ: `play.ts:199-218`: if `self.prepLine` exists, a RIGHT note (`v.ok`) calls `prep.strike(self, h.k, i)`, a wrong note sounds nothing (`h.sounds = []`), no subject-effect layers (`h.fx = []`), none of the live sound paths run. Missed notes: nothing is struck, so silent (D1344).
- READ: timing "way C" (`prepared-line.ts:34-60,115-157`): slice = the note from `CONS_S` 0.07 s before onset to the next note's consonant (or note end + `TAIL_S` 0.12 s before a rest); touch early -> waits for the beat; up to `JOIN_LATE_S` 50 ms late -> joins in place; later -> sings the note from `FRESH_BACK_S` 30 ms before the onset (late); next slice takes over by a `XFADE_S` 30 ms crossfade; an early lift = curved fade `RELEASE_S` 0.25 s (setTargetAtTime), never past the note's end (D1344, D1345); a chord within the line is one slice (divisi in the recording, :122-126). `bend` is a no-op (:154): no gesture changes the sound.
- READ: `repeat.ts:111`: at a stop/failure `prepLine.stopAll(0.25)`.
- READ: `PLAYER_LIFT_DB = 1.2` (`recorded-band.ts:84`) multiplies `ch.mine.gain` when a band is taken (`BenchApp.tsx:859`); it acts on live notes only (the prepared line goes through `recordedIn`, level fixed in the files).

### 1.5 Fallbacks and special cases (what plays instead)
All READ at `recorded-band.ts:107-120` and `BenchApp.tsx:849-863` unless noted.
- Practice speed (any bpm not one of the three steps, e.g. TOOLS speeds): `recordedStep` null -> `recordedUrl` null -> the LIVE band (the `popChoir` preset = SOLO VOICES' sampled singers, `presets.ts:976`) and the live singer for the player. Test: `d1360-pop-choir.test.ts:65`.
- A voice muted (`o.mute` non-empty) or `backs` (`recordedUrl`'s `o.backs`): null -> live band.
- Two voices played: `who` null (`played.length === 1` required) -> live band.
- LISTEN (`ls`): `played = null` -> `who = all` -> every stem plays (no skip), no PreparedLine (`!ls`), no PLAYER_LIFT. LISTEN's tempo slider is replaced by the three steps SLOW/NORMAL/FAST (`listen.ts:118`, BenchApp.tsx:1026,1316).
- Takes: no recording under KIMIKO (`kimiko`), a take replay (`lt`), MY FUGUE's takes (`backs.length`), or a tempo map (`tempoMapSpecOf`): `rurl` is null (`BenchApp.tsx:849`) -> live band. Recording of the player's own takes (`takeable`, :879-ish) is separate from this and not changed by stems.
- Scoring: unaffected by the sound; correctness `v.ok` comes from the game's window logic; the prepared line only decides what sounds (`play.ts:215`). READ only; no scoring file names popChoir (`grep -rn popChoir src/bench/game/scoring.ts` -> none).
- While loading: the live band plays; when the set arrives mid-run `take(buf, late=true)` starts the band from the current tick (`fromTick`), and the PreparedLine is created at that moment; until then the player's notes sound on the live singer (comment `BenchApp.tsx:860`). `prepareRecorded` fetches at piece/sound/voice/bpm change (:762-774).
- If any track or the room fails to fetch/decode: `loadRecorded` -> null, `FAILED` set; `prepareRecorded` calls `prepared.current()` which loads the live instruments (:768); `recordedVoices` is reset so all instruments load (:851-855). The live SOLO VOICES singers play (D1364).
- Memory: one set (all lines of one step) is held in `cache`; a new url lets the last go.

### 1.6 Which lines/voices, singers, ranges
- READ: every line is playable: `voices = [0..lines-1]` (`recorded-band.ts:54-61`), no range or voice-type restriction (the player plays the written line).
- READ: cast by line count (`tools/playback/popchoir/run.py:34-40`): 1: S; 2: S, B; 3: S, A, B; 4: S, A, T, B; 5: S, A, T, B, C. S = Saiun (`Millefeuille_Saiun/reiru_core`), A = Mimosa (`mimosa_core`), T = Luther (`luther_core`), B = Tiger Royal (`TGM_TIGER/tiger_royal`), C (fifth line) = Tiger's `tiger_mystic`. So a 3-voice fugue is Saiun, Mimosa, Tiger: line index 0/1/2 -> S/A/B regardless of the piece's real voice names. Words: where the edition has them, else made-up "pop" syllables (`ds_any.py syl=pop`).
- READ: tools: `score.cjs` (game's clock at each step, ornaments realised, chords -> top note + divisi files, needs vite on :5300), `run.py` (batch: score -> ds_any.py per line/step, sections of <=170 s -> build.py -> check.py; BANKS env = the singers' voicebank folder, never committed), `build.py` (levels, mixes for the target LUFS, writes Opus stems + index.json; `--register` writes pop-choir-pieces.ts from offered.txt; `--convert`), `check.py` (each line alone: spectral test at the written pitch then pyin pitch track within 50 cents, 85 % pass; lengths; line levels within 3 dB), `offered.txt` (the ids offered).
- READ: terms (D1341, D1342, D1346, D1361): no voice built from a singer's output, no single-note sets, credit by exact name, sacred text allowed (D1361). This is why the player's line was ruled prepared, not live (D1342: owner on a live sampled alto: "B is awful and terrible"; D1340 had built it from a Chiaki sample set).

### 1.7 Test
- READ: `test/d1360-pop-choir.test.ts` (105 lines, 6 tests): offered/kept/A=440 (reads `capella-sounds.ts` as text); for every piece: files exist at each step and line, lengths match index.json, `recordedUrl`/`stemUrls`/`preparedUrl` shapes, only stems in the folder; Opus lead; `sliceOf`, `recEndOf`, `releaseOf` pure functions (way C, release 0.25). It does NOT test `PreparedLine` or `RecordedBand` against a real AudioContext; D1360/D1364's browser checks were manual (rendered against ready mixes: level within 0.15 dB, correlation 0.98).

## PART 2: DDSP STRINGS + YOU (the precedent)

### 2.1 What D1370/D1375/D1376 say
- READ D1375 (:52): MIDI-DDSP trial, Fugue I/2 bars 1-10. D1370 (:53): owner "go ahead with a, but also add DDSP STRINGS + you as a different mode, where you still get to play a modelled instrument". D1376 (:54): two sounds on Fugue I/2 only (picker SOUND › ENSEMBLES); lines rendered by MIDI-DDSP (16 kHz) at 53/70/98 bpm; built in format E by `tools/playback/ddsp/build.py` (a copy of popchoir's, TARGET_LUFS -25.7); 2.3 MB. DDSP STRINGS = band + player's line recorded (prepared). DDSP STRINGS + YOU = same band minus the player's line, the player's line live on STRING CONSORT's instrument (clone preset: bowing, gestures, MECH.bow, expression, readings as NOT_PERIOD, `ir` = pop-plate, +1.2 dB PLAYER_LIFT_DB), A = 440 equal.
- READ `src/touch/sound/presets.ts:981-982`: `{ ...stringConsort, id:"ddspStrings", name:"DDSP STRINGS" }` and `{ ...stringConsort, id:"ddspYou", name:"DDSP STRINGS + YOU", ir:"recorded/ir/pop-plate.wav" }`. Everything not overridden (slots, `by`, fx, pieces, slim) is STRING CONSORT's.
- READ band source: `RECORDED_BANDS.wtc1f02 = { sound:"ddspStrings", also:["ddspYou"], voices:[0,1,2], seconds, prepared:{pans:POP_PANS[3], room:POP_ROOM} }` (`recorded-band.ts:62`); `bandFor` (:67-72) returns it for either sound. Same `recordedUrl`/`stemUrls` path as POP CHOIR, so the band is the stems minus line `skip`, mixed in the plate by `roomSend`. Files in `public/recorded/wtc1f02/` (not under popchoir/), a piece may have both (D1364).
- READ the live line's room: preset `ir` -> `chip.loadRoom` (`BenchApp.tsx:770`) and the live effect convolver `irLike(preset().ir, hall)` (`src/touch/chip/chains.ts:241`); chip.ts:907 rebuilds the effect when the room arrives.

### 2.2 Level lesson (D1376, "Level (D1377)")
- READ: the band was first the POP CHOIR level (-16.5 LUFS; SOLO VOICES' live level on that fugue is -21.5), which would have made the sound louder than its neighbours and left the live line under it. Remedy: the band built at STRING CONSORT's own level on that fugue, -25.7 LUFS "the live trio as the game renders it (render.cjs, phone model)" (`tools/playback/ddsp/build.py:32` comment), so the live line sits in the band. PLAYER_LIFT_DB 1.2 (`recorded-band.ts:84`) was measured for CAPELLA 2 (D1319/D1313: live tenor 1.6 dB under the recorded singers on a computer, 0.9 on a phone). The method = render the live instrument through the game's engine (render.cjs, phone model) and match the band's integrated loudness to it. READ only the comment; I did not find a stored measurement of the live YOU line against the band (no command is recorded). Not MEASURED here.
- Machine check of the DDSP stems: `tools/research/ai-instruments/check_piece.py` (notes within 100 cents on 97-100 %, median error 9-19 cents, harmonic-to-noise 12-19 dB violin/viola, 7-11 dB cello, no line masked: median 11-24 dB over others), D1376.

### 2.3 Test contents: `test/d1376-ddsp-strings.test.ts` (2 tests, 68 lines)
1. Both ids survive `playerSound` and `soundFor("wtc1f02")`; `presetById` names; tuning A=440 equal; both in `BOWED_PRESETS`; `capella-sounds.ts` text matches `DDSP_PIECES`, `DDSP_SOUNDS`, and the `pieceExtraSounds` branch (read as source).
2. `RECORDED_BANDS.wtc1f02` sound/also/voices; `index.json` lengths = `recordedSeconds`; for both sounds, every `who` (null, v0-v2) and phone/computer: a url, three stems exist; `preparedUrl(P,"ddspStrings",..)` = `recorded/wtc1f02/<step>-solo-v<v>.ogg` and exists, `preparedUrl(P,"ddspYou",..)` is null; `recordedUrl` null at a practice speed (50 bpm), for STRING CONSORT, and with a voice muted; room file exists.

### 2.4 An apparent hole in the precedent (READ, UNVERIFIED AT RUNTIME)
- READ: `preparedUrl` (the function that tells a prepared line from a live one: `recorded-band.ts:133-139`) is used only by tests (`grep -rn preparedUrl src` -> only its definition). The game decides "prepared line" in `BenchApp.tsx:861` by `isStems(buf) && buf.skip !== null` with no check of the sound. For `ddspYou`, `recordedUrl` returns a `.stems` url with `v<k>` exactly as for POP CHOIR, so `g.prepLine` appears to be created for DDSP STRINGS + YOU too, and `play.ts:199-218` would then route the player's right notes to the recording and make wrong notes silent, i.e. no live instrument. This contradicts D1376's description and its test ("YOU: the player's line is live" asserts only `preparedUrl`). I did not run the game to confirm. A POP CHOIR + YOU build must check this first: the gate `buf.skip !== null` needs a "this sound plays the player's line prepared" condition (e.g. `bandFor(id, sound).sound === sound`, the logic `preparedUrl` already has).

### 2.5 Every file that names `ddspYou` (grep -rn "ddspYou" src test tools)
| file:line | what the edit does |
|---|---|
| `src/touch/sound/presets.ts:982` | the preset: a stringConsort clone with its own id, name, and `ir` = pop-plate |
| `src/touch/sound.ts:42` | OFFERED_PROTOTYPES: lets `playerSound`/`offered` keep it (the D1311 trap) |
| `src/bench/capella-sounds.ts:27` | `DDSP_SOUNDS` pair (id, name); `DDSP_PIECES` (:25) gates which piece offers it; branch in `pieceExtraSounds` (:33) |
| `src/bench/SoundSelect.tsx:18` | puts it in the ENSEMBLES group (a sound in no group goes under MORE) |
| `src/touch/sound-blurbs.ts:174` and `:208` | one-line blurb in en/pt/es; audition-clip list entry (`public/audition/ddspYou.mp3`, `clips.json:271`) |
| `src/bench/game/recorded-band.ts:62` | `also: ["ddspYou"]` on the piece's RecordedBand: same stems, band minus the player's line |
| `src/bench/listen.ts:118` | RECORDED_SOUNDS: LISTEN shows SLOW/NORMAL/FAST instead of a slider |
| `src/touch/instrument-tuning.ts:34` | A = 440 equal (the recording's pitch; else the instrument's default would detune the live line) |
| `src/touch/drum-library.ts:170` | `["none"]`: no drums choice |
| `src/touch/sound/expression.ts:14` | DYNAMIC_SOUNDS: whole-reading dynamics reach this sound |
| `src/touch/touch-expr.ts:43` | expression kind "singers" (the bow's pressure/messa); `:238` the soft/loud level range [-3.5, 1.5] dB |
| `src/touch/consort-stops.ts:38` | CONSORT_PRESETS: the consort's stops (articulation) |
| `src/touch/readings.ts:182` | NOT_PERIOD: no period reading marks (D1187/D1188), the modern strings |
| `src/bench/bowing.ts:15` | BOWED_PRESETS: MECH.bow, bowing |
| `src/bench/glenn.ts:80` | touch family "bowed" for the glenn mechanics; `:269` TOUCH_FAMILIES "strings" (gesture set of Batch 3) |
| `src/bench/slide-sound.ts:147` | slide sound family "bowed" (glissando timed by the thumb, D1073) |
| `test/d1188-period-by-sound.test.ts:22` | the NOT_PERIOD list asserted verbatim (must be edited) |
| `test/d1295-listen-helpers.test.ts:143` | RECORDED_SOUNDS list asserted verbatim (must be edited) |
| `test/d1376-ddsp-strings.test.ts` | the new test file (2.3) |
| `tools/`: none | (no tool names it; the stems are made by `tools/playback/ddsp/build.py`, `tools/research/ai-instruments/`) |
`ddspStrings` appears in the same files (all the lists above) plus `presets.ts:981`.

### 2.6 The D1311 trap
- READ (`docs/decisions/D1300-D1399.md:22`): D1310 offered CAPELLA in every picker, but `playerSound` (`sound.ts:45-48`) keeps only ids in `PRESETS` (plus RETIRED stand-ins) and returned "chip" for anything else; sounds in `PROTOTYPES` (presets.ts) are not in `PRESETS`, so a chosen CAPELLA was silently replaced by CLASSIC CHIP (owner, 2 Dec: "i cannot choose capella ... it doesn't behave as the other buttons do"). Fix: `OFFERED_PROTOTYPES` (`sound.ts:42`). `soundFor` (`src/touch/piece-sound.ts`) goes through the same `offered`. Rule since D1318: any new sound in PROTOTYPES must be added to OFFERED_PROTOTYPES; both D1360's and D1376's tests assert `playerSound(id) === id` and `soundFor(P, {[P]: id}, "chip") === id`. A new clone sound that skips this falls back to CLASSIC CHIP.

## Cost of a new sound today (files a clone-sound like ddspYou had to touch)
Required by the precedent (READ, 2.5):
1. `src/touch/sound/presets.ts` (the preset, plus `ir` if it has a room)
2. `src/touch/sound.ts` (OFFERED_PROTOTYPES)
3. `src/bench/capella-sounds.ts` (which pieces offer it, and the name pair)
4. `src/bench/SoundSelect.tsx` (picker group)
5. `src/touch/sound-blurbs.ts` (blurb en/pt/es + audition list) and `public/audition/<id>.mp3` + `public/audition/clips.json`
6. `src/bench/game/recorded-band.ts` (`also`, or a new RecordedPiece/band) and `src/bench/BenchApp.tsx:861` (the gate of 2.4)
7. `src/bench/listen.ts` (RECORDED_SOUNDS) if its band is recorded
8. `src/touch/instrument-tuning.ts`, `src/touch/drum-library.ts`
9. Clone-specific, by the instrument it copies (ddspYou copied a bowed string): `src/touch/sound/expression.ts`, `src/touch/touch-expr.ts` (2 places), `src/touch/consort-stops.ts`, `src/touch/readings.ts`, `src/bench/bowing.ts`, `src/bench/glenn.ts` (2 places), `src/bench/slide-sound.ts`
10. Tests that assert lists verbatim: `test/d1188-period-by-sound.test.ts`, `test/d1295-listen-helpers.test.ts`, plus a new test file as d1376's
11. Docs: `docs/decisions/D1300-D1399.md` (a D-row), BACKLOG/SESSIONS.
Also: `src/touch/sound/credits.ts` for credits (POP CHOIR has none in code). Total: 15-16 source files, 2 test files edited + 1 new, 1 audio clip + json, plus the stems (`public/recorded/...`, built by tools) and a version bump (`src/bench/version.ts`) at deploy.
