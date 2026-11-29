# Contrapunctus 14: status

The phases are those of `docs/xiv/PLAN.md`. Each session updates this file when it ends: what was done, what is
next, what the owner must decide.

| phase | what | done by | status |
|---|---|---|---|
| 0 | Setup: the branch, the files brought over, STATUS and DECISIONS | Pro (S0) | done (29 Nov 2026) |
| 1 | The literature: the completions (L1', X2); Wolff and the autograph; the later literature | Pro (L1', L2, L3) | L1' done (Riemann read from the notes; Tovey second-hand, X4); L2 done (`literature/sources-wolff.md`); L3 done (`literature/later.md`) |
| 1r | Review: what is established (was a fourth subject planned? how long was the fugue to be?) | this account | not started |
| 2 | The fragment read: sections, cadences, key plan, how the subjects are combined so far | Pro (F1) | done (29 Nov 2026; `FRAGMENT.md`, `data/xiv/fragment.json`; X8) |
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

## Next

C1 (F1's finding: the triple combination exists once, S2-S3-S1 top to bottom; the untried placements, S3 above
S2 and S1 above S3, come first, with L3's bass test): its calibration (design section 4)
on the fragment's own combinations and Riemann's ending (`data/xiv/completions/riemann.json`; the MusicXML is on
the owner's Drive, IMSLP #1026913); Tovey's plan only as Kolneder's table (X4).

## For the owner to decide

1. Write to the blog's author?
2. (M1) Should Bach's triple fugues of the first kind (WTC II/14, Contrapunctus 8) weigh most in planning the
   missing section, or the literature's proportion arguments?
3. (L3) Give C1 the bass test as a prediction, with subject 1 at the octave and at the twelfth; keep the main theme
   as the working fourth subject until then (X3 after C1)?
4. (L3) No full mirror section (Daniel 2018): invert only as the fragment does?
5. (L3, for 1r) A solo exposition of the main theme, or not? (It decides between about 40-60 and about 90+ bars
   inside X6.)
6. (F1) Give subject 2 its full length in the game's table (`len=` on the 114 line)? It changes what the game shows
   for its nine statements; not done.
7. (F1) The bar-98 soprano stays out of the table as probable only: agree?
