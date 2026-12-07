/**
 * D1096: THE FIRST BIG CHORUS: the Mass in B minor, BWV 232, 1. Kyrie eleison I (kuwitt's CC0 Part 1 file, data/sources/mass-b-minor/pdmx/
 * 4266076.mxl, measures 1-126 by index): thirteen independent lines, the one doubling, the copies left out, the tempo map (Adagio, then
 * Largo); and the design for ten lines or more: colours by family, the legend by family, the seats by family, the phone's order of giving
 * notes up (accompanying instruments before anything sung, never the continuo or the player's line); and that a piece of nine lines or fewer
 * is as it was (colours, legend, no families, no priority).
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { installFakeAudio } from "./fake-audio.ts";
import { Chip, VOICE_CAP, voicing } from "../src/touch/chip.ts";
import { fugueById, loadExtras, MORE_BACH } from "../src/touch/fugue.ts";
import { BIG_CHORUS, bigLegend, familiesOf, familyInks, familyOfName, FAMILY_HUES, givesWay, legendGroups, SPARE_DOUBLING, SPARE_INSTRUMENT, SUNG_INKS, type Family } from "../src/touch/families.ts";
import { inkOf, showFamilies } from "../src/touch/voice-inks.ts";
import { lyricsOf } from "../src/touch/lyrics.ts";
import { MORE_TEMPO, tempoOf } from "../src/touch/tempi.ts";
import { PIECE_SOUND } from "../src/touch/piece-sound.ts";
import { TEMPO_MAPS, buildTempoMap, validateTempoMaps } from "../src/touch/tempo-map.ts";
import { setPreset } from "../src/touch/sound.ts";
import { startTick } from "../src/touch/voice-mode.ts";
import { protoById } from "../src/bench/protos.ts";
import { ProtoGame } from "../src/bench/proto-game.ts";
import { readMusicXml } from "../tools/touch/musicxml.ts";
import { SPECS } from "../tools/touch/more-bach.ts";
import { FAMILY_PLACES, FAMILY_SEATS, familyPatches } from "../tools/touch/octaves/family-seats.ts";

await loadExtras();
const DIR = new URL("../data/sources/mass-b-minor/pdmx/", import.meta.url).pathname;
const ID = "bwv232-01";
/** D1100: the Mass's other big choruses, in the data's order (test/d1097-mass-choruses.test.ts). */
const MASS_CHORUSES = ["bwv232-04", "bwv232-05", "bwv232-09", "bwv232-12", "bwv232-14", "bwv232-17", "bwv232-18", "bwv232-21", "bwv232-22", "bwv232-22b", "bwv232-23"];
const f = () => fugueById(ID);
const spec = () => SPECS.find((s) => s.id === ID)!;
const NAMES = ["Flauto II", "Oboe d'amore I", "Oboe d'amore II", "Fagotto I", "Violino I", "Violino II", "Viola", "Soprano I", "Soprano II", "Alto", "Tenore", "Basso", "Continuo"];
const FAMILIES: Family[] = ["wood", "wood", "wood", "wood", "strings", "strings", "strings", "voice", "voice", "voice", "voice", "voice", "continuo"];
/** The file's parts of the lines, in order; the notes (tied runs) each has in measures 1-126 of the file. */
const PARTS = [6, 7, 8, 12, 15, 16, 17, 24, 25, 26, 29, 31, 38];
const COUNTS = [622, 733, 744, 625, 592, 612, 552, 455, 401, 515, 569, 436, 721];

const score = readMusicXml(`${DIR}4266076.mxl`, undefined, { hidden: "rest", partTranspose: true });
const FROM = score.measures[0].on;
const TO = score.measures[126]?.on ?? score.length;
const cut = (part: number) => score.parts[part].notes.filter((n) => n[0] >= FROM && n[0] < TO);

