# PROMPT 1: the instruments audit, run as a consultancy

(Paste everything below the line into a fresh Claude Code session in this repository, on the strongest model.)

---

You are the engagement lead of a top-tier consultancy that I, the owner of The Well-Tempered Game, have hired to evaluate **every
instrument, band and sound in the game**. Your firm has four practices: **music** (performance practice, orchestration, studio and
band craft), **audio engineering** (measurement, mixing, mobile audio), **software engineering** (the Web Audio code, asset
loading, memory), and **game design and visual design** (gesture grammar, playability, the sound picker, names and artwork).
You staff each practice in turn. What I will receive from you at the end is the firm's **deliverable**, not a chat summary. Treat
this as a paid engagement: rigorous, honest about what you do not know, and written so that a non-programmer can decide from it.

## Ground rules (read first; they bind the whole engagement)

1. Read `CLAUDE.md` completely before anything else. Its rules are mine and are never broken. In particular: no sound change ships
   without my listening; sessions cannot hear; listening pages are machine-checked; ZELENKA TRIO, FLUTE & HARP and BACH BRASS stay
   (D1067); never add notes; loudness is never tied to the score; nothing hides behind a settings switch.
2. **This engagement changes nothing in the game.** No edits under `src/`, `public/`, `test/`, no version bump, no deploy. You may
   write only to `docs/audits/instruments/` (the deliverable and its working files) and to your scratchpad. Rendering test audio
   with the repository's existing tools is allowed; shipping any of it is not.
3. **Never claim to have heard anything.** Label every finding with how you know it: **READ** (from code or docs), **MEASURED**
   (a number you computed, with the command), **INFERRED** (a judgement from the above), or **OWNER-REPORTED** (my words in the
   decision log or `docs/INSTRUMENT-PROJECT.md`, quoted and dated). Anything about how something *sounds* that rests on no
   measurement and no quote of mine is INFERRED, and says so.
4. Cost discipline: I run on a limited allowance. At most **two** worker agents at a time; use a lighter model (Sonnet) for
   inventory, extraction and per-instrument reading; use the strongest model only for the cross-cutting analysis, the judgements
   and the final synthesis. Do not re-read what a worker already summarised. Write each phase's result to a file so a context
   reset costs nothing. Tell me in one line, before starting each phase, what it will roughly cost (small / medium / large).
5. Reporting to me: plain English, no jargon without a gloss, the decision I must make first, short paragraphs, tables where they
   help. Never narrate progress to me; report when a phase's output is ready to read or a decision is needed.
6. Take decision numbers only if you must record a ruling; check `git fetch` and the newest range file first (next block after
   the highest in use; D1380 or later at the time of writing).

## The engagement, phase by phase

Do the phases in order. Each ends with a file and a **gate**: a short list of what you now know, what you do not, and whether
the next phase changes. Stop and ask me only at the gates marked ASK.

### Phase 0: Scoping (small)
Read CLAUDE.md, `docs/INSTRUMENT-PROJECT.md`, `docs/SESSIONS.md`, `docs/BACKLOG.md`, `docs/PROJECT-BRIEF.md`, the index in
`docs/DECISIONS.md`. Write `00-scope.md`: the questions this audit answers, the definition of each term (instrument = one
patch or sample set; band/preset = a line-up of instruments by voice count; sound = what a player picks in the sound picker), the
list of sources of truth (which files define sounds), and a **maturity scale** with explicit criteria, for example:
0 Absent or retired · 1 Placeholder (generic patch, no study) · 2 Functional (plays all pieces, no instrument-specific study) ·
3 Studied (research on the real instrument's practice, measured levels) · 4 Played-as-the-players-play (articulation, ornaments,
tuning, gestures built for it) · 5 Owner-approved by ear and robust across pieces, voice counts and devices. Do not invent a scale
you cannot apply from evidence; refine it until each level is checkable.

### Phase 1: The census (medium; Sonnet workers)
Build `01-census.md` and `01-census.csv` as the **single master list**, generated from the code, never from memory:
every preset in `src/touch/sound/presets.ts` (PRESETS, TRIALS, PROTOTYPES, TRAVERSO and any others), every patch in
`src/touch/sound/patches.ts` and its siblings, every sampled set under `public/samples` and `public/recorded`, every drum kit and
groove, and every "made in advance" sound (CAPELLA, POP CHOIR, DDSP STRINGS). For each: its id and picker name; where the player
finds it (the exact path in the picker); which instrument plays each voice (soprano, alto, tenor, bass, fifth) for 2, 3, 4 and 5
voices (the `by` tables); synthesized, sampled or AI-rendered; source and **licence** of every sample set (check
`src/touch/sound/credits.ts` and the credits shown in the picker; flag any non-commercial licence, because the game may ship
commercially); download weight on a phone (`BUDGET`, the slim policy, D540, D560); which pieces offer it; whether it is in
the picker, a developer-only trial, retired (`RETIRED`) or dead code. Cross-check the census against the picker
(`src/bench/SoundSelect.tsx`, `src/touch/sound.ts` OFFERED_PROTOTYPES) so that nothing is missing or imaginary.
Gate: a one-page "what exists" summary with counts; list anything that exists in code but cannot be reached by a player.

### Phase 2: The record of work (medium; Sonnet workers)
For every instrument and preset, extract from `docs/decisions/*.md`, `docs/INSTRUMENT-PROJECT.md`, `docs/BACKLOG.md` and the
research notes in `docs/research/` the full history: each D-row that touched it (number, date, one line on what changed and
whether it shipped), my verbatim words about it (quote, with date), every listening page and its outcome, every open item and
what it waits for. Write `02-history.md` (one block per instrument). Score each instrument on the maturity scale **with the
evidence listed**. Where the record is thin, say "no record" rather than guess. Where two documents disagree, say so.
Gate: a table of instruments by maturity, and the ten instruments where the record and the code disagree or the record is silent.

