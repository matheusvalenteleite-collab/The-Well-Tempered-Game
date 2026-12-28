# The listening-page checker (D2066, D2068)

Every listening page runs this before the owner hears it (CLAUDE.md; skill `listening-page`). Exit 1 on any FAIL.

    node tools/touch/listening-session/checker/check-page.mjs <manifest.json> [--json verdict.json]
    node tools/touch/listening-session/checker/demo.mjs /tmp/lc-demo     # proof: two good clips pass, seven bad ones fail

Files: `detect.mjs` (the detectors), `check-page.mjs` (the CLI), `from-render.mjs` (manifest from render.cjs's SCORE=1 json), `demo.mjs`.
Audio: `.wav` (16-bit or float, any channels) or the render pipeline's raw interleaved stereo `.f32` (sampleRate, default 32000).

## Manifest

    { "sampleRate": 32000, "a": "A",
      "thresholds": { "maxMaskedShare": 0.2, "minDiffDb": -40 },          // optional overrides
      "clips": [ { "id": "A", "label": "what the page says it is", "file": "A.wav",
          "differsFromA": true,      // B and C: must not be (nearly) A      | "sameAsA": true: must match A
          "parts": [ { "name": "trumpet",
              "notes": [ { "at": 0.2, "dur": 0.45, "midi": 72 }, ... ],      // the part's written notes (render score gives these)
              "others": [ ... ],         // the other lines' notes (from-render.mjs fills it in): none may sound in the solo
              "solo": "A-trumpet.wav",   // that part rendered ALONE (required)
              "rest": "A-rest.wav",      // everything else alone (for the masking check; omit if the clip is one line)
              "judge": { "maxRank": 2 }  // optional detector overrides
          } ] } ] }

## What each clip is checked for

1. Part present: at least 90% of its written notes sound in its solo render. A note sounds when its pitch is among the 3 most prominent (judged on 8 harmonics, so a brass or phone bass with a weak fundamental counts) and newly rises at its written time (so joined notes count, though the loudness does not jump). Most notes must also be stronger than the same note an octave away. Sounds that start where nothing is written (drums, a second instrument), or another line's notes in the solo, fail.
2. Sounds as notes: as above, and not silent (-60 dB), hiss under 5% above 6 kHz, at least 30% of the energy on the written harmonics (catches noise and heavy distortion). More than 10% bad notes fails.
3. Nothing else in the solo: sound where no note of the part is written (gaps, 5% of frames above -50 dB) fails: wrong instrument or leakage. The part must also be found in the clip itself (60% of its notes).
4. No masking: at each note, the part's energy at its written pitch must beat the rest alone at that pitch (at most 20% of notes masked).
5. Variants differ from A when they say so (and match it when `sameAsA`); no clipping (peak under 0.99); the clip is not silent.

The page must show the verdict (`verdict.json`) next to each clip. Not a substitute for a listen; it catches the failures of 2 Dec.

## Rendering for it

Render with `WORLD_SFX=0` (render.cjs): the scene's own effects (the crackle at each entry of Fugue I/2, say) sound even with every line muted, and the checker rightly reports them. Solo = `MUTE=` every other line, rest = `MUTE=` the tested line, both `DRUMS=none`, `SCORE=1`.

Tried on real renders on 28 Dec 2026 (the openings of Fugues I/2, I/6 and I/10; HARPSICHORD, STRING CONSORT, BACH BRASS, JAZZ QUARTET): every true part is found (91-100% of its notes); the same notes a semitone off, an octave off, or taken from another line are refused, and so are added drums, another line sounding in a solo, and a clip that lacks the part (loud drums and whole lines were tried, not faint ones). Not tried: notes much shorter than 0.1 s, plucked or very percussive sounds, more than three voices. Masking is a plain comparison of energy at the written pitch, not a model of hearing: it reports the bass of BACH BRASS and JAZZ QUARTET as covered in about a quarter to a third of its notes, which only a listen can confirm.

## Known limit: vibrato on high notes
The "noisy or distorted" test reads energy at the exact written harmonics, so a deep vibrato (SUPER 16-BIT's `s16Violin`, depth 16 at 6 Hz) can fail it on high notes while in tune: 28 Dec 2026, BWV 1056 II, 17-25% by the checker, 75-98% within about 50 cents. Measure the band around each harmonic before calling the instrument faulty. Do not loosen the threshold to pass a page: use another instrument or passage and say so on the page.