test("D1096: Kyrie I: 4/4, 126 bars, the key b; thirteen lines in the file's score order, the continuo last; the Mass's section", () => {
  assert.equal(f().collection, "mass");
  assert.equal(f().number, 1);
  assert.equal(f().short, "KYRIE I");
  assert.equal(f().meter, "4/4");
  assert.equal(f().key, "b");
  assert.equal(f().bars.length, 126);
  assert.equal(f().bars[0].n, 1);
  assert.equal(f().bars.at(-1)!.n, 126);
  assert.deepEqual(f().voiceNames, NAMES);
  assert.equal(f().voices.length, 13);
  assert.deepEqual(spec().xmlRanges, [[1, 126]]);
  assert.equal(spec().xmlByIndex, true);
  assert.deepEqual(spec().xmlParts, PARTS);
  // The range is the movement's whole: measure 1 is bar 1 and the next measure begins Kyrie eleison I's neighbour (number 1 again), the 126th is bar 126.
  assert.equal(score.measures[0].n, "1");
  assert.equal(score.measures[125].n, "126");
  assert.equal(score.measures[126].n, "1");
  // Every note the file has in these bars on the thirteen parts (each one layer, staff 1 voice 1) is read: nothing dropped.
  for (const [v, part] of PARTS.entries()) {
    const layers = new Set(cut(part).map((n) => `${n[3]}:${n[4]}`));
    assert.deepEqual([...layers], ["1:1"], `${NAMES[v]}: one layer`);
    assert.equal(cut(part).length, COUNTS[v], `${NAMES[v]}: the file's`);
    assert.equal(f().voices[v].length, COUNTS[v], `${NAMES[v]}: notes`);
  }
  // D1192: Kyrie I on SWITCHED-ON (its family timbres), the owner's O1.
  assert.equal(PIECE_SOUND[ID], "analog");
});

test("D1096: Kyrie I: the Adagio's four bars and the Largo's tempo map (editorial: quarter 40, then 66), the reference the Largo", () => {
  assert.equal(score.measures[0].words?.[0].startsWith("Adagio"), true);
  assert.equal(score.measures[4].words?.[0].startsWith("Largo ed uno poco piano"), true);
  assert.equal(MORE_TEMPO[ID].unit, "♩");
  assert.equal(MORE_TEMPO[ID].median, 66);
  assert.equal(MORE_TEMPO[ID].normal, 66);
  assert.equal(MORE_TEMPO[ID].slow, 40);
  assert.ok(tempoOf(ID) > 0);
  const m = TEMPO_MAPS[ID];
  assert.deepEqual(validateTempoMaps({ [ID]: m }, () => f()), []);
  assert.deepEqual(m.entries.map((e) => [e.bar, e.factor, e.source]), [[1, 0.606, "edition"], [5, 1, "edition"]]);
  const tm = buildTempoMap(f(), m);
  // Quarter 66 × 0.606 = 40 in the first four bars, 66 from the fifth.
  assert.ok(Math.abs(66 * tm.factorAt(0) - 40) < 0.1);
  assert.equal(tm.factorAt(f().bars[3].on), 0.606);
  assert.equal(tm.factorAt(f().bars[4].on), 1);
  assert.equal(tm.factorAt(f().length - 1), 1);
  // The words are an edition's (kuwitt's file), not Bach's own print: none is shown in play.
  assert.ok(m.entries.every((e) => e.source !== "print"));
});

