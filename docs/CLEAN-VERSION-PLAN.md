# The clean version: a plan

Adopted by the owner on 28 December 2026. Where it stands: see the top of `docs/BACKLOG.md`.

**The idea in one sentence:** make the game safe, find out what exists, finish what is nearly done, finish one small part completely, and only then do the rest the same way.

## What "clean" means here

The owner's words: "Every piece available but I'm not sure about sounds. These are questions whose answer will become clearer along the way."

The game is clean when:

1. **Every piece is open to every player**, and meets the written standard of docs/FINISHED.md; doubtful pieces leave the game.
2. **Every sound in the player's list is there because he chose to keep it.** Which ones is left open.
3. **The player's game is separate from the workshop** (test pages, listening pages, trial tools).
4. **Nothing is unaccounted for:** no dead code, no finished work stranded outside the main version.
5. **The documents describe the game that exists.**

"Every piece" is read as everything now behind the passphrase: 534 further movements and 370 chorales. This replaces the rule "MORE BACH stays behind the ricercar", which is rewritten in `CLAUDE.md` when the first family opens, not before.

## Rules for the whole project

- **One job open at a time.** Nothing new starts until it is closed: working, checked, brought into the main version, its BACKLOG line updated.
- **No new features, sounds or pieces until step 5 is finished.** New ideas go to BACKLOG in his words and wait. He can overrule this at any time; the session then says in one sentence what is set aside.
- **Never tidy and change behaviour in the same step.**
- **Set aside before deleting.** Removal needs evidence that nothing uses the thing, and his yes if he might miss it. The history keeps everything.
- **No rewrite from scratch.**
- **No sound change without his ear.** Whole works only, never an added note.
- The checks in `CLAUDE.md` come before every merge and deploy.

## Step 1. Make it safe

Short preparation for the audit.

- Give today's version a permanent mark, so that it can always be returned to.
- Record a fixed set of pieces, sounds and screens as they are now. Later versions are compared with it by machine.

Starting point: all 2,548 automatic tests passed on 28 December.

**Finished when** a deliberate small change is caught by the comparison, and the marked version has been rebuilt once to prove that it can be.

## Step 2. The full audit

Reading and measuring only. **Broad before deep:** everything is listed and labelled first; only what looks wrong or risky is then examined closely. Each item is labelled *finished*, *nearly finished*, *unfinished* or *abandoned*.

- **The code.** What the player's game uses and what it doesn't; where game and workshop are tangled; files too large to change safely; duplicates and misleading names. Also real faults: hidden errors, sounds never released, what happens when the phone locks or the connection drops. First measurement: about 93,000 of 141,600 lines are reached by the player's page.
- **The pieces, every one, by machine.** Opens and plays to the end; title, number, source and licence; opening sound; the player's part; ornaments and repeats; whether it is provisional or doubtful, and why. The 73 pieces with six or more voices get a check of their own.
- **The sounds, every one.** Whether each voice sounds, at the right pitch and unmasked, at each number of voices; how much each sound weighs; which instruments a player hardly ever hears. Evidence only, no ranking by taste.
- **Speed.** What a player downloads at the start (about 1.06 MB compressed, before sounds) and with each later choice (about 4.5 MB on first opening any piece in MORE BACH, the concertos or the chorales).
- **Unfinished work.** Every separate line of work not in the main version: bring in, keep only the idea, or superseded.
- **The documents.** Which are true, outdated or history. The README still presents the old counterpoint game.

**He gets** one page in plain English, worst first, and one table of proposed removals to say yes or no to. The full report goes to `docs/audits/`.

**Finished when** every item has a label, or an explicit "could not be checked, because". The later steps are then corrected in the light of it.

**Done 28 December.** Report: `docs/audits/CLEAN-AUDIT.md`. The steps below are corrected by it.

## Step 3. Say what "finished" means

The page: `docs/FINISHED.md` (accepted by him, 28 December; it replaces the minimum below).

One page, agreed before any repairs. It starts from what he already decided on 6 December (D1979, D1981-D1988, D2085), above all the two gates: a machine check to enter, his ear for opening sound, speed and voices. Proposed minimum:

- **A piece:** complete; notes checked against a source; ornaments and repeats as the source gives them; a fitting opening sound; a part worth playing; no voice lost or buried; title, number and source shown. Good articulation is a goal beyond the minimum, met first in the important pieces.
- **A sound:** every voice audible at the written pitch in the pieces that offer it; it plays as its instrument can; he has heard it and kept it.
- **A screen:** nothing overlaps at both phone sizes; every button works; nothing says "under construction".

## Step 4. Close what is nearly done

