# 03: The design of POP CHOIR + YOU (Phase 3: game designer + architect)

Concrete enough to build from. "READ" marks what exists; everything else is proposed.

## 1. What the player hears and plays
- **The band:** POP CHOIR's own files for the piece, minus the player's line. This is the mechanism that already exists: `RecordedBand` skips `skip` (READ, `recorded-band.ts:313-322`). Same seats (`POP_PANS`), same plate (`public/recorded/ir/pop-plate.wav`, wet 13 dB under the dry on a computer and 15 dB on a phone), same phone filters (120 Hz high-pass; +6 dB shelf from 700 Hz on the lowest line). **No new audio.**
- **The player's line: live,** on CAPELLA's singer of the line's voice type, singing "ah". The line's role follows POP CHOIR's cast by line count (READ, `run.py`): 2 lines S B; 3 lines S A B; 4 lines S A T B; 5 lines S A T B, with the fifth on the bass singer. So the live voice is always the type of the AI singer it replaces (Saiun → soprano f7, Mimosa → alto f8, Luther → tenor m3, Tiger Royal → bass m8).
- **The room:** the live line goes through the same plate, given as the clone preset's `ir`, as ddspYou does. Its seat is the replaced singer's place in the row.
- **Phone mix and computer mix:** both exist for the band already. The live line goes through the game's own player path (`ch.mine`), which already has a phone and a computer form.
- **Tuning:** A = 440, equal temperament, forced by `instrument-tuning.ts` (popChoir's and ddspYou's entries, READ). CAPELLA's own default, A = 415, must **not** reach this sound; a test checks it.
- **The neutral syllable:** the player's notes are given the syllable {vowel "a", no consonants}, so that CAPELLA's vowel bend works (READ, `sampled-note.ts:133` needs `p.sung`). Nothing is pronounced, and no breath is added. Run legato (thumb to thumb), the notes are one tone, as CAPELLA's `voxRun` already does for a melisma.

## 2. The level of the live line against the choir (the D1377 lesson, measured, not guessed)
The problem (READ): POP CHOIR's files are made at -16.5 LUFS, and SOLO VOICES' live singers sit at -21.5 on the same fugue. Left alone, the live line would be about 5 dB under the choir. The DDSP precedent lowered its band instead. Here the band is POP CHOIR's approved mix, so the band stays as it is and the live line is set to meet it.

The method, as a tool (`tools/playback/popchoir/you-level.cjs`, new):
1. Render in the browser, through the game, on the phone model and on the computer model:
   - (a) the band without the line, plus the live line played by demo thumbs;
   - (b) the replaced singer's own file through the same seat, filters and room.
   Use three pieces (04-listening.md) and every line of each.
2. Per note, compare the live line's loudness with the replaced singer's, over the note's middle. Set one gain per voice type (S, A, T, B) so the medians are equal. These numbers go into a table in the preset, not into the files.
3. Check, per line:
   - no more than 5 % of notes under -6 dB against the choir (masking);
   - the "stands out" figure, which is the line's energy at its harmonics against the replaced singer's at the same loudness (02-instrument.md measured +4 to +5 dB on the upper lines), held at or under +3 dB, by lowering that voice type's gain no more than 3 dB.
   A line that fails both is reported, not forced.
4. The figures are printed on the listening page. The owner's ear has the last word; a later nudge is a "pure level refit".

The tool renders through the game's own path, so `PLAYER_LIFT_DB` (+1.2 dB on the live line whenever a recorded band plays, `BenchApp.tsx:859`) is included in what it measures. The table is set **with** that lift in place, and the two are not added twice (06-review.md §4).

This keeps D508: the gain is fixed per voice type, never tied to the score or to the player's success.

## 3. Which line the player plays
- **Any line**, as in POP CHOIR today (READ: `voices = [0..lines-1]`).
- **Range fit:** CAPELLA's singers cover soprano C4-A5, alto F3-D5, tenor B2-A4 and bass D2-F♯4, and the engine stretches 3 semitones past the last sample (`maxShift: 3`). The build adds a test: for every POP CHOIR piece and line, every written note is within the type's reach. A line that is not (likely a few tenor and bass notes in the 48 fugues) takes the neighbouring type's singer for the whole line, never note by note. That choice goes in the same table, and the test names each such line.

