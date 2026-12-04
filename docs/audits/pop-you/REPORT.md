# POP CHOIR + YOU: the report

Published as a private page: https://claude.ai/artifact/M3aPy17HjVyeaEhfaqozNT

An analysis, not a build. Nothing in the game changed. Files: `docs/audits/pop-you/` (01-06, this report, `measure/`).

## Page 1

**Recommendation in five sentences.**
1. POP CHOIR + YOU is worth a test. The design is sound: the choir's own files minus your line (no new audio), and your line live on a vocal instrument through the same plate.
2. The vocal instrument to try is **CAPELLA's live singer, singing "ah" at A = 440**. It is the only live voice in the game that passes the project's machine checks on all four lines (pitch, clarity, not masked), and it has a real singer for each voice type. The push colours the vowel.
3. **The runner-up is STRING CONSORT's live string,** the instrument DDSP STRINGS + YOU uses. It has the richest gestures you have already approved, and the honest case for it is that a string among singers sounds intended, while a weaker singer among the AI singers may sound like a fault.
4. You rejected a live sampled voice once ("B is awful", D1342), though in an older engine. So the first stage is a short listening page that puts the singer and the string side by side in the choir before anything is built into the game.
5. On the way, the analysis found that **DDSP STRINGS + YOU has never played your line live**: a code gate plays the recording instead. Fixing it is the first, small step.

**Effort:** about 2½ worker sessions to a playable test: the fix (small), the listening page (medium), the sound on all 38 POP CHOIR pieces (medium).

**The one decision you must make:** after the listening page, **the singer or the string** as the "YOU" instrument.

## 1. The evidence: every candidate, rendered and measured
Each candidate played one line of Fugue I/1 (bars 1-14, NORMAL) through the game's own engine and was measured against POP CHOIR's own recorded singers on the other lines, at the same loudness as the singer it replaces (MEASURED; method and commands in 02-instrument.md).

| Candidate | Vocal? | Notes at pitch (S · A · T · B) | Clarity | Masked notes | Gestures for you today | Verdict |
|---|---|---|---|---|---|---|
| **CAPELLA singer** ("ah") | yes, a singer per voice type | 98 · 100 · 100 · 100 % | high (bass lower) | 7 of 195 | legato glide, slide, **push = vowel colour** (needs a small fix to work without words) | **default** |
| **STRING CONSORT** | no | 100 · 98 · 100 · 97 % | middling (bow noise) | 4 of 197 | bow colour, bite, spiccato, **glissando by the thumb** (approved) | **runner-up** |
| SOLO VOICES | yes | 98 · 98 · 96 · 98 % | high | 5 of 202 | old sideways grammar | no: the engine you rejected |
| VOCAL SYNTH | synthetic | 100 · 96 · 96 · 100 % | lower, even | 10 of 200 | none released | no: "too chipmunk-y", "artificial" |
| TOMITA | only the tenor | 97 · 96 · **80** · 98 % | high | 6 of 204 | flick, push, shake | no: not a voice; its choir fails the pitch check |
| SWITCHED-ON | no | 100 · 100 · 100 · **5** % | **bass 3 dB** | 6 of 197 | flick, push, shake | no: its bass fails |
| AI voices as live notes | — | — | — | — | — | not legitimate (terms), except Chiaki, whom you rejected |

