# First trial of thin-texture articulation: proposal for scheduling (D1550)

Mattheson, 5 Dec 2026. The owner approved this trial (D1550, REVIEW-1's point 3). It changes sound, so it waits for a builder slot that the coordinator schedules. The owner hears nothing until a machine-checked listening page passes.

## What the builder makes

This is a listening page only. Nothing in the game changes until the owner picks by ear.

| Clip | Piece | Sound | A | B | C |
|---|---|---|---|---|---|
| 1 | I/20 (`wtc1p20`) | harpsichord | the game now | figure rules, period values | (none) |
| 2 | I/20 | piano | the game now | figure rules, modern values | (none) |
| 3 | II/12 (`wtc2p12`) | harpsichord | the game now | figure rules plus the sigh rule (44 touches) and breaths at bars 28, 35, 55 | (none) |
| 4 | I/2 (`wtc1p02`) | lute or harp, whichever rings longer | the game now | figure rules | B plus room sound |

- **The rules:**
  - GENERAL-RULES.md §2-§3 give the general rules.
  - Each piece's specifics are in preludes/wtc1p20.md, wtc2p12.md and wtc1p02.md.
  - Period values versus modern values follow §5.
- **Lengths only (D1550).** The B and C clips change only note lengths and the release before a breath. They change no loudness, no timing and no notes; for timing see the next point.
- **Timing changes stay out.** This trial uses no lean, no slowing at cadences and no hold-over. Build order §4 puts those later, and the I/2 clips exist to test whether hold-over is needed at all.
- **Room sound.** C's room sound is whatever reverb the render path already offers. If it offers none, the builder says so and skips C rather than inventing a room.
- **The data:**
  - II/12's voice 0 holds parallel thirds, so group its notes by onset.
  - Count a sigh by the third's upper note.

## Machine checks before the owner hears it (CLAUDE.md)

1. **Each clip contains its piece.** The note counts must match the data, both for the whole piece and for every rendered excerpt.
2. **Each voice sounds as notes when rendered alone.** Each voice of each B and C clip, rendered by itself, must show a clear fundamental at the written pitches, with no hiss, no silence and no wrong instrument.
3. **B differs from A where it claims to.** The measured note lengths must differ at the touched notes and nowhere else. For II/12 that means 44 sigh touches plus the three breaths.
4. **Neither hand masks the other.** Check this by spectral separation, not loudness alone, so the bass stays audible.
5. **C differs from B only by the room.** The direct-sound note lengths must be identical.

## What the owner is asked

He is asked one question per clip: "A or B (or C)?" Afterwards, one open line on whether the music now "carries".

His answers decide what gets built:
- **Clips 1 and 3:** whether the figure engine goes into the game.
- **Clip 2:** whether the modern values hold up on piano.
- **Clip 4:** whether hold-over is needed (C wins) or the instrument alone fixes I/2 (B wins).
