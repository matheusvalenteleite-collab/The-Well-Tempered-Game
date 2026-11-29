import { build } from "/home/user/The-Well-Tempered-Game/tools/touch/more-bach.ts";
import { writeFileSync } from "node:fs";
const S = process.argv[2];
const rel = "../../../../.." + S + "/clean"; // from data/sources/ to the scratch copy without hidden notes
const spec: any = {
  id: "bwv232-03", collection: "motet", number: 3, title: "Mass in B minor, BWV 232: 3. Kyrie eleison II", short: "KYRIE II",
  bwv: "232/3", key: "f#", dir: rel, xmlDir: ".", mutopia: 0, xml: "p1.xml",
  xmlParts: [23, 26, 29, 31, 38], xmlVoices: ["23:1:1", "26:1:1", "29:1:1", "31:1:1", "38:1:1"],
  xmlRanges: [[212, 270]], xmlByIndex: true, keepOrnaments: true,
  voiceNames: ["Soprano", "Alto", "Tenore", "Basso", "Continuo"], entries: true, defaultVoice: 1,
  credit: "MASS IN B MINOR: KUWITT (MUSESCORE, 2017) · CC0",
};
let r;
try { r = build(spec); } catch (e) { console.error("with entries failed:", (e as Error).message); spec.entries = false; r = build(spec); }
const f = r.f as any;
writeFileSync(`${S}/out/kyrie2-piece.json`, JSON.stringify(f));
console.log(f.id, f.meter, f.bars.length, "bars", f.voices.map((v: any[]) => v.length).join("/"), "entries", f.entries.length, "keys", f.keys.length, "orn", (f.ornaments ?? []).length);
