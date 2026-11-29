# Contrapunctus 14: status

The phases are those of `docs/xiv/PLAN.md`. Each session updates this file when it ends: what was done, what is
next, what the owner must decide.

| phase | what | done by | status |
|---|---|---|---|
| 0 | Setup: the branch, the files brought over, STATUS and DECISIONS | Pro (S0) | done (29 Nov 2026) |
| 1 | The literature: the completions (L1', X2); Wolff and the autograph; the later literature | Pro (L1', L2, L3) | L1' done (Riemann read from the notes; Tovey second-hand, X4); L2 done (`literature/sources-wolff.md`); L3 done (`literature/later.md`) |
| 1r | Review: what is established (was a fourth subject planned? how long was the fugue to be?) | this account | done (29 Nov 2026; `REVIEW-1.md`; X9-X14) |
| 2 | The fragment read: sections, cadences, key plan, how the subjects are combined so far | Pro (F1) | done (29 Nov 2026; `FRAGMENT.md`, `data/xiv/fragment.json`; X8) |
| 3 | Bach's models: how his fugues on several subjects end | Pro (M1) | done (first account; `docs/xiv/MODELS.md`; its tool `tools/xiv/models.ts` runs on `claude/wtc-fugue-composition-1hbjfb`) |
| 4 | The combination tested: the subjects against each other | Pro (C1), designed with this account's review | C1 done (29 Nov 2026; `COMBINATIONS.md`, `tools/xiv/combine.ts`, `data/xiv/combinations.json`) |
| 4r | Review: which combinations to build the ending on; the plan of the missing section | this account, with the owner | done (29 Nov 2026; `PLAN-4R.md`; X15-X18) |
| 5 | The means to write: a four-voice judge, cadences and harmony | Pro (P5a-c) | P5a done (29 Nov 2026; `LISTEN-1.md`, the listening page): **the owner's choice awaited**; P5b-c not started |
| 6 | The completion: drafts, heard and judged | to be divided after 4r | not started |

## Last session

- **S0 (29 Nov 2026):** created the branch `claude/xiv-completion` from `claude/wtc-touchscreen-game-pzwxs4`;
  brought over PLAN, the road (`docs/xiv/ROAD.md`, formerly `docs/wtc/XIV.md`), the literature review, Fux on
  fugue and Groocock's analyses; created this file and `DECISIONS.md` (X1).

- **L1, first part (29 Nov 2026, this account):** at the owner's request, read the blog *Half of the Alphabet*
  in full: `docs/xiv/literature/halfofthealphabet.md`. A finding aid, not an authority. Found on the way: Tovey's
  completion typeset on IMSLP (PDF and Sibelius files) and Riemann's completion as MusicXML. Tovey's *Companion*
  verified as London: OUP / H. Milford, 1931 (LCCN 32016723); the Internet Archive copies are borrow-only and
  unread.

- **L1' (29 Nov 2026, this account; X2):** `docs/xiv/literature/completions.md`: twelve completions checked at a
  primary record (Riemann, Tovey, Busoni, Martin, Walcha, Göncz, Ghielmi, Korsyn, Moroney, Billeter, Frazier,
  Jung), the rest listed as unverified. Göncz's own list settles his *IJM* dates as 1997 and 1998 (the blog is
  wrong). `tools/xiv/entries.ts`: finds every statement of the four subjects in any text (rhythm-blind, templates
  read from the fragment's and Contrapunctus 1's statements); calibrated on the fragment: all 44 reviewed
  statements found, and two more the table lacks (bar 157 tenor, subject 1 from A; bar 218 bass, subject 3 on F),
  **for F1 to settle**; `test/xiv-entries.test.ts`. PLAN: L1 replaced by L1', L3 narrowed to the later literature.
  `docs/xiv/COMBINE-DESIGN.md` brought over from `claude/wtc-fugue-composition-1hbjfb`: phase 4 begins with its
  calibration (section 4: the fragment's own combinations, then Tovey's and Riemann's endings).
- **Hughes's thesis (29 Nov 2026, first account):** *Accident or Design?* (DMA, Auckland 2006) read to its p. 163
  of about 190 (the text extraction stops there): `docs/xiv/literature/accident-or-design.md`. Strong against Wolff's
  fragment x; its exact 47 bars do not hold (one ratio extrapolated, a miscounted page fit); its combination rules
  go to C1 as predictions; it assumes, not argues, the main theme as fourth subject (X3). Questions for the owner at
  its end.
- **Blocked:** IMSLP serves files only after a human check (a captcha), which a session must not pass. The two
  files are needed from the owner (below); then `data/xiv/completions/riemann.json` and `tovey.json`.

- **L1', Riemann (29 Nov 2026):** read from the IMSLP MusicXML (via the owner's Drive; not committed):
  `data/xiv/completions/riemann.json`. 49 added bars (to 288); all five combinations agree with Kolneder voice
  for voice (240, 255, 261, 269, 279); no inversions; subject 2's head rewritten in each four-subject combination;
  a perfect cadence in D with a major last chord. The finder now also finds subject 2 by its tail (a rewritten
  head). Tovey: the Drive holds his Sibelius file only, unreadable here; his PDF is still needed.
