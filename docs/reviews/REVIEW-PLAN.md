# Review plan: the rules, the controls, the foundations and the instruments (6 Dec 2026)

Review sub-coordinator, appointed by the coordinator on the owner's instruction: "commit all our power to these reviews… a really deep job… which will go to the fundamentals of our game, even things I'm not even mentioning."

This plan comes before any building. Nothing in it changes how the game behaves until the owner has accepted that line on a tap page.

## 0. Sources, kept apart everywhere

Every finding, in every file and on every page, carries its source:

| Tag | Source | Weight |
|---|---|---|
| **[O]** | The owner's words: CLAUDE.md, the decision log, his feedback files and tap-page comments | Decides. He can still be argued with, and the review shows where. |
| **[T]** | Rosalyn Tureck: her writings on Bach performance, as reported in the repo | Authority on Bach playing; not binding on the game. |
| **[R]** | The reviewer (me) and my helpers: design and musical judgement | A proposal only, with the reason given. |
| **[F]** | The facts: what the code actually does (file:line), measurements, the Atlas | Facts settle what *is*, never what *should be*. |

The coordinator's views are tagged **[C]** where they bear on a point.

## 1. Method

The question underneath everything is this: **what is the player actually doing, moment to moment, and does every rule, control and screen serve it?** The review works downward from that question, not upward from the current rules list.

1. **Define the act.** Write one page on what playing this game is:
   - what the thumbs do;
   - what the ear attends to;
   - what the player is trying to achieve in a bar, a phrase and a whole piece.

   This page is the yardstick for every later judgement.
2. **Find what the game does, as opposed to what it says.** Helpers audit the code for *implicit rules*: behaviour no decision row chose, but which shapes play (timing windows, what a miss does, how parts are given to the thumbs, gating, defaults). This is the facts layer [F].
3. **Compare with the best practice outside the game.** Two benchmarks:
   - music and rhythm games (judging, feedback, difficulty curves, practice tools, failure tolerance);
   - real keyboard and continuo teaching (hands separately, slow practice, playing one voice while hearing the others, learning by the phrase, figured-bass realisation, ornament teaching).

   Their purpose is to show what is **missing**, not only what is wrong.
4. **Test every rule and control against the yardstick, the facts and the benchmarks.** For each one, the verdict is keep, change, drop or add, with its reason and the test that will guard it.
5. **Put it to the owner plainly.** Every proposal becomes one line on a tap page. Every point he has not raised becomes a plain question, with a sentence on why it matters. He accepts, rejects or comments; nothing else counts as a decision.
6. **Build only what he accepts.** Sonnet builders work on branches, the coordinator merges after the full checks, and any sound change goes through a machine-checked listening page first.

## 2. Work packages

### WP0: rules and controls review. Done; waiting for the owner.
- **Produced:**
  - `docs/reviews/RULES-CONTROLS-REVIEW.md`: 37 rules judged, the clean set R1-R8, the controls map, thumb reach 20/20 at all three sizes, and 12 ranked jobs.
  - The tap page https://claude.ai/artifact/VzQtqQuTojd9q36HkQNSDa: 28 lines, six of them walls.
  - Decision rows D1938-D1942.
- **Waits for:** the owner's taps. It will be re-read once WP1 is done, because the foundations may move some verdicts.

### WP1-WP4: foundations. Done (6 Dec); waiting for the owner.
- **Produced:** `docs/reviews/FOUNDATIONS.md` (F1-F10); WP0 revised in §9 of RULES-CONTROLS-REVIEW.md; the second tap page https://claude.ai/artifact/A2BijsJPbdoW4jfHsgmpaA (18 lines, six walls).
- **Waits for:** the owner's taps on both pages; decision rows from the coordinator's next block.

### WP1: foundations (the deep package)

Each study answers one question no one has fully asked. Each produces a short section of `docs/reviews/FOUNDATIONS.md` holding:
- the question;
- the facts [F], with file:line;
- what the owner has said [O] and what Tureck says [T], where either applies;
- the benchmark;
- the reviewer's position [R];
- the plain question for the owner.

