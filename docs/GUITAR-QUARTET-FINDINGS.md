# GUITAR QUARTET: findings on the owner's feedback (D1390, 4 Dec 2026)
Status: analysis only; the page is not rebuilt. What I measured is marked MEASURED; what I could not hear is marked GUESS (sessions cannot hear).

## (a) Why line-up A on the C-sharp minor fugue sounded like a piano
- MEASURED: A put voices 0, 1 and 2 (written MIDI 72-76, 65-73, 60-68) on the same patch, `gqUpper` = the same recordings, the same tuning offsets. Voices 1 and 2 overlap (65-68), so the same note could sound twice from one sample: no player difference at all. B gave voice 2 to `gqLow` (the lowest-string recordings, warmer), so it had two different sound sources.
- MEASURED: the clip was rendered with no articulation (`"artic": null` in both A and B): every note plays at its default length, so the lines run on.
- MEASURED (voice 4, the bass, same in A and B): re-attack of only 1 dB per note and a 300 ms decay of -4 dB: notes blur into each other like a pad. A plucked line re-attacks 18-45 dB. Cause (GUESS, needs the owner's ear): I tripled the ring (`pedal tau` 0.09 to 0.28) and vibrato is on, so in a slow fugue the ringing notes pile up like a pedalled piano.
- MEASURED: the recordings are dark (almost no energy above 3 kHz), so there is little pluck "click" to tell the ear it is a guitar.
- Why the check passed it: it tested only pitch (a clear fundamental at the written range), noise, silence and note counts. All true of a piano. It had no test of attack, decay, or difference between voices.
- A check that catches it: `tools/touch/listening-session/guitar-check.py` (new): per voice alone, it fails a voice with no re-attack (< 6 dB), a ring that does not decay (> -6 dB at 300 ms) or too few separate onsets for the written notes. It fails A's bass voice now. Still missing: a piano reference to compare against (the repo has no piano sample set), and a voices-differ test (below).

## (b) Articulation data that exists for these pieces and was not used
- `docs/wtc/readings/busoni/<piece>-busoni.json` (every print mark: tenuto, staccato, slurs, hairpins, dynamics attached to the game's notes; wtc1f04 has 100 marks, 38 slurs, 12 hairpins).
- `src/touch/music-articulation.ts` (D1173/D1189): note lengths by subject, metre and words, per sound (`ARTICULATION_BY_SOUND`). The renderer takes it through `ARTIC` and the clips set none.
- Other readings in `docs/wtc/readings/` (e.g. bodky.json) for the pieces they cover. For BWV 998 and the inventions I have not checked what exists.
- The note length by itself already drives the sample's ring (`pedal`: a short note is damped fast); the clips never gave it short notes.

## (c) Making the four guitars distinct (proposal; nothing built)
Each of these is plucked-string only, none is tied to the score's loudness:
1. **Four players, four recordings**: use all of Vaquero's strings per player: player 1 lowest-position (bright, as now), player 2 one string lower (same note, rounder), player 3 `cvGuitarLow`, player 4 low. Today three players share one sample.
2. **Tone**: a fixed small EQ tilt per player (one brighter, one rounder), the `humanize.tone` spread already there, but larger (0.4 to about 1.0).
3. **Plucking position**: a per-player pre-filter for near-bridge (thin, bright) and near-hole (round); a comb notch changes with position, so the ear hears different hands.
4. **Register and tuning**: each player keeps a fixed register; a slight different tuning per player (about 2-4 cents, fixed, not random per note); the seven-string bass on the true low notes.
5. **Small timing**: a fixed lag per player (5-15 ms), different for each; no tie to loudness.
6. **Articulation per player**: the print's marks (b) so each line is phrased, not a stream.
7. **Ring**: put the ring back to 0.09 for fast lines, and test 0.28 only on long notes.
Testable by machine: players' average spectra must differ (centroid spread at least 15%), and alone each passes guitar-check.

## Decision for the owner
Whether to build 1-7 (a new listening page, same clips plus these) or only the articulation (b) first. I recommend articulation + distinct recordings first (1, 6, 7): they are the audible gaps.

## Round 2 result and parking (4 Dec)
The owner heard round 2 (https://claude.ai/artifact/RBvpZ7RTQfDKRGJfTyHgFQ): no longer piano, but **lacklustre and rigid** (BWV 998 stiff). **Parked as a low-priority instrument issue. Not in the game or picker; no more rounds now.** The preset `guitarQuartet` stays in PROTOTYPES only.
What was built (D1390): one recording per player (gqUpper, gqPlayer2 choroGuitar, gqPlayer4 bossaGuitar, gqLow, gqLow2), articulation from the music-articulation layer (ARTIC=subject,metre,join), ring tau 0.28 -> 0.14 (changes little: the Vaquero low string decays only -4.6 dB in 300 ms).
Learned: the old onset detector counted vibrato wobble; `guitar-check.py` now judges separate note starts, attack, decay of isolated notes and players' brightness spread (the last is weak). Rigid/stiff is not measured by any check: likely causes to test later are timing (no fixed or human lag per player, no rubato), the dark Vaquero samples, and plain note lengths.
**To-do (unfinished):** run the check on each clip's mixed audio; add a real "piano" test (inharmonicity, sustain shape, spectral evidence); queued ideas 2-5 (tone EQ per player, plucking position, tuning, per-player timing lag) and a 7-string bass extension.
