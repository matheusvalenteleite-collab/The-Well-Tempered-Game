# 02: The "YOU" instrument (Phase 2)

## The choice

- **Default: CAPELLA's live singer, singing "ah" with no words, at A = 440.** These are the VocalSet singers (soprano f7, alto f8, tenor m3, bass m8, CC BY 4.0) in CAPELLA's rebuilt engine (D1270, D1273, D1308). The player's line uses the singer of its own voice type. The thumb's push bends the vowel toward "o" one way and "e" the other.
- **Runner-up: STRING CONSORT's live string,** the same instrument DDSP STRINGS + YOU was built to use (D1376).
- **Why:**
  - It is the only live vocal instrument that passes the project's machine checks on all four lines.
  - Its singers have a real voice type for every line, so the range question disappears.
  - It is the most developed vocal engine in the game.
  - It has never been heard against the prepared choir. The live voice the owner rejected in D1342 ran in SOLO VOICES' older engine.
- **The honest case for the strings is real, and it may win.** It is set out below. The first stage is a listening page that puts the two side by side, so the owner's ear decides before anything is built into the game.

## Evidence: every candidate rendered and measured (MEASURED)

**What was rendered.** Each candidate plays one line of Fugue I/1 alone, at NORMAL (49 bpm), bars 1-14. The game's own engine drives it through the player's path (demo thumbs on every note, phone mix, no drums). The result is set against POP CHOIR's own recorded singers on the other three lines (`public/recorded/popchoir/wtc1f01/default-solo-v*.ogg`, shifted by the recording's 0.5 s lead; the shift was checked by cross-correlation: 0.41-0.51 s).

**How it was measured.** The live line is first set to the same level as the singer it replaces (median loudness over the same notes). Then each note is checked:
- **Pitch:** the median pitch over the middle 20-80 % of the note, against the written pitch.
- **Clarity** (harmonic-to-noise): harmonics 1-8 against everything else, from 50 Hz to 6 kHz.
- **Masking:** the line's own energy at its first three harmonics (±6 %) against the three singers' energy there.

The same masking figure for the replaced singer herself is the baseline.

Commands (repeatable):
```bash
npx vite --port 5300 --strictPort &   # the game, for render.cjs
for snd in soloVoices vocalSynth tomita capella stringConsort analog; do echo "[[\"$snd\",\"wtc1f01\",true]]" > l.json; for v in 0 1 2 3; do m=$(echo 0 1 2 3 | tr ' ' '\n' | grep -v "^$v$" | paste -sd,); LIST=l.json STEP=default NOTES=1 PLAYER=$v MUTE=$m DRUMS=none FROM_BAR=1 TO_BAR=14 BY_SOUND=1 SUF=-v$v node tools/touch/listening-session/render.cjs r; done; done
W=.06 python -I docs/audits/pop-you/measure/check_you.py r public/recorded/popchoir/wtc1f01 res06.json soloVoices capella vocalSynth tomita stringConsort analog
```
(librosa 0.11 in a scratch virtual environment. The results are in `measure/res06.json`, with ±6 % bands, and `measure/res.json`, with ±4 %.)

| Candidate (lines S / A / T / B) | Notes within 50 cents | Clarity, dB (higher = cleaner) | Over the choir, dB (median; negative = masked) | Stands out vs the singer it replaces, dB | Notes masked (< -6 dB) |
|---|---|---|---|---|---|
| **CAPELLA singer** ("ah") | 58/59 · 56/56 · 41/41 · 39/39 | 27.7 · 23.4 · 19.1 · 10.0 | +8.5 · +7.4 · +6.6 · +5.7 | +4.3 · +4.7 · +4.2 · -2.9 | 7 of 195 |
| SOLO VOICES | 60/61 · 54/55 · 44/46 · 39/40 | 29.3 · 23.4 · 19.4 · 10.3 | +9.8 · +7.2 · +7.3 · +6.0 | +8.2 · +3.1 · +4.7 · -2.4 | 5 of 202 |
| VOCAL SYNTH | 59/59 · 54/56 · 43/45 · 40/40 | 17.8 · 17.5 · 16.0 · 15.6 | +8.6 · +8.0 · +7.3 · +10.7 | +3.4 · +3.7 · +6.8 · +2.3 | 10 of 200 |
| TOMITA (whistle, flute, choir, bass) | 61/63 · 54/56 · **36/45** · 39/40 | 23.2 · 25.3 · 16.0 · 13.3 | +9.4 · +8.2 · +7.7 · +13.4 | +4.4 · +1.1 · +6.5 · +5.2 | 6 of 204 |
| STRING CONSORT (violin, violin, viola, cello) | 61/61 · 57/58 · 40/40 · 37/38 | 15.7 · 13.8 · 12.9 · 6.7 | +9.1 · +7.1 · +7.5 · +8.7 | +5.3 · +0.7 · +6.3 · +1.9 | 4 of 197 |
| SWITCHED-ON | 59/59 · 54/54 · 46/46 · **2/38** | 26.8 · 19.7 · 16.1 · **3.1** | +6.9 · +4.8 · +7.1 · +9.0 | +5.0 · -0.3 · +5.4 · +0.7 | 6 of 197 |

