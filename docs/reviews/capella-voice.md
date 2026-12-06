# CAPELLA's singers: why they sound unmusical, and three trial fixes (phase 1)

6 Dec, worker on branch `claude/capella-voice` (not merged). The owner: "the vocals even in the mass in b minor pieces ... still sound ugly and not musical."
Listening page: https://claude.ai/artifact/72DXantwfMKTpSLjc3geGx Decision to write on merge: **Dnew-capella-voice-1** (trial switches in `VOICE_LAB`, src/touch/synth-lab.ts; phase 2 makes the chosen values the defaults).

## Diagnosis (measured, not guessed)
1. **Muffled timbre (the main fault).** The sung sets are kept at 16 kHz and low-passed at 7 kHz for memory (D1273). Kyrie I's soprano alone, measured against real singers (VocalSet, the median of note frames, dB relative to 0.1-4 kHz):

   | kHz | 5-6 | 6-7 | 7-8 | 8-11 |
   |---|---|---|---|---|
   | real singers | about -55 | about -55 | about -55 | -53 to -60 |
   | CAPELLA today | -59 | -65 | -75 | -77 to -79 |

   A trained voice's "ring" and breath live up there; without them the choir sounds like it's behind a curtain, and the vowels go dull.
2. **Choppy syllables.** Each syllable's last note stopped at its written length less the reading's articulation, so a gap of silence fell before every consonant. Baroque choral singing (and every historically informed choir) carries the vowel through to the next consonant: the line is legato, and the articulation comes from the consonants.
3. **Straight, early-onset vibrato too shallow to hear as life.** The measured depth was about 27 cents, beginning at once. Period treatises (Tosi 1723, Agricola 1757) ask for a mostly steady tone with vibrato as a grace on long notes: it should start late in the note and be clearly there when it comes, not a constant small wobble.
4. **Not addressed here:** audible sample splices in wide leaps and fast trills (the recordings are cut per note). That is a bigger job (re-cutting or crossfading the sets); it is listed for phase 2.

## The variants (all phone-safe: no samples added, memory unchanged; about 8 audio nodes more per sung note)
- **A**: today.
- **B, air**: a harmonic exciter (src/touch/chip/vox-air.ts). It takes the voice above 4 kHz, rectifies it (making only octaves and sum tones of the upper partials), keeps only what lands above 7.5 kHz (48 dB per octave), and mixes it in at the note's own level (amount 1). Brings 7-10 kHz back to about the real singers' level.
- **C, line**: legato to the next consonant (src/bench/game/step.ts `voxHold`, at most 0.4 s added, never across a breath mark or a written rest; on a piece without words, each note carried to the next, 20 ms apart) plus late, fuller vibrato (starts after 0.2 s, depth x1.8).
- **D, B + C together.**