- **X3:** the fourth-subject question waits for the literature review (1r).
- **M1** brought over from the first account's branch: `docs/xiv/MODELS.md`, `tools/xiv/models.ts` (the tool runs
  on `claude/wtc-fugue-composition-1hbjfb`, whose notes it uses).

- **X4:** Tovey dropped as too hard to source; known only from Kolneder's table. L1' closed.

- **L2 (29 Nov 2026):** `docs/xiv/literature/sources-wolff.md`. Read in full: Wolff's 1975 article (*Current
  Musicology* 19, open), Moroney's Henle critical report, Milka (BJ 2014), Daniel (BJ 2018), Büsing (BJ 2015).
  The autograph is P 200, Beilage 3: five leaves, two staves, broken off at bar 239 on leaf 5 (c. 1749 per Henle).
  The 1751 print ends at bar 233 and is not a primary source. Wolff argues fragment x and a quadruple fugue, and
  no length. Butler gives at most about 40 missing bars (via Moroney), Milka about 90. Not read: Wolff 1991 and
  his biographies, NBA VIII/2 KB, Kobayashi 1988, Butler 2008; Bach Digital was down.
  The owner: "do the best", no further texts: X5 (start after bar 239), X6 (length 40-90 bars, weight on the
  shorter end), X7 (fragment x a hypothesis about the sources only).

