# The Well-Tempered Game: notes for every Claude session

Bach played on a sideways phone with two thumbs (Vite + React + TypeScript, Web Audio). The owner is a philosophy professor, not a programmer: report in plain English, concisely, and lead with what they need to decide or hear.

## How work runs (since 27 Dec 2026)
**One session, one job, talking directly to the owner.** He says what he wants in ordinary words; that session does it from start to finish: works out what he means, does the work, checks it, shows him what there is to hear or see, and, once he has approved what he can hear or see, merges and deploys it. There is no coordinator, there are no named roles, and he has no commands to remember. The earlier coordinator system is retired; its files are in `docs/archive/coordinator-era/`, history only, never instructions.
- **One list:** `docs/BACKLOG.md`. "What's going on?" or "what's next?": read its top, answer in chat in a few lines, recommend one thing. An idea he drops in passing: add it there in his words, confirm in one line, don't start it.
- **One job at a time.** If a new idea would push aside something half-done, say so in one plain sentence, then do what he decides (he asked for this, 5 Dec).
- **Ending a job:** its BACKLOG line is updated, and everything worth keeping is pushed. Nothing important lives only in a session's own scratch files.
- **Before starting a topic,** check BACKLOG and `git branch -r` for earlier work on it; much is built but unmerged.

## Where things are
- **Dev branch:** `claude/wtc-touchscreen-game-pzwxs4`. **Deploy branch (GitHub Pages):** `claude/fux-gradus-two-voice-dataset-ouu87h`; deploy = PR dev → deploy branch, merged.
- **Live site:** https://matheusvalenteleite-collab.github.io/The-Well-Tempered-Game/play.html. The version mark is in `src/bench/version.ts` ("WTC x.yy"); bump it by 0.01 per deploy.
- **docs/DECISIONS.md** is the index; the log is split by number into `docs/decisions/` (`grep -n "^| D123 " docs/decisions/*.md`). Every decision is a D-number row; the code cites them (`D123`). A branch writes its decisions as `Dnew-<branch>-<n>` and never claims a number; the merger into dev runs `node tools/decisions/assign.mjs` (docs/decisions/BLOCKS.md).
- **What each part of the code holds:** docs/CODE-MAP.md. The main screen: `BenchApp.tsx` and `src/bench/main-screen/` (D2170).
- **Split files (code audit, 30 Nov):** `sound.ts`, `stage-bg.ts`, `chip.ts` and `proto-game.ts` are now hubs; most of their code lives in `src/touch/sound/`, `src/touch/stage/`, `src/touch/chip/` and `src/bench/game/` (big methods as functions taking `self`). A merge conflict there: take dev's hub and re-apply your change in the file that now holds the code (`grep -rn "function <name>" src/`). Tests read the source through `test/*-src.ts`.
- **The workshop is apart from the game (D2169):** `src/workshop/` (bench, labs, Atlas LISTEN; the game never imports from it) and `workshop/listening/` (old listening pages, not shipped).
- **docs/INSTRUMENT-PROJECT.md:** the instrument research project (D1165, 1 Dec): the owner's notes on every instrument, to work through; researched articulation is a priority. Listening-page tools: `tools/touch/listening-session/`.
- **docs/BACKLOG.md:** the one list of what is open, waiting for his ear, parked, or just an idea. Read its top before starting.
- **docs/audits/CODE-AUDIT-PHASE1.md:** the code audit. Phase 2's quick wins are done (D1050-D1053); what remains is in BACKLOG. **docs/PROJECT-BRIEF.md:** a two-page description of the game to paste into Claude chat.

