# By-the-music articulation: first listening test (4 Dec 2026)

Preliminary test before the owner decides whether `src/touch/music-articulation.ts` becomes the default. Nothing in the game changed.

- **Page (private Artifact):** https://claude.ai/artifact/Spm2uQvDgz14UbxACi5KYP
- **Draw:** seed 20261204 (mulberry32), Fisher-Yates over the 269 pieces with no reading and no by-the-music articulation, at least 2 voices; first 5 that render cleanly. BWV 1064 (movement 2, 11 voices) was skipped because it overflowed the chip's polyphony cap (about 500 notes stolen); the next in the same order took its place.
- **Pieces:** bwv1079-8b (super16), bwv582 (chamberOrgan), bwv988-25 (vocalSynth), wtc2p21 (baroqueBand), wtc1p09 (baroqueBand). Clips: bar 1 to the last bar ending inside 25 s.
- **Machine check:** `tools/touch/listening-session/artic-check.cjs <render dir> <pick.json> <out.json>` (A and B differ only in lengths; sounded notes; clear pitch per line alone and in the mix; hiss; line-level spread). Page built by `build-artic-page.cjs`. Renders by `render.cjs` with `ARTIC=subject,metre`, suffix `-A` / `-B`.
- **Results:** all five pass (only lengths differ; no stolen notes; pitch clear in at least 94% of notes per line; hiss under 0.6%; line spread at most 6.5 dB; mix level B vs A within 1.2 dB, from shorter notes only).
- **Known faults that touch the clips:** metre miscount in 3/4 (bwv582, bwv988-25), 6/8 and 12/8 (wtc1p09), 12/16 (wtc2p21); inverted entry (bwv1079-8b); organ-style gaps applied to every instrument; no entries on three pieces, so subject copying is heard in two. See ARTICULATION-AUDIT.md.
- **Status:** waiting for the owner's ear.
