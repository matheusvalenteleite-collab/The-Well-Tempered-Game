# Backing made in advance plus one live line: listening page (4 Dec 2026)

Page (private): https://claude.ai/artifact/NqXsjbi9NLGJJixphPgJvS. Nothing entered the game or the picker; no new decision number (listening only).

**Question (the owner, resumed 4 Dec):** is generated backing (DDSP STRINGS, POP CHOIR) plus one live line a good idea?
**Relation to D1312/D1318:** same architecture. D1312 chose the band rendered in advance with the player live, for CAPELLA; D1376 already ships exactly this for Fugue I/2 (DDSP STRINGS + YOU) and D1360-D1365 for POP CHOIR on 38 pieces. This page asks the taste question again, not a technical one.

**Clips** (Fugue I/2, bars 1-10, tempo 70, 36.8 s, -20 LUFS): A1 DDSP backing + live soprano; A2 POP CHOIR backing + the same live soprano; B the game today (STRING CONSORT, all lines); A3 DDSP backing + live bass; R all three DDSP lines. Live line = the game's renderer (STRING CONSORT, forced, no drums), level-matched in RMS to the generated line it replaces. Backing = the shipped `default` stems, panned -0.15/0/0.15, dry (no pop-plate room, unlike the game).
**Rebuild:** vite on 5300; `render.cjs` with `LIST=p.json DRUMS=none BY_SOUND=1 MAXS=36 MUTE=<voices>` (m12 = soprano alone, m02 = alto, m01 = bass, none = all); `dump.cjs` for notes; `python3 tools/research/backing-vs-live/build.py <work>`; `encode-mono.cjs`. Needs librosa. Results: `tools/research/backing-vs-live/checks.json`.

**Machine checks passed** (build.py): note counts 70/88/51 per line; each part alone 69-70/70, 88/88, 50-51/51 within 100 cents (median 1-11 cents), harmonic-to-noise 8-19 dB, no hiss; live line raises its harmonics by >=3 dB in 39/42 (A1), 35/42 (A2), 6/9 (A3, misses on doubled notes); masking >=38/42 soprano, 45/45 alto, 7-9/9 bass; bass at least as loud as the others in every clip; variants differ from B by 125-340%.
**Not passed / caveats:** the game's STRING CONSORT is 30-40% silent inside written notes (detached articulation) against 2-8% for the generated lines, so B and A differ in articulation as well as timbre. Bars 1-10 only; the soprano rests for the first ~7 s. DDSP exists for this one fugue only; POP CHOIR for 38. Nobody has listened.
