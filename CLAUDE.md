# The Well-Tempered Game: notes for every Claude session

Bach played on a sideways phone with two thumbs (Vite + React + TypeScript, Web Audio). The owner is a philosophy professor, not a programmer: report in plain English, concisely, and lead with what they need to decide or hear.

## Where things are
- **Dev branch:** `claude/wtc-touchscreen-game-pzwxs4`. **Deploy branch (GitHub Pages):** `claude/fux-gradus-two-voice-dataset-ouu87h`; deploy = PR dev → deploy branch, merged.
- **Live site:** https://matheusvalenteleite-collab.github.io/The-Well-Tempered-Game/play.html. The version mark is in `src/bench/version.ts` ("WTC x.yy"); bump it by 0.01 per deploy.
- **docs/DECISIONS.md** is the index; the log is split by number into `docs/decisions/` (`grep -n "^| D123 " docs/decisions/*.md`). Every decision is a D-number row; the code cites them (`D123`). A branch writes its decisions as `Dnew-<branch>-<n>` and never claims a number; the merger into dev runs `node tools/decisions/assign.mjs` (docs/decisions/BLOCKS.md).
- **Split files (code audit, 30 Nov):** `sound.ts`, `stage-bg.ts`, `chip.ts` and `proto-game.ts` are now hubs; most of their code lives in `src/touch/sound/`, `src/touch/stage/`, `src/touch/chip/` and `src/bench/game/` (big methods as functions taking `self`). A merge conflict there: take dev's hub and re-apply your change in the file that now holds the code (`grep -rn "function <name>" src/`). Tests read the source through `test/*-src.ts`.
- **docs/INSTRUMENT-PROJECT.md:** the instrument research project (D1165, 1 Dec): the owner's notes on every instrument, to work through; researched articulation is a priority. Listening-page tools: `tools/touch/listening-session/`.
- **docs/SESSIONS.md:** who does what (the owner talks mainly to the COORDINATOR session, brief docs/coordinator/COORDINATOR.md, D1372; he may hold one-on-ones with any session, which then tells the coordinator in one line what he decided). Keep it current.
- **docs/BACKLOG.md:** what is approved, parked or paused, newest first. Read it before starting.
- **docs/audits/CODE-AUDIT-PHASE1.md:** the code audit. Phase 2's quick wins are done (D1050-D1053); what remains is in BACKLOG. **docs/PROJECT-BRIEF.md:** a two-page description of the game to paste into Claude chat.

## Checks before any merge or deploy
**The merging session updates the item's line in docs/BACKLOG.md in the same merge** (done items go to docs/BACKLOG-ARCHIVE.md).
**The owner never presses anything on GitHub (D1196): a session merges its own deploy PR by the API** (`gh api -X PUT repos/matheusvalenteleite-collab/The-Well-Tempered-Game/pulls/<n>/merge -f merge_method=merge`), after the checks below, and confirms the Pages run and the live version.
**Run the full tier (`npm run test:full`) before pushing to the dev branch, not only before a deploy** (1 Dec: a push checked by the quick tier alone broke `test/d640-all-pieces` and blocked every deploy until fixed). Several sessions share the dev branch: fetch and merge just before pushing, never force.
`npx tsc --noEmit -p .` (no memory flag needed any more) · `npm run test:full` (everyday work: `npm test`, the quick tier, which skips the 14 exhaustive files listed in `test/full-tier.txt`; the Pages build runs the full tier) · `npx vite build` · `node tools/touch/thumb-reach.cjs` (needs `npx vite preview --port 5310` running). · `node tools/touch/selection-overlap.cjs` (D1304: every piece card's right column, no overlap, at both phone sizes; same preview server). · **Every deploy rebuilds Atlas LISTEN (`npm run atlas:listen && npm run atlas`) and republishes it** (6 Dec). End commits with the attribution lines the session gives.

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

## Working style (to save the owner's tokens)
- **The coordinator is always Opus, never a cheaper model (owner, 6 Dec); an extra Opus worker beyond the cap is allowed when asked for.** **Session limits (owner approved, 4 Dec; replaces "one or two workers at most").** At most two builders at a time (any session that pushes to the dev branch, docs-only writers included, since they share one branch and decision numbers), and at most two Opus 5.5 sessions at once of any kind (six used the whole 5-hour allowance in 40 minutes, docs/SESSIONS.md). Read-only analysts and report writers don't count toward the builder cap. **The coordinator's own merge helpers (Sonnet, merging and checking workers' branches) don't count either (owner, 6 Dec: the coordinator must stay free to answer him; delegate).** Any Opus 5.5 job needs the owner's yes first, with the model named and the cost stated; Fable 5.2 only after asking. Sonnet and Haiku 5.5 helpers for reads and routine work, and small reads by the coordinator, need no approval. Workers report only when something is ready to see or decide, never with progress notes.
- **Don't inspect every frame.** Look at screenshots or video frames only when the change is visual and the risk is real (new visuals, layout changes, a reported visual bug). For routine changes, passing tests and hit-tests are enough.
- Use Opus 5.5 only for design and judgement; routine merges, refits and imports can use a cheaper model or lower effort.
- Start fresh sessions rather than letting one run for days; this file plus BACKLOG carries the context.

## Reading cheaply
- Read only BACKLOG's top section (up to the first `---` or the first 60 lines), not the whole file.
- Pipe tests through `| tail -30`; grep decision rows with `| cut -c1-400`.
- One task per session; write a handoff and start fresh before 150,000 tokens.
- **Quiet chat (owner, 6 Dec): every session and helper writes only essentials in chat: no narration of steps, no progress notes, no restating the task. Text only when something is ready, blocked or needs a decision; then at most 5 lines.** Workers return at most 5 lines and put findings in files. Opus 5.5 only for design and anything the owner will hear.
- One coordinator per account, both on docs/coordinator/COORDINATOR.md (D1372); misses logged in docs/coordinator/MISSES.md.

## Live, priority, waiting
- **Live:** see `src/bench/version.ts` ("WTC x.yy"); release history in docs/RELEASES.md.  Each deploy also adds its digest entry in `src/bench/whats-new.ts` (D1721).
- **Owner's top priority:** the instrument project (docs/INSTRUMENT-PROJECT.md); gestures for improvising on the sound are medium priority (owner, 6 Dec).
- **Waiting for the owner's ear:** https://claude.ai/artifact/WwjUhsuaPW7T52LZ6my2Jz (kept by the gesture session; update when one is decided).
