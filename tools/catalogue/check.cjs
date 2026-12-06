#!/usr/bin/env node
/* Project SCHMIEDER checks (PLAN.md, "Checks that prove it right"). Run after build.cjs: node tools/catalogue/check.cjs
 * Exit 1 if any fails; the page is published only when all pass. Read-only: never touches the game. */
const fs = require("fs"), path = require("path"), crypto = require("crypto");
const ROOT = path.resolve(__dirname, "../..");
const rd = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), "utf8"));
const cat = rd("docs/catalogue/catalogue.json");
const list = rd("docs/catalogue/bwv-list.json");
let fails = 0;
const ok = (name, cond, detail) => { console.log(`${cond ? "PASS" : "FAIL"}  ${name}${detail ? " — " + detail : ""}`); if (!cond) fails++; };

// 1. every game piece exactly once; nothing the game lacks
const inv = rd("docs/catalogue/inventory.json");
const gameIds = inv.pieces.map((p) => p.id);
const ids = cat.pieces.map((p) => p.id);
const dupIds = ids.filter((x, i) => ids.indexOf(x) !== i);
const missing = gameIds.filter((x) => !ids.includes(x)), extra = ids.filter((x) => !gameIds.includes(x));
ok("1 every game piece appears exactly once", !dupIds.length && !missing.length && !extra.length, `${ids.length} catalogue, ${gameIds.length} game; dup ${dupIds.length}, missing ${missing.length}, extra ${extra.length}${missing.length ? " e.g. " + missing.slice(0, 3) : ""}`);
ok("1b underway ids never collide with game ids", cat.underway.every((u) => u.id.startsWith("u:") && !ids.includes(u.id)));

// 2. every status has evidence
const noEv = [...cat.pieces, ...cat.underway].filter((p) => !p.status.evidence || !p.status.evidence.length);
ok("2 every status has evidence", !noEv.length, `${noEv.length} without`);

// 3. BWV spot checks against the list (Wikipedia stand-in; Bach Digital pending)
const byN = new Map(list.works.map((w) => [w.n, w.title]));
const spot = [[1, /Morgenstern/], [4, /Christ lag/], [80, /feste Burg/], [140, /Wachet auf/], [232, /Mass|Messe/i], [244, /Matthew|Matth/i], [248, /Christmas|Weihnacht/i], [525, /Sonata/i], [565, /Toccata/i], [582, /Passacaglia/i], [772, /Invention/i], [788, /Invention/i], [806, /English/i], [812, /French/i], [825, /Partita/i], [846, /Well-Tempered Clavier/], [869, /Well-Tempered Clavier/], [870, /Well-Tempered Clavier/], [893, /Well-Tempered Clavier/], [988, /Goldberg|Aria/i], [1001, /Violin|Sonata/i], [1007, /Cello|Suite/i], [1021, /Sonata/i], [1041, /Violin|Concerto/i], [1046, /Brandenburg/i], [1052, /Concerto/i], [1066, /Suite|Overture/i], [1079, /Offering|Musikalisches/i], [1080, /Art of Fugue|Kunst/i], [1087, /Canon|Goldberg/i]];
const bad = spot.filter(([n, re]) => !re.test(byN.get(n) || ""));
ok("3 thirty BWV numbers and titles match the list (Wikipedia; Bach Digital pending)", bad.length === 0 && spot.length === 30, `${spot.length - bad.length}/${spot.length}${bad.length ? " off: " + bad.map((b) => b[0] + " «" + (byN.get(b[0]) || "") + "»") : ""}`);
const notInList = [...new Set(cat.pieces.map((p) => +p.work.bwv.replace(/\D/g, "")))].filter((n) => !byN.has(n));
ok("3b every game piece's BWV number exists in the list", !notInList.length, notInList.join(","));
ok("3c the list is whole: 1128 works, no gap", cat.works.length === 1128 && cat.works.every((w, i) => w.n === i + 1));

// 4. duplicates flagged, not hidden: recompute by hashing
const h = {};
for (const p of inv.pieces) if (p.notesHash) (h[p.notesHash] ||= []).push(p.id);
const dupSets = Object.values(h).filter((v) => v.length > 1);
const byId = new Map(cat.pieces.map((p) => [p.id, p]));
const unflagged = dupSets.flat().filter((id) => !(byId.get(id).duplicates && byId.get(id).duplicates.identicalMusic));
ok("4 every repeat is flagged, none hidden", !unflagged.length && cat.pieces.length === inv.pieces.length, `${dupSets.length} sets of identical notes (${dupSets.flat().length} pieces) flagged; all ${cat.pieces.length} still listed`);