What the numbers say:
- No candidate is buried by the choir. Every live line is in fact **more** prominent than the recorded singer it replaces (+4 to +5 dB at its harmonics on the upper lines): a steady tone against singers with vibrato. **The risk is your line standing apart, not drowning.** The level method is built around that.
- The bass is the weak spot for every vocal candidate (VocalSet's bass is breathy). Test it on purpose.

## 2. The design (03-design.md)
- **What you hear:**
  - POP CHOIR's files for the piece, minus your line, in their seats and plate.
  - Your line live on the singer of its type (soprano for Saiun's line, alto for Mimosa's, tenor for Luther's, bass for Tiger Royal's), through the same plate, at A = 440.
  - Phone and computer mixes as POP CHOIR's.
- **Your level against the choir:** measured, not guessed. A tool renders your line and the singer it replaces through the same chain and sets one gain per voice type, so they match, with a limit on how much your line may stand out. The figures are printed on the page.
- **Which line:** any. A line that goes past its singer's range takes the neighbouring type for the whole line; a test lists them.
- **Name and place:** **POP CHOIR + YOU**, at each POP CHOIR piece › SOUND › VOICES › POP CHOIR + YOU. When the AI SOUNDS group (your 3 Dec wish) is built, it moves there with POP CHOIR and DDSP STRINGS.
- **Edges:**
  - At a practice speed, the choir becomes the game's live singers (as POP CHOIR already does), and your line is unchanged.
  - LISTEN is POP CHOIR's LISTEN.
  - Takes now work, because your line is live.
  - A wrong note now sounds, as on every live sound; a missed note stays silent.
- **Gestures today:** tap and lift where you like (nothing waits for the beat), the legato glide thumb to thumb, the slide's portamento, the push's vowel colour (ah → oh / eh).
  - **Missing:** a singer's own devices. Optional additions, at most three: shake = vibrato, flick = a sung accent, and a swell on your own note. The swell is not proposed, because your D1271 ruling forbids phrasing on your own line.
- **Room for the later chooser:** the instrument is named in one table (the sound's slots); choosing another later is a new clone on the same band, not a rewrite.

## 3. The test you will run (04-listening.md)
- **First, a listening page:**
  - A: POP CHOIR as is.
  - B: your line on the singer.
  - C: your line on the string.
  - Played by the game's demo thumbs on Fugue I/1, Fugue I/11 and Invention 1, with one clip showing the push.
- **Then, the build. Play:**
  - **Fugue I/1**, the alto, then the bass (the hardest line);
  - **Invention 1** or **Fugue I/16**, the soprano;
  - **Fugue I/11**, the top line at NORMAL and FAST.
  - On the phone's speaker, then on headphones.
  - Each piece once straight, once with deliberate freedom: hold long and short, push on long notes, slide, a few notes early or late.
- **Five questions afterwards:**
  1. Freer than POP CHOIR alone?
  2. Does your voice belong in the choir, or stand apart?
  3. Is the vowel colour worth having, and which gesture did you miss?
  4. Did the bass and the fast fugue hold up?
  5. Would you choose it over POP CHOIR to play the piece again?
- **Machine checks before you hear anything:**
  - each clip contains the line it tests;
  - that line alone at the written pitch (95 % within 50 cents) and clean (no hiss or silence);
  - the variants differ only where they should;
  - no line masks another, both ways, and yours does not stand apart by more than 3 dB;
  - the tuning at 440;
  - memory printed.

## 4. The plan (05-plan.md)
| Stage | What | Size | Model |
|---|---|---|---|
| 0 | Fix the gate so DDSP STRINGS + YOU plays your line live. Deployed only after you hear the before and after on stage 1's page | small | Sonnet |
| 1 | The listening page, the level tool, the machine checks. **You choose singer or string** | medium | strongest model for the levels; Sonnet for renders |
| 2 | POP CHOIR + YOU on every POP CHOIR piece, tests, credits, blurb; a deploy | medium | Sonnet |
| 3 | Optional gestures (shake = vibrato, flick = accent), each on its own page | small each | Sonnet |

**No new audio is needed.** The choir's files are POP CHOIR's, and the singer's samples are already shipped, so the 1 GB Pages ceiling is untouched (site 564 MB today).

## 5. Risks, and what would make it not worth it
- **The main risk:** the live singer sounds like a weak link beside Saiun, Mimosa, Luther and Tiger. You found CAPELLA's singers "artificial" next to the AI ones (D1320, D1323). The listening page tests this first, and the string is ready.
- **Levels:** your line standing apart (measured tendency). Handled by the level method.
- **Tuning:** CAPELLA's own pitch is A = 415. It is forced to 440 and tested.
- **The bass, and range on some fugues:** tested; exceptions are listed.
- **Load and memory:** small (your singer, three vowels, 3-4 MB of files); measured on the page.

**Not worth developing if:**
- after a few minutes of playing, **you still prefer POP CHOIR's recorded line to your own live one**, because the live voice spoils the choir's beauty more than the freedom gives back;
- or if the vowel colour feels like nothing, because then the vocal "YOU" gives your thumbs too little to do.

If you only enjoy it with the string, the idea becomes "an instrument with the AI choir": still worth building, as the chooser's first instrument.

## 6. Found on the way (not part of the question)
- **DDSP STRINGS + YOU (live since WTC 3.77) plays the recorded line, not your live string, once its files load** (`src/bench/BenchApp.tsx:861`; the test checked a different function). Stage 0 fixes it.
- **POP CHOIR's singers are not in the game's credits file** (`credits.ts`), although D1346 requires credit by exact name. They are credited in the picker's blurb.

## Appendix
- **The existing-code map:** 01-existing.md, 01a (POP CHOIR's pipeline; every file that names `ddspYou`: the cost of a new sound, about 15 source files and 2 tests), 01b (every vocal candidate, the owner's words).
- **The review:** 06-review.md. Everything it found is folded in:
  - the gesture tables need a row for the new sound;
  - stage 0 waits for your ear;
  - the +1.2 dB lift on live lines is counted in the level tool;
  - the slimming and the memory budget;
  - the effect layers are off;
  - the measurement's limits.
- **Commands:** 02-instrument.md (renders with `tools/touch/listening-session/render.cjs`; measurement with `measure/check_you.py`; results in `measure/res06.json`).
- **Sources:** decisions D1270-D1274, D1308, D1311, D1320-D1324, D1340-D1346, D1360-D1365, D1370, D1375-D1376; docs/research/SINGERS-ROUTES.md; docs/INSTRUMENT-PROJECT.md; docs/BACKLOG.md.
- **Glossary:**
  - **Stems:** each singer's line as its own audio file, which the game mixes as it plays.
  - **Prepared line:** your line played from the recording as your thumbs hit the right notes.
  - **Clarity (harmonic-to-noise):** how much of a note's sound is its pitch rather than breath or hiss.
  - **Masking:** one line hiding another at the same pitches.
  - **Plate:** the artificial room the choir sings in.
  - **A = 440 / 415:** modern pitch, and a Baroque pitch about a semitone lower.
  - **Clone sound:** a new entry in the sound picker built as a copy of an existing one with a few changes.
