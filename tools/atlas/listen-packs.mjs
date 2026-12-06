// The Atlas LISTEN tab's sounds as the artifact's own files (an artifact page reaches no other host): the game's samples and
// recorded bands packed into packs/pNNN.bin (≤ 14 MB each, the artifact's limit is 15 MB a binary file) with packs/index.json
// mapping each "samples/…" or "recorded/…" path to [pack, offset, length] (src/atlas-listen/assets.ts reads them).
// MP3 only (the page sets the game's wire to MP3); Opus/AAC copies and Ogg left out. Left out on purpose:
//   recorded/popchoir (145 MB: POP CHOIR's band falls back to the live band), recorded/bwv232-04's -phone mixes (a computer page).
// Scope (coordinator, 6 Dec): only a few sampled sounds ship (SHIPPED below: HARPSICHORD, GRAND PIANO, CHAMBER ORGAN, STRING
// CONSORT); every other sampled sound and every recorded band falls back (synth / live band). `--all` packs everything (the later job).
// Deterministic: files in sorted order, no dates. usage: node tools/atlas/listen-packs.mjs [out=docs/catalogue/atlas/listen] [--all]
import fs from "node:fs";
import path from "node:path";
const args = process.argv.slice(2);
const ALL = args.includes("--all");
const out = path.resolve(args.find((a) => !a.startsWith("--")) || "docs/catalogue/atlas/listen");
export const SHIPPED = ["harpsichord", "harpsichordRel", "grand", "pipeOrgan", "pipePedal"]
  .concat(["violin", "viola", "cello"].flatMap((i) => ["Solo", "SoloPp", "SoloFf", "Stac", "Pizz"].map((k) => i + k)))
  .map((d) => `samples/${d}/`);
const MAX = 14 * 1024 * 1024;
const SKIP_EXT = new Set([".webm", ".m4a", ".ogg"]);
const keep = (rel) => {
  if (!ALL && !SHIPPED.some((d) => rel.startsWith(d))) return false;
  if (SKIP_EXT.has(path.extname(rel))) return rel.startsWith("recorded/wtc1f02/"); // DDSP STRINGS' band is Ogg only
  if (rel.startsWith("recorded/popchoir/")) return false;
  if (rel.startsWith("recorded/bwv232-04/") && rel.endsWith("-phone.mp3")) return false;
  if (rel.endsWith("/pack.mp3")) return false; // a local build's own pack (.gitignore)
  return true;
};
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const files = ["samples", "recorded"]
  .flatMap((top) => walk(path.join("public", top)))
  .map((f) => path.relative("public", f).split(path.sep).join("/"))
  .filter(keep)
  .sort();
const dir = path.join(out, "packs");
fs.rmSync(dir, { recursive: true, force: true });
fs.mkdirSync(dir, { recursive: true });
const index = {};
let pack = 0, parts = [], size = 0, folder = "";
const flush = () => {
  if (!parts.length) return;
  fs.writeFileSync(path.join(dir, `p${String(pack).padStart(3, "0")}.bin`), Buffer.concat(parts));
  pack++, (parts = []), (size = 0);
};
for (const rel of files) {
  const buf = fs.readFileSync(path.join("public", rel));
  const top = rel.split("/").slice(0, 2).join("/");
  // A pack holds one instrument's files where it can (one instrument's notes fetched together), never more than MAX.
  if (size + buf.length > MAX || (top !== folder && size > MAX / 2)) flush();
  folder = top;
  index[rel] = [pack, size, buf.length];
  parts.push(buf), (size += buf.length);
}
flush();
fs.writeFileSync(path.join(dir, "index.json"), JSON.stringify(index));
const total = fs.readdirSync(dir).reduce((s, f) => s + fs.statSync(path.join(dir, f)).size, 0);
console.log(`${files.length} files in ${pack} packs, ${(total / 1e6).toFixed(1)} MB`);
