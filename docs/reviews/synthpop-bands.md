# NEW WAVE, SYNTH POP, DARKWAVE: three synth bands (6 Dec; Dnew-synthpop-bands-1)

Branch `claude/synthpop-bands`, not merged into dev, not in the sound picker. Round 1 page: https://claude.ai/artifact/PmzyRumS8gUukYZPRrzvb8. Waiting for the owner's ear: round 2 (see the end), https://claude.ai/artifact/H9Fa2AevFLPprHpMWTJeqf. Every note is Bach's as written; the bands change only timbre, space and drums.

## What the owner asked (via the coordinator, 6 Dec)
SYNTH POP restarted as three bands: **NEW WAVE** bright and playful (towards the B-52s: surf-ish guitar, combo/B-3 organ, upbeat drums); **SYNTH POP** darker (towards New Order: sequenced bass, a melodic high bass, a drum machine, string pads); **DARKWAVE** (cold analogue synths, heavy reverb, a slow heavy machine). Original sounds only: no recording, riff or sample of those bands. Round 1 (`docs/design/synthpop/STUDY.md`, `docs/reviews/SYNTHPOP-ROUND2-BRIEF.md`): the owner liked the New Order "high bass" idea best but not on the C minor fugue (WTC I/2); SYNTH POP here is that idea rebuilt, with no pad on a running voice.

## The three bands (seats: top = the lead, bottom = the bass)

| Seats | NEW WAVE | SYNTH POP | DARKWAVE |
|---|---|---|---|
| 1 | combo organ | thin pulse lead | dark square lead |
| 2 | organ, keyboard bass | lead, sequencer bass | lead, bass |
| 3 | organ, clean guitar, bass | lead, chorused high bass, bass | lead, hard-sync voice, bass |
| 4 | organ, guitar, tonewheel organ (Leslie, slow), bass | lead, string machine, high bass, bass | lead, "ooh" choir, sync voice, bass |
| 5 | organ, tonewheel, guitar, tenor guitar, bass | lead, FM bell, strings, high bass, bass | lead, FM bell, choir, sync voice, bass |