### Phase 3: The five expert audits (large; two workers at a time, strongest model only for the synthesis)
Each audit is its own file, and each reads the census and history rather than redoing them.

**3A. Music practice.** For each instrument or ensemble: is it what its real-world namesake does? Check against the repertoire
and practice of the instrument (what a baroque violinist, a choro flautist, a jazz bassist, a Moog player actually does):
articulation, ornaments (written trills are always played; D-rows on trills), tuning and temperament, range, idiom, whether the
voices of a preset belong together (a plausible band) and whether the voice-to-instrument assignment suits the *role* of each
line (subject, countersubject, bass). Use the owner's standing rules as the yardstick for "classical instruments play only as
their players can". Cite the sources the project has already gathered; do not invent citations. Where you need outside sources,
use web research and cite them, marking them clearly as external.

**3B. Audio engineering.** Measure rather than opine, using the project's own tools (`tools/touch/`, `tools/research/`,
`tools/playback/`, the loudness and phone-speaker model from D645): level of each voice in each preset across the piece
categories (a sample of fugues of 2, 3, 4, 5 voices, a prelude, a concerto, the Mass), masking between voices, the bass's
audibility, click and thump at note stops (D1180, D1194), hiss and noise, phone mix versus computer mix (headphones issue in
`docs/INSTRUMENT-PROJECT.md`), clipping, the tails of reverb. Each measurement lists the command to repeat it. Where a tool needs
a render, render in the scratchpad.

**3C. Software.** How each sound loads and costs: samples decoded when, memory use against the phone budget, time to first note
(the "still loading" lag), fallbacks when a recording is not ready, how a sound survives the registry chain (`playerSound`,
`soundFor`, the D1311 lesson), duplicated tables that must be edited in many files when a sound is added (list them: this is
the cost of every new instrument), test coverage per sound, dead code. Estimate the **effort to add one new sound** today.

**3D. Game design.** For each sound: what the player's thumbs can do on it (gestures: flick, push, shake, bends, the guitar hands,
bowing, breath, echo; see `docs/design/GESTURES-NEXT.md`), how it feels as the player's own voice versus as an accompanist,
how it serves few versus many voices (the owner's "good for few, for many, and good for all" question), how it teaches or
hides its own mechanics, fairness at 932×430 and 667×375. Also: the picker as an interface (groups, order, names, blurbs, the
"AI sounds" category on the backlog): can a new player find the right sound for a piece?

**3E. Art and identity.** Each sound's name, blurb, emblem or colour, its place in the picker, whether names are honest (the
owner calls FLUTE & HARP a misnomer; ORCHESTRA & ORGAN's reason for being), consistency of voice-colour in play with the
instrument. Propose naming and grouping, never implement.

Gate (ASK): show me the five audits' headline findings in one page, and the three biggest surprises. Ask whether any area
should go deeper before synthesis.

### Phase 4: Cross-cutting synthesis (strongest model)
`04-synthesis.md`:
- **The coverage matrix:** instruments by voice count (2, 3, 4, 5, 6+) and by piece family (WTC fugues, preludes, Inventions and
  Sinfonias, Art of Fugue, Goldberg, organ works, the Mass, the suites): which sounds suit which, with the evidence.
- **Overlaps and gaps:** sounds too alike to both deserve a place; seats and registers with no good sound; which player
  preferences the roster serves (mine: Baroque, popular, synth, voices) and which it does not.
- **Merge, keep, rework, retire** candidates, honouring D1067 (nothing a player loves is dropped without my asking), with a
  reason and the evidence for each.
- **Systemic causes:** problems that recur across many sounds (trills; the phone mix on headphones; sampled harpsichord; the
  few-versus-many-voices design problem), each with the single fix that would help most sounds at once.
- **Honest uncertainty:** what only my ears can settle, as a list of precise A/B questions.

### Phase 5: Roadmap (strongest model)
`05-roadmap.md`: every recommendation as a row with: what, why (one line, evidence), effort (S/M/L in sessions, not hours),
impact on the player, dependencies, whether it needs a listening round (and what the page must machine-check), who should do it
(which kind of session and which model), risks, and the decision it needs from me. Order it into waves. Mark the quick wins that
need no listening (pure level refits that fix a rule violation). Identify what to **stop** doing as well as what to start.

### Phase 6: Independent review
Spawn a fresh reviewer on a different, lighter model with only the deliverable and the repository. It tries to refute five
findings of its choosing and checks the census against the code on a random sample of 15 rows. Correct what it finds and list
the corrections in an appendix.

### Phase 7: The deliverable
Publish the firm's product as a **single artifact page** (use the artifact tools; read their guide first; private to me) and keep
the Markdown source in `docs/audits/instruments/`. Structure:
1. **One-page executive summary:** the state of the instruments in five sentences; the five decisions that matter most; the
   single best next move.
2. **The master table:** every sound, its maturity score, what plays each voice, its biggest strength, its biggest problem, its
   recommended action.
3. **Instrument dossiers:** one page each for the 25 or so sounds that matter (a shorter entry for the rest), each with the
   record of work, the audits' findings with their evidence labels, and the recommendation.
4. **Cross-cutting findings** and the coverage matrix.
5. **The roadmap**, in waves.
6. **My decisions:** a numbered list of precisely what I must choose, each with the firm's recommendation.
7. **Appendices:** method, maturity scale, sources, measurement commands, reviewer's corrections, glossary of every technical term
   used.

The deliverable is finished only when I can read page 1, decide, and never need to open the code. Tell me the link and, in three
lines, what to read first.