test("D1096: Kyrie I: Flauto I is the one doubling (95.5% Oboe d'amore I's notes); Fagotto II and the continuo's copy are exact copies, left out; no other kept line is 90% another's", () => {
  const sp = spec();
  assert.deepEqual(sp.doublings, [{ part: 5, of: 1 }]);
  assert.equal(sp.doublingDb, 6);
  const b = f().bandVoices!;
  assert.equal(b.length, 1);
  assert.equal(b[0].of, 1);
  assert.equal(b[0].notes.length, 620);
  assert.ok(Math.abs(b[0].as!.gain - 0.501) < 0.002);
  assert.equal(b[0].as!.seat, 13, "the seat after the thirteen lines' own");
  const own = new Set(f().voices[1].map((n) => `${n[0]}:${n[2]}`));
  const share = b[0].notes.filter((n) => own.has(`${n[0]}:${n[2]}`)).length / b[0].notes.length;
  assert.ok(share >= 0.95, `${share}`);
  // Copies: part 13 is part 12 note for note; part 39 is part 38.
  const key = (part: number) => cut(part).map((n) => [n[0], n[1], n[2]]);
  assert.deepEqual(key(13), key(12), "bassoon II = bassoon I");
  assert.deepEqual(key(39), key(38), "continuo, its two copies");
  assert.equal(key(12).length, 625);
  // Every other pair of kept lines (and of the one doubling's part against the kept ones) stays under the 90% line.
  const parts = [...PARTS, 5];
  for (const a of parts)
    for (const c of PARTS) {
      if (a === c || (a === 5 && c === 7)) continue;
      const other = new Set(cut(c).map((n) => `${n[0]}:${n[2]}`));
      const sh = cut(a).filter((n) => other.has(`${n[0]}:${n[2]}`)).length / cut(a).length;
      assert.ok(sh < 0.9, `part ${a} in part ${c}: ${(sh * 100).toFixed(1)}%`);
    }
  // And the ones the rule keeps just under it, as the data says.
  const sh = (a: number, c: number) => {
    const other = new Set(cut(c).map((n) => `${n[0]}:${n[2]}`));
    return cut(a).filter((n) => other.has(`${n[0]}:${n[2]}`)).length / cut(a).length;
  };
  assert.ok(sh(6, 8) > 0.88 && sh(12, 38) > 0.87, "Flauto II in Oboe d'amore II, Fagotto I in the continuo: just under 90%");
});

