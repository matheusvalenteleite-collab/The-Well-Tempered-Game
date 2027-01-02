// The Atlas LISTEN tab's sounds as the artifact's own files (an artifact page reaches no other host): the game's samples and
// recorded bands packed into packs/pNNN.mp3 (≤ 14 MB each, the artifact's limit is 15 MB a binary file; named .mp3 and opening with an ID3 tag, so that the host serves every pack as the same audio type) with packs/index.json
// mapping each "samples/…" or "recorded/…" path to [pack, offset, length] (src/workshop/atlas-listen/assets.ts reads them).
// MP3 only (the page sets the game's wire to MP3); Opus/AAC copies and Ogg left out. Left out on purpose:
//   recorded/popchoir (145 MB: POP CHOIR's band falls back to the live band), recorded/bwv232-04's -phone mixes (a computer page).
// Everything is packed (the published Atlas carries the full packs, 6 Dec). `--few` packs only SHIPPED below (HARPSICHORD, GRAND
// PIANO, CHAMBER ORGAN, STRING CONSORT; 19 MB) for a light publish: every other sampled sound and recorded band then falls back.
// Deterministic: files in sorted order, no dates. usage: node tools/atlas/listen-packs.mjs [out=docs/catalogue/atlas/listen] [--few]
import fs from "node:fs";
import path from "node:path";
const args = process.argv.slice(2);
const ALL = !args.includes("--few");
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
/** An empty ID3v2.4 tag: the offsets in the index step over it. */
const EMPTY_ID3 = Buffer.from([0x49, 0x44, 0x33, 4, 0, 0, 0, 0, 0, 0]);
const index = {};
let pack = 0, parts = [], size = 0, folder = "";
const flush = () => {
  if (!parts.length) return;
  fs.writeFileSync(path.join(dir, `p${String(pack).padStart(3, "0")}.mp3`), Buffer.concat(parts));
  pack++, (parts = []), (size = 0);
};
for (const rel of files) {
  const buf = fs.readFileSync(path.join("public", rel));
  const top = rel.split("/").slice(0, 2).join("/");
  // A pack holds one instrument's files where it can (one instrument's notes fetched together), never more than MAX.
  if (size + buf.length > MAX || (top !== folder && size > MAX / 2)) flush();
  folder = top;
  if (!parts.length && buf.toString("latin1", 0, 3) !== "ID3") parts.push(EMPTY_ID3), (size = EMPTY_ID3.length);
  index[rel] = [pack, size, buf.length];
  parts.push(buf), (size += buf.length);
}
flush();
fs.writeFileSync(path.join(dir, "index.json"), JSON.stringify(index));
const total = fs.readdirSync(dir).reduce((s, f) => s + fs.statSync(path.join(dir, f)).size, 0);
console.log(`${files.length} files in ${pack} packs, ${(total / 1e6).toFixed(1)} MB`);
