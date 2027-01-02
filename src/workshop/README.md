# The workshop

Tools for working on the game, which no player's page loads: the bench (`bench/`, page `bench.html`), the touch prototype (`touch/`, `touch.html`), the gesture lab (`lab/`, `lab.html`), the sound lab (`soundlab/`, `soundlab.html`) and Atlas LISTEN (`atlas-listen/`, `atlas-listen.html`).

One rule, held by `test/workshop-apart.test.ts`: the workshop may use the game's files, the game never uses the workshop's. `src/bench/BenchApp.tsx` is shared by the game and the bench, so it lives with the game.

Listening pages (A/B clips for the owner's ear) are in `workshop/listening/` at the top of the repository and are not part of the live site.
