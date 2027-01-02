# Q2. What a piece needs to be in the main game, and who picks its defaults (design, the study lead, 6 Dec)

Builds on Q1 (rules and the 960-piece inventory). This is a proposal for the owner. Nothing here is built.

## The diagnosis
The owner says the past choices, many made automatically, "are not ideal at all" (BACKLOG, x2). Q1 shows why, in four findings.
- **No gate.** Nothing in code decides whether a piece is in the main game. There is only a hand-kept list (`src/bench/lite.ts`). `catalogue.json` is stale: it lists 833 of the 960 pieces.
- **Defaults by rule, not by ear.** Outside the 96 WTC pieces, the tempo is editorial (no recording data, n=0). The sound and the voice the player gets come from a rule (family, range, texture), not from anyone listening.
- **Licences break the project's own rule.** The add-piece skill says CC BY-NC material never ships. Yet CHORALES (368 pieces, in the main game) is CC BY-NC-SA. MORE has 11 CC BY-NC and 2 CC BY-NC-SA pieces; MORE is developer-only, so that is less pressing.
- **"Stars" means three things.** Difficulty stars (`STAR_CUTS`, only the 48 WTC fugues); the player's RATE YOUR EXPERIENCE (D1740: one rating per run, with no record of which sound, tempo or voice was used); and the owner's own `docs/owner/STARS.md`. None of them collects what the owner hoped for: "my input about nice sounds for pieces, in nice tempos, in nice voices".

The underlying mistake is that two kinds of question were answered the same way. Whether a piece is *correct* (licence, every note there, tests, playable) can be checked by machine. Whether its defaults are *good* (this sound, this tempo, this voice) can only be heard. The game answered both by rule. So the correctness gate was never written down, and the taste questions were settled without anyone listening.

## The recommendation: two gates
**Gate 1: the machine gate.** Every piece in the main game must pass it, and a test enforces it.
1. **Licence.** The licence allows shipping under the project's rule. Anything NC is excluded unless the owner makes an explicit exception (see CHORALES below).
2. **Not provisional.** Every note is in. Repeats, upbeat and metre are checked. The source is in SOURCE.md (the add-piece checklist, stages 3-5).
3. **Tests.** The full tier passes, and so do the hit-tests at both phone sizes.
4. **A playable default part.** The default part the player gets is not a dull line (standing rule) and is within thumb reach (`thumb-reach.cjs`).
5. **One field.** Each piece carries one `mainGame` field. A test checks that the tab lists match these fields. This replaces the hand-kept list.

**Gate 2: the ear gate.** This decides the defaults, not entry. For each main-game piece, the owner's ear picks the default sound, tempo and voice. Measurement only *suggests*: recording tempos where they exist, and the rule's current choice as one candidate. A piece can be in the main game before it passes the ear gate. It is then marked "defaults not yet heard" (for us; nothing shown to players), so the work is visible and can be counted.

**Why this split.** It frees the owner's ear for the only thing a machine cannot do. Everything mechanical stops reaching him. It also makes "the main game" a fact that can be tested, not a list someone has to remember.

## How the ear gate collects his input
- **Batches of cards** on a listening page, about 20 pieces per batch. For each piece:
  - the current default (A);
  - two or three candidates that change one thing at a time: the sound, the tempo, or the voice;
  - his tap: keep A, take a candidate, or "none of these".
- **Each card stores the choice itself**: piece, sound, tempo, voice. The page's database keeps it, and it is read back into the piece's defaults. This is what the stars should have been: a judgement tied to a specific sound, tempo and voice.
- **Tempo candidates** come from recordings wherever possible. AOF, the Inventions and the Goldberg have many recordings; their n=0 only means the tempos were never gathered. A Sonnet helper can collect published timings (track length against bar count) for 10 or more recordings per piece. Pieces with no recordings get the editorial tempo plus ±10 %.
- **Scope.**
  - The 96 WTC pieces already have recording tempos, so for them only the sound and the voice are asked.
  - The 81 non-WTC main-game pieces each get a card.
  - CHORALES is decided as a group: one sound and one tempo rule, heard on 5 or 6 sample chorales. 368 cards would waste his ear.
- **Every page is checked by machine first** (the CLAUDE.md listening-page rule).

## The outside examiner
The owner asked for "some outside examiner". There are two honest readings.
- **(a) A fresh session.** A session that never touched the piece audits it against Gate 1 and writes one page: what fails and what is doubtful. It cannot hear, so it cannot judge Gate 2. It can judge the source, the notes, the licence, the playability and the default part.
- **(b) A human** (a keyboard player, a student) who hears a batch and taps the same cards. Their taps are kept apart from his and shown to him as a second opinion. They never override his.

My recommendation is (a) for every piece, as part of Gate 1. Add (b) only if he has someone in mind. A session presented as an examiner of taste would claim an ear it does not have.

## CHORALES
This is a conflict with the project's own rule. It is not a finding of law, and I do not claim that shipping NC-SA material on a free, non-commercial site is unlawful. But the add-piece skill says NC is never shipped, and 368 main-game pieces are NC-SA. The owner must choose one of three:
- **(i)** keep them and record an explicit exception, with attribution and the share-alike terms shown;
- **(ii)** re-source them from a public-domain or CC BY edition (for example the 371 chorales from a PD print), which is a large import job;
- **(iii)** move them to MORE until (ii) is done.

## Questions for the owner
1. Adopt the two gates: the machine gate for entry, enforced by a test, and your ear for the defaults, with measurement only suggesting?
2. CHORALES (licence CC BY-NC-SA, against our own "never NC" rule): (i) keep it with a recorded exception, (ii) re-source it, or (iii) move it to MORE until it is re-sourced?
3. Ear-picking: cards of about 20 pieces each (the 81 non-WTC pieces one by one; for the WTC only sound and voice; CHORALES as one group)? And gather recording tempos for AOF, the Inventions and the Goldberg first?
4. Outside examiner: a fresh session that audits correctness only, or also a person you have in mind who taps the same cards?
5. Stars: did you mean your own STARS.md, the players' RATE stars, or both? I propose that the cards above replace both as the way your taste is collected.
