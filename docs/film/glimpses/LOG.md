# Glimpses log

| Date, time (Madrid) | Piece | Bars | Sound | Caption |
|---|---|---|---|---|
| 2026-12-05 20:30 | The Requiem, WTC I fugue 12 in F minor | 1–6 | Vocal synth | Listen for the subject entering alone, then answered a fifth higher while the first voice winds on beneath it. |
| 2026-12-05 22:25 | Goldberg Variations, variation 13 (G major) | 1–6 | Super 16-bit | Listen for the long, ornamented right-hand song floating over a slow, walking bass, in a quiet night room. |
| 2026-12-05 23:25 | Invention 8 in F major (BWV 779) | 1–13 | Switched-On | Listen for the two voices chasing each other in quick imitation over a dawn branch, the same bright figure passed hand to hand. |

Method: LISTEN mode as film mode, 932x430, headless Chromium; game audio captured from the Web Audio output; frames via CDP screencast (fullscreen stubbed so the layout is the real one). Scripts live in the session scratchpad; rebuild notes in HANDOFF.md when written.

## Variety tally (update each round)
Pieces: WTC I f12 x1, Goldberg 13 x1, Invention 8 x1. Forms: fugue x1, variation x1, invention x1. Sounds: vocal synth x1, Super 16-bit x1, Switched-On x1. Stages: default (fugue, F minor) x1, dawn branch (invention 8) x1. Solo vs ensemble: all voices in the band x1. Next: least shown, e.g. a sinfonia, suite or trio sonata, a plucked or brass sound, a major-mode prelude.

## Experiments
- R1: fullscreen stub fixes framing (helped; now the recipe). Trimmed the silent first second (helped).
- R2: build gain must follow the raw peak (+9 dB clipped to -0.4 dB; +4.5 dB gave -3.5). Added TAB= env to capture.cjs to open a book tab. INV and MORE tabs listed no tiles in headless (not investigated); GOLD works.
- R3: INV tab does list tiles; the 600 ms wait was too short. TAB wait raised to 2.5 s in capture.cjs (helped: inventions and sinfonias now reachable; MORE and CHORALES still list none, they use a sectioned page, not investigated). Gain from raw peak again (-7.6 -> +4.1 dB, final peak -3.8 dB, mean -19.9): no clipping.
