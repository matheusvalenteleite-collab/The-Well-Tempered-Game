// The Atlas artifact's publish list in batches of at most 64 MB (the artifact's limit per publish): the Atlas page, then the LISTEN
// tab's files (docs/catalogue/atlas/listen/, built by `npm run atlas:listen`), packs last. Paths are as published (relative to
// docs/catalogue/atlas/). usage: node tools/atlas/listen-batches.mjs [--json]
import fs from "node:fs";
import path from "node:path";
const root = "docs/catalogue/atlas";
const LIMIT = 62 * 1024 * 1024; // a margin under 64 MB
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const rel = (p) => path.relative(root, p).split(path.sep).join("/");
const all = walk(path.join(root, "listen")).map(rel).sort();
const isPack = (p) => /^listen\/packs\/p\d+\.bin$/.test(p);
const order = [...all.filter((p) => !isPack(p)), ...all.filter(isPack)];
const size = (p) => fs.statSync(path.join(root, p)).size;
const batches = [];
let cur = [], sz = size("index.html");
for (const p of order) {
  if (sz + size(p) > LIMIT && cur.length) batches.push({ files: cur, mb: +(sz / 1048576).toFixed(1) }), (cur = []), (sz = 0);
  cur.push(p);
  sz += size(p);
}
batches.push({ files: cur, mb: +(sz / 1048576).toFixed(1) });
if (process.argv.includes("--json")) console.log(JSON.stringify(batches));
else batches.forEach((b, i) => console.log(`batch ${i + 1} (${b.mb} MB${i === 0 ? ", with index.html" : ""}): ${b.files.join(" ")}`));
