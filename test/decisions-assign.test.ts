/**
 * tools/decisions/assign.mjs: placeholders `Dnew-<branch>-<n>` become the next free real decision numbers,
 * in docs/ src/ test/, deterministically, with identical placeholders sharing one number.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

// Placeholders are built from N so that a real run of assign.mjs never rewrites this file.
const N = "D" + "new-";
const mod = await import("../tools/decisions/assign.mjs");

function fixture() {
  const root = mkdtempSync(join(tmpdir(), "assign-"));
  for (const d of ["docs/decisions", "src", "test"]) mkdirSync(join(root, d), { recursive: true });
  writeFileSync(join(root, "docs/decisions/D0100-D0199.md"), "| D150 | old |\n| D151 | old |\n");
  writeFileSync(join(root, "docs/decisions/BLOCKS.md"), "| D999 | not a row of the log |\n");
  writeFileSync(join(root, "docs/decisions/D0200-D0299.md"),
    `| ${N}claude-b-2 | second |\n| ${N}claude-a-1 | first |\n| ${N}claude-b-1 | b first |\n`);
  writeFileSync(join(root, `src/x.ts`), `// see ${N}claude-a-1 and ${N}claude-b-2; also ${N}claude-a-1\n`);
  writeFileSync(join(root, `test/y.ts`), `// ${N}claude-b-1 and D151\n`);
  return root;
}

test("highest D ignores BLOCKS.md", () => {
  assert.equal(mod.highestDecision(fixture()), 151);
});

test("mapping is deterministic: slug, then n; numbers start after the highest", () => {
  const root = fixture();
  const map = mod.assign(root, { dry: true });
  assert.deepEqual([...map], [[`${N}claude-a-1`, `D152`], [`${N}claude-b-1`, `D153`], [`${N}claude-b-2`, `D154`]]);
});

test("dry run changes nothing; a real run replaces everywhere, repeats share a number, then nothing is left", () => {
  const root = fixture();
  const before = readFileSync(join(root, "src/x.ts"), "utf8");
  mod.assign(root, { dry: true });
  assert.equal(readFileSync(join(root, "src/x.ts"), "utf8"), before);
  mod.assign(root);
  assert.equal(readFileSync(join(root, "src/x.ts"), "utf8"), "// see D152 and D154; also D152\n");
  assert.equal(readFileSync(join(root, "test/y.ts"), "utf8"), "// D153 and D151\n");
  assert.equal(mod.findPlaceholders(root).size, 0);
  assert.equal(mod.assign(root).size, 0);
});

test("BLOCKS.md assign-floor raises the start above hand-claimed ranges not yet on dev", () => {
  const root = fixture();
  writeFileSync(join(root, "docs/decisions/BLOCKS.md"), "<!-- assign-floor: 1999 -->\n");
  assert.equal(mod.highestDecision(root), 1999);
  assert.equal(mod.buildMapping([`${N}claude-a-1`], 2000).get(`${N}claude-a-1`), "D2000");
});