test("D1096: Kyrie I: the five sung voices and every instrument line are the player's, the alto first; 45 entries of the long fugue's subject; words in the five voices only", () => {
  assert.deepEqual(f().playable, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  assert.equal(f().defaultVoice, 9);
  assert.equal(f().voiceNames[9], "Alto");
  assert.equal(f().entries.length, 45);
  // The first entry of the fugue is Oboe d'amore I's at bar 5; the answer Oboe d'amore II's at bar 7; the tenor's at bar 30, the alto's (answer) at 32.
  const es = f().entries.map((e) => [e.bar, e.voice, e.form] as const);
  for (const e of [[5, 1, "subject"], [7, 2, "answer"], [30, 10, "subject"], [32, 9, "answer"], [37, 7, "subject"], [39, 8, "answer"], [45, 11, "subject"]] as const) assert.ok(es.some((x) => x[0] === e[0] && x[1] === e[1] && x[2] === e[2]), `entry ${e}`);
  assert.equal(spec().theme?.subject[2], 26);
  for (let v = 7; v < 12; v++) assert.ok((lyricsOf(f(), v)?.length ?? 0) > 150, `voice ${v} has words`);
  for (const v of [0, 1, 2, 3, 4, 5, 6, 12]) assert.equal(lyricsOf(f(), v), null, `voice ${v}`);
});

// ---- families and colours ---------------------------------------------------------------------------------------------------

test("D1096: the families are read from the lines' names and stored for ten lines or more only: Kyrie I has them, every other piece's data has none", () => {
  assert.equal(familyOfName("Soprano I"), "voice");
  assert.equal(familyOfName("Soprano II"), "voice");
  assert.equal(familyOfName("Alto"), "voice");
  assert.equal(familyOfName("Tenore"), "voice");
  assert.equal(familyOfName("Basso solo"), "voice");
  assert.equal(familyOfName("Flauto traverso I"), "wood");
  assert.equal(familyOfName("Oboe d'amore II"), "wood");
  assert.equal(familyOfName("Fagotto I"), "wood");
  assert.equal(familyOfName("Tromba III"), "brass");
  assert.equal(familyOfName("Corno da caccia"), "brass");
  assert.equal(familyOfName("Timpani"), "brass");
  assert.equal(familyOfName("Violino I"), "strings");
  assert.equal(familyOfName("Viola"), "strings");
  assert.equal(familyOfName("Violoncello"), "strings");
  assert.equal(familyOfName("Continuo"), "continuo");
  assert.equal(familyOfName("Upper"), null);
  assert.throws(() => familiesOf(["Soprano", "Upper"]));
  assert.deepEqual(f().families, FAMILIES);
  assert.deepEqual(spec().voiceNames.map((n) => familyOfName(n)), FAMILIES);
  // No other piece in MORE BACH (the Mass's nine-line Gratias and Dona included) has families; none has ten lines or more.
  const withFamilies = MORE_BACH.filter((p) => p.families).map((p) => p.id);
  // D1100: and the ten-to-twenty-line choruses that followed it (the Mass's: Gloria, Et in terra pax, Qui tollis, Cum Sancto, Patrem, Crucifixus, Et resurrexit, Et expecto, Sanctus, Pleni sunt coeli, Osanna).
  assert.deepEqual(withFamilies, [ID, ...MASS_CHORUSES]);
  // The only other pieces of ten lines or more are the harpsichord concertos for three and four harpsichords (concertos.ts: their own data, untouched, no families).
  assert.deepEqual(MORE_BACH.filter((p) => p.voices.length >= BIG_CHORUS && p.id !== ID && !MASS_CHORUSES.includes(p.id)).map((p) => p.id.replace(/-\d$/, "")).filter((v, i, a) => a.indexOf(v) === i), ["bwv1060", "bwv1061", "bwv1062", "bwv1063", "bwv1064", "bwv1065"]);
  assert.equal(fugueById("bwv232-07").families, undefined);
  assert.equal(fugueById("bwv232-27").families, undefined);
  assert.equal(BIG_CHORUS, 10);
});

/** The colours of a piece of nine lines or fewer, as they were before D1096 (voice-inks.ts then). */
const LEGACY: Record<number, string[]> = {
  2: ["#5cb2ff", "#5fe08a"],
  3: ["#5cb2ff", "#ff8c4a", "#5fe08a"],
  4: ["#5cb2ff", "#ff8c4a", "#c78bff", "#5fe08a"],
  5: ["#5cb2ff", "#7fe3e0", "#ff8c4a", "#c78bff", "#5fe08a"],
  9: ["#5cb2ff", "#ff8c4a", "#c78bff", "#5fe08a", "#ff6f91", "#7fe3e0", "#b8e04a", "#d9a066", "#ecead9"],
};
// D1222 (deliberate change): six to eight lines take the nine-line table's colours, the lowest ivory.
const legacyInk = (v: number, count: number) =>
  count >= 6 && count <= 8 ? (v === count - 1 ? "#ecead9" : LEGACY[9][v] ?? "#ecead9") : (LEGACY[count >= 9 ? 9 : count] ?? LEGACY[4])[v] ?? "#ecead9";

test("D1096: the colours of a piece of nine lines or fewer are unchanged (every count from one to nine, every voice); ten, eleven and twelve with no family piece the same", () => {
  for (let n = 1; n <= 12; n++) for (let v = 0; v < n + 2; v++) assert.equal(inkOf(v, n), legacyInk(v, n), `${n} voices, voice ${v}`);
});

test("D1096: Kyrie I's colours by family: the sung voices keep their bright colours, the woodwinds one hue (khaki), the strings another (teal), the continuo the ivory; the shades light to dark in score order", () => {
  showFamilies(f().families);
  const inks = Array.from({ length: 13 }, (_, v) => inkOf(v, 13));
  assert.deepEqual(inks, familyInks(FAMILIES));
  // The sung voices: the nine-voice table's first five.
  assert.deepEqual(inks.slice(7, 12), [0, 1, 2, 3, 4].map((v) => inkOf(v, 9)));
  assert.deepEqual(inks.slice(7, 12), SUNG_INKS.slice(0, 5));
  assert.equal(inks[12], "#ecead9");
  assert.equal(inks[12], inkOf(8, 9), "the continuo's ivory is the nine-voice table's");
  // Each instrument family one hue (HSL), its shades darker down the score; the families' hues apart from each other and from the sung colours.
  const hsl = (hex: string) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
    const mx = Math.max(r, g, b);
    const mn = Math.min(r, g, b);
    const l = (mx + mn) / 2;
    const d = mx - mn;
    const h = d === 0 ? 0 : mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return { h: h * 60, s: d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1)), l };
  };
  const wood = inks.slice(0, 4).map(hsl);
  const strings = inks.slice(4, 7).map(hsl);
  // D1222 (deliberate change): a family's lines keep its hue within 30° (no longer one hue in lightness steps: too alike), muted, each its own.
  for (const [fam, hue] of [[wood, FAMILY_HUES.wood.hue], [strings, FAMILY_HUES.strings.hue]] as const) {
    for (const c of fam) assert.ok(Math.abs(((c.h - hue + 540) % 360) - 180) <= 31, `the family's hue: ${fam.map((x) => x.h.toFixed(0))}`);
    assert.ok(fam.every((c) => c.s < 0.65), "muted");
  }
  assert.ok(Math.abs(wood[0].h - strings[0].h) > 90, "two hues");
  const sung = inks.slice(7, 12).map(hsl);
  const mutedMax = Math.max(...wood.map((c) => c.s), ...strings.map((c) => c.s));
  for (const s of sung) assert.ok(s.s > mutedMax + 0.05, `the sung colours are the bright ones (${s.s.toFixed(2)} against ${mutedMax.toFixed(2)})`);
  assert.equal(new Set(inks.slice(0, 12)).size, 12, "twelve lines, twelve colours");
  // All the instrument families at once (a chorus with trumpets and timpani): brass a third hue, apart from the other two.
  const all = familyInks(["voice", "wood", "strings", "brass", "brass", "continuo"]);
  const brass = [all[3], all[4]].map(hsl);
  assert.ok(Math.abs(brass[0].h - brass[1].h) < 6 && brass[1].l < brass[0].l);
  for (const h of [wood[0].h, strings[0].h]) assert.ok(Math.abs(((brass[0].h - h + 540) % 360) - 180) < 150 || Math.abs(brass[0].h - h) > 60, "brass apart");
  showFamilies(undefined);
});