- **NEW WAVE** (`nw*` patches, chain `SYNTH_BAND_CHAINS.newWave`): Farfisa-type combo organ with vibrato on top; the game's recorded clean guitar (`rockGuitar`, the same sample PSYCH uses) through a short slapback and a spring reverb (the surf sound); a tonewheel organ through a slow Leslie; a square/saw keyboard bass. Drums: style `newwave` on Big Rusty (PSYCH's recorded kit, `kitRock`): kick pushing into 3 and 1, backbeat snare, eighth hats, tambourine off the beat, rock fills into entries; 104-150 bpm.
- **SYNTH POP** (`sp*`): a thin pulse lead with a dotted-eighth echo; the "high bass" (a synthesized plucked saw/pulse, chorused, echoed to the other side: the New Order role, no bass recording so no range limit); a short-attack string machine (12 ms, only from 4 voices, so never on WTC I/2's running inner voice); an FM bell for the fifth seat; a filtered saw sequencer bass, dry. Drums: style `synthpop` on the Linn-type machine: kick on 1 and the push into 3, snare plus clap on the backbeat, sixteenth hats, an open hat to turn the bar; 100-128 bpm. Medium plate.
- **DARKWAVE** (`dw*`): a detuned-square lead with slow drift and a long dark dotted echo; a breathy "ooh" choir; a hard-sync voice; a cold FM bell; a dark saw bass. Bus low-passed at 7 kHz; long plate, far back. Drums: style `darkwave` on the 909-type machine in half time: kick on 1 with a pickup, layered snare on 3 alone deep in the room, eighth hats, a low tom answering; 64-96 bpm.

All patterns and patches are original (no band's riff, pattern or sample). Drums follow the game's tempo (grid styles, D-standard fills); each band lists its own style first and four others in the drum picker.

## Machine check (`tools/touch/listening-session/synthpop-render.cjs`, `synthpop-check.cjs`)
Five passages, 2 to 5 voices: WTC I/2 fugue bars 1-9 (3 voices), WTC I/2 prelude 1-9 (2), French Suite 5 Gavotte BWV 816/4 1-9 (3), WTC I/1 fugue 1-9 (4), WTC I/4 fugue 94-101 (5; chosen because all five voices play there). Each band and the current sound (A) rendered whole, each voice alone, and with the drums off. Checks: note counts; each voice alone sounds at its written pitch (written MIDI in the top 3 spectral peaks for at least 80% of notes, none silent); little hiss, no clipping; not distorted into noise; differs from A; no line more than 12 dB under the loudest; drums under the quietest voice.

**Result: all three bands pass every check on all five passages (213 of 213).** The only failures are the reference sounds' (A), not the bands': the sampled harpsichord on the Gavotte's middle voice and the sampled piano on one inner voice of WTC I/1 read partly an octave high (their strong upper partials; known behaviour of the tracker, not something this branch touches).

Fixes made on the way: the clean guitar's octave partial led the tracker (22 of 81 notes): a high shelf at 1.1 kHz, -9 dB, fixed it; the 5-voice tenor guitar (down to C#3) needed its own patch `nwGuitarLow` (shelf at 420 Hz, -12 dB, level up) to sound at its written pitch. Renders need the dev server restarted after any source edit (a hot reload leaves two copies of `sound.ts`, the samples silently fail to load and the levels drop 13 dB).

## Picks
One version of each band (no variants). My pick of the three for the game: **SYNTH POP** as the main synth band (it fixes what the owner disliked on WTC I/2), **NEW WAVE** as the bright one; **DARKWAVE** suits slow minor pieces and is the least general (its half-time machine at 64-96 bpm).

## For the owner to decide
Which bands go in the sound picker (each would get its blurb, already written in `src/touch/sound-blurbs.ts`), and whether DARKWAVE should be offered only on slow pieces.

## Round 2 (6 Dec; Dnew-synthpop-bands-2 to -4)
Owner's verdict on round 1 (via the coordinator): keep DARKWAVE and SYNTH POP, retire NEW WAVE (removed from the source). Listening page, A (round 1 / BERLIN SCHOOL's drums today) against B (new): https://claude.ai/artifact/H9Fa2AevFLPprHpMWTJeqf

- **SYNTH POP after the Human League (Dare):** bright two-saw lead, saw-plus-pulse hook, three-saw string machine, brassy polysynth (fifth seat), clean sequenced bass.
- **DARKWAVE towards Depeche Mode:** darker lead (4-pole filter), the long dotted echo replaced by a short filtered slap (110 ms, feedback 0.12, 700 Hz-2.2 kHz), smaller sends, a shorter plate (1.7 s, high-passed at 450 Hz) so nothing smears the polyphony.
- **Drums for SYNTH POP, DARKWAVE and BERLIN SCHOOL** (`src/touch/drum-grids.ts`, kits in `src/touch/chip/drums.ts`): two sections (verse and chorus) that switch at the piece's cadences, a fill in the bar before each cadence, a crash on its downbeat; ghost notes, open and closed hats, the kick moving. SYNTH POP on a new `lm1` kit (Linn/DMX-type), DARKWAVE on a new `industrial` kit (gated noise, metal), BERLIN SCHOOL on a new style `berlin` (kit `synth`), offered second in its drum picker (making it HOME needs a refit of the drum-peak data, D601). The climax always plays the second (chorus) section. About 10 dB louder than before.

**Machine check** (`synthpop2-render.cjs`, `synthpop2-check.cjs`): three passages per style (SYNTH POP: WTC I/2, I/5, I/16 fugues; DARKWAVE: I/4, I/1, I/6 fugues; BERLIN SCHOOL: I/2 fugue and prelude, I/16 fugue), 2 to 5 voices. **164 of 164 pass:** note counts equal A's; each voice alone at its written pitch; no hiss, clipping or noise; every voice louder than the rest of the mix (other voices, echoes, reverb and drums together) at its own pitch on 98-100% of notes (the bar is 70%); drum stem under the quietest voice (by 1 to 12 dB); B differs from A (for BERLIN SCHOOL: the drums differ, the music is identical).

Note: BERLIN SCHOOL's own voicing on the G minor fugue has 19 dB between its loudest and quietest voice (live today, not changed here); every voice still passes the masking test. Renders: `render.cjs` skips any item whose `.json` exists, so delete both `.f32` and `.json` before re-rendering. The A/B clips were rendered just before the climax was set to always play the chorus section; in play, a climax can now be one section fuller than the clip.

**For the owner to decide:** do the round-2 SYNTH POP, DARKWAVE and the new drums (all three styles) go into the game.

## Round 3 (6 Dec; Dnew-synthpop-bands-5)
The genre expert's must-fix list (`docs/reviews/synthpop-bands-expert.md`), applied before the owner hears. Same page, now with a climax clip per style: https://claude.ai/artifact/H9Fa2AevFLPprHpMWTJeqf

- **Sections:** a cut at a cadence needs at least 4 bars since the last (BERLIN SCHOOL 8, `phraseBars`); the fill (and crash) only when moving into a chorus. No more flipping every 2-4 bars on I/5 and I/4.
- **DARKWAVE:** verse snare on 2 and 4 (no half time), even eighth hats, no open hat in the verse; the lead's vibrato removed.
- **BERLIN SCHOOL:** no crash on cadences (`land: 0`), the chorus ride replaced by sixteenth hats, eighth hats in the verse.
- **SYNTH POP:** the inner hook (spHook) has no dotted echo, the lead's echo is lighter; two-level eighth hats; hats and clap down 3 dB.
- **Levels:** a new grid field `trim` takes hats, open hat, clap, crash and shaker down 3 dB in all three styles (BERLIN SCHOOL's toms too). For BERLIN SCHOOL this was not enough (margin 1.3 dB on the I/2 fugue; trimming the hats further gained only 0.3 dB, since kick and snare carry the stem and its quietest voice sits 19 dB under the loudest in today's voicing), so its whole kit came down 3 dB (`share` 4.4 to 3.1), kick and snare included. A judgement call against the "not kick and snare" advice; the alternative is raising BERLIN SCHOOL's quiet voice, which is a live sound.
- **Climax clips:** SYNTH POP on I/2 bars 25-31, DARKWAVE on I/1 bars 20-27, BERLIN SCHOOL on I/16 bars 26-33 (A for the two bands has no drums: round 1 had none).

**Machine check:** check 5 now asks for the drum stem 3 dB or more under the quietest voice, and 5b under it in at least 90% of the 250 ms windows where that voice sounds. **232 of 232 pass** (173 on the nine passages, 59 on the three climax clips). Margins now 4.8 to 13.3 dB (were as little as 1 dB).

**Deferred expert items (not must-fix):** a DARKWAVE SLOW style keeping the half-time verse for slow pieces; SYNTH POP's chorus kick on all four beats; a thinner SYNTH POP lead; a third tom; DARKWAVE's layered snare.

**For the owner to decide:** unchanged: do SYNTH POP, DARKWAVE and the new drums (all three styles) go into the game.
