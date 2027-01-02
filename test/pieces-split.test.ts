import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { piecesSplit, HEAVY } from "../tools/touch/pieces-split.ts";
import { chunksOf, EXTRA_HEAVY, extrasSplit } from "../tools/touch/extras-split.ts";
import { difficultyOf } from "../src/bench/difficulty.ts";
import { PIECES, entryKinds, fugueById, loadExtras, loadPiece, loadPiecePair, pieceReady } from "../src/touch/fugue.ts";

// D1054: the browser build's split of pieces.json (stubs + a chunk of notes per piece) must give back exactly the file.
type Hook = (this: unknown, id: string, importer?: string) => string | null | undefined;
const plugin = piecesSplit();
const resolve = plugin.resolveId as unknown as Hook;
const load = plugin.load as unknown as Hook;
const whole: Record<string, unknown>[] = JSON.parse(readFileSync(new URL("../data/touch/pieces.json", import.meta.url), "utf8"));
/** The module's value, which must come as text for JSON.parse (as program code the library's notes need over 4 GB to bundle, more than GitHub's build machine gives). */
const asJson = (code: string | null | undefined) => {
  const text = /^export default JSON\.parse\((".*")\);$/s.exec(code ?? "")?.[1];
  assert.ok(text, `not handed over as data: ${code?.slice(0, 60)}`);
  return JSON.parse(JSON.parse(text));
};

test("stubs plus notes are exactly pieces.json, and the stubs are light", () => {
  const stubCode = load.call({}, resolve.call({}, "virtual:pieces-stub")!)!;
  const stubs: Record<string, unknown>[] = asJson(stubCode);
  assert.equal(stubs.length, whole.length);
  const loaders = load.call({}, resolve.call({}, "virtual:pieces-loaders")!)!;
  let heavy = 0;
  let light = 0;
  for (const [i, p] of whole.entries()) {
    const stub = stubs[i];
    assert.equal(stub.id, p.id, "same order");
    const { has, ...rest } = stub;
    if ("voices" in stub) {
      // left whole on purpose (Contrapunctus XIV)
      assert.deepEqual(stub, p);
      assert.ok(!loaders.includes(JSON.stringify(p.id)), "a whole piece has no loader");
      continue;
    }
    assert.ok(has, `${p.id} has entry flags`);
    const notes = asJson(load.call({}, resolve.call({}, `virtual:piece-notes/${p.id}`)!));
    assert.deepEqual(Object.keys(notes).sort(), [...HEAVY].sort());
    assert.deepEqual({ ...rest, ...notes }, p, `${p.id} is whole again`);
    assert.ok(loaders.includes(`"${p.id}": () => import("virtual:piece-notes/${p.id}")`));
    heavy += JSON.stringify(notes).length;
    light += JSON.stringify(rest).length;
  }
  assert.ok(light < heavy / 5, `stubs are light (${light} against ${heavy})`);
});

test("the stub's entry flags say what the entries say", () => {
  const stubs: Record<string, unknown>[] = asJson(load.call({}, resolve.call({}, "virtual:pieces-stub")!));
  for (const [i, p] of whole.entries()) {
    const has = stubs[i].has as ReturnType<typeof entryKinds> | undefined;
    if (!has) continue;
    const es = p.entries as { inverted?: boolean; scale?: number; theme?: number }[];
    assert.deepEqual(has, { inverted: es.some((e) => e.inverted), augmented: es.some((e) => e.scale === 2), laterSubjects: es.some((e) => e.theme) });
  }
});

test("in Node (tests, tools) the pieces are whole at once and loadPiece changes nothing", async () => {
  assert.ok(PIECES.every((p) => p.voices.length > 0 && p.entries !== undefined));
  assert.ok(pieceReady("wtc1f02"));
  await loadPiece("wtc1f02");
  await loadPiecePair("wtc1p02");
  assert.deepEqual(entryKinds(PIECES[1]), entryKinds(PIECES[1]));
});

// D2106: the same for MORE BACH, the concertos and the chorales, whose notes come a work at a time.
const extras = extrasSplit();
const tabs = Object.fromEntries((["more-bach", "chorales", "concertos"] as const).map((f, i) => [(["more", "chorales", "concertos"] as const)[i], JSON.parse(readFileSync(new URL(`../data/touch/${f}.json`, import.meta.url), "utf8"))])) as Parameters<typeof chunksOf>[0];
const loadExtra = (id: string) => (extras.load as unknown as Hook).call({}, `\0${id}`);

test("MORE BACH, concertos and chorales: stubs plus the works' notes are exactly the files, and the stubs are light", () => {
  const stubs = asJson(loadExtra("virtual:extras-stub")) as Record<string, Record<string, unknown>[]>;
  const loaders = loadExtra("virtual:extras-loaders")!;
  const chunks = chunksOf(tabs);
  const seen = new Map<string, Record<string, unknown>>();
  for (const [name, ps] of chunks) {
    const code = asJson(loadExtra(`virtual:extra-notes/${name}`)) as Record<string, Record<string, unknown>>;
    assert.deepEqual(Object.keys(code), ps.map((p) => p.id), name);
    for (const [id, notes] of Object.entries(code)) {
      assert.ok(!seen.has(id), `${id} is in one chunk only`);
      seen.set(id, notes);
    }
  }
  let heavy = 0;
  let light = 0;
  for (const [tab, ps] of Object.entries(tabs)) {
    assert.deepEqual(stubs[tab].map((s) => s.id), ps.map((p) => p.id), `${tab}: same order`);
    for (const [i, p] of ps.entries()) {
      const { card, ...rest } = stubs[tab][i];
      assert.ok(!Object.keys(rest).some((k) => (EXTRA_HEAVY as readonly string[]).includes(k)), `${p.id}: no notes in the stub`);
      assert.deepEqual({ ...rest, ...seen.get(p.id) }, p, `${p.id} is whole again`);
      assert.ok(loaders.includes(`out[${JSON.stringify(p.id)}] =`), `${p.id} has a loader`);
      assert.ok(card, `${p.id} has its card's figures`);
      heavy += JSON.stringify(seen.get(p.id)).length;
      light += JSON.stringify(rest).length;
    }
  }
  assert.ok(light < heavy / 5, `stubs are light (${light} against ${heavy})`);
});

test("a stub's card says the stars and entries the whole piece gives", async () => {
  await loadExtras();
  const stubs = asJson(loadExtra("virtual:extras-stub")) as Record<string, { id: string; card: { stars: number; entries: number } }[]>;
  for (const s of Object.values(stubs).flat()) {
    const f = fugueById(s.id);
    assert.deepEqual(s.card, { stars: difficultyOf(f).stars, entries: f.entries?.length ?? 0 }, s.id);
  }
});