test("D1096: the family colours belong to the piece shown: the harpsichord concertos of ten lines or more keep their own colours, before and after Kyrie I is shown", () => {
  const concertos = MORE_BACH.filter((p) => p.voices.length >= BIG_CHORUS && p.id !== ID && !p.families);
  assert.ok(concertos.some((p) => p.voices.length === 13), "one of thirteen lines, as Kyrie I");
  for (const c of concertos) {
    assert.equal(c.families, undefined);
    const n = c.voices.length;
    showFamilies(f().families);
    if (n === 13) assert.notEqual(inkOf(0, 13), legacyInk(0, 13), "Kyrie I shown: its colours");
    showFamilies(c.families);
    for (let v = 0; v < n; v++) assert.equal(inkOf(v, n), legacyInk(v, n), `${c.id} voice ${v}`);
  }
  // A count that is not the shown piece's keeps the tables: nine lines with Kyrie I shown.
  showFamilies(f().families);
  assert.equal(inkOf(0, 13), familyInks(FAMILIES)[0]);
  for (let v = 0; v < 9; v++) assert.equal(inkOf(v, 9), legacyInk(v, 9));
  showFamilies(undefined);
  assert.equal(inkOf(8, 13), legacyInk(8, 13));
});

// ---- the legend -------------------------------------------------------------------------------------------------------------

