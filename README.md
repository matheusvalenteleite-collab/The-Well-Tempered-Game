# The Well-Tempered Game

Bach played on a sideways phone with two thumbs: you take one voice, the band plays the others.
Vite, React, TypeScript, Web Audio. Play it: https://matheusvalenteleite-collab.github.io/The-Well-Tempered-Game/play.html

```sh
npm install
npm run dev        # then open /play.html
npm run typecheck && npm test
npm run build
```

Node 22.18 or later runs the TypeScript sources directly.

## Where things are

- `CLAUDE.md`: how work on this project runs, and where everything is. Start there.
- `docs/CLEAN-VERSION-PLAN.md`, `docs/FINISHED.md`, `docs/BACKLOG.md`: the plan, what "finished" means, what is open.
- `docs/DECISIONS.md`: every decision, by number (the code cites them: `D123`).
- `src/bench/`: the game's pages and rules. `src/touch/`: notes, sounds, pictures. `src/wtc/`: the fugues' structure.
- `data/`: the scores and the sources they come from. `tools/`: what builds and checks the data, sounds and pages.

The species-counterpoint game the project began as was removed on 2 Jan 2027 (D2166). Its research is in
`docs/archive/old-game/`; its code is in git's history, last whole on the branch `claude/mark-clean-start-2026-12-28`.
