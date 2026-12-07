#!/usr/bin/env node
/**
 * One-command deploy (owner, 7 Dec: "a one-command deploy").
 *
 *   node tools/deploy.mjs --p "Player line" [--p "..."] [--d "Developer line"] [--dry]
 *
 * Does, in order, stopping at the first failure:
 *   1. brings the dev branch up to date (fetch + merge, never force);
 *   2. bumps src/bench/version.ts by 0.01, adds the WHAT'S NEW entry and the RELEASES "Live" line;
 *   3. runs every check CLAUDE.md asks for: tsc, the full test tier, vite build, the two hit-tests
 *      (preview on :5310), and rebuilds Atlas LISTEN + Atlas;
 *   4. commits, pushes dev, opens the dev -> deploy PR and merges it by the API (D1196);
 *   5. waits for the Pages run and confirms the live site carries the new version.
 * --dry stops after step 3 and undoes the version edits (a rehearsal).
 * Atlas: the rebuilt page still has to be republished with the Artifact tool; the script prints the reminder.
 */
import { execSync, spawn } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";

const REPO = "matheusvalenteleite-collab/The-Well-Tempered-Game";
const DEV = "claude/wtc-touchscreen-game-pzwxs4";
const DEPLOY = "claude/fux-gradus-two-voice-dataset-ouu87h";
const LIVE = "https://matheusvalenteleite-collab.github.io/The-Well-Tempered-Game/play.html";
const TRAILER = process.env.DEPLOY_TRAILER ?? ""; // the session's attribution lines, if any

const args = process.argv.slice(2);
const p = [], d = [];
let dry = false;
for (let i = 0; i < args.length; i++) {
  if (args[i] === "--p") p.push(args[++i]);
  else if (args[i] === "--d") d.push(args[++i]);
  else if (args[i] === "--dry") dry = true;
  else die(`unknown argument ${args[i]}`);
}
if (!p.length) die('give at least one player line: --p "..."');

function die(m) { console.error(`DEPLOY STOPPED: ${m}`); process.exit(1); }
function sh(cmd, opts = {}) {
  console.log(`$ ${cmd}`);
  try { return execSync(cmd, { shell: "/bin/bash", stdio: opts.quiet ? "pipe" : "inherit", encoding: "utf8", maxBuffer: 1 << 28 }) ?? ""; }
  catch (e) { die(`${cmd} failed${e.stdout ? `\n${String(e.stdout).slice(-2000)}` : ""}`); }
}
const out = (cmd) => execSync(cmd, { encoding: "utf8" }).trim();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// 1. Up to date on dev.
if (out("git rev-parse --abbrev-ref HEAD") !== DEV) die(`check out ${DEV} first`);
if (out("git status --porcelain")) die("the working folder has uncommitted changes");
sh(`git fetch -q origin ${DEV} ${DEPLOY}`);
sh("git merge -q --no-edit FETCH_HEAD");

// 2. Version, WHAT'S NEW, RELEASES.
const vFile = "src/bench/version.ts", wFile = "src/bench/whats-new.ts", rFile = "docs/RELEASES.md";
const vSrc = readFileSync(vFile, "utf8");
const m = vSrc.match(/VERSION = "WTC (\d+)\.(\d+)"/);
if (!m) die("cannot read the version mark");
const next = (Number(m[1]) * 100 + Number(m[2]) + 1);
const ver = `WTC ${Math.floor(next / 100)}.${String(next % 100).padStart(2, "0")}`;
const date = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short" });
const js = (s) => JSON.stringify(s);
const originals = [[vFile, vSrc], [wFile, readFileSync(wFile, "utf8")], [rFile, readFileSync(rFile, "utf8")]];
writeFileSync(vFile, vSrc.replace(m[0], `VERSION = "${ver}"`));
const entry = `  {\n    v: ${js(ver)},\n    date: ${js(date)},\n    p: [${p.map(js).join(", ")}],\n${d.length ? `    d: [${d.map(js).join(", ")}],\n` : ""}  },\n`;
const w = originals[1][1];
if (!w.includes("export const WHATS_NEW: WhatsNewEntry[] = [\n")) die("cannot find WHATS_NEW");
writeFileSync(wFile, w.replace("export const WHATS_NEW: WhatsNewEntry[] = [\n", `export const WHATS_NEW: WhatsNewEntry[] = [\n${entry}`));
const r = originals[2][1];
if (!r.includes("- **Live:** ")) die("cannot find the Live line in RELEASES.md");
writeFileSync(rFile, r.replace("- **Live:** ", `- **Live:** ${ver} (${date}): ${p.join(" ")} Before: `));
const undo = () => originals.forEach(([f, s]) => writeFileSync(f, s));
console.log(`\n${m[0].slice(11, -1)} -> ${ver}\n`);