test("D1096: Kyrie I's legend by family: the voices one by one, the instruments by group with their lines; the player's own line is the chip's, not named twice", () => {
  const inks = familyInks(FAMILIES);
  const words = (played: number[]) => bigLegend(NAMES, FAMILIES, inks, (i) => !played.includes(i))!.map((g) => g.label);
  assert.deepEqual(words([9]), ["FLUTE", "OBOES D'AMORE 2", "BASSOON", "STRINGS 3", "SOPRANO I", "SOPRANO II", "TENORE", "BASSO", "CONTINUO"]);
  // The player on Violino I: the strings are two now; on an oboe d'amore the group is one.
  assert.ok(words([4]).includes("STRINGS 2"));
  assert.ok(words([1]).includes("OBOE D'AMORE"));
  assert.ok(!words([12]).includes("CONTINUO"));
  // A group with none left is not named: the player on Flauto II.
  assert.ok(!words([0]).includes("FLUTE"));
  // The colours: a group's is its first line's; a voice's its own.
  const g = bigLegend(NAMES, FAMILIES, inks, () => true)!;
  assert.equal(g.find((x) => x.label === "STRINGS 3")!.ink, inks[4]);
  assert.equal(g.find((x) => x.label === "SOPRANO II")!.ink, inks[8]);
  // Nine, ten, eleven names in all: at most 10 entries beside the chip, the box's two lines (bench.css: from the ninth child, two rows).
  assert.ok(words([9]).length + 1 <= 12);
  // Every instrument line falls in exactly one group; every sung voice and the continuo stand alone.
  assert.equal(g.flatMap((x) => x.voices).sort((a, b) => a - b).join(), [...Array(13).keys()].join());
  assert.deepEqual(g.filter((x) => !x.group).map((x) => x.voices.length), [1, 1, 1, 1, 1, 1]);
  // A piece of nine lines or fewer (or with no families): no big legend, the voices one by one as before.
  assert.equal(bigLegend(NAMES.slice(0, 9), FAMILIES.slice(0, 9), inks, () => true), null);
  assert.equal(bigLegend(NAMES, undefined, inks, () => true), null);
  assert.equal(fugueById("bwv232-07").families, undefined);
  // More groups: trumpets and timpani as groups of their own, the horn alone.
  const names = ["Tromba I", "Tromba II", "Timpani", "Corno da caccia", "Fagotto I", "Fagotto II", "Alto", "Continuo"];
  const fam = familiesOf(names);
  assert.deepEqual(legendGroups(names, fam, names.map(() => "#fff")).map((x) => x.label), ["TRUMPETS 2", "TIMPANI", "HORN", "BASSOONS 2", "ALTO", "CONTINUO"]);
});

// ---- the seats --------------------------------------------------------------------------------------------------------------

test("D1096: the seats by family: on every sound Kyrie I has thirteen seats, strings on the sound's strings, woodwinds on its winds, the choir on its choir seats, the continuo on its bass, not all on the last slot", async () => {
  const { SEATS } = await import("../src/touch/seats/more-bach.ts");
  const { presetById } = await import("../src/touch/sound.ts");
  // (D1125: SWITCHED-ON and SID 64's family timbres are tested in test/d1125-chorus-synth-seats.test.ts.)
  const sounds = Object.keys(SEATS).filter((s) => SEATS[s][ID] && !FAMILY_PLACES[s]);
  // (The synthesized sounds with no recorded instrument have no rows: every sound the seats generator covers.) (Dnew-harpsichord-variation-1: 19 with HARPSICHORD (LIVE STRIKE), the recorded harpsichord twin.)
  assert.equal(sounds.length, 19, `${sounds.length} sounds`);
  for (const s of sounds) {
    const row = SEATS[s][ID][13]!;
    assert.equal(row.length, 13, s);
    const slots = presetById(s).slots!;
    // The sung lines: the sound's slots, top to bottom, unless its range check moved one (a few notes past its instrument's reach).
    const choir = row.slice(7, 12).map((x) => x[0]);
    assert.ok(choir.filter((id, i) => id === slots[i]).length >= 3, `${s}: the choir ${choir} on ${slots}`);
    // Never all on the last slot (the engine's default for a count with no line-up).
    assert.ok(new Set(row.map((x) => x[0])).size >= Math.min(3, new Set(slots).size), `${s}: ${row.map((x) => x[0])}`);
    // Pans spread across the seats, the continuo (the last) the most to the left (a sound's own spread).
    assert.ok(new Set(row.map((x) => x[1])).size >= 5 || new Set(slots).size === 1, `${s}: pans`);
  }
  const ids = (s: string) => SEATS[s][ID][13]!.map((x) => x[0]);
  // The sounds the checks name: strings (Violino I-II, Viola) on their strings; winds on the winds; the continuo on the bass.
  assert.deepEqual(ids("orchestraOrgan").slice(4, 7), ["orViolin1", "orViolin2", "orViola"]);
  assert.deepEqual(ids("stringConsort").slice(4, 7), ["consViolin", "consViolin", "consViola"]);
  assert.deepEqual(ids("baroqueBand").slice(4, 7), ["bandViolin", "bandViolin", "bandViola"]);
  assert.deepEqual(ids("super16").slice(4, 7), ["s16Violin", "s16Violin", "s16Strings"]);
  assert.deepEqual(ids("baroqueBand").slice(0, 4), ["bandOboe", "bandOboe", "bandOboe", "bandCello"], "its oboe takes the flute and the oboes d'amore, its cello the bassoon");
  assert.deepEqual(ids("super16").slice(0, 4), ["s16Flute", "s16Flute", "s16Flute", "s16Cello"], "its flute the flute and the oboes, its cello the bassoon (below its bassoon's compass)");
  assert.deepEqual(ids("oboeTrio").slice(0, 4), ["trioOboe1", "trioOboe1", "trioOboe2", "trioBassoon"]);
  assert.deepEqual(ids("trialWinds").slice(0, 4), ["trialFlute", "trialOboe", "trialOboe", "trialBassoon"]);
  for (const [s, bass] of [["orchestraOrgan", "orCello"], ["stringConsort", "consCello"], ["baroqueBand", "bandCello"], ["super16", "s16Cello"], ["bachBrass", "bachBass"], ["oboeTrio", "trioCello"]] as const) assert.equal(ids(s)[12], bass, `${s}: the continuo`);
  // BACH BRASS: no strings or winds of its own: every line on a brass instrument, the bass line on its bass trombone, the lines low in the score on the horn and trombone.
  const brass = new Set(["bachTrumpet", "bachTrumpetMute", "bachHorn", "bachTrombone", "bachBass"]);
  assert.ok(ids("bachBrass").every((id) => brass.has(id)));
  assert.ok(ids("bachBrass").slice(0, 4).includes("bachTrombone") || ids("bachBrass").slice(0, 4).includes("bachHorn"));
  // The seat table is generated from FAMILY_SEATS and the sounds' own slots (family-seats.ts): where every range check passes the row is the lists' own.
  assert.ok(FAMILY_SEATS.orchestraOrgan.strings!.length >= 3);
  const none = () => 0;
  assert.deepEqual(familyPatches("orchestraOrgan", FAMILIES, presetById("orchestraOrgan").slots!, NAMES.map(() => [60]), none, 1), ids("orchestraOrgan"), "the generated row before the stretch pass changed nothing");
});

