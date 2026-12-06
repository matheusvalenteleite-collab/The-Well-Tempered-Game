/**
 * Phase 2 (code audit, finding 5): the two test tiers.
 *   node tools/run-tests.mjs quick   everything except the files listed in test/full-tier.txt (npm test)
 *   node tools/run-tests.mjs full    every test file (npm run test:full; the Pages build runs this)
 * Any further arguments go to `node --test`.
 */
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { spawnSync } from "node:child_process";

const tier = process.argv[2] ?? "quick";
if (tier !== "quick" && tier !== "full") {
  console.error("usage: node tools/run-tests.mjs quick|full [node --test options]");
  process.exit(2);
}
const all = readdirSync("test").filter((f) => f.endsWith(".test.ts") && !f.startsWith(".claude")).map((f) => `test/${f}`).sort();
const slow = readFileSync("test/full-tier.txt", "utf8").split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#"));
const missing = slow.filter((f) => !existsSync(f));
if (missing.length) {
  console.error(`test/full-tier.txt names files that do not exist: ${missing.join(", ")}`);
  process.exit(2);
}
const files = tier === "full" ? all : all.filter((f) => !slow.includes(f));
console.log(`test tier ${tier}: ${files.length} of ${all.length} files`);
// Piped (a session's log, CI): node's default reporter prints a line per test (~18,000 lines). Then run with the dot
// reporter and print only the failure report and a total. In a terminal, or if the caller names a reporter, nothing changes.
const extra = process.argv.slice(3);
const quiet = !process.stdout.isTTY && !extra.some((a) => a.startsWith("--test-reporter"));
if (!quiet) {
  const r = spawnSync(process.execPath, ["--test", ...extra, ...files], { stdio: "inherit" });
  process.exit(r.status ?? 1);
}
const r = spawnSync(process.execPath, ["--test", "--test-reporter=dot", ...extra, ...files], {
  encoding: "utf8", maxBuffer: 1 << 29, stdio: ["ignore", "pipe", "inherit"],
});
const lines = (r.stdout ?? "").split("\n");
let ok = 0, bad = 0;
for (const l of lines) if (/^[.X]+$/.test(l)) { for (const c of l) c === "X" ? bad++ : ok++; }
console.log(lines.filter((l) => !/^[.X]+$/.test(l)).join("\n").trim());
console.log(`tests: ${ok + bad} run, ${ok} passed, ${bad} failed`);
process.exit(r.status ?? 1);
