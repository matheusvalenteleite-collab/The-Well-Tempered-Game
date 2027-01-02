import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";

/** D2171: the standing checker for common programming mistakes (`.oxlintrc.json`; `npm run lint`). */
test("D2171: the checker finds no common mistake in the game's code", () => {
  const r = spawnSync("node_modules/.bin/oxlint", ["src", "--format", "unix"], { cwd: new URL("..", import.meta.url), encoding: "utf8" });
  assert.equal(r.status, 0, `${r.stdout}${r.stderr}`.slice(0, 3000));
});