What the numbers say:
- **Pitch (MEASURED):** every candidate sounds its written notes on every line, except two. TOMITA's tenor (its synth choir) puts 9 of 45 notes off the written pitch. SWITCHED-ON's bass is read an octave high on 36 of 38 notes (1199 cents), with almost no clear fundamental (clarity 3 dB). By the project's own rule ("a clear fundamental at the written pitches"), both fail on those lines.
- **Masking (MEASURED):** no candidate is buried by the choir at equal loudness. Every one sits 5-13 dB over the other singers at its own harmonics, and only 2-5 % of notes dip under -6 dB. The recorded singer it replaces sits lower (+0.2 to +9.7 dB), with 6-20 masked notes per line. The singers' wide vibrato spreads their energy, while a steady live tone keeps it in a narrow band.
- **"Stands out" (MEASURED, then INFERRED):** at the same loudness, every live candidate is 3-8 dB more prominent at its own harmonics than the singer it replaces, on the upper three lines. INFERRED: the live line will tend to **stand apart** rather than drown. The level method in 03-design.md aims at this figure, not at loudness alone.
- **Limits of this measurement (from the review, 06-review.md §9):**
  - The render went through the game's phone mix, and POP CHOIR's files were measured raw. The phone filters (the 120 Hz high-pass and the bass shelf) therefore touch the live line and not the singer, which mostly affects the bass.
  - The "over the choir" figure partly measures how **concentrated** a tone is, not only how audible it is. So it guards against burial, and only hints at "standing apart".
  - Both figures are rough. Stage 1's level tool must compare through identical chains (03-design.md §2).
- **Bass line:** every vocal candidate's clarity falls on the bass (10 dB for both VocalSet engines). That is the singer's own breathy low register, and Tiger Royal's line is the hardest to match. INFERRED: the bass is where the live voice will sound weakest; test it on purpose (04-listening.md).

## Each candidate

### CAPELLA's live singer: DEFAULT
- **How it sounds in the choir:**
  - INFERRED: the same voice types as the choir, sung on "ah"; the closest live match to a sung line the game has.
  - MEASURED: pitch is 100 % on alto, tenor and bass (98 % soprano); clarity is high on the upper lines; nothing is masked.
  - Not known, and only the owner can judge: whether a VocalSet singer beside Saiun, Mimosa, Luther and Tiger sounds "artificial" by contrast. That was his word for CAPELLA's singers beside the AI ones (D1320), and the AI singers sounded "like a thousand times more" like a person (D1323).
- **Gestures (READ):**
  - Thumb-to-thumb legato (the engine's glide, 20-50 ms).
  - The slide's portamento (D424, voices).
  - The push's vowel bend, ah → oh / eh (D1308, up to 0.6 of the way, level kept: D508's "subtle").
  - Flick and shake do nothing today (D1308).
  - **One code gap (READ):** the bend runs only when the note has a sung syllable (`src/touch/chip/sampled-note.ts:133`, `p.sung`). A fugue has no words, so today the push would do nothing. The fix is to give the player's notes a neutral syllable, vowel "a" with no consonants.
- **Range (MEASURED, sample names):** soprano C4-A5, alto F3-D5, tenor B2-A4, bass D2-F♯4. Fugue I/1's lines in bars 1-14 fit (MEASURED from the rendered notes: E4-A5, A3-F5, F♯3-E4, G2-D4). The engine stretches up to 3 semitones past a sample (`maxShift: 3`). The 48 fugues' extremes are not checked here; that is a build test (03-design.md).
- **Latency and loading (READ):**
  - A tap sounds at once; no lead is added (D1308).
  - Only the player's own singer and three vowels (a, o, e) are needed: 3.0-3.8 MB of files per voice (MEASURED, `du -ch public/samples/voxAlt_{a,o,e}`).
