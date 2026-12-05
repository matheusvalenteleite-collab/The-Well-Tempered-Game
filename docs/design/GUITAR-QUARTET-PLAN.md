# GUITAR QUARTET: build plan (D1390, 4 Dec 2026)

Four classical guitars; the lowest plays Bach's bass where written. The owner chose round 6's clip C (D1289) and approved the build.
**Nothing here ships until the owner has heard the listening page** (CLAUDE.md). Status: step 1 done, step 2 (round 2) waiting for the owner's ear: https://claude.ai/artifact/RBvpZ7RTQfDKRGJfTyHgFQ

## Assumptions (sent to the coordinator in one note)
- Name: **GUITAR QUARTET**.
- Base: Carlos Vaquero's classical guitar (clip C), *not* CHORINHO's own sample. CHORINHO's patch (c27) supplied only the recipe (level, shelf).

## What clip C is, and where it now lives
| Part | Setting |
|---|---|
| Upper voices | patch `gqUpper`: sample `cvGuitar` (each note on the lowest-position string), +1.5 dB above 3 kHz |
| Lower voices | patch `gqLow`: sample `cvGuitarLow` (each note on the lowest string that reaches it, B1-A4), −2 dB above 2.5 kHz |
| Notes let ring | pedal tau 0.28 on both samples (was 0.09); no other sound uses them |
| Vibrato on long notes | `classical-vib.ts` (D1289), already on |
| Hands apart | `humanize` {ms 8, cents 1.5, db 0.5, tone 0.4}, band notes only |
| Room, seats | salon 0.35; 1 voice centre; 2 −0.2/+0.2; 3 −0.2/0/+0.2; 4 −0.3/−0.1/+0.1/+0.3; 5 as 4 plus one |
| Drums | none |

## Line-ups by number of voices
1: one upper. 2: upper + low. 3: two upper + low. 4: two upper + two low (clip C). 5: **A** three upper + two low (as coded) or **B** two upper + three low. The page plays both on WTC I fugue 4; the default will be the one the owner prefers (A until then).

## The bass and the strings
Lowest written bass note in the 48 fugues: only 2 of 48 go below B1 (MIDI 35); the five-voice pieces tried bottom out at 36-38 (inside the guitar's reach). So the seven- or eight-string idea needs no new extension: D1283 (only a note below the lowest string goes up an octave) covers the two exceptions, and `extend` (D631/D633, at most 12 semitones, only as far as the audit needs) is not touched.

## Steps
1. **Done.** Patches `gqUpper`, `gqLow`, the preset `guitarQuartet` in PROTOTYPES (`src/touch/sound/presets.ts`): real code path, but *not* in the picker, sweeps or shipped game.
2. **Listening page** (this deliverable): clips on 2, 3, 4 and 5 voices (BWV 998 prelude and fugue among them), the 5-voice A/B, machine-checked (note counts per voice, each part alone has a clear fundamental at the written pitches with little noise, variants differ, no part masks the others). Levels matched on phone and computer mix.
3. After the owner's yes: move the preset into PRESETS and the sound picker (the exact path told to the owner: the sound picker's list); register it in `sound-blurbs.ts` (blurb, `AUDITION_SOUNDS`), `credits.ts` (Vaquero, CC BY-NC 4.0, as CHORINHO already credits), `expression.ts` DYNAMIC_SOUNDS, `piece-sound.ts`, `instrument-tuning.ts`, `SoundSelect.tsx`; run the octave audit (`tools/touch/octaves/audit.ts`) for the new sound. Level fit by the existing sweeps.
4. Gestures for the player's own voice, plucked-string only: a leap is a fresh pluck, never a slide; subtle level effect only (D508); never tied to the score. Plan and prototype shown first.
5. Checks and deploy (only after the owner's yes): `npx tsc --noEmit -p .`, `npm run test:full`, `npx vite build`, `thumb-reach.cjs`, `selection-overlap.cjs`; bump `version.ts` by 0.01; PR dev → deploy branch, merged by the API; confirm the Pages run and the live version.

## Not doing
No notes added; no loudness tied to the score; no words drawn in play; no hiding behind a settings switch.

## Round 2 (4 Dec, the owner heard round 1: "too alike, no articulation, line-up A like a piano, B good")
Built: (1) one recording per player (`gqUpper` Vaquero lowest position, `gqPlayer2` choroGuitar, `gqPlayer4` bossaGuitar, `gqLow` Vaquero lowest string, `gqLow2` the same darker; 5-voice default is now line-up B-like); (6) the game's articulation layer (`ARTIC=subject,metre,join` in the renders; print readings applied as always); (7) ring: cvGuitar/cvGuitarLow pedal tau 0.28 -> 0.14 (a first guess for the ear to judge; the Vaquero low string itself decays only -4.6 dB in 300 ms, so tau changes little).
`tools/touch/listening-session/guitar-check.py` now judges separate note starts (>= 60% of played notes found, median attack >= 5 dB), plucked decay (<= -4 dB at 300 ms on isolated notes) and players' brightness spread (>= 12%). All five new clips pass; old line-up A fails (3 of 23 and 11 of 48 notes start separately; attack 3.5 dB). The brightness test is weak (the old line-up also passes it).
Queued, NOT built: tone EQ per player, plucking position, tuning, fixed per-player timing lag, a 7-string bass extension.
