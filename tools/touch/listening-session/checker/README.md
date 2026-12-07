# The listening-page checker (Dnew-claude-listening-checker-1)

Every listening page runs this before the owner hears it (CLAUDE.md; skill `listening-page`). Exit 1 on any FAIL.

    node tools/touch/listening-session/checker/check-page.mjs <manifest.json> [--json verdict.json]
    node tools/touch/listening-session/checker/demo.mjs /tmp/lc-demo     # proof: a good page passes, four bad clips fail

Files: `detect.mjs` (the detectors), `check-page.mjs` (the CLI), `from-render.mjs` (manifest from render.cjs's SCORE=1 json), `demo.mjs`.
Audio: `.wav` (16-bit or float, any channels) or the render pipeline's raw interleaved stereo `.f32` (sampleRate, default 32000).

## Manifest

    { "sampleRate": 32000, "a": "A",
      "thresholds": { "maxMaskedShare": 0.2, "minDiffDb": -40 },          // optional overrides
      "clips": [ { "id": "A", "label": "what the page says it is", "file": "A.wav",
          "differsFromA": true,      // B and C: must not be (nearly) A      | "sameAsA": true: must match A
          "parts": [ { "name": "trumpet",
              "notes": [ { "at": 0.2, "dur": 0.45, "midi": 72 }, ... ],      // the part's written notes (render score gives these)
              "solo": "A-trumpet.wav",   // that part rendered ALONE (required)
              "rest": "A-rest.wav",      // everything else alone (for the masking check; omit if the clip is one line)
              "judge": { "maxRank": 3 }  // optional detector overrides
          } ] } ] }

## What each clip is checked for

1. Part present: onsets in its solo render within 10% of the written note count; a solo with many more onsets (drums, a second instrument) fails.
2. Sounds as notes: per written note, the written pitch (or its octave) is among the 4 strongest pitches, not silent (-60 dB), hiss under 5% above 6 kHz, at least 30% of the energy on the written harmonics (catches noise and heavy distortion). More than 10% bad notes fails.
3. Nothing else in the solo: sound where no note of the part is written (gaps, 5% of frames above -50 dB) fails: wrong instrument or leakage.
4. No masking: at each note, the part's energy at its written pitch must beat the rest alone at that pitch (at most 20% of notes masked).
5. Variants differ from A when they say so (and match it when `sameAsA`); no clipping (peak under 0.99); the clip is not silent.

The page must show the verdict (`verdict.json`) next to each clip. Not a substitute for a listen; it catches the failures of 2 Dec.
