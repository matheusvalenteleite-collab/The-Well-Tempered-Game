/** D2169: the workshop stays apart: nothing the player's page (play.html) loads lies in src/workshop, and no listening page ships with the site. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, normalize } from "node:path";

/** Every source file reached by the relative imports (static, dynamic, side-effect, type) from `root`. */
function reached(root: string): Set<string> {
  const seen = new Set<string>(), todo = [root];
  while (todo.length) {
    const file = todo.pop()!;
    if (seen.has(file)) continue;
    seen.add(file);
    if (!/\.tsx?$/.test(file)) continue;
    for (const m of readFileSync(file, "utf8").matchAll(/(?:from\s*|import\s*\(\s*|import\s+|new URL\(\s*)["'](\.[^"'?]+)/g)) {
      const at = normalize(join(dirname(file), m[1]));
      if (/^src\//.test(at) && existsSync(at) && /\.\w+$/.test(at)) todo.push(at);
    }
  }
  return seen;
}

test("D2169: the player's page loads nothing of the workshop", () => {
  const all = reached("src/bench/lite-main.tsx");
  assert.ok(all.size > 200, `only ${all.size} files found: the search itself is broken`);
  assert.deepEqual([...all].filter((f) => f.startsWith("src/workshop/")), []);
});

test("D2169: no listening page ships with the site", () => assert.equal(existsSync("public/dev"), false));