## 4. The name, the place, the blurb
- **Name:** **POP CHOIR + YOU** (id `popYou`), following DDSP STRINGS + YOU.
- **Place today:** each POP CHOIR piece › SOUND › VOICES › POP CHOIR + YOU, beside POP CHOIR.
- **When BACKLOG's "AI SOUNDS" group is built** (the owner's 3 Dec wish): AI SOUNDS › POP CHOIR + YOU, with POP CHOIR, DDSP STRINGS and DDSP STRINGS + YOU. Building that group is a separate small task; this sound should not wait for it.
- **Blurb (en; pt and es to follow):** "The AI choir sings every line but yours; you sing yours live. Push to colour the vowel. Voices: Saiun, Mimosa, Luther, Tiger Royal; your voice: VocalSet."
- **Credits:** add POP CHOIR's singers to `credits.ts`. READ: they are missing there although D1346 requires credit by exact name. This applies to POP CHOIR too.

## 5. Behaviour at the edges (READ: what POP CHOIR does, then what YOU does)
| Situation | POP CHOIR today | POP CHOIR + YOU |
|---|---|---|
| A practice speed (not SLOW, NORMAL or FAST) | the live SOLO VOICES band, the player on a live singer | the live band on **CAPELLA's singers, on "ah"** (the clone's slots; see §7), the player's line unchanged. INFERRED surprise: the choir's voices change at a practice speed, as they already do in POP CHOIR. Say so in the blurb's second line. |
| A voice muted, or two lines played | the live band | the same |
| LISTEN | every file, the player's included; SLOW / NORMAL / FAST only | the same. LISTEN on YOU is POP CHOIR's LISTEN, which is right: there is no "you" to hear. |
| Takes, KIMIKO, MY FUGUE's takes, a tempo map | the live band | the same. The player's own take records the live line, so **YOU makes takes possible** where POP CHOIR's prepared line cannot (INFERRED, a plus). |
| Scoring | untouched | untouched |
| The first seconds, files loading | the live band and the live singer, the files taking over from where the game is | the same. The live line never changes when the files arrive, so the switch is less audible than in POP CHOIR. |
| Files fail to load or decode | the live band | the same |
| A wrong note | silent (the prepared line) | **sounds, as a wrong note does on every live sound** (READ, `play.ts:190`: the wrong pitch). That is the point of YOU. A missed note is silent (D1344). |

## 6. Freedom: the gestures, and what is missing
On CAPELLA's singer today (READ):
| Gesture | What it does in this texture |
|---|---|
| Tap / lift | the note starts at the touch and ends at the lift; early, late, short or long, the player's own (POP CHOIR's way C made the recording wait for the beat; here nothing waits) |
| Thumb to thumb (legato) | one tone gliding to the next (20-50 ms), the sung legato |
| Slide | the portamento follows the thumb (D424, voices) |
| Push | the vowel darkens toward "oh" or brightens toward "eh", and eases back (D1308) |
| Flick, shake | nothing |

What is missing (INFERRED): the singer's own expressive devices. Proposals, **optional**, at most three:
1. **Shake → the singer's vibrato** (depth by the shake, eased back; a light vibrato after 0.55 s is already in the engine, `vox-vibrato.ts`). This is what singers do most. VOCAL SYNTH's lab shake (up to 30 cents) is the model.
2. **Flick → a sung accent:** a firmer onset, the glottal re-attack CAPELLA's AI renders use between vowels, kept within D508's "subtle".
3. **Push held long → messa di voce on the player's own note only** (a small swell and fade). This needs the owner's ruling: D1271 allowed phrasing for the band's singers only, "never on the player's own line". **So this one is not proposed unless he says so.**

## 7. Room for the later chooser
The instrument is named in **one table**: the clone preset's slots and `by` rows (`presets.ts`), which hold the five patches for S, S2, A, T and B, plus the level table of §2. Choosing STRING CONSORT, or a later instrument, then means:
- another clone with the other slots (as `ddspYou` is a STRING CONSORT clone);
- its gesture families (the `ddspYou` list in 01a §2.5);
- one more `also` id on the same band.

The band's code does not change. To keep that true, the build must not hard-code "the player's line is a singer" anywhere outside the preset. In particular, the BenchApp gate (§8) asks "does this sound play the player's line prepared?", never "is this a singer?".