No notes are added; loudness is untouched (the exciter follows each note's own level).

## Machine checks (CLAUDE.md, before the owner hears it)
Method (a Python check run on the renders; not kept in the repo). Renders: tools/touch/listening-session/render.cjs, 32 kHz, each clip four times per variant (full; the tested singer alone; everyone but that singer; everyone but the bass) plus the bass alone.

- **Notes:** every written onset of the tested singer sounds (a printed trill's main note starts its shake, so the Kyrie soprano has 60 sounds for 51 written notes: the trill from the print, D-rules allow).
- **Sounds as notes:** f0 within 60 cents of the written pitch (A = 415) mid-note on notes of 0.12 s or more; voiced; not silent.
- **Air not over real singers:** 7-11 kHz relative to 0.1-4 kHz, at most 3 dB over VocalSet's sopranos (8 files, -47.4 to -52.1, median -48).
- **Differs from A:** B and D at least 4 dB more air; C and D at least 10% less silence between notes.
- **No masking:** median margin (energy within +-60 cents of harmonics 1-3) of the tested line over all other lines, no more than 1 dB worse than A; same for the bass (harmonics 1-2) over everything else. Measured over a band, not one frequency bin, so a deeper vibrato does not read as a weaker line.
- The encoded MP3s (-20 LUFS, the same for every clip) are all different files.

| clip | variant | notes sounded / written | in tune | air 7-11 kHz | line over rest | bass over rest | change vs A | result |
|---|---|---|---|---|---|---|---|---|
| Kyrie I, bars 36-44 (soprano I) | A | 51/51 (60 sounds) | 98% | -71 dB | +8.5 dB | -6.2 dB |  | pass |
| Kyrie I, bars 36-44 (soprano I) | B | 51/51 (60 sounds) | 98% | -48 dB | +8.4 dB | -6.2 dB | air +23 dB, gaps +0% | pass |
| Kyrie I, bars 36-44 (soprano I) | C | 51/51 (60 sounds) | 98% | -70 dB | +9.1 dB | -6.3 dB | air +0 dB, gaps -28% | pass |
| Kyrie I, bars 36-44 (soprano I) | D | 51/51 (60 sounds) | 98% | -48 dB | +9.1 dB | -6.3 dB | air +23 dB, gaps -28% | pass |
| Cum Sancto Spiritu, bars 1-12 (soprano I) | A | 38/38 (38 sounds) | 100% | -72 dB | +4.3 dB | +5.9 dB |  | pass |
| Cum Sancto Spiritu, bars 1-12 (soprano I) | B | 38/38 (38 sounds) | 100% | -53 dB | +4.3 dB | +5.9 dB | air +19 dB, gaps +0% | pass |
| Cum Sancto Spiritu, bars 1-12 (soprano I) | C | 38/38 (38 sounds) | 100% | -72 dB | +4.3 dB | +5.7 dB | air +0 dB, gaps -12% | pass |
| Cum Sancto Spiritu, bars 1-12 (soprano I) | D | 38/38 (38 sounds) | 100% | -53 dB | +4.2 dB | +5.7 dB | air +19 dB, gaps -12% | pass |
| Agnus Dei, bars 9-14 (alto) | A | 30/30 (30 sounds) | 100% | -69 dB | +30.2 dB | +47.1 dB |  | pass |
| Agnus Dei, bars 9-14 (alto) | B | 30/30 (30 sounds) | 100% | -51 dB | +30.2 dB | +47.1 dB | air +18 dB, gaps +0% | pass |
| Agnus Dei, bars 9-14 (alto) | C | 30/30 (30 sounds) | 100% | -69 dB | +30.3 dB | +47.1 dB | air +0 dB, gaps -26% | pass |
| Agnus Dei, bars 9-14 (alto) | D | 30/30 (30 sounds) | 100% | -51 dB | +30.3 dB | +47.1 dB | air +18 dB, gaps -26% | pass |
| WTC I/2 fugue, bars 1-5, wordless (alto) | A | 49/49 (49 sounds) | 100% | -69 dB | +43.4 dB | n/a |  | pass |
| WTC I/2 fugue, bars 1-5, wordless (alto) | B | 49/49 (49 sounds) | 100% | -52 dB | +43.4 dB | n/a | air +17 dB, gaps +0% | pass |
| WTC I/2 fugue, bars 1-5, wordless (alto) | C | 49/49 (49 sounds) | 100% | -70 dB | +42.4 dB | n/a | air -0 dB, gaps -79% | pass |
| WTC I/2 fugue, bars 1-5, wordless (alto) | D | 49/49 (49 sounds) | 100% | -53 dB | +42.4 dB | n/a | air +17 dB, gaps -79% | pass |

All 16 pass. Two notes:
- The Kyrie's continuo bass reads -6 dB "under the rest" in every variant, A included. That's because the choir's basses double it at the same pitches (colla parte); the bass line is heard, sung. It isn't a regression.
- Legato shortens the silences by 28% in the Kyrie, 26% in the Agnus, 79% in the wordless fugue, but only 12% in Cum Sancto (fast melismas, already joined).
- First version of the checks, corrected before publishing: the note count counted a run's steps wrongly (fixed: onsets); the air ceiling was set from a per-band figure (-53), not the same 7-11 kHz sum as the renders (-48, remeasured); masking used a single frequency bin (vibrato looked like masking; now a +-60 cent band).
- Measured vibrato depth, singer alone: Kyrie soprano 27 -> 34 cents, Agnus alto 17 -> 22 cents (real VocalSet vibrato singing: about 110 cents; straight singing far less). Still modest: period style.

## Pick
**D (B + C).** They fix different faults (B the dull timbre, C the choppy line), and every check passes with both on. Settings: `VOICE_LAB = { air: 1, legato: true, legatoMax: 0.4, vibDelay: 0.2, vib: 1.8 }`. If the owner finds the air hissy, `air` is a single dial (0.7 is a gentler setting).

## For phase 2
- Make the chosen `VOICE_LAB` values the defaults, and remove the switches.
- Sample splices in leaps and trills (point 4).