- **L3 (29 Nov 2026):** `docs/xiv/literature/later.md`. Read at the source: the 1754 Obituary (Mizler's print,
  p. 168: "in allen **4** Stimmen", which settles L2's open point); Büsing BJ 2015 and 2016; Daniel BJ 2016 and
  2018; MacKnight (*Diapason* 2022); Milka BJ 2014; Brückner 2016. Not read: Wilson 2014 (paywalled), Butler 2008,
  Bergel 1985, Corten 1988 (Hughes's "Corten 1998" not found), Büsing 2023 (unverified). Findings:
  - **The case against the main theme** rests on likeness to subject 1, drama, and one testable claim: the main
    theme cannot stand in the bass (Büsing, Hughes). Daniel says it can, with subject 1 at the twelfth; Büsing
    replies that Bach never does that. **For C1 to test.**
  - **The Obituary** is read four ways; the "sections" reading is Eggebrecht's (1984) before Bergel's. Daniel argues
    a four-subject mirror fugue is unworkable in Bach's style.
  - **The length:** Butler 1983 (p. 55, verbatim via MacKnight) about 40; Hughes 47; MacKnight 49 (numerology);
    Milka about 90; Daniel 350+ in all. The fork is whether the main theme gets a solo exposition. MacKnight's
    charge that Butler miscounted is wrong.


- **F1 (29 Nov 2026):** `docs/xiv/FRAGMENT.md`, `data/xiv/fragment.json` (written by `tools/xiv/fragment.ts`);
  `tools/xiv/bars.ts` prints any bars as text. Sections (I 1-114, II 114-193, III 193-233, then the combination from
  233), 22 cadences, the key plan, the episodes (from 141 nearly all on S2's tail), the texture, every combination.
  **All three subjects sound together, complete, from 235:3 to 239:1** (alto S2, tenor S3, bass S1, soprano free),
  ending on a perfect cadence in D minor. M1 missed it because it used the game's length for subject 2 (7½
  quarters, its head); read from all nine statements, **subject 2 runs from 114:2 to its arrival at 120:1, 23
  quarters plus its last note (42 notes, about six bars)**. So `MODELS.md`'s row for the fragment is wrong on this
  point (it also undercounts 1+2: five times, 147, 156, 167, 180, 233).
- **X8, the doubtful statements:** `data/touch/aof-entries.txt` corrected **where sure**: 157 T (S1), 218 B (S3 on F),
  213 A and 222 B (S3's head inverted) added; 98 S (S1 inverted) probable only, not added. 48 statements now; the
  game's `pieces.json` rebuilt from the table and the D707 test's counts updated (the game shows the four as
  entries; nothing audible changes). `npm test` and `tsc` pass.

- **1r (29 Nov 2026, first account; brought over from `claude/wtc-fugue-composition-1hbjfb`):** `docs/xiv/REVIEW-1.md`:
  what the literature and the fragment establish, the two open questions (the fourth subject, the length) and six
  decisions. **The owner accepted all six as recommended: X9-X14** (X10 revises X6).

- **C0 (29 Nov 2026), partly done, blocked on the source:** `docs/xiv/literature/nottebohm.md`,
  `data/xiv/nottebohm.json`. Reference verified (*Musik-Welt* 1, no. 20, 5 March 1881, pp. 232-236; no. 21,
  12 March 1881, pp. 244-246; ed. Max Goldstein, Berlin). **The article was not opened:** IMSLP's file (a 2005
  typeset re-edition by Rechtsteiner, not the 1881 print) is behind the human check; the 1881 print is only in
  RIPM (subscription). From Büsing 2015 and Daniel 2016, which quote him with page numbers: his main combination
  (p. 234) is four voices, top to bottom **S2, main theme, S3, S1**, no free voice; the main theme **syncopated**
  (delayed an eighth from its C sharp) to avoid **fifths in bar 3**; a further version with the main theme in the
  bass (p. 235, S3's fifth note altered, the voices not all together). Unknown until the source is read: key,
  pitches, octaves, entry offsets, the exact syncopated rhythm, his other arrangements.

- **C1 (29 Nov 2026):** the combination test built and calibrated (the fragment's five combinations pass clean;
  Riemann's pass). Findings: the main theme fits Bach's triple (12x better than a control), best in its 14-note
  form, best of all **in the bass** (against Büsing and Hughes); S3 above S2 works; S1 above S3 only at the twelfth;
  Hughes's "only two layerings" refuted. See `COMBINATIONS.md`. Not run in this session: `tsc` and `npm test`
  (the container had no node_modules); `node --test test/xiv-combine.test.ts` passes.

- **C1 follow-up (29 Nov 2026):** `npx tsc --noEmit -p .` and `npm test` run with dependencies installed: both pass (tsc clean; quick tier 1734 of 1734, the two XIV test files among them). Nothing to fix.
- **4r (29 Nov 2026, first account; brought over from `claude/wtc-fugue-composition-1hbjfb`):** `docs/xiv/PLAN-4R.md`:
  what C1 settles, four decisions, the plan of bars 239-310 (about 80 bars), and who does phases 5-6. **The owner
  accepted all four: X15-X18** (X15 settles X9: the main theme, 14-note form, is the fourth subject; X18 narrows X10
  to about 80 bars).

- **P5a (29 Nov 2026):** the listening page of C1's combinations (X16): `docs/xiv/LISTEN-1.md`; the page
  `data/xiv/listen/index.html` with 84 MP3s (published privately: https://claude.ai/artifact/4eVtNa2svWo3yHG73Z2fzE);
  `tools/xiv/listen.ts` (and its template `listen.html`), `data/xiv/listen/clips.json`, MIDI per clip;
  `test/xiv-listen.test.ts` (each clip's notes, rendered and re-read from MIDI, are C1's placements exactly). Fifteen
  clips: Bach's 233-239; the seven top-tier orders of the triple plus M14 (the bass test's two best are among them,
  3 and 5); three orders of the triple for 245-250; one order with M14, M12, M12syn (X15 by ear); Nottebohm's order
  (second-hand). Plain organ, synthesised offline (the game's renderers need its engine), at 90 and 63 quarters a
  minute. **Correction:** PLAN-4R's candidate for 293-300 is C1's best bass voicing with S1 *at the twelfth* (clip 3),
  not at the octave (that is clip 5). `tsc` and `npm test` pass (quick tier 1741 of 1741).

- **X19 (29 Nov 2026):** the owner did not enjoy the four-subject clips. Two completions from now on: **A, without
  a fourth subject** (a triple fugue); **B, with the main theme** (its combinations reopened, more research first).
  The research plan for B and the plan for A are proposed to the owner; awaiting his go-ahead.
- **C0 done (29 Nov 2026), Nottebohm read at first hand** (the owner's IMSLP file, Rechtsteiner's re-edition; not
  committed): `literature/nottebohm.md` §2, `data/xiv/nottebohm.json`. **The second-hand reports were wrong:** his main
  combination is Bach's 233-239 with the soprano dropped, S2 an octave up and the theme **unchanged, entering first
  (233:1)**; the "syncopation" is a one-bar change for another arrangement. C1 never tested his alignment (it required
  four voices together for three bars), so the listening page had none of his combinations (`COMBINATIONS.md`
  corrected). He himself says the plain theme rubs, mostly in its bar 3, expects Bach to have varied it or used it
  **augmented**, and gives 27 examples (inversion, stretto, augmentation; the theme in the bass in three).
  `literature/to-fetch.md`: what the owner should fetch next (Tovey's PDF and Göncz's score first).
- **P5a' (29 Nov 2026):** the second listening page, Nottebohm's own combinations as printed (`LISTEN-2.md`;
  https://claude.ai/artifact/DQdyPZaXEcd6qcPuwm4s8S): Bach's 233-239; N1 his main one (theme first, in the alto); N2
  Bach's text with the theme on top (his guess at Bach's first combination); N3 with his bar-3 change; N4 with the
  14-note theme (the editor's); N5 the theme augmented under S2 and S3. `tools/xiv/listen2.ts`,
  `test/xiv-listen2.test.ts`; the P5a template now takes a page title and groups (page 1 unchanged). **The owner's
  choice awaited.**
- **P5a'' (29 Nov 2026), other completions:** `LISTEN-3.md`. Riemann's ending played from his MusicXML in our sound
  (https://claude.ai/artifact/Wv82fjwqoALTWBmCX9TMDB: the whole ending and his four quadruple combinations;
  `tools/xiv/listen3.ts`, `test/xiv-listen3.test.ts`); recordings of Tovey, Walcha, Moroney, Göncz, Rogg and others
  the owner can hear directly; Billeter's, Martin's and Jung's scores downloaded (Billeter's is a short **quadruple**
  ending: `completions.md` corrected; Martin's two triple endings are the models for track A). Transcribing them needs
  the owner's permission to run an optical music reader (refused by the permission system), or slow work by eye.
- **IMSLP downloads read (29 Nov 2026):** `LISTEN-3.md` §5. A reader for vector score PDFs (`tools/xiv/vecread.py`,
  checked against Bach's bars). **Göncz's completion** read (99 % of Bach's bars right in pitch class; octaves rebuilt,
  96 %) and played on a private page (in copyright, not committed): https://claude.ai/artifact/AdgGB6KkihAumywEDvmKGo.
  **Tovey's completion** not yet readable well enough (66 %): next session. Tovey's *Invertible Fugue* is his own
  separate finale, not on these subjects.
- **The inventory (29 Nov 2026):** `INVENTORY.md`, one row per way of combining the subjects (A: without the theme,
  19 rows; B: with it, 18 rows): who used it, the test, the owner's verdict, where it could go, a clip. Page (private):
  https://claude.ai/artifact/5Y7sQKxmZ3KwcE2VsJaWqg; `tools/xiv/inventory.ts` (Bach's devices cut from the fragment;
  three of Nottebohm's examples read by eye: the theme augmented with S1 inverted, its mirror, S3 augmented over the
  theme). The untested rows (A14-A16, A18, B16, B17) passed to the C2 worker.

- **Tovey readable (29 Nov 2026):** `tools/xiv/vecread.py` taught the keyboard layout (stems, beams of crossing voices,
  flat ties, accidentals, shared heads, voices by stem and staff). On Bach's bars Tovey's score now reads **98.5 % right
  voice-blind, 95.5 % in the right voice** (was 66 %); Göncz's reading unchanged (99.0 % in pitch class). Tovey labels
  each combination in his print ("Orig."/"12th", "Rectus"/"Inversus"): the triple at the twelfth at 240 and 251, then
  **five quadruple combinations, 263, 271, 280, 290, 306**, the theme first on the bar line and S2 a beat later, as in
  Nottebohm, Riemann and Göncz. Facts in `data/xiv/completions/tovey.json` (no notes; CC BY-NC); `entries.ts` takes an
  optional wider tolerance (used for Tovey's diatonically inverted theme, from bar 240 only); `listen3.ts --tovey`.
  **Private page:** https://claude.ai/artifact/N7ZtLsLhvRJ9KJrN2upkud (T0 the whole ending, T1-T5 the five
  combinations). `LISTEN-3.md` §5.
- **C2 (29 Nov 2026):** the second combination search, modelled on the completers (`COMBINATIONS-2.md`,
  `tools/xiv/combine2.ts`, `data/xiv/combinations2.json`, `test/xiv-combine2.test.ts`): the theme first on the bar line,
  S2 a quarter (or three) later, S1 and S3 at Bach's distances from S2 at 233-235; three levels (D minor, the dominant,
  G minor), S1 at the octave or twelfth, M12/M14 and both augmented; every voice order and octave in range; no note
  altered. 5,836 voicings, judged by C1's judge plus harmony (full chords on strong beats, the bass as a bass, closeness
  to Bach's 233-239). Calibration: Nottebohm's N1 and Riemann's 255 rank 59th (top 1 %), Riemann 269 172nd, Bach's
  triple 8th of 434 triples; Riemann 261 and 279 rank low because he rewrote S2's head there and C2 uses Bach's S2
  unaltered. The search prefers **the theme in the bass**; the augmented theme does badly in this frame (best 1,182nd).
  **Fourth listening page** (`LISTEN-4.md`, `tools/xiv/listen4.ts`, `data/xiv/listen4/`):
  https://claude.ai/artifact/Si7utJ9sA365itts1BQGEQ, Bach's 233-239 and ten voicings C2-1 to C2-10, each alone, in
  context (after 228-233) and with the theme brought out. Doubtful: the closeness term favours Bach's own lines; with
  S2 "half a bar" later it cannot stay on its beat, so three quarters was used (never in the top 100).

- **X20 (29 Nov 2026):** several completions with differing constraints; first draft of the list in `FAMILY.md` (six:
  Bach's own words, the triple developed, the quadruple fugue, the mirror, the learned ending, one page).

- **Completion 1 begun (29 Nov 2026):** `PLAN-1.md`, the plan of "Bach's own words" (about 39 bars: the triple
  in A minor, G minor, D minor in Bach's order; S3's stretto; S1's stretto for the close); its skeleton (subject
  entries only) on a private page; `tools/xiv/plan1.ts`. **The owner's ear on the shape awaited**, then §1.

- **Completion 1, §1 written (29 Nov 2026):** the episode 239-243 (`PLAN-1.md` "Written so far"; page
  https://claude.ai/artifact/8fqKc91U8CqfJUJhP66j5J). **Skeleton fixed:** the G minor triple used Bach's S2 of 180 and
  S1 of 182, whose B naturals are wrong in G minor (the owner heard them); now the D minor statements moved up a fourth.
  **The same fault is in C2's G minor voicings (C2-3): to redo.** Tap-to-play on every page. Invertibility measured
  (`PLAN-1.md`): pairs invertible at the octave or twelfth; the three together not fully at the octave.

- **X21 (29 Nov 2026):** the owner: episodes only from Bach's own (this fugue or the Art of Fugue), the work
  restricted to subject-centred parts. **Completion 1 rebuilt as a cento of Bach's passages** (no note composed):
  230-233 and 233-239 in A minor, 188-193, 233-239 in G minor, 105-114 as the close; about 32 bars
  (`PLAN-1.md` version 2; `tools/xiv/cento1.ts`; page https://claude.ai/artifact/EcUNJk3D6xKiWviyLZR2ET). The composed
  §1 (`tools/xiv/c1.ts`) withdrawn.

- **X22 (29 Nov 2026):** no full completion for now; the laboratory of combinations (`LAB.md`). **Experiment 1,
  strettos:** each subject in stretto with itself, upright, inverted and mixed (Bach's mirror of Contrapuncti 12-13),
  24 clean strettos on a page: https://claude.ai/artifact/BUGAbYz2DAj2rTaqrB1wET; `tools/xiv/lab.ts`. **The owner's ear
  awaited**, then three- and four-voice strettos (experiment 2) and augmentation (3).

## Next

**Now:** both tasks of 29 Nov done (Tovey readable and heard; C2 and its page). Next, after the owner's replies:
track A's plan (the triple-fugue ending), and for track B the combinations the owner picks from pages 3 and 4.

**Phases 5-6, as `PLAN-4R.md` §4 says:**

- **Phase 5 (the means), Pro account:** (a) the listening page: done (P5a); **the owner's numbers awaited**, then
  PLAN-4R §3 is fixed to them (as X-decisions); (b) the
  four-voice judge applied to whole passages, free voices included, calibrated on the whole fragment until Bach's
  text passes (C1 found it slightly stricter than Bach at 157 and 174); (c) a writer's format for the completion
  (four voices as notes, bar by bar, exported to MusicXML and MIDI, appended to the fragment to be played in
  context).
- **Phase 6 (the completion), section by section in the order of `PLAN-4R.md` §3:** the Pro account drafts each
  section (subjects placed as planned, then the free voices and episodes, judged clean) and commits it with a MIDI
  file; this account reviews it briefly (style, voice-leading, the plan); the owner listens and approves before the
  next section. Drafts are judged against the fragment's own habits (F1), not only the rules.
- **C0, still open, not blocking (X17):** the owner puts Nottebohm's IMSLP PDF on the Drive; a short session fills
  `data/xiv/nottebohm.json`'s "to_check" fields and C1 tests his combination as he gives it.

## Game changes waiting for the game's own merge process (X13)

These are game changes made on, or approved for, this branch. They reach the game **only through its own merge
process** (the game's checks, `npm run test:full` among them, and the owner's approval when this branch is merged
into the dev branch), never silently with XIV work:

- **`data/touch/aof-entries.txt`:** X8's four added statements (157 T, 218 B, 213 A, 222 B), with the rebuilt
  `pieces.json` and the D707 test's counts. Already on this branch.
- **Subject 2's full length** in the game's table (`len=` on the 114 line: 23 quarters plus its last note, not
  7½): approved (X13), **not yet made**; to be made, with `pieces.json` rebuilt, as part of that merge.
- The bar-98 soprano stays out.

## For the owner to decide

0a. **(X19) Go through the inventory page** (https://claude.ai/artifact/5Y7sQKxmZ3KwcE2VsJaWqg) and say, row by row,
   what you like and don't: it fills the inventory's owner column and replaces items 1a-1c below.
1e. **(X19) Listen to C2's ten voicings** (https://claude.ai/artifact/Si7utJ9sA365itts1BQGEQ, `LISTEN-4.md`) and reply
   with clip numbers: is the theme better in the bass (C2-1 to C2-4) or above (C2-5 to C2-9)? Is the augmented theme
   (C2-10) worth its own search? And the pending question: may a subject be altered (as Riemann alters S2's head)?
1d. **(X19) Listen to Tovey's ending** (https://claude.ai/artifact/N7ZtLsLhvRJ9KJrN2upkud): T0 whole, T1-T5 his five
   quadruple combinations, two of them with all four subjects inverted.

1c. **(X19) Listen to Göncz's ending** (https://claude.ai/artifact/AdgGB6KkihAumywEDvmKGo): his rotating quadruple
   combinations.
1b. **(X19) Listen to Riemann's ending** (`LISTEN-3.md` §1) and, if possible, the recordings in §2; and decide
   whether to allow the optical music reader (§4) so that Billeter's, Martin's and Jung's endings can be heard too.
1a. **(X19) Listen to Nottebohm's combinations and reply with labels** (`LISTEN-2.md`): is any of N1-N5 a way in
   for track B, and does the augmented theme (N5) sound better?

1. **(X16) Listen and reply with numbers** (`LISTEN-1.md`, the page's link above): for 245-250 one of 8-10; for the
   theme inside (270-287) one or two of 1, 2, 11; for 293-300 one of 3-7 (the plan names 3); for X15, 11 against 12
   and 13; and whether the clips sound right as the continuation of 228-233.

0. ~~(C0, X17) Nottebohm's article~~ done. **Fetch the sources in `literature/to-fetch.md`**, Tovey's PDF and Göncz's
   score first.

(M1's question, whether Bach's triple fugues or the proportion arguments weigh most, is answered by 4r: the plan
follows Bach's models and the fragment's own rhythm of sections, X18.)