// 3. Checks.
try {
  sh("npx tsc --noEmit -p .");
  sh("set -o pipefail; npm run test:full 2>&1 | tail -30");
  sh("npx vite build");
  const preview = spawn("npx", ["vite", "preview", "--port", "5310", "--strictPort"], { stdio: "ignore", detached: true });
  try {
    for (let i = 0; i < 30; i++) { try { execSync("curl -sf http://localhost:5310/ -o /dev/null"); break; } catch { await sleep(1000); } }
    sh("node tools/touch/thumb-reach.cjs");
    sh("node tools/touch/selection-overlap.cjs");
  } finally { try { process.kill(-preview.pid); } catch {} }
  sh("npm run atlas:listen && npm run atlas");
} catch (e) { undo(); throw e; }
if (dry) { undo(); sh("git checkout -q -- ."); console.log("\nDRY RUN: every check passed; nothing pushed, version edits undone."); process.exit(0); }

// 4. Commit, push, PR, merge.
sh("git add -A");
writeFileSync("/tmp/deploy-msg.txt", `Release ${ver}\n\n${p.join("\n")}${TRAILER ? `\n\n${TRAILER}` : ""}\n`);
sh("git commit -q -F /tmp/deploy-msg.txt");
for (let i = 0; ; i++) {
  try { execSync(`git push -q origin ${DEV}`, { stdio: "inherit" }); break; }
  catch { if (i === 3) die("push failed four times"); await sleep(2000 * 2 ** i); }
}
const body = `${ver}: ${p.join(" ")}`;
const pr = JSON.parse(out(`gh api repos/${REPO}/pulls -f title=${js(`Deploy ${ver}`)} -f head=${DEV} -f base=${DEPLOY} -f body=${js(body)}`));
console.log(`PR #${pr.number}`);
sh(`gh api -X PUT repos/${REPO}/pulls/${pr.number}/merge -f merge_method=merge`, { quiet: true });
const sha = JSON.parse(out(`gh api repos/${REPO}/pulls/${pr.number}`)).merge_commit_sha;

// 5. Pages run, then the live site.
console.log("waiting for the Pages run (it runs the full tier, ~10 min)...");
let run;
for (let i = 0; i < 120; i++) {
  await sleep(15000);
  const runs = JSON.parse(out(`gh api "repos/${REPO}/actions/runs?head_sha=${sha}&per_page=5"`)).workflow_runs;
  run = runs.find((x) => x.name === "Deploy to GitHub Pages");
  if (run?.status === "completed") break;
}
if (run?.conclusion !== "success") die(`Pages run ${run?.conclusion ?? "not finished"}: ${run?.html_url ?? ""}`);
let live = false;
for (let i = 0; i < 20 && !live; i++) {
  const html = out(`curl -sL "${LIVE}?t=${Date.now()}"`);
  for (const src of html.match(/assets\/[^"']+\.js/g) ?? []) {
    if (out(`curl -sL "${LIVE.replace("play.html", src)}" | grep -c ${js(ver)} || true`) !== "0") { live = true; break; }
  }
  if (!live) await sleep(15000);
}
if (!live) die(`merged and built, but the live page does not show ${ver} yet: ${LIVE}`);
console.log(`\nLIVE: ${ver} at ${LIVE} (PR #${pr.number}).\nStill to do: republish Atlas LISTEN with the Artifact tool, and update the BACKLOG line.`);
