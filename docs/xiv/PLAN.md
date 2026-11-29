# Completing Contrapunctus 14: the plan, divided between two accounts

The owner (29 November 2026): the sole aim for now is a musically good completion of Bach's unfinished fugue,
Contrapunctus 14 of the Art of Fugue (the "Fuga a 3 soggetti", BWV 1080/19; Mutopia's "Contrapunctus XIX"). Most of
the work is done from a second Claude account (Pro); this account keeps the judgement calls, the reviews and the
integration. The two accounts never talk to each other directly: they share this repository, and the owner relays.

## Where the work lives

- **Branch:** `claude/xiv-completion`, created from the game's dev branch `claude/wtc-touchscreen-game-pzwxs4`
  (it holds the whole Art of Fugue: `data/sources/art-of-fugue/`, and the hand-reviewed table of every statement
  of the fragment's three subjects: `data/touch/aof-entries.txt`, `== bwv1080-14`, D707).
- **Files:** `docs/xiv/` (this plan, `STATUS.md`, `DECISIONS.md`, the reports), `data/xiv/` (data), `tools/xiv/`
  (scripts). XIV work does not touch the game (`src/`, `public/`, the game's tests), so it never conflicts with it.
- **Decisions:** numbered X1, X2 … in `docs/xiv/DECISIONS.md`, apart from the game's D numbers.
- **Brought over from the study branch** `claude/wtc-fugue-composition-1hbjfb` (not merged into the game):
  `docs/wtc/XIV.md` (the road to a completion, 12 October), `docs/wtc/LITERATURE-REVIEW.md` (verified references,
  among them the XIV literature), `docs/fux/fugue.md` (Fux on fugues on several subjects), and Groocock's
  analyses of the 48's fugues on several subjects (`data/wtc/groocock/wtc1f04.json`, `wtc2f04`, `wtc2f14`,
  `wtc2f18`, `wtc2f23`, `general2.json`, `SOURCE.md`).

## The method (the owner's rules, as in the fugue study)

1. Knowledge first: what others have established is the starting point; the completion is the last step.
2. Every reference verified (author, title, venue, year, pages); nothing invented; uncertainty said.
3. Bach's practice is the authority, theorists and other completions are evidence. Counts come with examples
   (bar, voice), never a number alone.
4. The owner decides what becomes a rule; each report ends with the decisions it asks for.
5. Short sessions with one task and a definite end, then commit, push, and update `docs/xiv/STATUS.md` (what was
   done, what is next, what the owner must decide). A session stopped by a usage limit leaves its work committed
   and its next step written in STATUS, so a new session can resume it.

## The phases and who does them

| phase | what | done by | ends with |
|---|---|---|---|
| 0 | Setup: the branch, the files brought over, STATUS and DECISIONS | Pro (S0) | the branch pushed |
| 1 | The literature: the completions (L1', X2); Wolff and the autograph; the later literature | Pro (L1', L2, L3) | `docs/xiv/literature/*.md`, a verified list |
| 1r | Review: what is established (was a fourth subject planned? how long was the fugue to be?) | this account | X decisions for the owner |
| 2 | The fragment read: sections, cadences, key plan, how the subjects are combined so far | Pro (F1) | `docs/xiv/FRAGMENT.md`, `data/xiv/fragment.json` |
| 3 | Bach's models: how his fugues on several subjects end (the 48, Contrapuncti 8-11, the Ricercar a 6) | Pro (M1) | `docs/xiv/MODELS.md` |
| 4 | The combination tested: the subjects (and the cycle's main theme) against each other in every alignment, transposition and inversion | Pro (C1), designed with this account's review | `tools/xiv/combine.ts`, `docs/xiv/COMBINATIONS.md` |
| 4r | Review: which combinations to build the ending on; the plan of the missing section | this account, with the owner | X decisions |
| 5 | The means to write: a four-voice judge, cadences and harmony | to be divided after 4r | |
| 6 | The completion: drafts, heard and judged | to be divided after 4r | |

Phases 1, 2 and 3 are independent: their sessions can run in any order (one at a time on a Pro plan).

## The prompts

Each is pasted as the first message of a new session of Claude Code (claude.ai/code) in the other account, on the
repository `matheusvalenteleite-collab/The-Well-Tempered-Game`. S0 starts from the branch
`claude/wtc-touchscreen-game-pzwxs4`; every later one from `claude/xiv-completion`. The texts are in the owner's
chat with this account (29 November) and kept below.

### S0: setup

> You are starting a research project inside this repository: completing Bach's unfinished Contrapunctus 14
> (Art of Fugue). Read `CLAUDE.md` for the owner's style, but this work does not touch the game. Do this and stop:
> 1. Create the branch `claude/xiv-completion` from `claude/wtc-touchscreen-game-pzwxs4` (I give permission to push
>    to it; work only there from now on).
> 2. Bring over from the branch `claude/wtc-fugue-composition-1hbjfb`, with `git checkout <branch> -- <paths>`:
>    `docs/xiv/PLAN.md`, `docs/wtc/XIV.md`, `docs/wtc/LITERATURE-REVIEW.md`, `docs/fux/fugue.md`,
>    `data/wtc/groocock/wtc1f04.json`, `data/wtc/groocock/wtc2f04.json`, `data/wtc/groocock/wtc2f14.json`,
>    `data/wtc/groocock/wtc2f18.json`, `data/wtc/groocock/wtc2f23.json`, `data/wtc/groocock/general2.json`,
>    `data/wtc/groocock/SOURCE.md`. Move `docs/wtc/XIV.md` to `docs/xiv/ROAD.md`.
> 3. Create `docs/xiv/STATUS.md` (phase table from PLAN.md, all "not started" but 0) and `docs/xiv/DECISIONS.md`
>    (X-numbered decisions; X1: the plan and the division of labour of 29 November, as PLAN.md says).
> 4. Check `npx tsc --noEmit -p .` still passes, commit, push, and reply with two lines: done, and the branch.

### L1': the completions (replaces L1, X2)

> Project: completing Bach's Contrapunctus 14; read `docs/xiv/PLAN.md` and `docs/xiv/STATUS.md` first and follow
> the method there. Task L1': the existing completions. (1) Tovey's (OUP 1931; IMSLP typesetting, PDF/Sibelius,
> CC BY-NC): from the PDF, record bar by bar for the added bars which subject is in which voice, inverted or not, at
> what pitch level, and the cadences; check against Kolneder's table (`docs/xiv/literature/completions.md`); do not
> commit Tovey's file. (2) Riemann's (Augener; IMSLP MusicXML, CC BY): read it into notes with
> `tools/xiv/entries.ts` and check its subject placement the same way. Derived facts go in
> `data/xiv/completions/<name>.json`. (3) Verify the ten or so best-documented completions of the blog's catalogue
> (who, when, where published, added bars, whether the main theme is a fourth subject) in
> `docs/xiv/literature/completions.md`. Tovey's *Companion* itself (his arguments) is read when the owner supplies
> the pages. Update STATUS, commit, push, reply briefly.

(The original L1, Tovey alone, was: "Donald Francis Tovey, *A Companion to "The Art of Fugue"* (Oxford University
Press, 1931), and his completion … what he argues from and how strong each argument is.")

### L2: Wolff and the autograph

> Project: completing Bach's Contrapunctus 14; read `docs/xiv/PLAN.md` and `docs/xiv/STATUS.md` first and follow
> the method there. Task L2: the sources and Christoph Wolff's arguments. Establish, with verified references: the
> autograph of the fragment (library, shelf mark, where it breaks off, the hand, the date as now estimated), the
> 1751 print and what it does with the fugue, C. P. E. Bach's note, and Wolff's claims (Bach: Essays on His Life and
> Music, Harvard 1991, the Art of Fugue essays, among them "Bach's Last Fugue: Unfinished?"; and anything later of
> his): the lost sheet ("fragment x") hypothesis, the proportions, the plan as a quadruple fugue. If a text is not
> open, work from what can be verified (abstracts, reviews, library records, other authors' summaries) and say so;
> list what the owner could supply (book scans) to settle it. Write `docs/xiv/literature/sources-wolff.md`, update
> STATUS, commit, push, reply briefly with the main findings and what you could not read.

### L3: the later literature

> Project: completing Bach's Contrapunctus 14; read `docs/xiv/PLAN.md` and `docs/xiv/STATUS.md` first and follow
> the method there. Task L3 (narrowed by X2: the completions are L1'): the later literature after Tovey and Wolff
> that bears on completing the fugue, verified: among
> others Zoltán Göncz's articles (Studia Musicologica 1991; International Journal of Musicology 1996-98, to verify),
> Anatoly Milka's book on the Art of Fugue (Routledge, 2016/2017, to verify), Daniel in the Bach-Jahrbuch (2018, to
> verify), the Empirical Musicology Review exchange of 2023 on comparing completions (Paz et al., and the reply),
> Matthew Dirst, *Bach's Art of Fugue and Musical Offering* (OUP 2023). `docs/wtc/LITERATURE-REVIEW.md` has rows
> to start from, and the blog's bibliography (`docs/xiv/literature/halfofthealphabet.md`). Write
> `docs/xiv/literature/later.md` (tiered: read now / consult / not relevant); end with the points on which the literature
> agrees and disagrees. Update STATUS, commit, push, reply with a short summary.

### F1: the fragment read

> Project: completing Bach's Contrapunctus 14; read `docs/xiv/PLAN.md` and `docs/xiv/STATUS.md` first and follow
> the method there. Task F1: read the fragment (bars 1-239) as a whole. The notes: Mutopia's
> `data/sources/art-of-fugue/contrapunctus-xiv/contrapunctusXIX.ly` and the game's extracted notes
> (`tools/touch/extract.ts`, `contrapunctus()`; `data/touch/pieces.json`); every statement of the three subjects is
> in `data/touch/aof-entries.txt` under `== bwv1080-14` (45 statements, reviewed bar by bar: take them as given,
> report any you doubt). Write a small script to print any bars as text (voice by voice, bar:beat, pitch, value)
> and read from it. Produce `docs/xiv/FRAGMENT.md` and `data/xiv/fragment.json`: the sections (with the reasons),
> every cadence (bar, key, kind: perfect, imperfect, half, Phrygian, deceptive, evaded), the key plan, the episodes
> and their material, the texture (how many voices sound), and above all how the subjects are already combined:
> which pairs, at which interval, which voice above which, inverted or not, with bars. End with what this implies
> for the missing part (e.g. whether subjects 2 and 3 have been combined yet). Update STATUS, commit, push, reply
> briefly.

### M1: Bach's models

> Project: completing Bach's Contrapunctus 14; read `docs/xiv/PLAN.md` and `docs/xiv/STATUS.md` first and follow
> the method there. Task M1: how Bach ends fugues on several subjects. The pieces: WTC I/4, II/4, II/14, II/18,
> II/23 (Groocock's analyses in `data/wtc/groocock/`; the game's entries in `data/wtc/expert-entries.txt`; the
> notes in the game's data), Contrapuncti 8, 9, 10, 11 of the Art of Fugue (`data/touch/aof-entries.txt`,
> `data/sources/art-of-fugue/`), and the Ricercar a 6 of the Musical Offering (`data/touch/mo-entries.txt`). For
> each: where the subjects are first combined, in what order, how often and in which keys; the final section
> (from the last new event to the end): its length in bars and as a share of the fugue, the combinations in it,
> strettos, pedal points, the last cadence and what follows it. Write `docs/xiv/MODELS.md` with a table per piece
> and a summary of what is common (counts with examples). Update STATUS, commit, push, reply briefly.

### C1: the combination tested

> Project: completing Bach's Contrapunctus 14; read `docs/xiv/PLAN.md`, `docs/xiv/STATUS.md` and
> `docs/xiv/literature/` first. Task C1: test by machine which combinations of the fugue's subjects work. The
> subjects: the three of the fragment (from `data/touch/aof-entries.txt`, the "read here" statements) and the Art of
> Fugue's main theme in the forms the literature proposes for the fourth subject. Write `tools/xiv/combine.ts`:
> for two, three and all four subjects, every alignment (offsets in beats over the shortest subject's length),
> transposition (the subjects' own keys: tonic and dominant, as the fragment's entries use them), inversion and
> octave placement that keeps the voices in the fragment's ranges; judge each combination pair by pair with the
> project's two-voice judge (find it: `evaluateCounterpoint`, D119, with Bach's licences, D132) and the whole for
> consonance on the strong beats. Rank by faults. Report in `docs/xiv/COMBINATIONS.md`: whether the combination the
> literature describes comes out, whether it is the only one, and the next best. Commit the tool with a test.
> Before writing code, put a one-page design in `docs/xiv/COMBINE-DESIGN.md`, commit it, and stop: the owner will
> have it reviewed. Update STATUS, push, reply briefly.

### P5a: the listening page of the combinations (phase 5a, X16)

> Project: completing Bach's Contrapunctus 14 on `claude/xiv-completion`; read `docs/xiv/STATUS.md`,
> `docs/xiv/PLAN-4R.md` (§2-3), `docs/xiv/COMBINATIONS.md` and `docs/xiv/DECISIONS.md` (X15-X18) first. Task P5a:
> a listening page from which the owner chooses, by ear, the combinations the ending is built on (X16: nothing is
> fixed in the plan before he has heard it). Nothing here touches the game (X1): no files under `public/` or `src/`.
>
> **The clips** (about 16, no more): (0) the reference: Bach's own bars 233-239 from the fragment as written (the
> triple, soprano free). Then from `data/xiv/combinations.json`, `best`: (a) Bach's triple plus the main theme, the
> best clean voicing of each of the seven voice orders that reach the top tier (`bachTriplePlusTheme_perOrder`);
> (b) the bass test: the best M14-in-the-bass voicing with S1 at the octave and the best with S1 at the twelfth
> (`bassTest`), the first being PLAN-4R's candidate for bars 293-300; (c) the triple in its untried orders at
> Bach's alignment, the best of S3-S2-S1 and of S1 above S3 at the twelfth (`tripleAtBach`), the candidates for
> bars 245-250; (d) for X15 by ear, one order heard with M14, M12 and M12syn (`bachTriplePlusTheme_perTheme`); (e)
> Nottebohm's order S2-M-S3-S1, its best clean voicing, marked as reconstructed second-hand (C0). Each combination
> exactly as C1 placed it (forms, levels, octaves, onsets); **no note added or changed**; where a voice has no
> subject (the free soprano in 0 only) it is Bach's text. Each clip is played twice on the page: alone (from the
> first entry to the last subject's end) and **in context**, preceded by the fragment's bars 228-233 so the ear
> hears it arrive as the continuation (the clip's first bars replacing 233-239).
>
> **The sound:** one plain, sustained keyboard-organ timbre, the same for every clip, the four voices at equal
> level and panned slightly apart (S and T a little left, A and B a little right, or similar) so the lines can be
> followed; the fragment's tempo as the game plays it (`data/touch/pieces.json`, `bwv1080-14`) and a slower version
> (about 70%). Render to MP3 offline with the project's existing render tooling where it fits (see how the clips of
> `public/dev/strings-slide/` and `tools/touch/*/render.cjs` were made); no live synthesis in the page.
>
> **The page:** `data/xiv/listen/index.html` with its MP3s beside it, published as a private Artifact for the owner
> (it must work on a phone: big play buttons, one playing at a time). Per clip: a number, one line in plain words
> (e.g. "the main theme in the bass, under Bach's triple"), the voice order top to bottom, and a small piano roll of
> the four voices with each subject in its own colour (labels are fine here: this is not the game). Under each, a
> "solo the theme" button that plays the same clip with the main theme a little louder, so it can be traced. No
> ratings stored; the owner replies with numbers.
>
> Also write `docs/xiv/LISTEN-1.md`: the clip list with each clip's data (from `combinations.json`: placements,
> bars, tier, faults), and what each is the candidate for in PLAN-4R §3. Check the rendering once by ear-free means
> (each clip's notes, re-read from the MIDI or the render's note list, match `combinations.json` exactly; a test in
> `test/xiv-listen.test.ts`). Run `npx tsc --noEmit -p .` and `npm test`. Update STATUS (P5a done; the owner's
> choice awaited), commit, push, and reply in three lines with the Artifact's link.
