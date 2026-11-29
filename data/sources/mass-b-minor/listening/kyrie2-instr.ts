import { build } from "/home/user/The-Well-Tempered-Game/tools/touch/more-bach.ts";
import { writeFileSync } from "node:fs";
const S = process.argv[2];
const rel = "../../../../.." + S + "/clean"; // from data/sources/ to the scratch copy without hidden notes
const spec: any = {
  id: "bwv232-03i", collection: "motet", number: 3, title: "Mass in B minor, BWV 232: 3. Kyrie eleison II", short: "KYRIE II",
  bwv: "232/3", key: "f#", dir: rel, xmlDir: ".", mutopia: 0, xml: "p1.xml",
  xmlParts: [5, 6, 7, 8, 12, 15, 16, 17], xmlVoices: ["5:1:1", "6:1:1", "7:1:1", "8:1:1", "15:1:1", "16:1:1", "17:1:1", "12:1:1"],
  xmlRanges: [[212, 270]], xmlByIndex: true, keepOrnaments: true,
  voiceNames: ["Flauto I", "Flauto II", "Oboe d amore I", "Oboe d amore II", "Violino I", "Violino II", "Viola", "Fagotti"], entries: false, defaultVoice: 3,
  credit: "MASS IN B MINOR: KUWITT (MUSESCORE, 2017) · CC0",
};
let r;
try { r = build(spec); } catch (e) { console.error("with entries failed:", (e as Error).message); spec.entries = false; r = build(spec); }
const f = r.f as any;
writeFileSync(`${S}/out/kyrie2-instr.json`, JSON.stringify(f));
console.log(f.id, f.meter, f.bars.length, "bars", f.voices.map((v: any[]) => v.length).join("/"), "entries", f.entries.length, "keys", f.keys.length, "orn", (f.ornaments ?? []).length);