## 8. The architecture, file by file
1. **Fix first (a bug in the live game):** `BenchApp.tsx:861` creates the prepared line for any stems. Gate it on `bandFor(f.id, sound)?.sound === sound`. This fixes DDSP STRINGS + YOU too (01-existing.md). Add a test that drives the gate itself (extract it as a pure function in `recorded-band.ts`, for example `playsPreparedLine(id, sound)`, and use it in BenchApp; the test asserts it for popChoir, popYou, ddspStrings and ddspYou).
2. `recorded-band.ts`: `pop()` gives `also: ["popYou"]`.
3. `presets.ts`: `popYou` as a SOLO VOICES clone with CAPELLA's singer patches in its slots (`capSop`, `capSop`, `capAlt`, `capTen`, `capBas`; seats as SOLO VOICES' `by` rows), `ir: "recorded/ir/pop-plate.wav"`, `pieces: undefined`, and the level table.
4. `sound.ts` OFFERED_PROTOTYPES: add `popYou` (the D1311 trap).
5. `capella-sounds.ts`: offer it wherever POP CHOIR is offered (`POP_CHOIR_PIECES`).
6. `SoundSelect.tsx` VOICES group; `sound-blurbs.ts` (en/pt/es; audition clip `public/audition/popYou.mp3` from bar 4, as POP CHOIR's); `listen.ts` RECORDED_SOUNDS; `instrument-tuning.ts` (A = 440 equal); `drum-library.ts` (`["none"]`); `credits.ts`.
7. The neutral syllable: where the player's note takes `Play.sung` (`sung.ts` sungAt / `play.ts`), on a sound whose patches are CAPELLA's and a piece with no words, return {vowel "a", no onset or coda}. Load only vowels a, o and e for the player (`setVowelsWanted`), and only "a" for a fallback band.
8. Gesture families. CAPELLA itself has **no rows** in `touch-expr.ts`, `expression.ts`, `glenn.ts` or `slide-sound.ts`. Those tables are keyed by sound id: `soloVoices` is in them, and `popChoir` is in none (06-review.md §1).
   - `popYou` needs its own row in each, as a sung family (like `soloVoices`), or it gets no gestures at all.
   - It is **not** in NOT_PERIOD or the bowed lists.
   - A test asserts each row exists.
8b. Effects and slimming:
   - The subject's effect layers (`play.ts:200`, `h.fx`) are off for `popYou`, as they are for POP CHOIR's prepared line, so the live line has no effects layered over it.
   - The clone takes `capellaPreset`'s slimming of the vowel sets, not SOLO VOICES' `slim`.
   - Memory is measured against the 25 MB per-sound budget (D541). D1274's 60 MB ceiling was granted to CAPELLA only.
   - `setVowelsWanted` is set per piece, so the player and a fallback band both get a, o and e. That is simple, and small.
9. Tests edited: `test/d1188-period-by-sound.test.ts` and `test/d1295-listen-helpers.test.ts` if their lists change.

## 9. The tests the build needs (models: `test/d1360-pop-choir.test.ts`, `test/d1376-ddsp-strings.test.ts`)
- **The D1311 trap:** `playerSound("popYou") === "popYou"`, and `soundFor(id, {[id]: "popYou"}, "chip") === "popYou"` for every POP CHOIR piece.
- **Offered:** offered exactly where POP CHOIR is, and in the VOICES group.
- **Band:** `bandFor(id, "popYou")` is POP CHOIR's band; `recordedUrl` gives `<step>-v<k>.stems` at each step for each line, and null at a practice speed, with a voice muted, or with two lines played.
- **The gate:** `playsPreparedLine` is true for popChoir and ddspStrings, and false for popYou and ddspYou.
- **Tuning:** `resolveTuning("instrument", "popYou", id)` is equal temperament at A = 440 (not CAPELLA's 415).
- **Range:** every written note of every line of every POP CHOIR piece is within its singer's reach (samples ± maxShift), or the line is in the exceptions table.
- **The neutral syllable:** on a fugue, the player's note has `sung.vowel === "a"` and no consonants, and a push changes the vowel mix (`bendMix`).
- **Credits:** each singer's exact name in `credits.ts`.
- The full tier, `tsc`, `vite build`, thumb-reach and selection-overlap, as CLAUDE.md requires.