| # | Study | The question underneath |
|---|---|---|
| F1 | **Core loop** | What one minute of play consists of: hear, anticipate, touch, hear the result. Where does attention go, and does the screen draw it away from the ear? |
| F2 | **Playing well, and grading** | What the game counts as good (timing, evenness, legato, shaping, voicing) against what a teacher would count. Is the grade honest, and does chasing it teach music or teach the grader? |
| F3 | **Parts to thumbs** | How the voices are divided between the two thumbs and the game: who plays what, how it is chosen, whether the player's part is musically whole. Covers the rule against dull lines. |
| F4 | **Feedback** | What the player sees and hears after a good note, a late one and a miss, and how fast. Includes the owner's l1 point [O]: a lost note falling silent ties loudness to right and wrong. What should a miss do, given that the game must never add notes? |
| F5 | **Learning and growth** | Each step from the first touch to mastery: BASICS, help levels, tempo steps, difficulty groups. Where is the cliff? What does the player practise, and can they loop and slow a hard passage? |
| F6 | **Following against improvising** | Where the score binds and where the player is free: loudness gestures (D1383), ornaments, passing notes under test (D1493), rubato, registration. Is the freedom audible, findable, and rewarded rather than punished? |
| F7 | **Organisation** | Menus, collections, modes, settings, MORE BACH: can a player find a piece and a sound in three taps? Does anything the owner should try sit behind a switch? |
| F8 | **Comfort and reach** | Thumb reach, fatigue over a 6-minute fugue, grip, accidental touches, landscape at both phone sizes. |
| F9 | **Failure states** | What happens on a lost thread, too many misses, an interruption, a lost audio context, a phone call, a rotation, or leaving mid-piece. Does anything punish where it should forgive? |
| F10 | **Stated rules against actual behaviour** | Every place where the code differs from a rule or decision row. Includes the Atlas caveat [F]: do tiers still gate play on play.html? |

### WP2: implicit-rules audit (feeds F10 and all of WP1)

Sonnet helpers, one per subsystem, each read-only. Each reports a table to `docs/reviews/implicit/<area>.md` with these columns:
- the behaviour;
- file:line;
- the decision row that chose it, or "none";
- its effect on play;
- a suspect flag.

The ten subsystems:
1. Timing and judging: windows, early and late, chords.
2. Scoring, the crowd and the result screen.
3. Part assignment and the voice ladder (D414).
4. Balance and loudness: player lift, the game's auto-balance, missed notes.
5. Tempo and rubato: tempo-range.ts, phrasing.ts.
6. Ornaments and trills (D314).
7. Gesture recognition: slide, sway, shake, bow, thresholds.
8. Progression: tiers, gating, unlocks, saving.
9. Menus, settings, PAGE_MECH and developer-only switches.
10. Interruption and audio lifecycle.

### WP3: benchmarks (feed WP1)

