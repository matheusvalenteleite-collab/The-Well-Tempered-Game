# Studies: legato, scoring, quality standard (status)

Study lead: Opus session on branch `claude/rules-controls-review` (decision block D1951-D1960). Study only: nothing is built in the game from here. Helper findings go in `docs/reviews/study-legato/`, `study-scoring/`, `study-quality/`. Ornaments (WP9) and lift (WP10) are the other study lead's: `docs/reviews/STUDY-ORNAMENTS-LIFT-STATUS.md` on `claude/study-ornaments-lift`.
Last updated: 6 Dec (evening).

## Study 1: legato and the thumbs (WP8 + p2) — first

**Question.** Two mechanics do one job: legato. A note can pass smoothly by a *hand-over* (one thumb lands before the other lifts) or by a *slide* (one held thumb moves to the next note). The owner now mixes slides with hand-overs within a melody to vary the articulation. How do the two really differ today, in feel and in sound? Should they merge, divide the work, or become a deliberate pair of articulations (for example slide = slurred, hand-over = legato but re-attacked), so that mixing them is real musical phrasing and not an accident? WP8 adds re-measuring every thumb threshold (shake, sway, slide, timing window: late forgiven more than early, D1951) on both phone sizes, and keeping on-screen buttons from playing stray notes (D1954).
**Who holds it.** This session (Opus), with Sonnet read-only helpers.
**Plan.**
1. *How legato works now* (helper, code): every path from thumb to note joining (hand-over, slide, release timing, re-attack, per-instrument handling, scoring), with every threshold and its value.
2. *How players and instruments articulate* (helper, sources): slurs against tongued or re-bowed legato, how harpsichordists, organists, string and wind players mix them in Bach; how other touch instruments and games (expressive controllers, glide on synthesizers, string-instrument apps) separate glide from re-attack.
3. *Thresholds measured* (helper): today's values against thumb reach and speed at 932×430 and 667×375; index fingers vs thumbs; which buttons sit where a thumb lands.
4. *Design* (me): options, each checked against the rules (legato = thumb to thumb, never hold-and-lift; classical instruments play only as their players can).
5. Prototypes on a listening and feel page, built by the coordinator's builders when the owner says yes.
**State.** Steps 1-4 done: `study-legato/L1` (code), `L2` (practice), `L3` (thresholds), `L4` (design). Step 5 waits for the owner.
**Findings so far.** On strings, voices and winds a slide is already a slur and a hand-over a re-attack. On harpsichord, organ, piano and harp a slide is an ornament (coulé, mordent...), so mixing there mixes ornamented and plain joins. Only hand-overs are judged; four different windows decide "joined". D1951 is not in the code; the consort buttons (2 mm high) are the likeliest stray-note source.
**Owner decided (D1972-D1979).** The pair adopted on every instrument; slide ornaments kept on keyboards and harp (C amended: ornament where it applies, slur elsewhere); neither join judged; consort-button fix approved, touch measurement not. **Heard (D1988):** pair approved on all eight; keyboards and harp keep today's slide. **Next:** build as heard, spec in study-legato/L5 "The build", waiting for a builder slot.

## Study 2: scoring (WP11; f2 with g1)

**Question.** The owner is "not happy at all": scoring is "highly irrelevant to when I play". What should a score measure in this game, and how should it show (accepted so far: a whole-number % against your best, 1 % steps that feel like progress, crowd removed)?
**Who holds it.** This session, after study 1.
**Plan.** Audit what the score counts now; research how music games and teachers judge playing; design a simpler, intuitive score; owner chooses.
**State.** Design written: `study-scoring/S1` (today), `S2` (others; thin), `S3` (design). Waits for the owner.
**Findings so far.** The saved best is points × performance (about 10× the note count), not a %. The crowd still ends runs, against D1955. Expression earns nothing, and slides break the LEGATO banner. Proposal: one whole-number % of the notes played right and in time against the player's own pulse; nothing in play; at the end, the % against your best, a bar strip of misses and up to three describing sentences.
**Owner decided (D2085, D1981-D1983).** One %; a small ticking % in play; end sheet with the % against the best, misses strip plus mastery map, and three sentences in Gould's manner. **Next:** build, spec in study-scoring/S4-scoring-spec.md, waiting for a builder slot.

## Study 3: quality standard and defaults (WP12)

**Question.** What must a piece meet to be in the main game (outside MORE BACH), and what should the default sound, tempo and voice be for each piece (x2: the owner's ear picks, measurement suggests; stars; an outside examiner)?
**Who holds it.** This session, after study 2.
**Plan.** Draft the standard from existing decisions; measure every piece against it; propose defaults per piece for the owner's ear.
**State.** Design written: `study-quality/Q1` (rules, 960-piece inventory), `Q2` (design). Waits for the owner.
**Findings so far.** No code gate for the main game (a hand-kept list; catalogue.json stale). CHORALES (368 main-game pieces) is CC BY-NC-SA, against the project's own "never NC" rule. Outside the WTC, tempo is editorial and sound and voice come from a rule. "Stars" means three things, none recording sound, tempo or voice. Proposal: a machine gate for entry (licence, not provisional, tests, playable part, one `mainGame` field with a test); the owner's ear picks defaults on cards of ~20 pieces; an outside examiner as a fresh session for correctness only.
**Owner decided (D1984-D1987).** Both gates; CHORALES to MORE until re-sourced; ear cards as proposed, recording tempos first; examiner = fresh session, correctness only. Stars question deferred to the first ear-card page. **Next:** build, spec in study-quality/Q3-quality-spec.md, waiting for a builder slot.
