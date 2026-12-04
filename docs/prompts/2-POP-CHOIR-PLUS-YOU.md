# PROMPT 2: POP CHOIR + YOU, an analysis commissioned from a consultancy

(Paste everything below the line into a fresh Claude Code session in this repository, on the strongest model.)

---

You are the engagement lead of a consultancy I have hired for one question about my game, The Well-Tempered Game. Your firm has
a **game designer**, a **music and voice specialist**, an **audio engineer** and a **software architect**; you staff each in turn
and the deliverable is the firm's single report. This is an **analysis, not a build**. Nothing in `src/`, `public/` or `test/`
changes; you may write only to `docs/audits/pop-you/` and your scratchpad.

## The question

POP CHOIR (D1340-D1365, live on 38 pieces) has every line sung in advance by AI singers (Saiun, Mimosa, Luther, Tiger Royal),
**the player's own line included**: it plays back the singer's recording as the thumbs hit the right notes. I found that
experience disappointing: the player has very little freedom, because the line is a recording being unmasked rather than an
instrument being played.

I want **POP CHOIR + YOU**: the choir sings every line **except the one I play**, and I play that line live on one of the game's
own instruments, with that instrument's gestures and expression (flick, push, shake, bends, bowing, breath, as the instrument
allows). There is a precedent already built: **DDSP STRINGS + YOU on Fugue I/2** (D1376: the recorded band without the player's
line, the player's line live on STRING CONSORT's instrument, in the recording's room).

For this first test, **one default "YOU" instrument covers every POP CHOIR piece. No choice of instrument yet.** I want to try
it and judge whether the idea merits further development. (A chooser among several instruments comes later, as a separate
analysis; your report should only note what the first build would have to leave room for.) Ideally the "YOU" instrument is
**itself vocal**, so the whole texture stays a choir; if no live vocal instrument is good enough, say so plainly and name the
best alternative.

## Ground rules (they bind the whole engagement)

1. Read `CLAUDE.md` completely first. Never break its rules. Especially: no sound change ships without my listening; sessions
   cannot hear; a listening page is machine-checked first; loudness is never tied to the score; the player's own voice gets at
   most a subtle loudness effect (D508); nothing hides behind a settings switch; classical instruments play only as their players
   can; never add notes.
2. Label every finding **READ** (code or docs), **MEASURED** (a number, with the command to repeat it), **INFERRED** (judgement)
   or **OWNER-REPORTED** (my words, quoted and dated). Never say how something sounds unless it is measured or I said it.
3. Cost: at most two workers at once; Sonnet for reading and measuring, the strongest model for judgement and the report. Write
   each phase to a file. Tell me, before each phase, its rough cost in one word.
4. Plain English to me; the decision first; no jargon without a gloss; no progress notes.
5. Decision numbers: `git fetch`, read the newest range file, take the next free ones (D1380 or later) only if you record a ruling.

## The engagement

### Phase 1: Understand what exists (Sonnet workers)
Read and summarise, with file references, in `01-existing.md`:
- POP CHOIR's whole pipeline: `docs/decisions/D1300-D1399.md` rows D1340-D1346, D1360-D1365; `src/bench/capella-sounds.ts`,
  `src/bench/game/recorded-band.ts` (the `prepared` set, `skip`, `also`), `src/bench/game/prepared-line.ts`,
  `src/bench/game/pop-choir-pieces.ts`, `tools/playback/popchoir/`, `test/d1360-pop-choir.test.ts`; how the game mixes the stems
  live, which voice it leaves out when I play one, what happens at speeds other than the three recorded ones, with a voice
  muted, in LISTEN, with takes.
- DDSP STRINGS + YOU's precedent: D1376-D1377; `src/touch/sound/presets.ts` (the `ddspYou` clone), and **every file that names
  `ddspYou`** (grep for it: expression, touch-expr, slide-sound, glenn, bowing, consort-stops, readings, instrument-tuning,
  drum-library, sound-blurbs, SoundSelect, listen, sound.ts's OFFERED_PROTOTYPES). List what each edit does. This list is the
  **cost of a new sound** today.
- Every candidate live vocal instrument the game has (below), with its code, decisions and my words about it.
- My own words on all of this (`docs/INSTRUMENT-PROJECT.md`, `docs/research/SINGERS-ROUTES.md`, BACKLOG): quote them.

### Phase 2: The "YOU" instrument (strongest model; the heart of the report)
Evaluate at least these, and any better one you find:
- **CAPELLA's live singer**: D1270-D1273, D1308 (the player's own line sings the words; a push or sway bends the vowel); built
  on the VocalSet recordings; offered on the Mass only. Could it sing without words, on a neutral vowel or "pop" syllable, on
  a fugue? What does the code need?
- **SOLO VOICES** (VocalSet sampled singers; I am unhappy with it; D1342 rejected a live sampled voice for the player's line as
  "awful": find out exactly why it was judged so, and whether CAPELLA's rebuilt singers change that).
- **VOCAL SYNTH** (I am unhappy with it), **TOMITA's choir and whistle** (synth voices; gestures of D1190), the **AI route**:
  could the live line be built from the same DiffSinger voices as sampled notes? Read `docs/research/SINGERS-ROUTES.md` and
  D1341, D1346 and D1322-D1324 first: **voicebank terms forbid building a voice from a singer's output or shipping single notes**,
  so treat that as a hard constraint and say whether any such route is legitimate.
- **Non-vocal fallbacks with proven gestures**: STRING CONSORT's bowed strings (the D1376 precedent), SWITCHED-ON, TOMITA.

For each: how it sounds in the choir (INFERRED, plus any MEASURED blend and masking evidence you can produce by rendering clips
in the scratchpad with the repository's tools); what gestures it gives my thumbs (the freedom I miss); range for each of the
four lines (a bass line on a soprano instrument?); latency and loading; memory against the phone budget; licences; how much the
code must change. Then **choose**: a default, a runner-up, and the reason, with the honest case that a non-vocal instrument is
better if it is. If you recommend a vocal instrument that is not good enough by the project's own machine checks (each note at
its written pitch, little noise, no masking), say so instead of recommending it.

### Phase 3: The design (game designer + architect)
`03-design.md`, concrete enough to build from:
- What I hear and play: the band (stems minus my line), my live line, the room (the choir's plate, `pop-plate.wav`), the phone
  mix and the computer mix, the tuning (A = 440, equal), the level of my line against the choir (the D1376-D1377 lesson: the
  band is much louder than a live instrument; propose the measured method, not a number guessed).
- Which line I play: any of the four? What happens when the live instrument's range does not fit the line?
- How the sound is named and where the player finds it (the exact picker path); the BACKLOG's "AI SOUNDS" category; its blurb.
- Behaviour at the edges: the practice speeds that have no recording (what plays instead, and whether that surprises me),
  muted voices, LISTEN, takes, scoring, the first seconds while files load, pieces whose files fail to load.
- Whether the gestures are enough to make me feel free: list each gesture on the chosen instrument and what it does in this
  texture; name what is missing; propose at most three additions, labelled as optional.
- Room left for the later chooser: where the instrument is named, so that choosing one later is a small change rather than a
  rewrite.
- The tests the build needs (a model: `test/d1360-pop-choir.test.ts`, `test/d1376-ddsp-strings.test.ts`), including the D1311 trap
  (a new sound falling back to CLASSIC CHIP through `playerSound` or `soundFor`).

### Phase 4: The test I will run
`04-listening.md`: the specification of the page or build I will try. A listening page is not enough for a gameplay question, so
say what I should **play**, on which two or three pieces (one four-voice, one three-voice, one fast), on a phone and on
headphones, and the five questions I should answer afterwards ("Does it feel freer than POP CHOIR alone?", and so on). State the
machine checks it must pass before I hear it (the CLAUDE.md rule).

### Phase 5: Plan, effort, risk
`05-plan.md`: build stages, each shippable on the dev branch behind no settings switch; effort in sessions (S/M/L) and the model
each stage should use; the risks (levels, tuning mismatch, my line drowning or standing apart, load time, the 1 GB Pages ceiling:
no new audio should be needed, confirm it); the decisions I must make; and, importantly, **what would make this idea not worth
developing**: the thing to look for when I try it.

### Phase 6: Review and deliverable
A fresh reviewer on a lighter model checks the file lists in Phase 1 against the code and tries to find a flaw in the
recommendation. Then write `REPORT.md` (and publish it as a private artifact page: read the artifact guide first):
1. Page 1: the recommendation in five sentences, the chosen instrument and runner-up, effort, the one decision I must make.
2. The evidence for the choice (the comparison table of candidates).
3. The design, the test I will run, the plan.
4. Risks and what would make it not worth it.
5. Appendix: the existing-code map, commands, sources, glossary.

Do not build anything. End by asking me which stage to start, if any, and give the link.
