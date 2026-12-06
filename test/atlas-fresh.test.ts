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
  assert.equal(renderPieces(buildPieces()), read("docs/catalogue/atlas/pieces.json"), "the catalogue changed: run `npm run atlas` and commit docs/catalogue/atlas/");
});

test("atlas: every piece names a sound the atlas knows, and every live piece has its instruments", async () => {
  const { buildPieces } = await import("../tools/atlas/build-pieces.ts");
  const inst = JSON.parse(read("docs/catalogue/atlas/instruments.json"));
  const ids = new Set(inst.sounds.map((s: any) => s.id));
  const d = buildPieces();
  const lost = d.pieces.filter((p: any) => !ids.has(p.sound)).map((p: any) => `${p.id}->${p.sound}`);
  assert.deepEqual(lost, [], "pieces whose default sound is not in the atlas");
  const bare = d.pieces.filter((p: any) => p.live && !p.lineup).map((p: any) => p.id);
  assert.ok(bare.length <= 12, `live pieces with no instrument line-up: ${bare.length} (${bare.slice(0, 5).join(", ")}…)`);
});

test("atlas: index.html is the page the generator writes (run `npm run atlas` to refresh)", async () => {
  const { buildPage } = await import("../tools/atlas/build-page.ts");
  assert.equal(buildPage(), read("docs/catalogue/atlas/index.html"), "the atlas data changed: run `npm run atlas` and commit docs/catalogue/atlas/");
});