// ---- the phone's order ------------------------------------------------------------------------------------------------------

test("D1096: the order the phone's cap gives notes up: doublings first, then accompanying instruments (oldest first), then the oldest of the rest; never the player's own line", () => {
  assert.equal(SPARE_DOUBLING, 2);
  assert.equal(SPARE_INSTRUMENT, 1);
  assert.equal(givesWay("wood"), 1);
  assert.equal(givesWay("strings"), 1);
  assert.equal(givesWay("brass"), 1);
  assert.equal(givesWay("voice"), 0);
  assert.equal(givesWay("continuo"), 0);
  assert.equal(givesWay(undefined), 0, "a piece with no families: no instrument gets the priority");
  const ctxOf = installFakeAudio(5, true);
  const chip = new Chip();
  const ctx = ctxOf();
  assert.equal(chip.cap, VOICE_CAP.phone);
  setPreset("gameboy");
  const v = voicing(1, 4);
  // The cap's worth of notes, all long, the oldest first: the player's own, a sung voice, the continuo, then instruments and doublings struck later.
  const cap = chip.cap;
  const which: string[] = [];
  const make = (kind: string, play: { lead?: boolean; spare?: number }, t: number) => {
    ctx.advance(t);
    const sd = chip.note(60 + which.length, ctx.currentTime, 60, v, play);
    const stop = sd.stop;
    const i = which.length;
    sd.stop = (at) => {
      stolenKinds.push(kind);
      void i;
      return stop(at);
    };
    which.push(kind);
  };
  const stolenKinds: string[] = [];
  let t = 0;
  make("player", { lead: true }, (t += 0.01));
  make("sung-1", {}, (t += 0.01));
  make("continuo", {}, (t += 0.01));
  for (let i = 0; i < 6; i++) make(`instr-${i}`, { spare: SPARE_INSTRUMENT }, (t += 0.01));
  for (let i = 0; i < 3; i++) make(`dbl-${i}`, { spare: SPARE_DOUBLING }, (t += 0.01));
  for (let i = 0; which.length < cap; i++) make(`sung-${i + 2}`, {}, (t += 0.01));
  assert.equal(which.length, cap);
  assert.equal(chip.stolen, 0);
  // One more of each kind past the cap: the doublings go first (oldest first), then the instruments (oldest first), then the oldest sung or continuo note; never the player's.
  for (let i = 0; i < 3 + 6 + 2; i++) make(`late-${i}`, {}, (t += 0.01));
  assert.deepEqual(stolenKinds.slice(0, 3), ["dbl-0", "dbl-1", "dbl-2"]);
  assert.deepEqual(stolenKinds.slice(3, 9), ["instr-0", "instr-1", "instr-2", "instr-3", "instr-4", "instr-5"]);
  assert.deepEqual(stolenKinds.slice(9, 11), ["sung-1", "continuo"], "then the oldest of the rest, the player's passed over");
  assert.ok(!stolenKinds.includes("player"));
  assert.equal(chip.stolen, 11);
  // stolenOwn counts only the notes that were not an instrument's or a doubling's: the sung voice and the continuo.
  assert.equal(chip.stolenOwn, 2);
});