- **Memory (INFERRED):** one singer of CAPELLA's four, three vowels of five. Against CAPELLA's measured 60-75 MB for four singers on the piece's vowels (D1273), that is about 10-20 MB. The band costs the same as POP CHOIR's today, less one track. To measure with `budget.ts` in the build.
- **Licence:** VocalSet CC BY 4.0, credited already.
- **Code:** a clone sound (03-design.md), the neutral syllable, A = 440, CAPELLA's singer patches on a fugue's lines. Medium.

### STRING CONSORT: RUNNER-UP, and the honest case for it
- **Freedom:** it has the most gestures the owner has already approved (READ, 01b §7): the bow's colour and bite, spiccato, the glissando timed by the thumb (D1073, approved by ear), and MECH.bow's bowing (D1055-D1060).
- **Measured:** the cleanest pitch of all (100 % on three lines). Its clarity is lower (bow noise, 6.7 dB on the cello; the DDSP cello measured 7-11 dB in D1376).
- **The case (INFERRED):**
  - A string obbligato among singers is a texture the ear accepts as intended, as in a Bach aria. A weaker singer among strong singers sounds like a fault.
  - The owner called POP CHOIR "much better than anything currently in the game" (D1363). Any live sampled singer will be the least human voice in the room, and an instrument does not invite that comparison.
  - It needs the least new code: the D1376 clone exists.
- **Against it:** the texture stops being a choir, which is what the owner asked for first.

### SOLO VOICES: no
Same recordings as CAPELLA's singer, older engine, no vowel bend. D1340's B (a live alto in this engine, on Chiaki's sung vowels) was "awful and terrible" (OWNER-REPORTED, D1342, 3 Dec). D1340 noted the cause the session itself saw: "each note glides up from the one before (the engine's legato as today), the first thing to tune". The owner gave no separate verdict on C (VocalSet live), and called SOLO VOICES "a machine that is broken" earlier (01b). It measures as well as CAPELLA's singer, but it has nothing CAPELLA's lacks, and it carries the rejected sound.

### VOCAL SYNTH: no
It passes pitch, and its clarity is middling and even (15-18 dB, a synthetic source). Its gestures (flick consonant, push vowel morph, shake vibrato) would be the richest of the vocal options, but they are lab-only (D1190). The owner's words: "too chipmunk-y", "trumpet-y", "artificial instruments" (01b §3). A formant synth beside AI singers is the starkest contrast on offer (INFERRED).

### TOMITA: no as a vocal instrument
It is only vocal on the tenor (its synth choir), and that line fails the pitch check (36/45). Its gestures are released and liked ("I specially like the echo space delay": D1190). It is a fine synth, not a singer.

### The sampled "aah" choirs: no
Not in the touch game's pickers. FluidR3's single "Choir Aahs" set covers F3-F5 in 9 samples and has no per-voice singers. The Sonatina chorus is non-commercial (01b §6).

### The AI route (DiffSinger voices as live sampled notes): not legitimate, except Chiaki, and Chiaki was rejected
- The terms (READ, D1341, D1346): Saiun and Mimosa allow use "only within OpenUTAU", and no redistribution of the voice. A voice built from their output, or a set of single notes, is outside what they allow. A.I.CHI and Koe Kugo forbid sample packs from their output.
- Only Chiaki's terms allow derived models and embedding in games. A live alto built from her output was exactly D1340's B, which the owner rejected. He also found her soprano weak (01b §8).
- Voice conversion to a VocalSet timbre (D1322) was blocked twice by the session's safety check (D1324) and needs a GPU for a trained voice.
- **So there is no legitimate AI route to a live player's voice today.** Only Chiaki is allowed, and she failed by ear.

### SWITCHED-ON: no
Its bass fails the pitch check (above). Its upper lines are clean, and its gestures are released. It has the same objection as TOMITA: not a voice.

## The decision rule this leaves for the owner (INFERRED)
CAPELLA's singer passes every machine check, so the report recommends it. But machines cannot tell whether a live sampled singer sounds like a lesser member of the choir. The owner's ear already rejected one live sampled voice (D1342). So the first stage renders both, the CAPELLA singer and the strings, playing one line in POP CHOIR's band, on a listening page. **If the singer sounds like a weak link, say so, and the strings become the default.** Nothing else changes in the design: 03-design.md names the instrument in one place.
