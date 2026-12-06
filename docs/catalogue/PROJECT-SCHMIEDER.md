# Project SCHMIEDER: the catalogue of the game's music

Named after Wolfgang Schmieder, who made the Bach-Werke-Verzeichnis (BWV, 1950). Started by Tureck on 5 Dec 2026 at the owner's request. Branch: claude/second-account-batch only (never dev, never deploy).

## The owner's words (5 Dec, verbatim)
"i also want to kickstart the project on cataloguing the music we already have, which we don't, which we have underway, which we have some knowledge on, etc (all kinds of relevant structured and featured distinctions), in a kind of interactive artefact that has optimised UI for quick use, no clutter, no lots of texts, no big texts (unless i click on buttons which unfold boxes), etc. ask somebody to start planning that project in all intelligence steps."

## The joker, answered (Tureck)
1. **What a top professional would do that he isn't asking for.** A music librarian and a digital musicologist would build the *data model* before the page: one record per work and per movement, keyed by BWV number, with fixed vocabularies. They would keep fact apart from judgement: every judgement (is this a fugue, what is its subject) carries a source and a confidence. They would make the catalogue *generated from the game's own code* and refreshed by script, so it can never drift into a stale hand-made list. They would also map the whole of Bach, so the gaps are visible: the ~1,100 BWV works, not only what we have.
2. **The rawest material.** The game's piece registry and score files in `src/` (not BACKLOG or report summaries). The decision log and git history, for dates and status. Bach Digital (bach-digital.de, the Leipzig Bach-Archiv database) and the BWV for numbers, titles, genres and sources. The editions and encodings our scores came from (Bach-Gesellschaft, NBA, KernScores/Humdrum, Mutopia).
3. **Methods and tools.** A JSON schema with controlled vocabularies (genre, texture: fugue / canon / free / dance; number of voices; subject identified yes/no/doubtful; source edition; game status on the 0-100 scale the coordinator uses). An extraction script that builds the records from `src/`. A faceted filter UI (as in Bach Digital or Discogs) with progressive disclosure: chips and counts up front, text only in boxes that open on a tap. Design for the phone first.
4. **What shows it is right, other than us.** A script check that every playable piece in the game appears exactly once and nothing is invented. Spot checks of BWV numbers and titles against Bach Digital. A musicological audit of a sample of the judgement fields (the fugue-subject review fits here). A use test: can the owner answer "which WTC II fugues are not in the game?" or "which pieces have a doubtful subject?" in three taps?

## The prompt, rewritten (what the team is asked to do)
Plan, then build in stages, a catalogue of Bach's music as it stands in The Well-Tempered Game:
- **Stage 1, inventory (Kirnberger, Sonnet 5.5):** extract from `src/` every piece in the game, with what the code knows (title, invented WTC name, BWV, movements, voices, instrument defaults, mode/picker placement, articulation and ornament data, source edition); add status and dates from the decision log, BACKLOG and git history; list what is underway. Output `docs/catalogue/inventory.json` + `docs/catalogue/INVENTORY-NOTES.md`, and the extraction script `tools/catalogue/extract.cjs` so it can be re-run.
- **Stage 2, plan (Schmieder, Opus 5.5, after the owner's yes):** the data model and vocabularies; the whole-Bach map (which BWV works we lack, by genre); the "knowledge" fields (structure, fugal or not, subject, confidence, source); the priorities for new music; the page design (faceted, minimal, unfold-on-tap) with a mock-up; the checks of point 4. Answers to the owner as a short plan with a prototype to look at, before any full build.
- **Stage 3, build:** a Sonnet builder makes the page as an artifact from the plan; the catalogue is refreshed by script.

Walls: whole works, never add notes; nothing behind a settings switch; invented names only for the WTC pieces (the catalogue may show the real title next to the invented one only where the game already does, else ask); no sound change. Everything else is a default.

## The team
- **Kirnberger** (Johann Philipp Kirnberger, Bach's pupil, who gathered his master's manuscripts into Princess Anna Amalia's library). Fussy, loyal, a hoarder of sources; trusts nothing he has not copied himself. Gathers the inventory.
- **Schmieder** (Wolfgang Schmieder, the BWV's compiler, a Leipzig librarian). Methodical, dry, allergic to duplicates; believes a number is a promise. Plans the catalogue.
