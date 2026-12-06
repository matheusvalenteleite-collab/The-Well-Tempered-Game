#!/usr/bin/env node
// Project SCHMIEDER, stage 1: the inventory of every playable piece.
// Re-run:  node tools/catalogue/extract.cjs --root <checkout of the DEV branch> [--out docs/catalogue/inventory.json]
// Needs Node 22+ (it imports the game's own .ts files by type stripping). Reads only; never edits src/.
const fs = require("fs"), path = require("path"), cp = require("child_process"), crypto = require("crypto");
const { pathToFileURL } = require("url");
const arg = (k, d) => { const i = process.argv.indexOf("--" + k); return i > 0 ? process.argv[i + 1] : d; };
const ROOT = path.resolve(arg("root", "."));
const OUT = path.resolve(arg("out", path.join(__dirname, "../../docs/catalogue/inventory.json")));
const J = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), "utf8"));
const imp = (p) => import(pathToFileURL(path.join(ROOT, p)).href);
const sh = (c) => { try { return cp.execSync(c, { cwd: ROOT, encoding: "utf8" }).trim(); } catch { return null; } };
const MON = { Jan: 1, Feb: 2, Mar: 3, Apr: 4, May: 5, Jun: 6, Jul: 7, Aug: 8, Sep: 9, Sept: 9, Oct: 10, Nov: 11, Dec: 12 };

