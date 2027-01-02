# Rules and controls review (D1938-D1942, 6 Dec 2026)

Reviewer: the rules and controls reviewer (Opus). Changes no game behaviour; every change below waits for the owner's tap on the review page (D1942).
**Owner page:** https://claude.ai/artifact/VzQtqQuTojd9q36HkQNSDa (28 lines; accept / reject / comment; marks saved in its database, collection `verdicts`).

**Sources, kept apart.** Each verdict says which it leans on.
- **(a) Owner** — his words: RULES-FEEDBACK-OWNER.md and RULES-FEEDBACK-OWNER-2.md (branch claude/second-account-batch), CLAUDE.md walls.
- **(b) Tureck** — the 37 rule verdicts in `docs/reviews/rules-review-5dec/rules-review.html` (branch claude/second-account-batch).
- **(c) CPE Bach** — the coordinator's threads (blind A/B/C render for the subject lift; the glossary).
- **(d) Facts** — the Atlas, then the code (file:line where it matters).

None binds the reviewer. Where I depart from (a) or a CLAUDE.md wall I say so and flag it (section 6).

---

## 1. The verdict in one paragraph

The rule set is sound at its core and loose at its edges. Three things are wrong in substance: the foundation rule ("never add notes") is worded so that it already contradicts what ships (free ornaments, D314); the loudness rules (l1, l2, l4, l5) are four overlapping patches on one principle that is never stated; and three rules no machine guards (no words in play, invented names, listen first). Everything else is tidying: retire rules for features that are gone (tilt, Fux exercises, "all synthesized"), turn the seven hidden switches into a decision per feature, and replace the crowd with a percentage that feels like progress. The controls are reachable at every phone size (thumb-reach: 20/20 pass) and the conflict order in `touch-input.ts move()` is coherent; the real gap is teaching: most of the expressive gestures that serve the owner's top priority (improvising on the sound) are taught nowhere.

---

## 2. Glossary (replaces m5's first half and p5)

Terms a rule may use. A glossary entry is not a rule; it fixes meaning.
- **Voice / line:** one of Bach's written parts. The player plays one voice; the band plays the others.
- **Instrument:** what sounds one voice. **Double instrument:** two instruments on one voice at the octave or unison (allowed; doubling is not adding a note, see R1).
- **Band:** the instruments sounding the voices the player does not play. Drums, where present, are unpitched and sit under the band.
- **Drag / slide:** a vertical thumb movement. **Sway:** a sideways one (D1068). **Hand-over:** passing a note from one thumb to the other.
- **Salience:** how much a voice stands out (colour first, level second).

---

## 3. Rule-by-rule verdicts (all 37)

Key: **K** keep · **C** change · **D** drop · **M** merged into a new rule (section 4). "T" = Tureck's verdict.

