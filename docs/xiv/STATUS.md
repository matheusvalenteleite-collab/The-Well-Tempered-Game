# Contrapunctus 14: status

The phases are those of `docs/xiv/PLAN.md`. Each session updates this file when it ends: what was done, what is
next, what the owner must decide.

| phase | what | done by | status |
|---|---|---|---|
| 0 | Setup: the branch, the files brought over, STATUS and DECISIONS | Pro (S0) | done (29 Nov 2026) |
| 1 | The literature: the completions (L1', X2); Wolff and the autograph; the later literature | Pro (L1', L2, L3) | L1' under way: the list verified, Riemann's read; Tovey's PDF awaited (below) |
| 1r | Review: what is established (was a fourth subject planned? how long was the fugue to be?) | this account | not started |
| 2 | The fragment read: sections, cadences, key plan, how the subjects are combined so far | Pro (F1) | not started |
| 3 | Bach's models: how his fugues on several subjects end | Pro (M1) | done (first account; `docs/xiv/MODELS.md`; its tool `tools/xiv/models.ts` runs on `claude/wtc-fugue-composition-1hbjfb`) |
| 4 | The combination tested: the subjects against each other | Pro (C1), designed with this account's review | design in (`COMBINE-DESIGN.md`); begins with the calibration (its section 4) |
| 4r | Review: which combinations to build the ending on; the plan of the missing section | this account, with the owner | not started |
| 5 | The means to write: a four-voice judge, cadences and harmony | to be divided after 4r | not started |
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

## Next

1. When Tovey's PDF arrives: read by eye for bars 240-317 → `data/xiv/completions/tovey.json`, checked against
   Kolneder's (240, 251, 263, 271, 280, 290, 306). Tovey's file is not committed.
2. Otherwise any of L2, L3, F1 (with the two doubtful statements), M1.

## For the owner to decide

1. **Put Tovey's PDF in your Drive** (IMSLP #491623, `PMLP05843-Bach_Contrapunctus_XIX_completed_Tovey_GOF.pdf`,
   or the portrait one, #509563); the Sibelius file you uploaded cannot be read here.
2. Borrow Tovey's *Companion* from the Internet Archive and save the pages on the last fugue and Appendix C?
3. Write to the blog's author?
4. (M1) Should Bach's triple fugues of the first kind (WTC II/14, Contrapunctus 8) weigh most in planning the
   missing section, or the literature's proportion arguments?
5. (M1) Whether the fourth-subject question can wait for 1r: **decided, X3 (yes).**