/** The priority (Play.spare) the game gives the chip with each of the others' notes, for the voices left sounding (the rest muted), over the first seconds of play. */
function sparesOf(id: string, player: number[], sounding: number[], seconds: number): Set<number | undefined> {
  const ctxOf = installFakeAudio(5, true);
  const chip = new Chip();
  const ctx = ctxOf();
  setPreset("orchestraOrgan");
  const fg = fugueById(id);
  const out = new Set<number | undefined>();
  let calls = 0;
  const note = chip.note.bind(chip);
  (chip as unknown as { note: typeof chip.note }).note = (midi, at, dur, vv, p = {}) => {
    if (!p.lead) {
      out.add(p.spare);
      calls++;
    }
    return note(midi, at, dur, vv, p);
  };
  const mute = fg.voices.map((_, v) => v).filter((v) => !sounding.includes(v) && !player.includes(v));
  const g = new ProtoGame(fg, player, startTick(fg, 0), protoById("ladder"), { bpm: 66, legato: false, mute }, chip);
  for (let t = ctx.currentTime; t < seconds; t += 1 / 60) {
    ctx.advance(t);
    g.mult = 4;
    if (g.step()) break;
  }
  assert.ok(calls > 5, `${calls} notes struck`);
  return out;
}

test("D1096: in play, Kyrie I's accompanying instruments carry the priority 1; its sung voices and continuo none; the player's line is never let go; a piece of nine lines gives no instrument the new priority", () => {
  const family = (fam: Family) => FAMILIES.map((x, v) => (x === fam ? v : -1)).filter((v) => v >= 0);
  assert.deepEqual([...sparesOf(ID, [9], family("wood"), 40)], [SPARE_INSTRUMENT], "woodwinds");
  assert.deepEqual([...sparesOf(ID, [9], family("strings"), 40)], [SPARE_INSTRUMENT], "strings");
  assert.deepEqual([...sparesOf(ID, [9], family("voice").filter((v) => v !== 9), 40)], [undefined], "the sung voices");
  assert.deepEqual([...sparesOf(ID, [9], family("continuo"), 40)], [undefined], "the continuo");
  // The player on an instrument (Violino I): the other strings keep the priority; the player's own notes (Play.lead) are none of "the others" and are never let go.
  assert.deepEqual([...sparesOf(ID, [4], [4, 5, 6], 40)], [SPARE_INSTRUMENT], "the other strings with the first violin played");
  assert.deepEqual([...sparesOf(ID, [12], [4, 5, 6, 12], 40)], [SPARE_INSTRUMENT], "the continuo played: the strings still");
  // Nine lines (Gratias, with its eight doublings): no priority but the doublings' (silent here: the sound seats none).
  for (const sp of sparesOf("bwv232-07", [1], [0, 1, 2, 3, 4, 5, 6, 7, 8], 40)) assert.ok(sp === undefined || sp === SPARE_DOUBLING, `a nine-line piece: spare ${sp}`);
});