| Rule | Verdict | Reason (source) | Guarding test |
|---|---|---|---|
| m1 never add notes; whole works | **C → R1** | Wording already false: free ornaments (D314) ship (d). Restate as "the game never adds, drops or changes a note; ornaments and canon solutions are performance of the text". T's change (player may ornament) is right but belongs in R1, not a carve-out (b). D1493 passing notes are a player *diminution*, not an ornament: flag (section 6). | existing whole-work tests (d640-all-pieces); add note-count = print check per piece |
| m2 ornaments from print; written trills played | **M → R1** | Correct; a clause of R1. | written-ornament tests (D278) |
| m3 canon solutions | **M → R1** | Correct; a clause of R1. | — |
| m4 invented names for the 48 | **K** | (a)(b). Unguarded beyond shape: add test T-NAMES (section 5). | d374-names-shape, d451-card-names, **T-NAMES new** |
| m5 band plays Bach's lines; drums under | **C** | First half → glossary; second half ("every band instrument plays one of Bach's lines") is R1 applied to the band. | R1 tests |
| m6 never slowed to make it easier | **C → R6** | Owner wants seven stepped tempos (a); T: start at the piece's tempo, slow play kept apart (b). Combine: 7 steps (3 slow, default, 3 fast); slow steps go to a separate best table (APART_BELOW already exists, d). Today 40-200 % in 5 % steps (`tempo-range.ts`). Several default tempos are wrong: fix piece by piece. | exactly 7 steps; default = piece's tempo; slow runs never enter main table |
| m7 instruments play as players can; synths free | **C → R5** | Owner's newer word: synths too play as a skilled player of *that* synth could (a). Supersedes D1108's "free": flag. | per-instrument idiom tests (lute leap = pluck, harp no slide) |
| m8 old counterpoint exercises | **D** | Not a rule of this game. Mining the study app goes to BACKLOG (a). | — |
| p1 play live; missed note silent | **K** | Silence for a missed note is *absence*, not loudness; without it the game plays itself. Keep against the owner's "l1 is lousy" reading, and say so to him (section 6). | missed-note-silent tests (D293) |
| p2 legato = thumb to thumb | **C** | T: "a hand-over, or sliding a held thumb" — matches what ships (b)(d). BASICS 4.1-4.2 teach duration, not hold-and-lift: no violation. | BASICS plan text test (no "hold and lift") |
| p3 direction, not landing | **K** | Central to playability (D414). | direction-ladder tests |
| p4 no dull line | **K** | (a)(b). | defaultVoice tests (D454, D369) |
| p5 drag vertical, sway sideways | **D → glossary** | A definition, not a rule. | — |
| p6 tilt | **D** | Retired; delete code (o6). | test that `tilt` is absent from PAGE_MECH |
| p7 free bow hidden | **C** | Free bow becomes the strings' default for everyone, after one listen (a)(b). Today developer-only (`new-mech.ts`, d). Serves the top priority. | listening page; mechanics default test |
| l1 loudness never tied to right/wrong | **M → R2** | Owner: "lousy"; skill-dependent loudness is fine where the instrument behaves so (a). Restate as R2. Wrong notes already sound at the same level (D293, d). | wrong-note level = right-note level test |
| l2 bass audible | **M → R3** | A consequence of polyphony, not a separate rule. | bass-floor and band-room tests |
| l3 your loudness gestures free | **K** | (a) D1383. Fix the stale "subtle" wording in PROJECT-BRIEF and comments. | — (no cap test: grep for D508 cap) |
| l4 player never louder; stands out by colour | **M → R4** | Owner: colour first, not dogmatic against subtle level (a). T: "the game never lifts your line on its own; your gestures may" (b). | player-lift tests |
| l5 subject entries lifted | **M → R4** | Owner suspects it muddles his voice (a). Fact: band entries get +1 dB even when the player is not on the subject (`player-lift.ts`, d). Decide by blind A/B/C render (c). | the A/B/C page; then a lift test |
| s1 no words, tags, strobe | **K** | (a)(b). Unguarded: add T-WORDS. Also question the CROWD and SUBJECTS HUD labels (they are words in play). | **T-WORDS new** |
| s2 sideways; upright pauses | **K** | | orientation test |
| s3 phone first | **K** | | — |
| s4 two phone sizes | **K** | Passed today: thumb-reach 20/20 at 932×430, 844×390, 667×375. | thumb-reach.cjs, selection-overlap.cjs |
| o1 nothing hides behind a switch | **M → R7** | | |
| o2 MORE BACH hidden | **C** | Owner asks MORE BACH into the main game, with a developer-only category for unfinished pieces (a). Amends a CLAUDE.md wall: flag. | category test: unfinished pieces only in dev view |
| o3 seven hidden switches | **C → R7** | T: finished features on for all, unfinished off, then the switches go (b). One decision per switch (section 4). | PAGE_MECH shrinks to an agreed list |
| o4 no locks | **K** | True (`lite.ts`: every piece open, D264). Delete dead lock code and the stale line-5 comment. | — |
| o5 piece forgets settings | **D → R8** | Fact: the game already remembers tempo and reading silently (d), against the owner's "explicit, never automatic" (a). Replace with an explicit SAVE per piece. | no persisted per-piece state without a save action |
| o6 retired features deleted | **K** | | dead-code check in audit |
| g1 grades S/A/B/C | **C** | Owner wants 1 % steps to feel like progress (a). The score is already an integer % (d); show it against your best. Letters optional. | score shown as integer; best stored |
| g2 the crowd | **D** | Owner: remove (a). A failed run currently depends on the crowd; replacement: none, play to the end. Description says six seconds, code says ten (d): moot once gone. | crowd tests removed; run always reaches the end |
| x1 listen first | **K** | Unguarded in CI: add T-LISTEN. | **T-LISTEN new** |
| x2 default sound by measurement | **C** | T: the owner's ear picks; measurement suggests (b). | — |
| x3 all synthesized | **D** | False: recorded bands exist (d). | — |
| x4 recordings slow/normal/fast | **K** | Clashes with R6's seven steps: recordings keep three (slow, default, fast), stated as R6's exception. | tempo-range test |
| x5 two-page brief current | **C** | Written at WTC 3.34; rewrite (b). | — |

---

## 4. The clean rule set

Eight principles and the walls that remain. Each says what guards it.

