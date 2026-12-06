# L1. Lift as it is now (code reading, 6 Dec; read-only; nothing run)

Marked UNCERTAIN where I did not run it. Cites are src/ paths from the repo root.

## 1. Every mechanism that shapes a subject entry

Subject notes are found by `SubjectCues` (subject-fx.ts, from the expert entries D493: subject, answer, every theme, not countersubjects). Player and band both use it.

| # | Mechanism | Where | Default | Decision | Numbers |
|---|---|---|---|---|---|
| 1 | Level: player's subject notes forward | player-lift.ts:30 `PLAYER_ENTRY_DB`; applied proto-game.ts:2925-2930 `balanced()`, called from game/play.ts:119 | ON, all players, right or wrong note alike | D508 | +2 dB per note, by its place in the score |
| 2 | Level: band's subject notes forward | player-lift.ts:32 `BAND_ENTRY_DB`, `entryGain` :104-109; applied game/step.ts:233 (`sv.sn ? entryGain(false, palette entryDb)`) | ON | D508 | +1 dB; 0 where Busoni's palette `entryDb` > 0 (his marcato brings it out) |
| 3 | Standing level of the player's voice (not entry-specific) | player-lift.ts `liftDb` :80-85, table player-lift-data.ts (OWN_LOUD per piece/sound; SOUND_LOUD fallback by voice count), solo pieces player-lift-solo.ts | ON | D487 -> D508, D703 (phone/computer paths), D851/D911 (solos, +1 target) | match to the band's own sounding of that voice, clamped -5..+6 dB (`LIFT_MIN_DB/MAX_DB`); median -0.3 dB |
| 4 | Band trims for buried inner voices | `bandTrimDb` :88-94; used via `trims` in step.ts:233 | ON | D508 | a band voice > 2 dB under the loudest is brought up by the rest, max 6 dB |
| 5 | Player tone shelf (bright voice shelved down) | `playerToneDb` :96-101; proto-game.ts:297 `this.tone` | ON | D508 | 0 to -3 dB shelf, only where the player measures > 1.5 dB brighter than the band (11 of 166 voices) |
| 6 | Timbre cue: subject +3 dB shelf, crisper attack (shelf +6 dB for 50 ms; synth attack halved), others -2 dB shelf and -0.5 dB level | subject-fx.ts:112-122 `emphasis`, `dulling`; scaled by register (top voice 0.35, inner/bass 1.0) | **OFF** (`LAB_DEFAULT.subject:false`, subject-fx.ts:36) | D213 on, D293 switched off | only reachable from the bench's gear menu (LabSettings, `tb-lab-v1` in localStorage, read at game start) |
| 7 | Layer effects on the subject ("soft background layers", per fugue) | subject-fx.ts `TAILORED` :169 (I/1, 2, 4, 5, 8, 10, 11, XIV, per subject), `GENERIC` for the rest; `playFx` :466; applied step.ts:404 (band) and game/play.ts:200 (player, `lead` true) | **ON** (`LAB_DEFAULT.effect:true`) | D213, D221, D293 kept it | layers 0.03-0.07 against 0.4 (-16 to -22 dB); echoes/doubles 0.14-0.28 of the note; `room` send. Kinds: octave sine, FM ping, detuned double, slapback, bell, 16' pedal |
| 7b | ...but synthesized layers are skipped on real instruments | subject-fx.ts ~:470 `SYNTH_LAYERS.has(l.kind) continue` | ON | D505 | so on a sampled/real sound only the "echo" and "halo" kinds (voice's own instrument) and the room send survive. UNCERTAIN how many fugues that leaves with audible layers on harpsichord |
| 8 | Vibrato on subject | subject-fx.ts:114 `l.vibrato` | OFF | D213 | 6-12 cents at 5.3 Hz |
| 9 | Stereo: entering voice toward the centre | subject-fx.ts:124-126 `stereoOf` | OFF | D213 | pan x 0.35 |
| 10 | Phrasing weight | phrasing.ts ~:543-556: `subj = 1` (was 1.15); the shape is `weight(1.12 / 1.04 / 0.94 by metrical place) x arch(0.92-1.08)` | subject carries no boost | D293 | `inSubject` is recorded but not used for level |
| 11 | Busoni palette `entryDb` / `othersDb` | game/proto-game.ts `lineAt` ~:2955 (`W.subject.has(...) ? pal.entryDb : pal.othersDb`) | ON where a Busoni reading plays (`whole`) | D385-D394 | per-palette dB; a "marcato" palette lifts the entry itself, which cancels #2 |
| 12 | Band makes room | room-make.ts `ROOM_MAKE` :11-34, flag `MECH.bandRoom` (bench/mechanics.ts:370 is `true`; bench/new-mech.ts:44 `lockMech`, the developer view on unlocked devices; the comment says "off for every player" but the literal says true: UNCERTAIN what the shipped default is) | triggered only when the player's held line rises > 2 dB above its normal level (free bow / free breath) | D1750 | band lines within 7 semitones lifted 0.6 dB per dB of rise, cap 6 dB; bass 0.5 x rise; player's 2.8 kHz dip 0.4 dB per dB, max 6. **Not entry-triggered**; irrelevant to a scripted offline entry unless freeBow is on |
| 13 | Timing | none for entries. Only unrelated timing: tempo warp, rit, singer jitter (step.ts:226). **No agogic or early-onset treatment of an entering voice exists.** | | | |
| 14 | Articulation | Busoni slurs/dashes and the character per fugue (docs/ARTICULATION-REPORT.md section 1); not entry-specific | | D385-D394 | |

Note on D293: "no level boost in the phrasing" is honoured in phrasing.ts, but D508 later put back +2/+1 dB at the player/band bus. The owner's D293 wording ("not by making it louder") and D508's ("dominant when it's playing the subject") are in tension; D508 is the later and the live one.

## 2. Switches for the four offline versions

No env flag named WTG_NOLIFT exists in code. It appears only in a comment in tools/touch/player-lift/build.ts:2 (and D508's text). What exists is `BALANCE.raw` (player-lift.ts:47): scan.cjs:71 sets it when `APPLIED` is not `1`. **BALANCE.raw = true makes `liftDb`, `bandTrimDb`, `playerToneDb` and `entryGain` all return neutral, i.e. it removes the whole balance (items 1-5), not just the entry lift.** It does not touch items 6-12.

`render.cjs` (the listening-session renderer) does not set BALANCE.raw and has no flag for it (grep: no match). `LIFT_DB=<dB>` there (render.cjs:52, :126-127) only adds a gain on the player's bus `ch.mine`. Its other useful knobs: `PLAYER=<voice>` (:86, plays that voice through the player's own path, so `balanced()` runs), `MUTE`, `FROM_BAR/TO_BAR`, `READING=`, `NO_READING=1`, `ARTIC=`, `NOTES=1 SCORE=1` (note log).

PLAYER_ENTRY_DB and BAND_ENTRY_DB are `export const`, so they cannot be changed at run time from a page.evaluate (ES module exports are read-only bindings). Cleanest: add one small hook in player-lift.ts, e.g. `export const ENTRY = { player: 2, band: 1 }` read by `entryGain`, plus a `LIFT_MODE` env in render.cjs that sets it before the game starts (same place as the BALANCE.raw line in scan.cjs). UNCERTAIN whether a test reads the constants by name (test/*-src.ts reads source text); check `grep -rn PLAYER_ENTRY_DB test/` before changing.

Proposed recipe (needs that one hook; nothing is built):

| Version | What to set |
|---|---|
| (a) no lift | entries 0 dB for both (ENTRY = 0/0). If "no lift" should also mean no balance table, add `BALANCE.raw = true` (scan.cjs:71 style), which is what D508's raw scan did. State which in the page: I recommend entries-only off, balance kept, so the clips differ by the one thing under test; use full raw only as a fifth control |
| (b) as now | defaults; render with `PLAYER=<voice>` where the player plays the voice that carries an entry, else band-only (then only +1 dB) |
| (c) player's voice only | ENTRY = player 2, band 0. Needs `PLAYER=<voice>`; in the same render the band's other entries are at 0 |
| (d) subtler | hook points below |

For (b) vs (a) to be heard at all, the player's voice must be the one that states the subject: render once per voice-with-entry or choose passages (FROM_BAR/TO_BAR) where a voice enters.

Hook points for subtler variants (no notes added; all keyed on the existing `SubjectCues.note(voice, on)`, a Map lookup by `voice:on`):

1. Timing: band notes are scheduled in game/step.ts around :221-240 (`at`, with `atV = ... at + voxJitter` at :226 as a ready precedent for a per-note onset shift). Add `+ entryAdvanceMs` when `sv.sn?.head` (first note) for band voices. For the player's own notes the onset is the thumb's; a shift would have to be applied in game/play.ts near :116-119 (where `sv` is computed), so a player's early onset is scheduling-only (UNCERTAIN: whether `chip.note` accepts an `at` earlier than `currentTime` safely; offline render is fine).
2. Articulation: `SubjectNote` already carries `head`, `leap`, `long` (subject-fx.ts:30-ish). The length of band notes is set at step.ts:404 (`len + ext`); an entry-note length or attack change goes there. Play has `crisp` (attack) and `tone` (shelf) fields already wired (chip.ts); `emphasis()` (subject-fx.ts:112) is the one function that sets them, so a subtler version is `LAB_DEFAULT.subject = true` with smaller numbers (a ready-made timbre variant, off since D293).
3. Spectral / unmasking: `dulling(w)` (subject-fx.ts:119) already lowers the shelf of the other voices during an entry by up to -2 dB; a narrow cut in the masking voices near the entering voice's fundamental is the same hook (`Play.tone` is a high shelf only; a notch would need a new Play field in chip.ts). Room-make's per-register-bucket gains (room-make.ts, `bucket: 3`) are an existing frequency/register unmasking structure that could be keyed on an entry instead of the player's rise.
4. Stereo: `stereoOf` (:124), exists, off.

## 3. Offline render and check tools

- `tools/touch/player-lift/scan.cjs` (header lines 1-25): renders the real game offline (OfflineAudioContext stepped every 512 samples at 24 kHz) with a driver playing the player's voice, per voice alone through the band chain; K-weighted and phone-speaker levels; brightness over 2.5 kHz; per-2-s stretch levels. Needs Playwright (`PLAYWRIGHT` or /opt/node-tools) and a dev server with no hot reload on PORT 5300. `APPLIED=1` = balance as the game applies it; unset = raw. `DESKTOP=1` computer path. Output feeds tools/touch/player-lift/build.ts (writes player-lift-data.ts). Best tool for measuring masking/inner-voice audibility before and after.
- `tools/touch/listening-session/render.cjs`: the listening-page renderer (README.md there). `LIST=pieces-B.json PORT=5300 node render.cjs <out dir> [piece...]` writes per clip `.f32` plus `.json` (and note log with `NOTES=1 SCORE=1`). 32 kHz by default, mono per file, phone context, `MAXS` 70 s.
- Encode: data/sources/schuebler/listening/encode.cjs (-20 LUFS, 96 kbps), `tools/touch/listening-session/encode-mono.cjs`.
- Page builders: `build-page.cjs` + `page-template.html`; newer ones `build-thin-trial-page.cjs` + `thin-trial-template.html`, `build-keys8-page.cjs`, `build-artic-page.cjs`.
- Machine checks (the CLAUDE.md rule): most complete recent example is `thin-trial-check.cjs` (D1571, thin-texture trial; header lines 1-8): (1) every written note sent once per variant, (2) each line alone has a clear fundamental at the written pitch, not silent, little hiss, (3) B differs from A only at the notes the rule touches, (4) no masking: at each note's fundamental the line's energy stands above the other line's (spectral separation, Goertzel `gz`), (5) C differs from B only by the room. Its clip list is the `CLIPS` array; inputs are `NOTES=1 SCORE=1` render dirs. Also `ornament-ab-check.cjs`, `keys8-check.cjs`, `artic-check.cjs`, `tempo-ab-check.cjs`, `drums-ab-check.cjs` for other patterns. Copying thin-trial-check.cjs and swapping the variant rules ("differ from A only on subject-entry notes, by the amount claimed") is the shortest path. A lift check must also assert that (c) differs from (b) only in band-entry notes and (a) from (b) only in entry notes (level diff on those windows, none elsewhere).
- Ledbetter data: data/wtc/ledbetter-claims.txt, ledbetter-sections.json; entries: data/wtc/expert-entries.txt (D493, source keys P Prout, I Iliffe, ...).

## 4. Fugues with the best evidence in the repo

Sources per fugue (all 48 have): Busoni's printed reading, docs/wtc/readings/busoni/wtcNfNN-busoni.json (slurs, dynamics, hairpins, dynamicPlan); Riemann (marks, explicit in all of Book I and most of Book II); Bodky (explicit for nearly all, with registrations and tempo); Keller (explicit articulation only in 12 of Book I and 8 of Book II); expert entries (D493); Ledbetter claims; Ishizaka timings for all Book I (data/recordings/ishizaka-book1.json, per-beat ticks for the 24 fugues in ishizaka-ticks.json), Loesser timings for Book II (data/recordings/loesser-book2.json). Timings are alignment data, not analysed dynamics: **I found no analysed loudness/entry-emphasis data from recordings** (README says "nothing here was taken from recordings" for the readings). No per-fugue lift study exists; D508's scan is the only per-fugue level evidence (every voice of the 48 fugues, 166 runs).

Per-fugue prose: docs/research/thin-textures/ covers preludes, inventions, sinfonias, with PER-PIECE-DEFAULT.md; its WTC rows are preludes mostly (UNCERTAIN whether fugue recipes exist there; the wtc2p18.md I opened is the prelude). Entry/answer studies: docs/wtc/exposition-study.md, answer-study.md, structure-study.md, countersubject-study.md, docs/design/SUBJECT-FORMS.md.

Recommended five (computed table: docs/wtc/FUGUES.md; Keller marks from docs/wtc/readings/keller*.json):

1. **II/18 G# minor (3 v, 143 bars, S-A-B, 12 entries, 1 stretto)**: the inner-voice problem itself. D508 was written on it: alto -25.9 dB when the player had the soprano, soprano -20.2; "the alto is almost inaudible". Keller explicit, Bodky explicit, Loesser timings, harpsichord sampled, piece's own OWN_LOUD row. Best test of "alto entry not buried".
2. **I/6 D minor (3 v, 44 bars, S-A-B, 26 entries incl. 11 inversions, 14 stretti)**: stretti and inversions, so entries overlap; Keller, Bodky and Riemann all explicit; Ishizaka ticks; Busoni; sound is chip per piece-sound table (UNCERTAIN: check line 118-126 of piece-sound.ts). Lift matters when two voices state the subject together.
3. **I/20 A minor (4 v, 87 bars, A-S-B-T, 41 entries, 20 inversions, 21 stretti)**: densest entry texture of Book I; already has a period reading and machine-checked trial clips (docs/research/thin-textures/trial/wtc1p20-period.json, thin-trial-check.cjs), harpsichord sampled; Ishizaka ticks; Bodky and Riemann explicit (Keller none).
4. **I/2 C minor (3 v, 31 bars, A-S-B, 8 entries, no stretti, 52% episodes)**: the clean control: few, widely spaced entries, a lift should be easy to hear and easy to judge; Keller, Bodky, Riemann explicit; 2744-line Busoni file; also in the thin-trial set (figure rules) with a machine-check pass in place; Ishizaka.
5. **I/1 C major (4 v, 27 bars, A-S-T-B, 24 entries, 12 stretti)**: four voices with an inner-voice entry at each exposition step (tenor entering third), the best-known fugue, tailored layer effect exists (D213 TAILORED I/1: "4' FLUTE"), so (b) includes the layer; Keller by rule, Bodky rule, Riemann explicit; Ishizaka; harpsichord sampled. Alternative for a 4-voice dense case: I/16 G minor (A-S-B-T, 15 entries, 5 stretti) or II/9 E major (4 v, 6-note subject, 8 diminutions, 14 stretti; Keller none; Bodky and Busoni).

Variety achieved: 3 voices (II/18, I/6, I/2) and 4 voices (I/20, I/1); stretti heavy (I/6, I/20, I/1) and none (I/2); inversions (I/6, I/20); long fugue (II/18) and short (I/2, I/1); one tailored-layer fugue (I/1) against GENERIC ones. Check before building: that each has an `OWN_LOUD` row on its sound (every wtc1p01..wtc2p24 key appears in player-lift-data.ts, so yes) and that the passages chosen (FROM_BAR/TO_BAR) fit MAXS 70 s.

## Open items
- UNCERTAIN: shipped default of `MECH.bandRoom` (mechanics.ts:370 true vs. comment "off for every player"). Irrelevant to offline renders unless freeBow/freeBreath are on.
- UNCERTAIN: no script found that compares loudness of subject notes vs others in a rendered clip (scan.cjs measures per-voice, per-2-s windows, not per-entry); a per-entry level report would need a small addition using the NOTES/SCORE log.