- The listening checker first, so that every later listening page passes through it. **Done 28 December.**
- Then the improvements he accepted by ear before the pause of 7 December, one at a time (named in section 0 of BACKLOG). BACH BRASS's stray low note in Fugue I/6 is found before the balance changes go in.
- The branches that change notes go in one at a time, each with its data rebuilt: Four Duets, organ ornaments, organ data, Brandenburg 2.
- The Fantasia BWV 904, which broke off at bar 74: done (D2084), the Fantasia and its Fugue whole, from another source.
- Then whatever else the audit labelled "nearly finished" and he wants.
- What he heard and did not accept, or never heard, stays out and waits for its sound's turn.

**Finished when** no accepted work sits outside the main version.

## Step 5. Finish one small part completely

**The trial: the English Suites**, 46 movements in six suites. They suit it because they are alike, have only two to four voices, and lack things most of the hidden pieces lack: their ornaments are still to be checked, and none has a chosen part for the player.

0. **The lost closing bars first.** Six movements of the English Suites (806-9, 807-6, 808-5, 808-6, 810-6, 811-7) and two of Partita 3 end a bar early although the source has it. The fault in the import is found and an automatic check added: last bar and bar count against the source.
1. **One suite first**, taken through everything: notes, ornaments, repeats, the player's part, opening sound, its place in the menu, fast loading, a try on his phone.
2. **He plays it** and says whether this is what "finished" should feel like. The standard of step 3 is corrected if not.
3. **Then the other five**, the same way.
4. **The six open to every player**, the first hidden family to do so.

Two pieces of building belong here because the trial needs them: loading a family by itself instead of the whole library, and the approved grouping of MORE BACH, shown as a prototype first.

Note: on 1 December he gave the French and English Suites low priority. Choosing them as the trial changes that. If he prefers another family, the step is the same.

**Finished when** the six suites are open and he is content with them. We then know what the remaining families will really take, and the plan is corrected again.

## Step 6. Clean the code

After the trial, because by then we know where the code gets in the way. One kind of change at a time, each compared with the recordings of step 1:

1. Remove what he agreed to remove. The large question is the old counterpoint game: some 30,000 lines, no longer published. Recommendation: out of the main version, kept whole in the history. The few parts the present game uses stay.
2. Separate the workshop from the game. The workshop keeps working for him; links to listening pages he still needs are checked first.
3. Split the main screen's file and give files names that say what they are.
4. One automatic formatting pass, plus a standing checker for common mistakes.
5. An error screen, a message when an instrument can't be downloaded, and a screen that stays lit in play. These the player does notice, so he sees them first.
6. Tests for the rules that have none.

**He sees and hears** nothing new, apart from point 5; that is the test.

## Step 7. The other families, one at a time

The same routine as step 5, including the check of bar counts: repair, check, he hears a small selection, open. One family is closed before the next begins. Notes are checked by D2165's rule, not bar by bar from the start. Order since 2 Jan 2027 (the owner: "I'd rather focus on more important mature pieces by Bach"; D2168), the great late works first:

1. French Suites, Partitas and the other suites (done)
2. The great keyboard works: the Chromatic Fantasia and Fugue, the Fantasias BWV 904 and 906, the Italian Concerto, the Four Duets, BWV 997 and 998
3. The Musical Offering
4. The mature organ works: Clavier-Übung III, the Passacaglia, the Schübler and Leipzig chorales, the large preludes and fugues, the trio sonatas
5. The works for solo violin and cello, and the chamber works
6. Chorales, motet and cantata
7. Concertos and the Mass, because of their many voices
8. Early works and teaching pieces (the toccatas, early organ works, little preludes), low priority

**Sounds are settled along the way.** When a family brings a sound to his attention, he says *keep*, *improve* or *workshop* (off the player's list, not deleted), and it is recorded. ZELENKA TRIO, FLUTE & HARP and BACH BRASS stay in any case, by his earlier decision.

Pieces with an unresolved doubt open plainly marked; known wrong notes are repaired first.

## Step 8. The whole, once more

- The sounds that no family settled, decided one group at a time.
- The unfinished intermediate and advanced tutorials: finish, or take out.
- Every screen at both phone sizes, and a first-time player's path from the first touch to the end of a piece.
- README, project brief, `CLAUDE.md` and BACKLOG rewritten to match the game.
- The audit's measurements taken again, beside the first ones.

**Finished when** he says it is clean. That version gets a permanent mark.

## What only he can decide, and when

| When | The question |
|---|---|
| After step 2 | What may be removed: the table in `docs/audits/CLEAN-AUDIT.md`, A to G |
| Step 3 | What "finished" means |
| Step 5 | Whether the first suite feels finished, on his phone |
| Step 7 | A small listening selection from each family, and the sounds as they come up |
| Step 8 | The remaining sounds, the tutorials, and whether it is clean |

## Where this could go wrong

- **The families could absorb endless care.** Once a piece meets the minimum, it opens; refinement is ordinary later work.
- **The audit could become a project of its own.** Hence broad before deep, and no repairs during it.
- **New ideas could reopen everything.** Hence one job at a time, with his overruling said aloud rather than happening by drift.
