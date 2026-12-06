/**
 * D1114-D1116, D1118, D1154: THE ORGELBÜCHLEIN'S ADVENT, CHRISTMAS, NEW YEAR AND CANDLEMAS PRELUDES (BWV 599-617), a MORE BACH section in Bach's order: four voices each (five in 599 and 615) from Mutopia's LilyPond;
 * the player on the inner lines and the pedal, never the plain hymn; the hymn's repeated Stollen played out; 609's pedal at the print's octave; each prelude
 * linked to its hymn in CHORALES and back; PIPE ORGAN, its default registration.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { register } from "node:module";
import { fugueById, loadExtras, MORE_BACH } from "../src/touch/fugue.ts";
import { liteExtra, liteTabOf, MORE_SECTIONS } from "../src/bench/lite.ts";
import { PIECE_SOUND } from "../src/touch/piece-sound.ts";
import { pieceWord } from "../src/bench/piece-word.ts";
import { hymnLink, PRELUDE_HYMN } from "../src/bench/hymn-links.ts";

register("./tsx-hooks.mjs", import.meta.url);
await loadExtras();

const CHRISTMAS = ["603", "604", "605", "606", "607", "608", "609", "610", "611", "612"].map((n) => `bwv${n}`);
const OTHERS = ["599", "600", "601", "602", "613", "614", "615", "616", "617"].map((n) => `bwv${n}`);
const IDS = ["599", "600", "601", "602", ...CHRISTMAS.map((c) => c.slice(3)), "613", "614", "615", "616", "617"].map((n) => `bwv${n}`);
const HANDOFF = JSON.parse(readFileSync(new URL("../docs/research/handoff/orgelbuechlein-pieces.json", import.meta.url), "utf8")) as { bwv: string; title: string; voices: { hymn: boolean; offer_to_player: boolean }[]; chorales: string[] }[];

test("D1114, D1116, D1154: Advent, Christmas, New Year and Candlemas (19 preludes), in Bach's order, one section of the MORE tab, real titles", () => {
  assert.deepEqual(MORE_BACH.filter((f) => f.collection === "orgel" && Number(f.id.slice(3, 6)) <= 617).map((f) => f.id), IDS) // D1845: 618-644 follow (test/d1845);
  const sec = MORE_SECTIONS.find((s) => s.id === "orgel")!;
  assert.equal(sec.title, "ORGELBÜCHLEIN");
  assert.deepEqual(sec.ids.slice(0, IDS.length), IDS);
  for (const id of IDS) {
    const f = fugueById(id);
    const h = HANDOFF.find((p) => `bwv${p.bwv}` === id)!;
    assert.equal(f.title, h.title);
    assert.equal(liteTabOf(id), "MORE");
    assert.equal(pieceWord(f), "CHORAL");
    assert.equal(f.voices.length, id === "bwv599" || id === "bwv615" ? 5 : 4, id);
    assert.equal(PIECE_SOUND[id], "chamberOrgan", id);
  }
});

test("D1154: the cards numbered by their place in the book (1-4 Advent, 5-14 Christmas, 15-17 New Year, 18-19 Candlemas)", () => {
  assert.deepEqual(IDS.map((id) => fugueById(id).number), IDS.map((_, i) => i + 1));
});

test("D1154: 614's nine drawn ornaments read (Gréco writes them as musicglyph markup); 600, 615, 616, 617 carry the print's signs", () => {
  const signs = (id: string) => (fugueById(id).ornaments ?? []).map((o) => o[2]).filter(Boolean);
  assert.equal(signs("bwv614").length, 10);
  assert.deepEqual(["bwv600", "bwv615", "bwv616", "bwv617"].map((id) => signs(id).length), [1, 16, 2, 3]);
});

test("D1115: the player gets the inner lines and the pedal (as the research offers them), never the plain hymn", () => {
  for (const id of IDS) {
    const f = fugueById(id);
    const h = HANDOFF.find((p) => `bwv${p.bwv}` === id)!;
    assert.deepEqual(f.playable, h.voices.flatMap((v, i) => (v.offer_to_player ? [i] : [])), id);
    // D1115: but in the four ornamented preludes (614, 622, 639, 641) the hymn is a florid solo and offered.
    if (id !== "bwv614") for (const v of f.playable!) assert.equal(h.voices[v].hymn, false, `${id}: voice ${v} is the hymn`);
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
    // D1154: 600's chorale has other words to the same tune, 601's and 616's other spellings of the title (the research's matches by the tune).
    const sameTitle = !["bwv600", "bwv601", "bwv616"].includes(id);
    assert.deepEqual(hymnLink(id, liteExtra), { to: h.chorales[0], kind: "hymn" }, id);
    assert.equal(PRELUDE_HYMN[id], h.chorales[0]);
    for (const c of h.chorales) {
      assert.deepEqual(hymnLink(c, liteExtra), { to: id, kind: "prelude" }, c);
      assert.equal(liteTabOf(c), "CHORALES");
      if (sameTitle) assert.equal(fugueById(c).title.toLowerCase(), h.title.toLowerCase(), c);
    }
  }
});

test("D1136: each Christmas prelude on PIPE ORGAN in its own line-up, one colour per line: the hymn of 604 and 605 on the Trompete, 610's on the Principal, over the flutes", async () => {
  const { presetById, PATCHES } = await import("../src/touch/sound.ts");
  const pr = presetById("chamberOrgan");
  const ids = (id: string) => pr.pieces![id]![4]!.map(([p]) => p);
  for (const id of CHRISTMAS) assert.equal(pr.pieces?.[id]?.[4]?.length, 4, id);
  assert.deepEqual(ids("bwv604"), ["orgTrompete", "orgFlute", "orgFlute", "orgPedalSoft"]);
  assert.deepEqual(ids("bwv605"), ["orgTrompete", "orgFlute", "orgFlute", "orgPedalSoft"]);
  assert.deepEqual(ids("bwv610"), ["orgPrincipal", "orgFlute", "orgFlute", "orgPedalSoft"]);
  for (const id of ["bwv603", "bwv609", "bwv612"]) assert.deepEqual(ids(id), ["orgPrincipal", "orgPrincipal", "orgPrincipal", "orgPedal"], id);
  for (const id of ["bwv606", "bwv607", "bwv611"]) assert.deepEqual(ids(id), ["orgFlute", "orgFlute", "orgFlute", "orgPedalSoft"], id);
  // 608's pedal (the hymn's canon at tenor pitch) without its 16′.
  assert.equal(ids("bwv608")[2], "orgPedal8");
  for (const id of CHRISTMAS) for (const p of ids(id)) assert.ok(PATCHES[p], `${id}: ${p}`);
});

test("D1154: Advent, New Year and Candlemas on PIPE ORGAN, one colour per line: 600 as Bach marked it, the principals and the flutes as for Christmas", async () => {
  const { presetById, PATCHES } = await import("../src/touch/sound.ts");
  const pr = presetById("chamberOrgan");
  const ids = (id: string, n: number) => pr.pieces![id]![n]!.map(([p]) => p);
  // 600: "Man. Princip. 8 fs.", "Ped. Tromp. 8 fs.": the tenor (the hymn's canon, in the pedal) on the Trompete, the other lines on the Principal.
  assert.deepEqual(ids("bwv600", 4), ["orgPrincipal", "orgPrincipal", "orgTrompete", "orgPrincipal"]);
  for (const id of ["bwv601", "bwv602", "bwv613"]) assert.deepEqual(ids(id, 4), ["orgPrincipal", "orgPrincipal", "orgPrincipal", "orgPedal"], id);
  for (const id of ["bwv616", "bwv617"]) assert.deepEqual(ids(id, 4), ["orgFlute", "orgFlute", "orgFlute", "orgPedalSoft"], id);
  assert.deepEqual(ids("bwv614", 4), ["orgPrincipal", "orgFlute", "orgFlute", "orgPedalSoft"]);
  // The two five-voice preludes: the flutes (599), the principals (615), the pedal under them.
  assert.deepEqual(ids("bwv599", 5), ["orgFlute", "orgFlute", "orgFlute", "orgFlute", "orgPedalSoft"]);
  assert.deepEqual(ids("bwv615", 5), ["orgPrincipal", "orgPrincipal", "orgPrincipal", "orgPrincipal", "orgPedal"]);
  for (const id of OTHERS) for (const p of ids(id, id === "bwv599" || id === "bwv615" ? 5 : 4)) assert.ok(PATCHES[p], `${id}: ${p}`);
});

test("D1136: the player's starting piston sounds the player's line's colour (I the flutes, II the principals); elsewhere as before", async () => {
  const { PATCHES } = await import("../src/touch/sound.ts");
  const { startPiston } = await import("../src/touch/RegistrationStops.tsx");
  const { defaultPistons, HOME_PISTON } = await import("../src/touch/registration.ts");
  const pistons = defaultPistons("chamberOrgan");
  assert.equal(startPiston("bwv604", "chamberOrgan", 2, pistons, PATCHES.orgFlute), 0);
  assert.equal(startPiston("bwv603", "chamberOrgan", 1, pistons, PATCHES.orgPrincipal), 1);
  assert.equal(startPiston("bwv606", "chamberOrgan", 3, pistons, PATCHES.orgPedalSoft), 0);
  assert.equal(startPiston("bwv1079-ric6", "chamberOrgan", 0, pistons, PATCHES.orgPrincipal), HOME_PISTON);
});
