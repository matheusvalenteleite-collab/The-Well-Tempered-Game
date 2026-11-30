/**
 * D1114-D1116, D1118: THE ORGELBÜCHLEIN'S CHRISTMAS PRELUDES (BWV 603-612), a MORE BACH section in Bach's order: four voices each from Mutopia's LilyPond;
 * the player on the inner lines and the pedal, never the plain hymn; the hymn's repeated Stollen played out; 609's pedal at the print's octave; each prelude
 * linked to its hymn in CHORALES and back; PIPE ORGAN, its default registration.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fugueById, loadExtras, MORE_BACH } from "../src/touch/fugue.ts";
import { liteExtra, liteTabOf, MORE_SECTIONS } from "../src/bench/lite.ts";
import { PIECE_SOUND } from "../src/touch/piece-sound.ts";
import { pieceWord } from "../src/bench/piece-word.ts";
import { hymnLink, PRELUDE_HYMN } from "../src/bench/hymn-links.ts";

await loadExtras();

const IDS = ["603", "604", "605", "606", "607", "608", "609", "610", "611", "612"].map((n) => `bwv${n}`);
const HANDOFF = JSON.parse(readFileSync(new URL("../docs/research/handoff/orgelbuechlein-pieces.json", import.meta.url), "utf8")) as { bwv: string; title: string; voices: { hymn: boolean; offer_to_player: boolean }[]; chorales: string[] }[];

test("D1114, D1116: the ten Christmas preludes, in Bach's order, one section of the MORE tab, real titles", () => {
  assert.deepEqual(MORE_BACH.filter((f) => f.collection === "orgel").map((f) => f.id), IDS);
  const sec = MORE_SECTIONS.find((s) => s.id === "orgel")!;
  assert.equal(sec.title, "ORGELBÜCHLEIN: CHRISTMAS");
  assert.deepEqual(sec.ids, IDS);
  for (const id of IDS) {
    const f = fugueById(id);
    const h = HANDOFF.find((p) => `bwv${p.bwv}` === id)!;
    assert.equal(f.title, h.title);
    assert.equal(liteTabOf(id), "MORE");
    assert.equal(pieceWord(f), "CHORAL");
    assert.equal(f.voices.length, 4);
    assert.equal(PIECE_SOUND[id], "chamberOrgan", id);
  }
});

test("D1115: the player gets the inner lines and the pedal (as the research offers them), never the plain hymn", () => {
  for (const id of IDS) {
    const f = fugueById(id);
    const h = HANDOFF.find((p) => `bwv${p.bwv}` === id)!;
    assert.deepEqual(f.playable, h.voices.flatMap((v, i) => (v.offer_to_player ? [i] : [])), id);
    for (const v of f.playable!) assert.equal(h.voices[v].hymn, false, `${id}: voice ${v} is the hymn`);
    assert.ok(f.playable!.includes(f.defaultVoice!), id);
  }
});

test("D1114: the hymn's repeated first part played out (605, 610, 612); 609's pedal at the print's octave", () => {
  assert.deepEqual(["bwv605", "bwv610", "bwv612"].map((id) => fugueById(id).bars.length), [24, 19, 34]);
  const ped = fugueById("bwv609").voices[3].map((n) => n[2]);
  assert.ok(Math.min(...ped) >= 36 && Math.max(...ped) <= 62, `609's pedal ${Math.min(...ped)}-${Math.max(...ped)}`);
});

test("D1115: each prelude links to its plain hymn in CHORALES, and every chorale on its tune links back", () => {
  for (const id of IDS) {
    const h = HANDOFF.find((p) => `bwv${p.bwv}` === id)!;
    if (!h.chorales.length) {
      assert.equal(hymnLink(id, liteExtra), null, id);
      continue;
    }
    assert.deepEqual(hymnLink(id, liteExtra), { to: h.chorales[0], kind: "hymn" }, id);
    assert.equal(PRELUDE_HYMN[id], h.chorales[0]);
    for (const c of h.chorales) {
      assert.deepEqual(hymnLink(c, liteExtra), { to: id, kind: "prelude" }, c);
      assert.equal(liteTabOf(c), "CHORALES");
      assert.equal(fugueById(c).title.toLowerCase(), h.title.toLowerCase(), c);
    }
  }
});
