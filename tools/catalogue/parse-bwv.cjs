#!/usr/bin/env node
/**
 * Project Schmieder, stage 3: turns a saved copy of Wikipedia's "List of compositions by Johann Sebastian Bach"
 * (the big BWV table, which carries Bach Digital's work id for each row) into docs/catalogue/bwv-list.json.
 *   curl -A "catalogue-builder/1.0" -o /tmp/bwv.html https://en.wikipedia.org/wiki/List_of_compositions_by_Johann_Sebastian_Bach
 *   node tools/catalogue/parse-bwv.cjs /tmp/bwv.html
 * One record per main BWV number 1-1128 (versions "4.1", "653a" and movement rows "2/6" fold into it).
 * Source: Wikipedia, read 5 Dec 2026. Bach Digital (bach-digital.de) refused connections from this environment,
 * so every record says "Wikipedia, Bach Digital pending".
 */
const fs = require("fs"), path = require("path");
const html = fs.readFileSync(process.argv[2], "utf8");
const dec = (s) => s.replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16))).replace(/ /g, " ").replace(/\s+/g, " ").trim();
const tables = html.match(/<table[\s\S]*?<\/table>/g);
const big = tables.reduce((a, b) => (b.length > a.length ? b : a));
const rows = (big.match(/<tr[\s\S]*?<\/tr>/g) || []).map((r) => (r.match(/<t[dh][\s\S]*?<\/t[dh]>/g) || []).map(dec));
const works = new Map();
let current = null, movementRows = 0, versionRows = 0, other = 0;
const MAIN = /^(\d{1,4})([a-z]*)(?:\.(\d))?(?: var\. ?\d+)?$/;
// "541528/3" is two cells glued together (541 and 528/3): take the split where both numbers are real BWV numbers.
const glued = (k) => { const m = /^(\d+)\/(.*)$/.exec(k); if (!m) return null; const d = m[1];
  if (+d >= 1 && +d <= 1128) { const r = /^(\d{1,4})\//.exec(k); const tail = /^(\d+)(?:\/|$)/.exec(m[2]); if (!(d.length > 4)) return +d; }
  for (let i = 1; i < d.length; i++) { const a = +d.slice(0, i), b = +d.slice(i); if (a >= 1 && a <= 1128 && b >= 1 && b <= 1128 && !d.slice(i).startsWith("0")) return a; } return null; };
const slashRows = new Map();
for (const c of rows) {
  const k = (c[0] || "").replace(/\s*\[\d+\]\s*$/, "");
  const m = MAIN.exec(k);
  let n = null, main = false;
  if (c.length >= 9 && m) { n = +m[1]; main = !m[2] && !m[3] && !/var\./.test(k); }
  else if (c.length >= 9 && /^\d+\//.test(k)) { n = glued(k); main = null; }
  else if (c.length >= 9 && /^\d{1,4}$/.test(k)) { n = +k; main = true; }
  if (n !== null && n >= 1 && n <= 1128 && c.length >= 9) {
    const rec = { bwv: k, chapter: c[1], date: c[2], title: c[3], key: c[4], scoring: c[5], bg: c[6], nbe: c[7], info: c[8], bd: c[9] || "" };
    if (!works.has(n)) works.set(n, { n, versions: [], movements: 0 });
    const w = works.get(n);
    if (main === true) { if (!w.title) Object.assign(w, rec); }
    else if (main === null) { (slashRows.get(n) || slashRows.set(n, []).get(n)).push(rec); versionRows++; }
    else { w.versions.push({ bwv: k, title: rec.title, bd: rec.bd }); versionRows++; if (!w.title) w.pending = rec; }
    current = w;
  } else if (/^\d{1,4}\/\d+/.test(k) && current) { current.movements++; movementRows++; }
  else other++;
}
for (const [n, rs] of slashRows) { const w = works.get(n); if (!w.title) { const r0 = rs[0]; Object.assign(w, r0, { title: [...new Set(rs.map((r) => r.title))].join(" + ") }); } else w.versions.push(...rs.map((r) => ({ bwv: r.bwv, title: r.title, bd: r.bd }))); }
for (const w of works.values()) { if (!w.title && w.info && /^see BWV/.test(w.info)) w.title = "(number reassigned: " + w.info + ")"; if (!w.title && w.pending) Object.assign(w, w.pending); delete w.pending; }
const list = [...works.values()].sort((a, b) => a.n - b.n).map((w) => ({
  n: w.n, bwv: String(w.n), title: w.title, date: w.date, key: w.key, scoring: w.scoring, chapter: w.chapter, bg: w.bg, nbe: w.nbe, info: w.info, bd: w.bd,
  versions: w.versions.length, movements: w.movements,
}));
// Wikipedia lists BWV 1046 only as 1046.1/1046.2/1046a, so the fallback row is the early Sinfonia version; name the concerto.
const w1046 = list.find((w) => w.n === 1046); if (w1046) w1046.title = "Brandenburg Concerto No. 1";
const missing = []; for (let i = 1; i <= 1128; i++) if (!works.has(i)) missing.push(i);
const out = {
  source: "Wikipedia, 'List of compositions by Johann Sebastian Bach', main BWV table (BWV 2a numbering), read 5 Dec 2026. Bach Digital pending: bach-digital.de refused connections from this environment (connection reset), so no row has been checked against it.",
  confidence: "likely", checkedAgainst: "Wikipedia only", count: list.length, numbersWithNoRow: missing, works: list,
};
fs.writeFileSync(path.join(__dirname, "../../docs/catalogue/bwv-list.json"), JSON.stringify(out));
console.log(`${list.length} works, ${versionRows} version rows, ${movementRows} movement rows, ${other} other; numbers with no row: ${missing.length}`);
console.log("untitled:", list.filter((w) => !w.title).map((w) => w.n).join(","));