## Checks before any merge or deploy
**The merging session updates the item's line in docs/BACKLOG.md in the same merge** (done items go to docs/BACKLOG-ARCHIVE.md).
**The owner never presses anything on GitHub (D1196): a session merges its own deploy PR by the API** (`gh api -X PUT repos/matheusvalenteleite-collab/The-Well-Tempered-Game/pulls/<n>/merge -f merge_method=merge`), after the checks below, and confirms the Pages run and the live version.
**Run the full tier (`npm run test:full`) before pushing to the dev branch, not only before a deploy** (1 Dec: a push checked by the quick tier alone broke `test/d640-all-pieces` and blocked every deploy until fixed). Several sessions share the dev branch: fetch and merge just before pushing, never force.
`npx tsc --noEmit -p .` (no memory flag needed any more) · `npm run lint` (D2171; also run by the tests) · `npm run test:full` (everyday work: `npm test`, the quick tier, which skips the 14 exhaustive files listed in `test/full-tier.txt`; the Pages build runs the full tier) · `npx vite build` · `node tools/touch/thumb-reach.cjs` (needs `npx vite preview --port 5310` running). · `node tools/touch/selection-overlap.cjs` (D1304: every piece card's right column, no overlap, at both phone sizes; same preview server). · **Every deploy rebuilds Atlas LISTEN (`npm run atlas:listen && npm run atlas`) and republishes it** (6 Dec). End commits with the attribution lines the session gives.

## The owner's standing rules (never break without asking)
- Whole works only; **never add notes**. Ornaments come from the print, and written trills are always played (band and computer keys always play them; on the player's own line the print offers the ornament and his shake plays it). Editors' standard solutions of puzzle canons are allowed. (Under test, D1493: the PLAYER adding passing notes on the harpsichord, in period style; the game itself still never adds notes.)
- **Loudness is never tied to the score.** The bass stays audible. **The player's own loudness gestures are FREE (D1383, owner 4 Dec: freedom of expression comes before the old "subtle" limit of D508; the more the better).** What guards the polyphony is the game's automatic balance, not a cap on the player.
- **No words or tags drawn in play** for morphs, canons or entries. No strobe.
- Legato = passing a note from thumb to thumb; never teach hold-and-lift. Don't offer dull lines as the player's part.
- Live hit-tests at 932×430 and 667×375. WTC pieces carry an invented name, with the BWV number shown too (owner, 6 Dec). MORE BACH stays behind the ricercar.
- **No sound change ships without the owner listening** (a listening page with A/B clips); pure level refits that fix a rule violation may ship without that.
- **A listening page is checked by machine before the owner hears it** (sessions cannot hear; three pages failed on 2 Dec): each clip must contain the part it tests (note counts), each tested part rendered ALONE must sound as notes (a clear fundamental at the written pitches, little noise: no hiss, no silence, no wrong instrument), variants must differ from A where they claim to, and no line may mask the others (not loudness alone: heavy distortion passed a loudness check and buried the polyphony).
- **Classical instruments play only as their players can** (a lute's long leap is a fresh pluck, a harp never slides); synthesized sounds are free to try anything (D1108).
- ZELENKA TRIO, FLUTE & HARP and BACH BRASS stay (D1067; a player's favourites). "Drag"/"slide" = vertical, "sway" = sideways (D1068).
- Whenever the owner must download something, give the exact link (D1113).
- **Nothing for the owner to try hides behind a settings switch** (the owner, 2 Dec: "I don't wanna have to go to settings to try out something"): a new sound goes straight into the sound picker, a new feature where he would use it; if it isn't ready for players, say so and ask, rather than hide it. Always give the exact path to it.
- Plan and show prototypes before a big build. When the owner says "choose the best", choose, and say what you chose.

## Reading him
- What he says about a sound is a description, not a diagnosis: turn it into concrete expert hypotheses yourself, and don't ask him to diagnose. Quote his words verbatim when you record them.
- When he reports something from playing or listening, act on it: name the piece exactly (book, number, BWV), and ask at most one question, only if the answer changes what happens.
- "Choose the best" = decide, and say what you chose. "For the backlog" = record it, spend nothing. "Go deeper" = start again from the sources. "By the music" = what the score and period practice say.
- Clips on a listening page must differ *audibly*, not just measurably. A gesture report says which thumb, which direction, how fast, and what is heard.
- Never say "done" or "live", give a path, or name a cause before checking it.

## Working style (to save the owner's tokens)
- **Quiet chat (owner, 6 Dec):** no narration of steps, no progress notes. Write when something is ready, blocked or needs a decision, in a few lines, in chat rather than as a page.
- **Do the work in the one session.** Small helpers for reading or checking are fine. Opening further sessions, running several builders in parallel, or an expensive top-model job needs his yes first, with the cost stated (six at once used the whole 5-hour allowance in 40 minutes).
- **Don't inspect every frame.** Look at screenshots or video frames only when the change is visual and the risk is real (new visuals, layout changes, a reported visual bug). Otherwise passing tests and hit-tests are enough.
- Read only BACKLOG's top (section 0, then the first 60 lines after it); pipe tests through `| tail -30`; grep decision rows with `| cut -c1-400`.
- A long job: before about 150,000 tokens, write where it stands in BACKLOG, push, and suggest a fresh session.

## Live, priority, waiting
- **Live:** see `src/bench/version.ts` ("WTC x.yy"); release history in docs/RELEASES.md.  Each deploy also adds its digest entry in `src/bench/whats-new.ts` (D1721).
- **Owner's top priority:** the instrument project (docs/INSTRUMENT-PROJECT.md); gestures for improvising on the sound are medium priority (owner, 6 Dec).
- **The current project (adopted by the owner, 28 Dec 2026): the clean version.** Plan: docs/CLEAN-VERSION-PLAN.md; where it stands: top of docs/BACKLOG.md. The work that stopped on 7 Dec (BACKLOG section 0) is taken up in its step 4.
- **Did a change alter any sound or screen?** tools/reference/README.md: compare with the marked version.
- **Waiting for the owner's ear:** https://claude.ai/artifact/WwjUhsuaPW7T52LZ6my2Jz (update when one is decided).
