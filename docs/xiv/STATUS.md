# Contrapunctus 14: status

The phases are those of `docs/xiv/PLAN.md`. Each session updates this file when it ends: what was done, what is
next, what the owner must decide.

| phase | what | done by | status |
|---|---|---|---|
| 0 | Setup: the branch, the files brought over, STATUS and DECISIONS | Pro (S0) | done (29 Nov 2026) |
| 1 | The literature: the completions (L1', X2); Wolff and the autograph; the later literature | Pro (L1', L2, L3) | L1' done (Riemann read from the notes; Tovey second-hand, X4); L2, L3 not started |
| 1r | Review: what is established (was a fourth subject planned? how long was the fugue to be?) | this account | not started |
| 2 | The fragment read: sections, cadences, key plan, how the subjects are combined so far | Pro (F1) | done (29 Nov 2026; `FRAGMENT.md`, `data/xiv/fragment.json`; X5) |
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

- **F1 (29 Nov 2026):** `docs/xiv/FRAGMENT.md`, `data/xiv/fragment.json` (written by `tools/xiv/fragment.ts`);
  `tools/xiv/bars.ts` prints any bars as text. Sections (I 1-114, II 114-193, III 193-233, then the combination from
  233), 22 cadences, the key plan, the episodes (from 141 nearly all on S2's tail), the texture, every combination.
  **All three subjects sound together, complete, from 235:3 to 239:1** (alto S2, tenor S3, bass S1, soprano free),
  ending on a perfect cadence in D minor. M1 missed it because it used the game's length for subject 2 (7½
  quarters, its head); read from all nine statements, **subject 2 runs from 114:2 to its arrival at 120:1, 23
  quarters plus its last note (42 notes, about six bars)**. So `MODELS.md`'s row for the fragment is wrong on this
  point (it also undercounts 1+2: five times, 147, 156, 167, 180, 233).
- **X5, the doubtful statements:** `data/touch/aof-entries.txt` corrected **where sure**: 157 T (S1), 218 B (S3 on F),
  213 A and 222 B (S3's head inverted) added; 98 S (S1 inverted) probable only, not added. 48 statements now; the
  game's `pieces.json` rebuilt from the table and the D707 test's counts updated (the game shows the four as
  entries; nothing audible changes). `npm test` and `tsc` pass.

## Next

Any of L2, L3, then C1 (F1's finding: the triple combination exists once, S2-S3-S1 top to bottom; the untried placements, S3 above S2 and S1 above S3, come first): its calibration (design section 4)
on the fragment's own combinations and Riemann's ending (`data/xiv/completions/riemann.json`; the MusicXML is on
the owner's Drive, IMSLP #1026913); Tovey's plan only as Kolneder's table (X4).

## For the owner to decide

1. Write to the blog's author?
2. (M1) Should Bach's triple fugues of the first kind (WTC II/14, Contrapunctus 8) weigh most in planning the
   missing section, or the literature's proportion arguments?
3. (F1) Give subject 2 its full length in the game's table (`len=` on the 114 line)? It changes what the game shows
   for its nine statements; not done.
4. (F1) The bar-98 soprano stays out of the table as probable only: agree?
