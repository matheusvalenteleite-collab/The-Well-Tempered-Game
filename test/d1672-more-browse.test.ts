/**
 * D1672-D1673: the MORE BACH drill-down's grouping (src/bench/more-browse.ts). Every MORE section has an explicit
 * placement (a new import that has none falls to OTHER and fails here), the Orgelbüchlein is one work, the Mass has
 * four parts, and the counts the owner was shown are the counts.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { fugueById, loadExtras } from "../src/touch/fugue.ts";
import { browseMore, findWorks, locate, type PieceInfo } from "../src/bench/more-browse.ts";

await loadExtras();
const info = (id: string): PieceInfo => {
  const f = fugueById(id);
  return { title: f.title, short: f.short, key: f.key, voices: f.playable?.length ?? f.voices.length, bwv: f.bwv };
};
const fams = browseMore(info);
const fam = (id: string) => fams.find((f) => f.id === id)!;
const works = (id: string) => fam(id).shelves.flatMap((s) => s.works);

test("D1672: nothing lands in OTHER (every MORE section has a place)", () => {
  assert.equal(fam("other").nWorks, 0);
});

test("D1672: counts per family and in all", () => {
  const n = (id: string) => fam(id).nWorks;
  assert.deepEqual(["keyboard", "organ", "concertos", "vocal", "learned", "trio", "strings"].map(n), [59, 45, 17, 3, 13, 12, 17]);
  assert.equal(fams.reduce((a, f) => a + f.nWorks, 0), 166);
  assert.equal(fams.reduce((a, f) => a + f.nPieces, 0), 517) // D2168: six pieces set aside (four organ pieces, two little preludes; the organ chorales count as one work). D2162: 831's Gavottes, Passepieds and Bourrées one piece each. D2144: 825's Menuets one piece. D2132: 814's Menuet and Trio one piece. D2126: 812's Menuets one piece. D2123: 811's Gavottes one piece. D2120: 810's Passepieds one piece. D2117: 806's Bourrées one piece. D2114: 807's Bourrées one piece. D2112: 809's Menuets one piece. D2100: 808 Gavottes one piece. D2003, D1856: + 8 PDMX organ pieces, BWV 734, 735, 751; D1855-D1854: + 693, 721, 727. D1944: BWV 997 (5 movements). D1943: BWV 994. D1878: BWV 1017. D1853: + BWV 720, 723, 724. D1845: and BWV 618-644;
});

test("D1673: the Orgelbüchlein is one work; the Mass is one work in four parts", () => {
  const orgel = works("organ").filter((w) => /orgelb/i.test(w.title));
  assert.equal(orgel.length, 1);
  assert.ok(orgel[0].movements.length > 15);
  const mass = works("vocal").find((w) => /mass/i.test(w.title))!;
  assert.deepEqual([...new Set(mass.movements.map((m) => m.group))], ["KYRIE", "GLORIA", "CREDO", "SANCTUS · AGNUS DEI"]);
});

test("D1673: every piece is placed once, locate finds it, and FIND matches by key and BWV", () => {
  const ids = fams.flatMap((f) => f.shelves.flatMap((s) => s.works.flatMap((w) => w.movements.map((m) => m.id))));
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ids.slice(0, 20)) assert.ok(locate(fams, id));
  assert.ok(findWorks(fams, "232").length > 0);
});

test("D2108: the shelves say what is on them (no violin, cello, lute or flute work among the French Suites)", () => {
  const shelf = (f: string, t: string) => fam(f).shelves.find((s) => s.title === t)!.works.map((w) => w.bwv);
  assert.deepEqual(shelf("keyboard", "ENGLISH SUITES"), ["806", "807", "808", "809", "810", "811"]);
  assert.deepEqual(shelf("keyboard", "FRENCH SUITES"), ["812", "813", "814", "815", "816", "817"]);
  assert.deepEqual(shelf("keyboard", "PARTITAS"), ["825", "826", "827", "828", "829", "830"]);
  assert.deepEqual(shelf("strings", "VIOLIN ALONE"), ["1001", "1002", "1003", "1004", "1005", "1006"]);
  assert.deepEqual(shelf("strings", "CELLO ALONE"), ["1007", "1008", "1009", "1010", "1011", "1012"]);
  assert.ok(works("trio").some((w) => w.bwv === "1030"));
  assert.ok(works("concertos").some((w) => w.bwv === "1047"));
});

test("D2108: a movement's name leaves out its work's name and number, and a work's title its BWV letter", () => {
  const w = (f: string, bwv: string) => works(f).find((x) => x.bwv === bwv)!;
  assert.deepEqual(w("strings", "1001").movements.map((m) => m.name), ["ADAGIO", "FUGA", "SICILIANA", "PRESTO"]);
  assert.equal(w("strings", "1006a").title, "Suite in E major for keyboard");
  for (const f of fams) for (const x of f.shelves.flatMap((s) => s.works)) if (x.movements.length > 1) for (const m of x.movements) assert.ok(!/\b\d{3,4}\b/.test(m.name) || f.id === "organ", `${x.title}: ${m.name}`);
});