(async () => {
  const F = await imp("src/touch/fugue.ts");
  const L = await imp("src/bench/lite.ts");
  const N = await imp("src/touch/fugue-names.ts");
  const S = await imp("src/touch/piece-sound.ts");
  const P = await imp("src/touch/prelude-plan.ts");
  const A = await imp("src/touch/music-articulation.ts");
  await F.loadExtras();

  // ---- the registry: what the game itself lists as playable
  const reg = [...F.PIECES, ...F.MORE_BACH, ...F.CHORALES];
  const ids = reg.map((p) => p.id);
  const problems = [];
  if (new Set(ids).size !== ids.length) problems.push("duplicate ids in registry");
  const idx = J("data/touch/extras-index.json");
  const indexIds = [...idx.more.map((m) => m[0]), ...idx.chorales];
  const pj = J("data/touch/pieces.json");
  const pjIds = (pj.pieces || pj).map((p) => p.id);
  const expected = new Set([...pjIds, ...indexIds]);
  for (const i of ids) if (!expected.has(i)) problems.push("in registry, not in data files: " + i);
  for (const i of expected) if (!ids.includes(i)) problems.push("in data files, not in registry: " + i);

  // ---- decision log: every D-row, with a date where the row states one
  const dDir = path.join(ROOT, "docs/decisions");
  const rows = [];
  for (const f of fs.readdirSync(dDir).filter((f) => /^D\d/.test(f))) {
    for (const l of fs.readFileSync(path.join(dDir, f), "utf8").split("\n")) {
      const m = /^\| D(\d+[a-z]?) \|/.exec(l); if (!m) continue;
      const d = /\b(\d{1,2}) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sept?|Oct|Nov|Dec)[a-z]*\.? 2026/.exec(l);
      rows.push({ d: "D" + m[1], n: parseInt(m[1], 10), file: f, date: d ? `2026-${String(MON[d[2]]).padStart(2, "0")}-${String(+d[1]).padStart(2, "0")}` : null, text: l });
    }
  }

  // ---- WTC source editions (from docs/wtc/SOURCES.md, D366; a table in that document, copied here by rule)
  const wtcEdition = (id) => {
    const m = /^wtc([12])([pf])(\d\d)$/.exec(id); if (!m) return null;
    const [, b, k, nn] = m, n = +nn;
    if (k === "f") return { edition: "Kyle Rother, open-score edition after the Bach-Gesellschaft (Univ. of Cape Town, 2015)", licence: "CC BY 4.0", from: "docs/wtc/SOURCES.md" };
    if (b === "1" && n === 4) return { edition: "Mutopia Project, BWV 849a (Davide Castellone)", licence: "public domain", from: "docs/wtc/SOURCES.md" };
    if (b === "1") return { edition: "The Open Well-Tempered Clavier, MuseScore edition (Ishizaka / OpenGoldberg, 2015) via PDMX", licence: "CC0 1.0", from: "docs/wtc/SOURCES.md" };
    if ([1, 2, 6].includes(n)) return { edition: "Mutopia Project", licence: "public domain", from: "docs/wtc/SOURCES.md" };
    return { edition: "verits99, musescore.com (2013) via PDMX", licence: "CC0 1.0", from: "docs/wtc/SOURCES.md" };
  };

  const preludeOnly = (id) => P.PRELUDE_PLAN[id];
  const ornamentsWtc = (() => { try { return J("data/wtc/ornaments.json"); } catch { return {}; } })();
  const secOf = (id) => { const s = L.MORE_SECTIONS.find((x) => x.ids.includes(id)); return s ? s.id : null; };
  const areaOfSec = (s) => (s && L.areaOf(s) ? L.areaOf(s).id : null);
  const tabOf = (id) => { try { return L.liteTabOf(id); } catch { return null; } };
  const PUBLIC = new Set(["I", "II", "AOF", "INV", "GOLD"]); // lite.ts: *_FOR_ALL flags; MORE and CHORALES sit behind the unlock
  const DEV_ONLY = new Set(["little", "suite", "mass"]);    // lite.ts comments D1101, D1085, D1089

  // licence read out of the free-text credit line (the data has no licence field); null = not stated there
  const licOf = (c) => { const t = String(c || ""); const m = /CC BY-NC-SA [\d.]+|CC BY-NC [\d.]+|CC BY-SA [\d.]+|CC BY [\d.]+|CC0(?: 1\.0)?|PUBLIC DOMAIN|LISTED AS PUBLIC DOMAIN/i.exec(t); return m ? m[0].toUpperCase().replace("LISTED AS ", "").replace(/^CC0$/, "CC0 1.0") : null; };
  const out = [];
  for (const f of reg) {
    const id = f.id, bwvNum = (/(\d{1,4})/.exec(String(f.bwv ?? "")) || [])[1] || null;
    const sec = secOf(id), tab = tabOf(id);
    const tokens = [id, f.bwv ? `BWV ${f.bwv}` : null].filter(Boolean);
    const linked = bwvNum ? rows.filter((r) => r.text.includes(id) || new RegExp(`BWV[ \\u00a0]?${bwvNum}(?![0-9])`).test(r.text)) : rows.filter((r) => r.text.includes(id));
    const dates = linked.map((r) => r.date).filter(Boolean).sort();
    const ed = wtcEdition(id);
    const prelude = f.kind === "prelude" ? preludeOnly(id) : null;
    let level = null; try { level = L.liteLevel(id); } catch {}
    out.push({
      id, bwv: f.bwv ?? null, bwvNumber: bwvNum ? +bwvNum : null,
      kind: f.kind ?? null, collection: f.collection ?? (/^wtc/.test(id) ? "wtc" : sec),
      tab, section: sec, area: areaOfSec(sec),
      visibility: !tab ? null : (PUBLIC.has(tab) ? "public" : "unlock") + (sec && DEV_ONLY.has(sec) ? "+developer-only" : ""),
      title: f.title ?? null, short: f.short ?? null,
      gameName: N.FUGUE_NAMES[id] ? { en: N.fugueName(id, "en"), pt: N.fugueName(id, "pt"), es: N.fugueName(id, "es") } : null,
      key: f.key ?? null, meter: f.meter ?? null, bars: Array.isArray(f.bars) ? f.bars.length : (f.bars ?? null), ticksPerQuarter: f.tpq ?? null,
      voices: f.voices?.length ?? (Array.isArray(f.voiceNames) ? f.voiceNames.length : null), voiceNames: f.voiceNames ?? null,
      notesHash: f.voices ? crypto.createHash("sha1").update(JSON.stringify(f.voices)).digest("hex") : null,
      bandVoices: f.bandVoices ?? null, defaultVoice: f.defaultVoice ?? null, playable: f.playable ?? null,
      entries: Array.isArray(f.entries) ? f.entries.length : null,
      entriesInverted: Array.isArray(f.entries) ? f.entries.filter((e) => e.inverted).length : null,
      countersubjects: Array.isArray(f.countersubject) ? f.countersubject.length : (f.countersubject ? 1 : 0),
      cadences: Array.isArray(f.cadences) ? f.cadences.length : null,
      sections: Array.isArray(f.sections) ? f.sections.length : null,
      repeats: Array.isArray(f.repeats) ? f.repeats.length : (f.repeats ? 1 : 0),
      fermatas: Array.isArray(f.fermatas) ? f.fermatas.length : null,
      ornaments: Array.isArray(f.ornaments) ? f.ornaments.length : (ornamentsWtc[id] ? (Array.isArray(ornamentsWtc[id]) ? ornamentsWtc[id].length : Object.keys(ornamentsWtc[id]).length) : null),
      hasLyrics: !!(f.lyrics || f.words), reconstruction: f.reconstruction ?? null,
      credit: f.credit ?? ed?.edition ?? null, source: f.source ?? null, licence: (ed?.licence ?? licOf(f.credit))?.replace(/^public domain$/i, "PUBLIC DOMAIN") ?? null, licenceNonCommercial: /-NC/i.test(String(f.credit || "")) || undefined, sourceIsMidi: /\.MID\b|MIDI/i.test(String(f.credit || "") + String(f.source || "")) || undefined,
      sourceNote: ed ? "WTC edition derived by rule from docs/wtc/SOURCES.md (D366); the piece records carry no credit field" : (f.credit || f.source ? "from the piece's own credit/source fields" : "no credit or source in the data"),
      difficulty: level, defaultSound: S.PIECE_SOUND[id] ?? null,
      preludePlan: prelude ? { offer: prelude.offer ?? null, slow: prelude.tempo === "slow", held: !!prelude.held, why: prelude.why ?? null, ready: P.preludeReady(id) } : null,
      articulation: A.MUSIC_ARTICULATION[id] ? true : false,
      decisions: { count: linked.length, first: linked.length ? linked.reduce((a, r) => (a.n < r.n ? a : r)).d : null, last: linked.length ? linked.reduce((a, r) => (a.n > r.n ? a : r)).d : null, firstDate: dates[0] ?? null, ids: linked.slice(0, 12).map((r) => r.d), method: "rows naming the piece id or its BWV number; collection-level decisions are NOT attached" },
    });
  }
  const tut = (() => { try { return J("data/touch/tutorial.json"); } catch { return null; } })();
  const tutorial = (Array.isArray(tut) ? tut : tut ? [tut] : []).map((p) => ({ id: p.id, title: p.title ?? null, bwv: p.bwv ?? null, note: "lesson piece, found by id, in no list; NOT counted among the playable" }));

  const count = (k) => out.reduce((m, p) => ((m[p[k]] = (m[p[k]] || 0) + 1), m), {});
  const checks = {
    registryTotal: reg.length, uniqueIds: new Set(ids).size, expectedFromDataFiles: expected.size,
    wtc: pjIds.length, moreBach: F.MORE_BACH.length, chorales: F.CHORALES.length,
    everyPieceHasOneTab: out.every((p) => p.tab), everyTabIsOneOfSeven: out.every((p) => L.LITE_TABS.some(([t]) => t === p.tab)),
    piecesWithoutSection: out.filter((p) => !p.section && !["I", "II", "CHORALES"].includes(p.tab)).map((p) => p.id),
  };
  const inv = {
    generatedBy: "tools/catalogue/extract.cjs", note: "Generated, never hand-edited. Re-run the script to refresh.",
    read: { branches: (sh("git branch -r --contains HEAD") || "").split("\n").map((x) => x.trim()).filter(Boolean).slice(0, 4), commit: sh("git rev-parse --short HEAD"), commitDate: sh("git log -1 --format=%cd --date=short"), gameVersion: (/VERSION\s*=\s*"WTC\s*([0-9.]+)/.exec(fs.readFileSync(path.join(ROOT, "src/bench/version.ts"), "utf8")) || [])[1] ?? null, runDate: new Date().toISOString().slice(0, 10) },
    checks, problems,
    counts: { total: out.length, byTab: count("tab"), bySection: count("section"), byKind: count("kind"), byVisibility: count("visibility") },
    tabs: L.LITE_TABS.map(([id, title]) => ({ id, title, public: PUBLIC.has(id) })),
    sections: L.MORE_SECTIONS.map((s) => ({ id: s.id, title: s.title, area: areaOfSec(s.id), pieces: s.ids.length })),
    tutorial, pieces: out,
  };
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify(inv, null, 1) + "\n");
  console.log(`read ${inv.read.commit} (WTC ${inv.read.gameVersion}): ${out.length} pieces, ${problems.length} problems`);
  console.log(JSON.stringify(inv.counts.byTab), JSON.stringify(checks.piecesWithoutSection));
  if (problems.length) { console.error(problems.join("\n")); process.exit(1); }
})().catch((e) => { console.error(e); process.exit(2); });
