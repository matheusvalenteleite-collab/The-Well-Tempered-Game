/**
 * D1850: tools/wtc/lily.py reads `\scaleDurations #'(a . b) { ... }` (the Scheme pair form, used in Mutopia's
 * BWV 565): the notes keep their pitches and their lengths are scaled by a/b.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

test("D1850: \\scaleDurations #'(2 . 3) turns three eighths into one beat", () => {
  const dir = mkdtempSync(join(tmpdir(), "lily-sd-"));
  const f = join(dir, "t.ly");
  writeFileSync(f, `\\version "2.18.2"\n\\score { \\new Staff { \\time 1/4 \\scaleDurations #'(2 . 3) { c'8 d'8 e'8 } } }\n`);
  const out = JSON.parse(execFileSync("python3", ["-I", "tools/touch/lily_json.py", f, "0", "--as-written"], { encoding: "utf8" }));
  assert.equal(out.notes.length, 3);
  assert.deepEqual(out.notes.map((n: { dur: string }) => n.dur), ["1/12", "1/12", "1/12"]);
});

test("D1850: the plain \\times form still works", () => {
  const dir = mkdtempSync(join(tmpdir(), "lily-sd-"));
  const f = join(dir, "t.ly");
  writeFileSync(f, `\\version "2.18.2"\n\\score { \\new Staff { \\time 1/4 \\times 2/3 { c'8 d'8 e'8 } } }\n`);
  const out = JSON.parse(execFileSync("python3", ["-I", "tools/touch/lily_json.py", f, "0", "--as-written"], { encoding: "utf8" }));
  assert.deepEqual(out.notes.map((n: { dur: string }) => n.dur), ["1/12", "1/12", "1/12"]);
});