// 5. profiles honest
const profs = cat.pieces.flatMap((p) => Object.entries(p.profile).map(([f, e]) => ({ p, f, e })));
ok("5a no fact marked 'hand' outside the WTC editions", profs.filter((x) => x.e.state === "hand" && x.p.collection !== "wtc").length === 0);
ok("5b every entry carries a basis", profs.every((x) => x.e.basis && x.e.basis.length > 3));
ok("5c a zero never counts as held ('unclear' stays a hole)", profs.filter((x) => x.f === "countersubject" && x.e.state !== "unclear" && !(byId.get(x.p.id) && x.p.knowledge.countersubject)).length === 0);
ok("5d a piece with any missing/unclear fact is never 'checked' or 'guessed'", cat.pieces.every((p) => !Object.values(p.profile).some((e) => ["missing", "unclear"].includes(e.state)) || p.tier === "holes"));
ok("5e nothing is 'checked' by hand-only claims without the WTC (none fully checked is honest today)", cat.pieces.filter((p) => p.tier === "checked").every((p) => p.collection === "wtc"));

// 5f-5j. the four facts, holes.json, the MORE BACH groups
const facts = rd("docs/catalogue/facts.json"), holesJ = rd("docs/catalogue/holes.json"), grp = rd("docs/catalogue/more-bach-groups.json");
ok("5f every piece carries all four facts", cat.pieces.every((p) => p.facts && ["articulation", "performance", "ornament", "playable"].every((k) => p.facts[k] && p.facts[k].state)));
ok("5g every stage claim carries its source; stage 3-5 only with a named file", cat.pieces.every((p) => p.facts.performance.via.length > 0 && (![3, 4, 5].includes(p.facts.performance.stage) || /\.(md|json|ts)/.test(p.facts.performance.via.join()))));
ok("5h holes.json lists every piece once", Array.isArray(holesJ.pieces) ? holesJ.pieces.length === cat.pieces.length : Object.keys(holesJ.pieces).length === cat.pieces.length);
const gp = grp.pieces || grp.groups || grp;
const gcount = JSON.stringify(grp).length;
ok("5i more-bach-groups.json is present and non-trivial", gcount > 1000, `${gcount} bytes`);
ok("5j ornament check is never 'checked' without a source", cat.pieces.every((p) => p.facts.ornament.check !== "checked"));

// 6 + 7: the page, in a real browser, at both phone sizes
const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch();
  const url = "file://" + path.join(ROOT, "docs/catalogue/catalogue.html");
  for (const [w, hh] of [[932, 430], [667, 375]]) {
    const pg = await b.newPage({ viewport: { width: w, height: hh } });
    const errs = []; pg.on("pageerror", (e) => errs.push(e.message)); pg.on("console", (m) => m.type() === "error" && errs.push(m.text()));
    await pg.goto(url);
    ok(`7 ${w}×${hh} loads without errors`, !errs.length, errs.join("|"));
    ok(`7 ${w}×${hh} no sideways scroll`, await pg.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    const small = await pg.evaluate(() => [...document.querySelectorAll("button,.chip,summary")].filter((e) => e.offsetParent && e.getBoundingClientRect().height < 30 && e.getBoundingClientRect().height > 0).length);
    ok(`7 ${w}×${hh} tap targets ≥ 30 px`, small === 0, `${small} too small`);
    if (w === 932) {
      for (const v of ["#v-holes", "#v-map", "#v-pieces"]) { await pg.click(v); ok(`views: ${v} shows content`, (await pg.locator("#results").innerText()).length > 50); if (v === "#v-holes") ok("views: HOLES shows the four facts and the file names", /Articulation/.test(await pg.locator("#results").innerText()) && /holes\.json/.test(await pg.locator("#results").innerText())); }
      const asks = await pg.locator("button.ask, .ask").count();
      let answered = 0;
      for (let i = 0; i < asks; i++) { await pg.locator("button.ask, .ask").nth(i).click(); const t = await pg.locator("#results .bar").first().innerText().catch(() => ""); if (/\d/.test(t)) answered++; }
      ok("6 each quick question answers in one tap", asks >= 7 && answered === asks, `${answered}/${asks}`);
    }
    await pg.close();
  }
  await b.close();
  console.log(fails ? `\n${fails} FAILED` : "\nall checks pass");
  process.exit(fails ? 1 : 0);
})();