- **R1 The text.** The game plays Bach's whole works as printed and never adds, drops or changes a note. Printed ornaments and written trills are played; the player may add ornaments live; editors' standard canon solutions are text. Band instruments play only Bach's lines (octave doubling allowed). *Open:* D1493 passing notes (section 6).
- **R2 Loudness.** The score never sets loudness: only the player's touch and the instrument's physics do. A wrong note sounds as loud as a right one; a missed note is silent because it was not played.
- **R3 Polyphony.** Every line stays audible; the bass is never lowered. The game's automatic balance, not a cap on the player, guards it.
- **R4 Salience.** A voice stands out by colour first; a subtle level change is allowed. The player's line and a subject entry get the same treatment; the game never lifts the player's line on its own (decided by the A/B/C render). *Revised (§9.4).*
- **R5 Idiom.** Every instrument, synths included, plays only as a skilled player of it could.
- **R6 Tempo.** Seven steps: three slow, the piece's own tempo (default), three fast. Slow steps keep their own best table. Recordings: three steps.
- **R7 Nothing hidden.** Finished features are on for everyone; unfinished ones live only in the developer view; there are no feature switches.
- **R8 Explicit saving.** A piece remembers settings only when the player saves them. *Revised (§9.2).*
- **Walls kept:** names (m4), no words in play (s1), sideways and phone first (s2-s4), no locks (o4), delete what is retired (o6), listen first (x1), dull lines never offered (p4), legato by hand-over or slide (p2), direction not landing (p3).

**Switch decisions (R7)** *(revised, §9.1)*: freeBow → on for strings after a listen · bandRoom, freeBreath → already on, remove switch · thumbKeys → off until the ornament bug (D1640) is fixed, then on · tilt → delete · repeat, tempoMap → developer view until finished · guitar, synth hands → owner to try, then decide · hardTap, slurNext, prepPress, DYNAMICS B → owner to try or delete.

---

## 5. Tests for the three unguarded rules

- **T-WORDS (s1).** A test reads the in-play draw code (`src/bench/game/paint*.ts`, `src/touch/stage/**`, `src/touch/chip/**`) and lists every `fillText`/`strokeText` call and every DOM text set during play. Each must be a number, a single symbol, or a label on an allow-list (`test/words-in-play.allow.txt`, e.g. PAUSE). A new word fails the test until the owner adds it.
- **T-NAMES (m4).** For each WTC piece, the name shown on the card and in play must come from `FUGUE_NAMES`, must not contain "BWV", "Prelude", "Fugue" or a key name, and no two pieces share a name. Every non-WTC piece shows its standard title.
- **T-LISTEN (x1).** A CI check over the diff: any change under `src/touch/sound/**`, the sample folders or instrument presets must cite a D-number in its commit, and that D row must link a listening page that passed its machine check (or touch a `tools/touch/listening-session/*.check.json`). Pure level refits that fix a rule violation declare `listen-exempt: <rule>` in the commit.

---

## 6. Walls and owner words I argue against or amend (flagged)

1. **CLAUDE.md "never add notes"** → R1's wording. Not a weakening: it makes the wall true of what ships.
2. **D1493 passing notes** are a diminution, not an ornament. R1 as worded forbids them; if the trial pleases you, R1 gains one clause ("the player may add passing notes on the harpsichord, in period style"). Your call.
3. **"l1 is lousy"**: agreed for wording, but a missed note must stay silent (p1). Otherwise the game plays itself.
4. **D1108 "synths free"** superseded by your newer word (R5).
5. **"MORE BACH stays behind the ricercar"** amended by your own request (o2).
6. **The game remembers tempo and reading now**, against "never automatic" (R8): the code breaks your rule today.

---

## 7. Controls map

Order in which a touch is read (`touch-input.ts move()`): keys → written ornament → glenn follow-through → free shake → slide. Coherent: specific gestures win over general ones. Reach: 20/20 positions pass at three sizes (`tools/touch/thumb-reach.cjs`, 6 Dec).

| Control | Where | Taught? | Verdict |
|---|---|---|---|
| Tap a bar (play) | both thumbs | BASICS 1-2 | keep |
| Direction ladder (D414) | both | BASICS | keep |
| Hand-over legato | both | BASICS | keep |
| Slide a held thumb | both | BASICS | keep |
| Hold = duration | both | BASICS 4 | keep |
| Touch position across bar (D311/D315) | both | no | keep; **teach** |
| Sway shaping | both | no | keep; **teach** |
| Written ornament shake (D278/D319) | both | BASICS 5-6 | keep |
| Free ornament on plain note (D314) | both | no | keep; **teach** |
| Prepared notes (D334) | both | no | keep; **teach** |
| Hold-over (D364) | both | no | keep; **teach** |
| Thumbs crossing | both | no | keep; teach in one line |
| Free bow (strings) | dev only | no | **change: on for strings after a listen** |
| Free breath, band room (D1896) | all | no | keep; **teach** |
| Thumb keys (harpsichord) | off (D1640) | — | **fix bug, then on** |
| Guitar / synth hands | dev only | no | owner tries, then decide |
| Hold-echo | PSYCH only | no | try on other sounds |
| Tilt | off | — | **delete** |
| Pause / quit | top right | yes | **change:** 9 px label (bench.css:60) is too small to read; enlarge to 13 px, keep a 44 px target |
| Tempo, reading, sound picker | selection screen | yes | keep; tempo becomes 7 steps (R6) |

