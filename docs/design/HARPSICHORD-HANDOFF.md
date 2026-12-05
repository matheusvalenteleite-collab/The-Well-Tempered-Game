# Harpsichord gestures: handoff (d'Anglebert, 5 Dec 2026)

**Built (developer view only), on dev:**
- Step 1, the thumb's keys: trill and mordent, written or free. The owner approved this by ear (D1500). It is behind `MECH.thumbKeys`, and the release worker turns it on for players.
- Gestures 3-8 and REPEAT's three ways: the turn (D1455); the slides' port de voix, cheute and coulé; the son coupé and the lean, which covers suspension and inégalité (D1458-D1459); and the repeat ways (D1510). Fixes: D1511 and D1512. All of these sit behind `MECH.keysMore`, which `new-mech.ts` turns on in the developer view only (D1513). Never turn it on for players before the owner approves by ear.
- Code: `src/touch/thumb-keys.ts` (the driver), `src/bench/game/thumb-keys-play.ts` (`keysNow`, `keysMoreNow`, `keysShake`, `keysSide`), `src/bench/game/slides.ts` (`keysGesture`), and `src/bench/proto-game.ts` (`pressRepeat`, `repeatWays`, `repeatFrees`, `repeatPlain`).
- Tests: `test/d1453-thumb-keys.test.ts` and `test/d1513-keys-layers.test.ts`.

**Awaiting the owner's ear:** the eight-gesture page, https://claude.ai/artifact/8B8nSpygskZkPkrVj5CXuY. It passed 90 machine checks.
- Tools: `tools/touch/listening-session/keys8-ab.cjs`, `keys8-check.cjs` and `build-keys8-page.cjs`.
- The owner can try it by hand at play.html → HARPSICHORD (developer view).
- Suspension and inégalité change the verdict, not the sound, by design.
- The son coupé sounds the same as a lift, because the harpsichord has no damper.

**Next step:**
- Act on the owner's verdict for each gesture. Promote the approved ones one layer at a time: give each its own flag, or move its check from `keysMoreNow` to `keysNow`.
- Step 3 (doubles) waits for the owner.
- My free decision numbers: D1514-D1519.
