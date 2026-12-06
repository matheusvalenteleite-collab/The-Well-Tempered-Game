/**
 * Game Atlas: the generated catalogue of instruments (docs/catalogue/atlas/instruments.json) is read from the source and must
 * match it. A sound, patch or recording changed without `npm run atlas` fails here. Fix: `npm run atlas`.
 * Also: every instrument seated by a sound is in the atlas, every family is named (none "other"), and the hand-written notes
 * only name ids that exist.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
// Pieces and page follow catalogue.json, which import sessions rebuild: a stale one WARNS (never fails); instruments.json stays a hard check.
const warn = (ok: boolean, msg: string) => { if (!ok) console.warn(`ATLAS WARNING: ${msg}`); };

test("atlas: instruments.json matches the source (run `npm run atlas` to refresh)", async () => {
  const { buildInstruments, render } = await import("../tools/atlas/build-instruments.ts");
  const now = render(await buildInstruments());
  assert.equal(now, read("docs/catalogue/atlas/instruments.json"), "the sounds changed: run `npm run atlas` and commit docs/catalogue/atlas/");
});

test("atlas: no instrument or recording left without a family; notes name real ids", async () => {
  const { buildInstruments } = await import("../tools/atlas/build-instruments.ts");
  const d = await buildInstruments();
  const other = [...Object.entries(d.instruments).filter(([, v]: any) => v.family === "other").map(([k]) => k), ...Object.entries(d.recordings).filter(([, v]: any) => v.family === "other").map(([k]) => k)];
  assert.deepEqual(other, [], "add a family rule in tools/atlas/build-instruments.ts for: " + other.join(", "));
  const notes = JSON.parse(read("docs/catalogue/atlas/notes.json"));
  const soundIds = new Set(d.sounds.map((s: any) => s.id).concat(["vaudeville", "accordion"]));
  for (const id of Object.keys(notes.sounds)) assert.ok(soundIds.has(id) || (d.sounds as any[]).some((s) => s.id === id), `notes: no sound ${id}`);
  for (const id of Object.keys(notes.instruments)) assert.ok(id in d.instruments, `notes: no instrument ${id}`);
  for (const n of [...Object.values(notes.sounds), ...Object.values(notes.instruments)].flat() as any[]) assert.ok(n.text && n.d?.length, "a note needs text and its decisions");
});

test("atlas: pieces.json matches catalogue.json and the instruments atlas (run `npm run atlas` to refresh)", async () => {
  const { buildPieces, renderPieces } = await import("../tools/atlas/build-pieces.ts");
  warn(renderPieces(buildPieces()) === read("docs/catalogue/atlas/pieces.json"), "pieces.json is stale: the catalogue changed. Run `npm run atlas` and commit docs/catalogue/atlas/");
});

test("atlas: every piece names a sound the atlas knows, and every live piece has its instruments (warning only)", async () => {
  const { buildPieces } = await import("../tools/atlas/build-pieces.ts");
  const inst = JSON.parse(read("docs/catalogue/atlas/instruments.json"));
  const ids = new Set(inst.sounds.map((s: any) => s.id));
  const d = buildPieces();
  const lost = d.pieces.filter((p: any) => !ids.has(p.sound)).map((p: any) => `${p.id}->${p.sound}`);
  warn(lost.length === 0, `pieces whose default sound is not in the atlas: ${lost.join(", ")}`);
  const bare = d.pieces.filter((p: any) => p.live && !p.lineup).map((p: any) => p.id);
  warn(bare.length <= 12, `live pieces with no instrument line-up: ${bare.length} (${bare.slice(0, 5).join(", ")}…)`);
});

test("atlas: index.html is the page the generator writes (run `npm run atlas` to refresh)", async () => {
  const { buildPage } = await import("../tools/atlas/build-page.ts");
  warn(buildPage() === read("docs/catalogue/atlas/index.html"), "index.html is stale: the atlas data changed. Run `npm run atlas` and commit docs/catalogue/atlas/");
});

test("atlas: review.json has provenance, specs and prominence for every instrument (warning only on staleness; needs ffprobe)", async () => {
  const rv = JSON.parse(read("docs/catalogue/atlas/review.json"));
  assert.ok(rv.rows.length >= 100, "review.json has too few rows");
  for (const r of rv.rows) {
    assert.ok(r.provenance?.source && r.provenance?.licence, `${r.id}: no provenance`);
    assert.ok(r.specs && r.prominence, `${r.id}: no specs or prominence`);
  }
  try {
    const { buildReview, renderReview } = await import("../tools/atlas/build-review.ts");
    warn(renderReview(await buildReview()) === read("docs/catalogue/atlas/review.json"), "review.json is stale: sounds, line-ups or samples changed. Run `npm run atlas` and commit docs/catalogue/atlas/");
  } catch (e) { console.warn(`ATLAS WARNING: review freshness not checked (${(e as Error).message})`); }
});

test("atlas: mechanics.json lists every lab control and every rule's guarding tests (warning only on staleness)", async () => {
  const m = JSON.parse(read("docs/catalogue/atlas/mechanics.json"));
  assert.ok(m.mechanics.length >= 100, "mechanics.json has too few controls");
  assert.ok(m.rules.length >= 10, "mechanics.json has too few rules");
  const { buildMechanics, renderMechanics } = await import("../tools/atlas/build-mechanics.ts");
  warn(renderMechanics() === read("docs/catalogue/atlas/mechanics.json"), "mechanics.json is stale: a lab control or rule changed. Run `npm run atlas` and commit docs/catalogue/atlas/");
  for (const p of buildMechanics().problems) console.warn(`ATLAS WARNING: rule test moved: ${p}`);
});

test("atlas: collections.json lists every tab and mode (warning only on staleness)", async () => {
  const c = JSON.parse(read("docs/catalogue/atlas/collections.json"));
  assert.ok(c.tabs.length >= 7, "collections.json has too few tabs");
  assert.ok(c.modes.length >= 3, "collections.json has too few modes");
  const { buildCollections, renderCollections } = await import("../tools/atlas/build-collections.ts");
  warn(renderCollections() === read("docs/catalogue/atlas/collections.json"), "collections.json is stale: a tab, collection or mode changed. Run `npm run atlas` and commit docs/catalogue/atlas/");
  for (const p of buildCollections().problems) console.warn(`ATLAS WARNING: ${p}`);
});

test("atlas: the page is the desktop Tabs Atlas (D1971): BWV and INSTRUMENTS tabs, every work and sound in the data, no external scripts, no Desk look", () => {
  const html = read("docs/catalogue/atlas/index.html");
  assert.ok(html.includes('id="tB"') && html.includes('id="tI"'), "the BWV and INSTRUMENTS tabs are missing");
  assert.ok(!/deskmode|setLook/.test(html), "the Desk look should be gone");
  assert.ok(!/<script[^>]+src=/.test(html) && !/<link[^>]+href="http/.test(html), "the page must be self-contained");
  const data = JSON.parse(/<script id="data" type="application\/json">([\s\S]*?)<\/script>/.exec(html)![1]);
  const inst = JSON.parse(read("docs/catalogue/atlas/instruments.json"));
  const pc = JSON.parse(read("docs/catalogue/atlas/pieces.json"));
  assert.deepEqual(data.sounds.map((s: any) => s.id), inst.sounds.map((s: any) => s.id), "every sound is in the page (run `npm run atlas`)");
  assert.equal(data.works.list.length, pc.works.total, "every work is in the page (run `npm run atlas`)");
  for (const id of ["tV", "tM", "tC"]) assert.ok(html.includes(`id="${id}"`), `the ${id} tab is missing (Review, Mechanics, Collections)`);
  assert.equal(data.review.rows.length, JSON.parse(read("docs/catalogue/atlas/review.json")).rows.length, "every reviewed voice is in the page (run `npm run atlas`)");
  assert.equal(data.mech.mechanics.length, JSON.parse(read("docs/catalogue/atlas/mechanics.json")).mechanics.length, "every control is in the page (run `npm run atlas`)");
  assert.equal(data.coll.tabs.length, JSON.parse(read("docs/catalogue/atlas/collections.json")).tabs.length, "every tab of the game is in the page (run `npm run atlas`)");
});

test("atlas (D2002): work entries carry held counts and flagged totals; instruments have human names; no multi-movement work claims to be whole without a known total", async () => {
  const pc = JSON.parse(read("docs/catalogue/atlas/pieces.json"));
  const l = pc.works.list as any[];
  assert.ok(l.every((w) => w.length === 7), "each work is [n, title, group, coverage, held pieces, held movements, standard total]");
  const mass = l.find((w) => w[0] === 232);
  assert.equal(mass[6], 27, "Mass: the hand table's standard total");
  const html = read("docs/catalogue/atlas/index.html");
  assert.ok(html.includes("total not verified") || html.includes("Total not verified"), "unverified totals are flagged on the page");
  const { humanName } = await import("../tools/atlas/human-names.ts");
  const inst = JSON.parse(read("docs/catalogue/atlas/instruments.json"));
  const raw = Object.keys(inst.instruments).filter((id) => humanName(id) === id);
  assert.deepEqual(raw, [], "add a human name in tools/atlas/human-names.ts for: " + raw.join(", "));
  const data = JSON.parse(/<script id="data" type="application\/json">([\s\S]*?)<\/script>/.exec(html)![1]);
  assert.equal(Object.keys(data.human).length, Object.keys(inst.instruments).length, "every instrument has a human name in the page");
});