Two read-only research helpers. They write `docs/reviews/BENCHMARK.md` as a table: the practice, who uses it, whether our game has it [F], and the gap.
- **B1, games:** rhythm and music games and practice tools. The practices are described from published design writing, never copied; we name a mechanism, not a game to imitate.
- **B2, teaching:** keyboard and continuo teaching. Sources: the published methods (CPE Bach's *Versuch*; Couperin, *L'art de toucher le clavecin*; Tureck's writings tagged [T]). Every citation is checked, and nothing is invented.

### WP4: synthesis and the owner's second page
- **Produced:**
  - FOUNDATIONS.md is completed.
  - WP0 is revised where the foundations move a verdict, with each change marked.
  - A second tap page: the foundation questions in plain words (one line each, why it matters, and the reviewer's suggested answer [R]), plus the revised WP0 lines.
- **Ranked build list:** each job carries its test, its size and whether it needs his ear.
- **Decision rows:** a new block from the coordinator (see §6).

### WP5: instrument review (phase 2)

**Status (6 Dec):** report and tap page done: https://claude.ai/artifact/VQmgmH2XA8UfeRgUqZZS67. Waits for his taps (gate D).

Resume from `docs/catalogue/INSTRUMENT-REVIEW-HANDOFF.md` (claude/instrument-review, 7976b6d3).
- **The work:** finish INSTRUMENT-REVIEW.md, the Atlas columns and the plan, using D1933-D1937.
- **What it inherits from WP1:**
  - F3 (which voice the instrument carries);
  - F4 (what an instrument does on a miss);
  - F6 (articulation and timing as the player's freedom). The harpsichord's W1 finding sits here: its timing and articulation are an order of magnitude below a great player's.
- **First jobs once he agrees:** violin to the solo recordings, bassoon to the trio bassoon, and the measured tuning and onset fixes. Each comes with a machine-checked listening page.

### WP6: building
- **Scope:** only the lines the owner accepted, in ranked order.
- **Builders:** two Sonnet builders at most, on branches claude/review-build-a and claude/review-build-b.
- **Checks before each merge:** the full tier, tsc, vite build, thumb-reach and selection-overlap at both phone sizes. The coordinator merges.

### WP7: the Atlas page redesigned (the game designer's catalogue)

**Status (6 Dec):** desktop prototype on real data, with two looks to choose (Tabs or Desk): https://claude.ai/artifact/W34Er6azg26sP8pq1jzc78. The spec (docs/reviews/ATLAS-SPEC.md) and the Sonnet build follow his answer. Phone layout is a later task, by his brief.

The owner found the Atlas page "horrible" [O]. It is also the piece catalogue.

- **The spec (mine):** who reads it and for what, the reading order, each tab's job, what goes on a piece card, a sound card and a rule card, and the layout at phone and desk widths.
- **The build:** a Sonnet builder implements the spec in `tools/atlas/` only. The page stays generated by `npm run atlas` and is never edited by hand (D1921).
- **Timing:** after WP4, since its contents (rules, modes, parts to thumbs, instrument grades) come from the foundations and WP5. A one-screen prototype goes to the owner before the full build.

### WP8-WP11: the studies the owner called for on page 2 (6 Dec)

Gate C answered (6 Dec, verbatim in dev's BACKLOG top). Rows for his accepted lines are staged in docs/reviews/ROWS-STAGED.md (D1951-D1960). An explanations page (ELI5: band, room, trill, f3, f5, plus a screen-by-screen tour) goes to him first, because f5 showed he has lost track of what the game holds.

- **WP8, shake and sway thresholds (thumbs).** Re-measure every threshold against the mechanics as they stand now (they changed a lot in recent weeks), with his f8 notes: wrong notes come from pressing on-screen buttons (organ stops, string articulation); index fingers shake better and sway worse than thumbs. Also sets f1's timing window. Sonnet, measured; cheap.
- **WP9, ornaments and trills.** His mordents come out boring, he rarely gets a spin, and a long trill is tiring. Getting back into a trill midway is the first thing to test. Study, then prototypes on a listening page (sound change, so his ear decides).
- **WP10, lift.** First a study of subtler ways to reach lift's original aim (the subject heard as it enters). Then a machine-checked listening page: 3 to 5 fugues with good articulation and performance studies, each in four versions (no lift, lift, lift on the player's voice only, and subtler lift).
- **WP11, scoring (f2).** A big research job and audit: he is "not happy at all"; scoring is "highly irrelevant to when i play". Reconsider, perhaps simplify, make it intuitive. It will want an Opus slot, asked of him first.


## Order after page 1's verdicts (6 Dec, noon)

The owner answered all 28 page-1 lines (verbatim in dev's BACKLOG). He also set a new rule: every instrument vote needs at least a minimal, machine-checked listening page first.

1. **Explanations:** the page is https://claude.ai/artifact/UW5xJ2EffZqinYt43C9TRj, version 2, which adds save, tn, r4 and the passing-note answer. Saving: the hide is built but held, because "save" could mean the recordings or the preset idea; his tap on the page settles it.
2. **Rows:**
   - D1951-D1960 go to dev (builder 1).
   - The 18 accepted page-1 lines are staged next, with numbers from BLOCKS.md.
3. **Instrument listening pages** (before any instrument vote).
   - One minimal page covers the instrument-page sound lines i1-i5, h1, h3, b1 and b3.
   - Lines already planned as pages: i6 (organs) and b2 (Goldberg 13).
   - h2 needs a new sample set first.
   - a1-a3 are paperwork, with no listening.
   - The same page carries the accepted lines that waited for his ear: bow, piano, wind, echo, f7 (free bow, breath; band room confirmed 6 Dec on EbLEr82kV3NLkAUE7QxjSr, so it is off this page) and d1383 (brass and organ sway).
   - Machine checks as CLAUDE.md requires.
4. **Studies** (Opus, his yes first):
   - WP8: mechanics, thumb thresholds plus p2 legato (slides mixed with hand-overs, his priority);
   - WP9: ornaments and trills;
   - WP10: lift, settling r4;
   - WP11: scoring, f2 with g1;
   - WP12: a quality standard for main-game pieces plus a revamp of default sound, tempo and voice (more, x2, stars, an outside examiner).
   - Then:
     - redraft r3 (fit all of Bach) and r5 (Carlos and Jarre as the synth bar);
     - ask r6 (retire recorded instruments?) after the instrument pages;
     - tutorial (teach) after the game settles.
5. **Atlas:** after his Tabs/Desk pick.

### Owner, 6 Dec (later)
- tn settled differently: BWV numbers come back, small, beside the invented names on the 48 cards. The no-BWV test gets replaced. It goes to the first builder that frees up.
- f3 dropped.
- Free breath: right direction (the oboe is close to a player, the traverso less so). Refine both and make a new machine-checked listening page before it ships; this goes with step 3.

## 3. Order and dependencies

```
WP0 (done) ──────────────┐
WP2 audit ─┐             │
WP3 bench ─┼─> WP1 foundations ─> WP4 synthesis + owner page 2 ─> WP6 build
           │                          │
           └──────────────────────────┴─> WP5 instruments ─> listening pages ─> WP6
```

- **Run together:** WP2 and WP3 start at once.
- **The foundations come first:** the rules, the controls and the parts-to-thumbs model are what the Atlas and the catalogue describe. The Atlas phase 4 stays out of dev until WP4 settles (held by the coordinator [C]).
- **Instruments:** WP5's grading can run beside WP4, but its plan waits for F3, F4 and F6.
- **Safe to build early:** the three tests (T-WORDS, T-NAMES, T-LISTEN) guard rules already in force. They can be built as soon as the owner taps "accept" on them, before the foundations finish.

## 4. What the owner accepts, and when

| Gate | What | When |
|---|---|---|
| A | WP0 tap page: 28 lines, including six walls (the word ban, loudness, polyphony, the hide rules, MORE behind the ricercar, explicit saving) | Now, at his pace |
| B | This plan | Now, through the coordinator |
| C | Foundations tap page: the questions he hasn't raised, plus the revised WP0 lines | After WP4 |
| D | Instrument plan lines (re-points, retirements, the harpsichord design) | After WP5, on the same kind of page |
| E | Each sound change: a machine-checked listening page with A/B clips | Before that change merges |
| F | Each deploy (coordinator) | As now |

## 5. Agents

- **Opus:** only this session. It does design and judgement and writes FOUNDATIONS.md.
- **Sonnet helpers** (read-only, about 12 runs in all), each writing a file and reporting in at most 5 lines:
  - 10 subsystem auditors (WP2);
  - 2 benchmark researchers (WP3);
  - later, the page checkers for every listening page.
- **Builders** (Sonnet, at most two at a time, never before a gate): the jobs in §8 of the WP0 review and, later, the WP4 and WP5 lists.

## 6. Decision numbers
- D1938-D1942: WP0 (used).
- D1933-D1937: WP5 (handed over, unused).
- WP1 and WP4 will need a further block of about ten. I will ask the coordinator when the synthesis starts (next free is D1951).

## 7. Risks and how they are met
- **Depth spilling into breadth.** Each foundation study is capped at one page with one question for the owner. Anything else goes to a "later" list.
- **Helpers confirming my guesses.** Auditors get the code areas, not my hypotheses. Benchmark helpers cite sources or say "not found".
- **Tokens.** Helpers write to files; I read their summaries. REVIEW-HANDOFF.md is written before about 150k tokens.
- **Walls.**
  - The review proposes; it never ships against a wall.
  - Where I argue against one, it is flagged on the tap page as a wall and left for him to rule.
  - The walls are: never add notes; loudness never tied to the score; no words drawn in play; nothing hidden behind settings; live hit-tests at both phone sizes; no sound change without his ear.
