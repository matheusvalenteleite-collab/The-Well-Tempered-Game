# L5. The A/B listening page for the legato pair (spec for a builder, 6 Dec)

Implements the listening step of D1972-D1973 before anything changes in the game. Nothing here ships in the game; the page is a tool under `tools/touch/listening-session/`.

## What the owner hears
One short Bach line per family: **violin, traverso, voice, harpsichord, organ, piano, lute, harp** (eight rows).
- **Choosing the line:** a passage of 8-16 printed notes from a piece already in the game, with both steps and leaps, and on keyboards and harp both notes of at least 200 ms (so an ornament can apply) and shorter ones (so it cannot). Record piece, voice and bars on the page. No notes added or changed; the passage is played as printed.
- **Clips per row** (all at the same tempo and level):

| Clip | Joins | Realisation |
|---|---|---|
| A | every join a hand-over | today's code |
| A2 | every join a hand-over | C's re-attacked legato (D1972) |
| B | every join a slide | C as amended by D1973: today's ornament where it applies, C's slur elsewhere |
| M | slur two, re-attack two | B for the slides, A2 for the hand-overs |
| T | every join a slide | today's code (keyboards and harp only: harpsichord, organ, piano, harp) |

On strings, voices and winds, A and A2 may be identical (the hand-over is already a re-attack there); if so, show A once and say so. On keyboards and harp, B and T differ only where no ornament applies: mark those notes on the page's small score strip so the owner knows where to listen.

## How the clips are made
- Render offline through the game's own engine (the real `slideSoundFor` and hand-over code paths), driven by scripted touches: a slide is a move from one note to the next, a hand-over a second thumb landing as the first lifts, with the same timing in every clip. The C variants (A2, B's slur, M) sit behind a page-only option, not a game setting.
- One WAV per clip, 44.1 kHz, peak-normalised as a set (one gain for the whole row, so clips stay comparable).

## Machine checks before the owner hears it (per CLAUDE.md; the page fails if any fails)
1. **Note counts.** Each clip contains the passage's printed notes, in order (onset detection or the engine's own event log). Clips with ornaments (B, T on keyboards and harp) list the expected extra ornament notes from the gesture table; the count must match printed + expected ornament notes, no more.
2. **Each part alone sounds as notes.** Every clip is a single line, so: a clear fundamental at each written pitch, little noise, no silence where a note should sound, and the right instrument (spectral match against today's A for that family).
3. **Variants differ where they claim to.** A2 against A, B against A, M against A, T against B: a measurable difference at the joins (onset energy at the second note, overlap length or gap). Where two clips come out the same (allowed only for A/A2 on strings, voices and winds), the page shows one clip and a note.
4. **No masking.** Not applicable within a single line; check instead that the ringing old note in overlegato or harp clips stays at least 6 dB under the new note within 100 ms, so the line still reads.
5. A JSON report beside the page with each check's result; the session that publishes the page attaches it.

## What the owner is asked (one tap card per row, plus one overall)
- Per row: "Do slide (B) and hand-over (A2) sound like two different joins, both right for this instrument?" Yes / too alike / too different / wrong for the instrument.
- Keyboards and harp: "Where no ornament applies, keep today's slide (T) or C's slur (B)?"
- Overall: "Build it as heard?" Yes / not yet.

## Out of scope
Judging (D1974: none), the touch measurement (not approved), the consort buttons (D1979, a separate builder job), ornaments themselves (WP9).

## The owner's answers (6 Dec, page https://claude.ai/artifact/EomiUEzA7ZkjYoPRm722iD, branch claude/legato-page 363a6c6c)
Every row: slide and hand-over are two distinct joins, both right (yes on violin, traverso, voice, harpsichord, organ, piano, guitar, harp). Keyboards and harp: keep today's slide (T) everywhere. Overall: build it as heard. Logged as D1988.

## The build (as heard)
The page's hook (`globalThis.__legatoC` in `src/bench/game/play.ts`, page-only) becomes the game's behaviour, and the hook goes:
1. **Hand-over = A2 on every instrument** (`cHand` always on): C's soft re-attack. (Built in D2086, except the organ, whose clip was a harpsichord, and the piano's 0.85, which in the clip lowered every note alike.)
2. **Slide = B (C's slur) only on the sustaining instruments and the guitar** (bowed strings, voices, winds and brass, guitar). On harpsichord, organ, piano and harp the slide stays exactly today's (T): ornament where it applies, today's ring elsewhere; none of the page's keyboard/harp slide changes (`cSlide` ring times, piano 0.7) ship.
3. **D1974:** slides and hand-overs are not judged; `slideTaken` (D318) no longer re-grades a slide. If the scoring build (S4) lands first, this is already done by removing the articulation judging; otherwise do it here.
4. **Test that it is as heard:** re-render the page's clips through the built game code (the page's `legato-render.cjs`, without the hook) and check each matches the clip the owner chose (A2 for hand-overs everywhere; B on sustaining and guitar; T on keyboards and harp) within a small tolerance. Plus the full tier, tsc, build, and both hit-tests.
