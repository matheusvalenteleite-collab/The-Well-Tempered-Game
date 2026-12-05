# Thin-texture trial: the machine checks (D1571)

Quantz, 5 Dec 2026. The page: https://claude.ai/artifact/M85kmqwz8BCPRn9hqpTHcz (D1572). **All five checks pass on all four clips.** Research only: no game code changed.

## How the clips were made

- Rendered by `tools/touch/listening-session/render.cjs` (the game's own engine, offline, 32 kHz), A with no reading, B with the trial reading in `docs/research/thin-textures/trial/` (written by `thin-trial-readings.py`, D1570). Each voice was also rendered alone (MUTE) for checks 2 and 4.
- The readings carry marks, slurs and breaths only: no dynamics, no tempo, no character. A small prelude script (PRE) switches off the reading's own level effects (`slurShapeDb`, `markDb`) so that B changes length and nothing else.
- Encoded at -20 LUFS, MP3 96 kbps (`data/sources/schuebler/listening/encode.cjs`), so every clip plays at the same loudness.

| Clip | Piece, bars | Sound | Notes | B touches | B differs from A |
|---|---|---|---|---|---|
| 1 | I/20, 1-9 | harpsichord | 182 | 149 | -6.6 dB |
| 2 | I/20, 1-9 | piano | 182 | 107 | -13.5 dB |
| 3 | II/12, 24-37 | harpsichord | 138 | 41 | -13.5 dB |
| 4 | I/2, 25-38 | harp over cello | 323 | 4 (breaths) | -16.4 dB; C from B -22.7 dB |

"Differs" is the level of the difference signal against the clip: B is audibly different, but not a different piece.

## The five checks (tools/touch/listening-session/thin-trial-check.cjs)

1. **Note counts.** Every written note is sent once in A and in B, in every clip, and in the whole of II/12 (748 of 748; the bar-55 breath lies outside clip 3). Clip 4 sends 327 for 323 written: the four extra notes are the printed mordent at bar 34, identical in A and B.
2. **Each voice alone sounds as notes.** A Goertzel test at each written pitch, voice by voice: no silence, no hiss, at least 90% of notes with a clear fundamental. Lowest: clip 3's lower voice 56 of 61, clip 4's 192 of 201 and 116 of 122 (the misses are low notes whose fundamental ranks third behind its own overtones, not wrong notes).
3. **B differs from A only at touched notes.** Every changed note is one the rules touched; nothing else changes (pitch, onset, voice). One allowed side effect: the note right after a shortened one loses its "joined to the previous note" flag, because the previous note no longer reaches it. That is the touched note's release, not a change to the following note (junctions: 6, 1, 1, 3).
4. **Neither hand masks the other.** Spectral separation at each note's own pitch, using the solo renders; a voice fails if more than 10% of its notes are covered. Clips 1-3: at most 3 notes covered of 77-105. Clip 4: see below.
5. **C differs from B only by the room.** Same notes, same lengths, same fields; the difference is the hall's tail.

## Clip 4: the cello, and what that says about the game now

The game's line-up for I/2 on FLUTE & HARP is the harp over the **cello** (`src/touch/octave-seats.ts`), not two harps. At the game's own balance the cello was covered in 27 of 122 notes (22%), in bars 29-33, where it plays 62-68 under the harp's 71-77, 13-20 dB below it. This is so in A as much as in B: the trial did not cause it.

So the page raises the cello's seat 2x (+6 dB) in A, B and C alike. After that, 11 (A) and 12 (B) of 122 notes are covered, just under the 10% limit. The comparison is still lengths only, since all three share the same level.

**Separate finding for the game (not acted on):** I/2 on FLUTE & HARP buries the bass in bars 29-33. A level refit of that seat (PIECE_VOICE_DB, as D1098/D1099) would fix a rule violation ("the bass stays audible") and may ship without a listening page.

## What the rules touched (counts from the readings)

- **I/20, period:** head slurs 48 of 48; pairs 212 of about 256; staccato 142 of 160; portato 44 of 44; shake 43 of about 75.
- **II/12, period:** sighs 44 of 44; turns 41 of 45; pairs 96 of 98; half-value eighths 52 of 63.
- **I/2, plucked:** breaths only. A harp gets no slurs; hold-over and lean are left out by the proposal.

## Notes for whoever builds it into the game

- Marks `apart` (detached release) and `legato` (joined) were counted as length, which they are.
- Clip 2's B uses the modern reading: all eighths portato, no period pairing.
- C uses FLUTE & HARP's own hall; the difference is subtle (-22.7 dB).
- KRAUTROCK, the default sound, needs `force=1` in render.cjs lists; not used here.