**Gaps, ranked for the top priority (improvising on the sound):** (1) free bow for all strings; (2) a BASICS act 7 "shaping the sound": touch position, sway, free ornaments, breath, one screen each; (3) piano touch velocity curve, so where the thumb lands shapes loudness as on a real piano (R2); (4) a wind and voice articulation gesture (tongue/onset flick), idiom-bound (R5); (5) harpsichord thumb keys back once D1640 is fixed. **Beginner trap:** free shake and slide share a motion; resolved by order, but a beginner who wobbles while sliding gets a shake: test with a novice before teaching free ornaments.

---

## 8. Work, ranked, for Sonnet builders

At most two builders at once (CLAUDE.md). Each job only after the owner accepts its line on the review page.

| # | Job | Builder | Size |
|---|---|---|---|
| 1 | T-WORDS, T-NAMES, T-LISTEN tests | A | small |
| 2 | Rewrite rules in CLAUDE.md, PROJECT-BRIEF (x5, l3 wording) | B (docs) | small |
| 3 | Free bow on for strings: listening page first | A | medium |
| 4 | Remove crowd; show % against best (g1, g2); *see §9.3* | B | medium |
| 5 | Seven tempo steps, slow table apart, default tempos fixed (R6) | A | medium |
| 6 | Explicit save per piece (R8) | B | medium |
| 7 | Switch clean-up: delete tilt and dead locks; switches per section 4 | A | small |
| 8 | MORE BACH into main game with a dev-only unfinished category; *see §9.5* | B | medium |
| 9 | BASICS act 7, shaping the sound | A | medium |
| 10 | Subject-lift A/B/C page (R4), then the decided change | A | medium |
| 11 | Pause label size | B | tiny |
| 12 | Piano velocity, wind articulation (listening pages) | Opus design, Sonnet build | large |

---

## 9. Revisions after the foundations (WP4, 6 Dec)

The foundations (`docs/reviews/FOUNDATIONS.md`) move six WP0 verdicts. Each is marked where it stands above. Sources are tagged as before.

**9.1 Switches (R7).**
- *bandRoom, freeBreath.* [F] `mechanics.ts:370-372` defaults both to true, and `new-mech.ts:44` does not turn them off for players. So players have them, although their own comments (and D1750-D1751) say "developer view only, for the owner's ear". WP0's "already on" is right as a fact. [R] It is a breach of listen-first unless the owner heard them; they go on F7's listening page with the free bow, and stay on meanwhile only if he says so.
- *REPEAT, TEMPO MAP.* WP0 said developer view until finished; F7 [R] says release both to players, since both work and the menu hides them. Revised verdict: release, pending his tap.

**9.2 Saving (R8 against F5).** F5's "remember settings per piece" is read as R8's explicit save per piece: nothing is remembered unless the player saves it. F5 defers to R8.

**9.3 The crowd (job 4 against F9).** If job 4 removes the crowd, a run can no longer end early, and F9's question ("at crowd 0, play on to the end?") becomes "with no crowd, does a run ever fail?" [R] No: it plays to the end and the grade says how it went. The tap page asks it in that form.

**9.4 Lifts (R4 against F6).** R4 says the game never lifts the player's line on its own; F6 [R] says structural lifts (subject entries, phrasing weights) are allowed because they are tied to the music's shape, not to correctness. They are compatible only if the entry lift applies to every voice's entry alike, the player's included. The A/B/C render still decides; the tension is shown on the tap page.

**9.5 MORE BACH (job 8 against F7).** F7 [R] keeps a real ricercar gate (the standing rule "MORE BACH stays behind the ricercar") and keeps the passphrase for the owner; job 8 is narrowed to that.

**9.6 New lines from the foundations** (each needs his tap): the band follows every note, not only right ones (F6, a breach); the brass and organ sway freed and piano touch everywhere (F6, D1383); the four-note trill capped on a short note, main and upper kept (F6); a hidden tab pauses everything (F9); one slide threshold of 10 px, shake about 8 px (F8); palm and third-touch rejection (F8); the voice path, from one voice to the next voice to two voices (F3).

[F] R2 and §6.3 (a missed note stays silent) agree with F4 and stand.

