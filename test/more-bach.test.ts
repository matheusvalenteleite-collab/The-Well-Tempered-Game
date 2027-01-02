/**
 * D340 (WTC 1.54): the MORE BACH and CHORALES tabs: the importers' pieces (counts, voices, bars), their
 * tempi, sounds and credits, the tabs' sections, and one game of each kind played through headless.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { beatOf, CHORALES, fugueById, loadExtras, MORE_BACH } from "../src/touch/fugue.ts";
import type { Chip } from "../src/touch/chip.ts";
import { fastTempo, MORE_TEMPO, OPENING_STEP, standardTempo, tempoOf } from "../src/touch/tempi.ts";
import { PIECE_SOUND } from "../src/touch/piece-sound.ts";
import { characterOf } from "../src/touch/character.ts";
import { ProtoGame, type Contact, type Rows } from "../src/bench/proto-game.ts";
import { protoById } from "../src/bench/protos.ts";
import { startTick, voicesFrom } from "../src/touch/voice-mode.ts";
import { defaultVoice } from "../src/bench/flow.ts";
import { CHORALE_IDS, LITE_TABS, liteExtra, liteLevel, liteNextOrder, liteTabOf, MORE_SECTIONS } from "../src/bench/lite.ts";
import { waitPoints } from "../src/bench/band-time.ts";

// D343: the notes load on demand (a chunk of their own on play.html).
await loadExtras();

const count = (c: string) => MORE_BACH.filter((f) => f.collection === c).length;
const lastBar = (id: string) => fugueById(id).bars.at(-1)!.n;

/** D757: the Goldberg's pieces: the Aria and the thirty variations. */
const GOLD = 31;
/** D1085: French Suite 5's seven dances. */
const SUITE = 7 + 112 /* D2100, D2112, D2114, D2117, D2120, D2123, D2126, D2132, D2144: 121 movements, BWV 806's and 807's Bourrées, 808's Gavottes, 809's Menuets, 810's Passepieds and 811's Gavottes, 812's Menuets, 814's Menuet and Trio, 825's Menuets one piece each */ + 8; /* D1684: and BWV 831's 11 movements, its three pairs of dances one piece each (D2162) */ // D1540: and the 121 movements of the keyboard suites of batch 1 (BWV 806-811, 812-815, 817, 825-830), collection "suite" too
/** D1101: LITTLE PRELUDES: the Prelude in G minor, BWV 930. */
const LITTLE = 1 + 14 + 3 + 1; // D1681: and BWV 924, 926, 928, 933-943
/** D1116: the Orgelbüchlein, its first slice: the ten Christmas preludes (BWV 603-612). */
const ORGEL = 46; // D1845: and 618-644 (27 more); D1154: Advent, Christmas, New Year, Candlemas
/** D1120: the Schübler Chorales (BWV 645 first; D1122: 649, 650; D1123: 646-648). */
const SCHUEBLER = 6;
/** D1089: the Mass in B minor: Kyrie II. D1092: and Gratias and Dona nobis pacem. D1094: and twelve more movements (the arias and smaller choruses). D1096: and Kyrie I, the first big chorus. D1100: and the eleven remaining choruses (the Sanctus in two pieces; the Osanna's written-out repeat, no. 25, counted once): 27 pieces. */
const MASS = 27;

test("D340: MORE BACH: the Art of Fugue (11 contrapuncti, 2 mirror fugues each rectus and inversus, 4 canons), 2 ricercars, 15 inventions, 15 sinfonias, 3 concerto movements", () => {
  // D341: and the motet BWV 228 (two sections) and the cantata BWV 54 (movements 1 and 3), from IMSLP.
  // D348: and the harpsichord concertos, 39 movements (test/d348-concertos.test.ts); D351: 42 with BWV 1059R.
  // D751: and the Four Duets.
  // D757: and the Goldberg Variations (the Aria and the variations).
  // D964: and the Musical Offering whole: the ten canons, the Fuga canonica (counted with them) and the trio sonata's four movements.
  const MO_NEW = 14;
  // D1129: and the St Anne fugue (Clavier-Übung III). D1143: and its "Allein Gott" trio and fughetta (BWV 676, 677).
  const CU3 = 23; // D1144: and the St Anne prelude. D1160: and the ten manualiter settings. D1202: and the six cantus settings.
  const OFUGUE = 19; // D2003: + 8 (BWV 531, 540, 549 x2 movements; 569, 572). D1852: + BWV 568. D1851: + BWV 565. D1849: + BWV 536. D1848: + BWV 533 prelude and fugue. D1155: the organ fugues BWV 537, 542, 543, 544, 578.
  assert.equal(MORE_BACH.length, 70 + MO_NEW + GOLD + 42 + SUITE + LITTLE + ORGEL + SCHUEBLER + MASS + CU3 + OFUGUE + 3 /* D1590: the Italian Concerto, BWV 971 */ + 6 /* D1700: trio sonatas 528, 529 */ + 7 /* D1701-D1702: 525, 1039 */ + 9 /* D1703: 526, 527, 530 */ + 1 /* D1680: BWV 910 */ + 5 /* D1681: BWV 895 x2, 944 x2, 952 */ + 4 /* D1682: 914, 917, 953, 961 (the little ones are in LITTLE) */ + 3 /* D1683: 904, 902 x2 (925 is in LITTLE) */ + 1 /* D2084: 904-2 */ + 18 /* D1846: the Leipzig Chorales */ + 9 /* D1853-D1856: BWV 720, 723, 724, 693, 721, 727, 734, 735, 751 */ + 8 /* D1865 */ + 4 /* D1866 */ + 4 /* D1867 */ + 5 /* D1868 */ + 4 /* D1869 */ + 7 /* D1870 */ + 7 /* D1871 */ + 7 /* D1872 */ + 6 /* D1873 */ + 7 /* D1874 */ + 7 /* D1875 */ + 7 /* D1876 */ + 3 /* D1877 */ + 4 /* D1878 */ + 1 /* D1943 */ + 5 /* D1944 */ + 15 /* Dnew-imports-dec7 */ + 12 /* Dnew-imports-dec7b: 1006a, 1027, 1000 */);
  assert.deepEqual([count("aof"), count("mo"), count("inv"), count("sin"), count("duet"), count("keyboard") /* D1590: 8 + the three Italian Concerto movements; D1700: + the six trio sonata movements */, count("goldberg"), count("suite"), count("little"), count("orgel"), count("leipzig"), count("ochorale"), count("schuebler"), count("concerto"), count("motet"), count("cantata"), count("mass"), count("hconcerto")], [19, 2 + MO_NEW, 15, 15, 4, 8 + 3 + 6 + 7 + 9 + 1 /* D1680: BWV 910 */ + 5 /* D1681 */ + 4 /* D1682 */ + 3 /* D1683 */ + 1 /* D2084 */ + 8 + 4 + 4 + 5 + 4 + 7 + 7 + 7 + 6 + 7 + 7 + 7 /* D1865-D1876: the solo violin and cello works */ /* D1701-D1703: + trio sonatas 1-3, 6 (525, 526, 527, 530) and the flute trio sonata (1039) */ + 3 /* D1877: BWV 1030 */ + 4 /* D1878: BWV 1017 */ + 1 /* D1943: BWV 994 */ + 5 /* D1944: BWV 997 */ + 9 /* Dnew-imports-dec7: BWV 999, 1014, 1015 */ + 12 /* Dnew-imports-dec7b */, GOLD, SUITE, LITTLE, ORGEL, 18, 9 /* D1853-D1856: BWV 720, 723, 724, 693, 721, 727, 734, 735, 751 */, SCHUEBLER, 3 + 6 /* Dnew-imports-dec7: 1042, 1047 */, 2, 2, MASS, 42]);
  assert.equal(new Set(MORE_BACH.map((f) => f.id)).size, 70 + MO_NEW + GOLD + 42 + SUITE + LITTLE + ORGEL + SCHUEBLER + MASS + CU3 + OFUGUE + 3 + 6 + 7 + 9 + 1 + 5 + 4 + 3 + 1 /* D2084 */ + 18 + 9 + 8 + 4 + 4 + 5 + 4 + 7 + 7 + 7 + 6 + 7 + 7 + 7 + 3 + 4 + 1 + 5 + 15 + 12 /* Dnew-imports-dec7b */);
  for (const f of MORE_BACH) {
    assert.equal(fugueById(f.id), f);
    assert.equal(f.voices.length, f.voiceNames.length, f.id);
    // (BWV 228's second section: choir II sings only its last six bars. D348: a concerto's band may rest a movement, or nearly: the strings in BWV 1061's Adagio, a harpsichord's inner notes; the voices offered sound.)
    if (f.collection === "hconcerto") assert.ok(f.playable!.every((v) => f.voices[v].length > 20), `${f.id}: every voice offered sounds`);
    else assert.ok(f.voices.every((v, vi) => v.length > (f.id === "bwv808-5" && vi === 2 /* D2095, D2100: the musette's drone, one G held under each half in the print (BG 13 pp. 38-39) */ ? 0 : (f.id === "bwv807-3" || f.id === "bwv811-3") && vi === 1 ? 9 /* D2114, D2123: the Courante is in two parts, its middle voice ten notes at the closes */ : f.id === "bwv228-2" ? 15 : f.id === "bwv648" ? 19 : f.id === "bwv619" /* D1845: 619's soprano and tenor II are an 18-note canon */ ? 15 : f.collection === "little" ? 8 /* D1681: the little preludes are short (BWV 940 has 58 notes) */ : 20)), `${f.id}: every voice sounds`); // D1123: BWV 648's hymn is twenty long notes (the Magnificat tone)
    assert.ok(f.bars.length > (f.id === "bwv931" ? 7 /* D1682: eight bars */ : f.collection === "orgel" || f.collection === "little" || f.id === "bwv944-1" /* D1681: BWV 940 and the 944 Fantasia have ten bars */ ? (f.id === "bwv626" || f.id === "bwv631a" ? 8 /* D1845: 626 and 631a have nine bars */ : 9) : 10) /* D1116: the Orgelbüchlein's shortest preludes have ten bars (606) */ && f.length > 0 && f.credit && (f.source?.includes("mutopiaproject.org") || f.source?.includes("imslp.org") || f.source?.includes("musescore.com") || (f.source === "https://zenodo.org/records/15571083" && /^bwv(1027|1000)-/.test(f.id)) /* Dnew-imports-dec7b: PDMX files named by their Zenodo content id, no MuseScore number */ || f.source?.includes("commons.wikimedia.org") /* D1160: BWV 685, 689 */ || (f.source === "https://github.com/madrisan/open-scores" && /^bwv904(-2)?$/.test(f.id)) /* D2084: engraved from the Bach-Gesellschaft print */ || f.source?.includes("archive.org/download/bach-gesellschaft-ausgabe")), f.id); // D755: BWV 906, transcribed from the Bach-Gesellschaft print
    // The notes sorted, inside the piece, on staff steps that agree with their pitch (C4 = 28).
    for (const v of f.voices) for (let i = 0; i < v.length; i++) {
      const [on, dur, midi, step] = v[i];
      assert.ok(on >= 0 && dur > 0 && on + dur <= f.length && (i === 0 || v[i - 1][0] <= on), `${f.id}: note ${i}`);
      assert.ok(Math.abs(step - (28 + ((midi - 60) * 7) / 12)) <= 1.6 /* Dnew-imports-dec7: BWV 1042-3 prints a B sharp (MIDI 61, step 27) */, `${f.id}: step ${step} for MIDI ${midi}`);
    }
  }
});

test("D340: MORE BACH's voices and bars, as the editions have them (and the second sources: data/sources/*/SOURCE.md)", () => {
  const voices = (id: string) => fugueById(id).voices.length;
  for (const n of ["01", "02", "03", "04", "05", "06", "07", "09", "10", "11", "12r", "12i"]) assert.equal(voices(`bwv1080-${n}`), 4, n);
  for (const n of ["08", "13r", "13i"]) assert.equal(voices(`bwv1080-${n}`), 3, n);
  for (const n of ["c14", "c15", "c16", "c17"]) assert.equal(voices(`bwv1080-${n}`), 2, n);
  assert.equal(voices("bwv1079-ric3"), 3);
  assert.equal(voices("bwv1079-ric6"), 6);
  for (let b = 772; b <= 786; b++) assert.equal(voices(`bwv${b}`), 2, String(b));
  for (let b = 787; b <= 801; b++) assert.equal(voices(`bwv${b}`), 3, String(b));
  for (let m = 1; m <= 3; m++) assert.deepEqual(fugueById(`bwv1043-${m}`).voiceNames, ["Solo Violin I", "Solo Violin II", "Violin I", "Violin II", "Viola", "Continuo"]);
  const bars: Record<string, number> = {
    "bwv1080-01": 78, "bwv1080-02": 84, "bwv1080-03": 72, "bwv1080-04": 138, "bwv1080-08": 188, "bwv1080-11": 184,
    "bwv1080-12r": 56, "bwv1080-13i": 71, "bwv1080-c14": 109, "bwv1080-c15": 103, "bwv1080-c16": 82, "bwv1080-c17": 78,
    "bwv1079-ric3": 185, "bwv1079-ric6": 206, bwv772: 22, bwv777: 62, bwv787: 21, bwv797: 72, bwv801: 39,
    "bwv1043-1": 88, "bwv1043-2": 50, "bwv1043-3": 154, "bwv228-1": 77, "bwv228-2": 154, "bwv54-1": 55, "bwv54-3": 72,
  };
  for (const [id, n] of Object.entries(bars)) assert.equal(lastBar(id), n, id);
  assert.equal(fugueById("bwv1043-3").bars[0].n, 0, "the finale's upbeat is bar 0");
});

test("D340: what the pipeline computes for the WTC: entries in the fugues, inventions and sinfonias (none in the canons and the concerto), cadences, keys, tempi, sounds, characters", () => {
  for (const f of MORE_BACH) {
    // D707: the canons too (their dux and comes, data/touch/aof-entries.txt).
    const fugal = !["concerto", "hconcerto"].includes(f.collection!) && (f.collection !== "goldberg" || f.id === "bwv988-10") && (f.collection !== "suite" || ["bwv807-1", "bwv809-1", "bwv810-1"].includes(f.id)) /* D1835: the English Suite preludes 2, 4, 5 are fugal preludes, entered */ && !f.id.startsWith("bwv971-") && !/^bwv10(0[1-9]|1[0-2]|17|30)-|^bwv(531|540|549|569|572)(-|$)/.test(f.id) && f.id !== "bwv994" /* D1943 */ && !f.id.startsWith("bwv997-") /* D1944 */ && !/^bwv(999|1042-|1047-|1014-|1015-|1006a-|1027-|1000-)/.test(f.id) /* Dnew-imports-dec7: entries false */ && !/^bwv(52[5-9]|530|533|536|1039)-|^bwv565$|^bwv568$/.test(f.id) /* D1700: the trio sonatas, entries false */ && !["bwv910", "bwv914", "bwv917", "bwv953", "bwv961", "bwv904", "bwv902-1", "bwv902-2", "bwv925"].includes(f.id) /* D1680, D1682: toccatas and the fughettas read from PDMX, entries false */ && !["bwv952", "bwv895-1", "bwv895-2", "bwv944-1", "bwv944-2"].includes(f.id) /* D1681: entries false */ /* D1590: the concerto movements, entries false */ && f.collection !== "little" /* D1101: not fugal */ && f.collection !== "orgel" && f.collection !== "leipzig" && f.collection !== "ochorale" /* D1114, D1846: chorale preludes */ && f.collection !== "schuebler" /* D1120: chorale preludes, not fugal */ && !["bwv676" /* D1143: a trio, not fugal */, "bwv672", "bwv673", "bwv674", "bwv675", "bwv683", "bwv687" /* D1160: the small Kyries and the hymn settings quote their tune, no fugue */, "bwv669", "bwv670", "bwv671", "bwv678", "bwv682" /* D1202: the cantus settings (entries false: their points of imitation are not given as entries) */, "bwv684", "bwv688" /* D1203: likewise */].includes(f.id) && !["bwv552-1" /* D1144: the St Anne prelude, no entries marked */, "bwv228-1", "bwv54-1", "bwv1079-8a", "bwv1079-8c", "bwv232-24", "bwv232-26", "bwv232-17", "bwv232-18", "bwv232-22"].includes(f.id); // D1100: and the Crucifixus, Et resurrexit and the Sanctus (not fugal: the finder's few are incidental, none given). D1094: the Mass's Benedictus and Agnus Dei (a violin obbligato over a voice: no entries, entries false). D964: the trio sonata's Largo and Andante are no fugues. D755, D756: BWV 906's Fantasia, BWV 998's Prelude and Allegro are no fugues; D780: their motive's returns their entries (data/touch/906-998-entries.txt)
    if (fugal) assert.ok(f.entries.length >= 2, `${f.id}: ${f.entries.length} entries`);
    else assert.equal(f.entries.length, 0, f.id);
    for (const e of f.entries) assert.ok(f.voices[e.voice].some((n) => n[0] === e.on), `${f.id}: entry at ${e.on} on a note`);
    assert.ok(f.keys.length > 0 && f.keys.every((k, i) => i === 0 || f.keys[i - 1].on <= k.on), `${f.id}: keys`);
    assert.ok(f.cadences.every((c) => c.on >= 0 && c.on <= f.length), f.id);
    const t = MORE_TEMPO[f.id];
    assert.ok(t && t.normal >= 30 /* D2161: BWV 830's Sarabande, 30, the recordings' median; D2146: BWV 825's Sarabande, 31, and its Praeludium, 39: the recordings' median */ && t.normal <= 204 /* D2143: BWV 817's Bourrée, 204 (two beats of 102 in the bar); D2119: BWV 806's Bourrées, 200 (two beats of 100 in the bar); D2116: BWV 807's Bourrées, 199 quarter notes a minute (two beats of 100 in the bar), and its Gigue, 197 (two dotted beats of 131); D2113: BWV 809's Gigue, 187 (twelve-eight time, four dotted beats of 125); D2102: BWV 808's Gavottes, 169 quarter notes a minute (two beats of 85 in the bar), and its Gigue, 183 (four dotted beats of 122), the medians of nine recordings; D1100: Patrem, 𝅗𝅥 = 80 in 2/2, is 160 quarter notes a minute, Et expecto 165 (𝅗𝅥 = 83);  D1091: Kyrie II, 𝅗𝅥 = 72 in 4/2, is 144 quarter notes a minute; D1094: the Confiteor, 𝅗𝅥 = 76 in 2/2, 152 */ && tempoOf(f.id) === (OPENING_STEP[f.id] === "fast" ? fastTempo(t) : t.normal) && standardTempo(f.id) === t.median, `${f.id}: tempo`);
    assert.ok(PIECE_SOUND[f.id], `${f.id}: sound`);
    assert.ok(["antico", "neutral", "lively"].includes(characterOf(f.id)));
  }
  // The fugues of more than two voices close with cadences, as the WTC's.
  for (const f of MORE_BACH.filter((x) => x.collection === "aof" && x.voices.length > 2)) assert.ok(f.cadences.length > 0, f.id);
  // Contrapunctus 1: its subject enters in every voice in the exposition.
  assert.deepEqual([...new Set(fugueById("bwv1080-01").entries.slice(0, 4).map((e) => e.voice))].sort(), [0, 1, 2, 3]);
  // Moderate tempi for the concerto (period bands, a little under), strings for it, the organ for the chorales.
  assert.ok(tempoOf("bwv1043-1") >= 76 && tempoOf("bwv1043-1") <= 100);
  assert.ok(tempoOf("bwv1043-2") <= 66);
  assert.ok(tempoOf("bwv1043-3") >= 84 && tempoOf("bwv1043-3") <= 126);
  assert.equal(PIECE_SOUND["bwv1043-1"], "super16");
  assert.equal(PIECE_SOUND.chor001, "chamberOrgan");
  // D355: the Art of Fugue each its own sound; D708: chosen by the voices' distinctness (Contrapunctus 5 on BOSSA NOVA, 14 on PET SOUNDS).
  assert.equal(PIECE_SOUND["bwv1080-05"], "bossaNova");
  assert.equal(PIECE_SOUND["bwv1080-14"], "tomita"); // D893
});

test("D340: the concerto offers the two solo violins only; a chorale its soprano first", () => {
  const c = fugueById("bwv1043-1");
  assert.deepEqual(voicesFrom(c, 0), [0, 1]);
  assert.ok([0, 1].includes(defaultVoice(c, voicesFrom(c, 0))));
  const ch = fugueById("chor001");
  assert.deepEqual(voicesFrom(ch, 0), [0, 1, 2, 3]);
  assert.equal(defaultVoice(ch, voicesFrom(ch, 0)), 0);
});

test("D340, D1006: CHORALES: Sapp's 370, four voices each; the final fermata and the Stollen's close held a beat longer than written, the band waiting after them; the others in time with a breath", () => {
  assert.equal(CHORALES.length, 370);
  assert.ok(!CHORALES.some((f) => f.id === "chor150"), "no. 150 is not four-part (omitted upstream)");
  for (const f of CHORALES) {
    assert.equal(f.voices.length, 4, f.id);
    assert.ok(f.voices.every((v) => v.length > 5), f.id);
    assert.ok(f.fermatas && f.fermatas.length >= 1 && f.fermatas.length <= 2 && f.bandTime === "waits", `${f.id}: fermatas`);
    assert.ok(MORE_TEMPO[f.id] && tempoOf(f.id) >= 50 && tempoOf(f.id) <= 90, `${f.id}: tempo`);
    assert.ok(f.credit?.includes("CC BY-NC-SA 4.0"));
  }
  // No. 1 (BWV 269, 3/4, A A B): six fermatas as written, two held. The first (the half note A4 of bar 4, written at 5/2
  // whole notes) now in time: its note let go an eighth of a beat early (a breath), the music going on at 12 quarters.
  const f = fugueById("chor001");
  const beat = beatOf(f).ticks;
  assert.equal(f.fermatas!.length, 2);
  const sop = f.voices[0];
  const ferm = sop.find((n) => n[0] === 10 * f.tpq)!;
  assert.equal(ferm[2], 69);
  assert.equal(ferm[1], 2 * f.tpq - beat / 8, "a breath, not a hold");
  assert.ok(sop.some((n) => n[0] === 12 * f.tpq), "the music goes on in time");
  // The Stollen closes at 21 quarters (section B): held a beat; the music goes on a beat late.
  assert.equal(f.fermatas![0], 21 * f.tpq + beat);
  assert.ok(sop.some((n) => n[0] === f.fermatas![0]), "the next note where the music goes on");
  // The band's wait points (D328's WAITS) fall on the player's first note after each held fermata.
  const waits = waitPoints(sop.map((n) => ({ on: n[0] })) as never, f.fermatas!.map((on) => ({ on })), { from: 0, until: f.length, beat, barTicks: f.barTicks, endsPiece: true });
  for (const t of f.fermatas!.filter((t) => t < f.length)) assert.ok(waits.some((w) => w.tick === t), `a wait at ${t}`);
});

test("D340: the tabs: BOOK I, BOOK II, MORE BACH (its five sections, Contrapunctus 14 closing the Art of Fugue), CHORALES", () => {
  // D727: THE ART OF FUGUE its own tab (its pieces still kept in MORE_SECTIONS' first, shown under AOF).
  assert.deepEqual(LITE_TABS.map(([t]) => t), ["I", "II", "AOF", "INV", "GOLD", "MORE", "CHORALES"]);
  // D751: and the Four Duets after the Sinfonias.
  assert.deepEqual(MORE_SECTIONS.map((s) => s.title), ["ART OF FUGUE", "MUSICAL OFFERING", "INVENTIONS", "SINFONIAS", "FOUR DUETS", "FANTASIAS AND FUGUES", "LITTLE PRELUDES", "SCHÜBLER CHORALES", "ORGELBÜCHLEIN", "LEIPZIG CHORALES", "ORGAN CHORALES", "CLAVIER-ÜBUNG III", "PRELUDES AND FUGUES", "ORGAN FUGUES", "GOLDBERG VARIATIONS", "FRENCH SUITE 5", "ENGLISH SUITE 1", "ENGLISH SUITE 2", "ENGLISH SUITE 3", "ENGLISH SUITE 4", "ENGLISH SUITE 5", "ENGLISH SUITE 6", "FRENCH SUITE 1", "FRENCH SUITE 2", "FRENCH SUITE 3", "FRENCH SUITE 4", "FRENCH SUITE 6", "ITALIAN CONCERTO", "TOCCATA F♯ MINOR", "APPLICATIO", "LUTE SUITE 997", "LUTE PRELUDE 999", "VIOLIN CONCERTO IN E", "BRANDENBURG 2", "VIOLIN SONATA 1014", "VIOLIN SONATA 1015", "TRIO SONATA 1", "TRIO SONATA 2", "TRIO SONATA 3", "TRIO SONATA 4", "TRIO SONATA 5", "TRIO SONATA 6", "TRIO SONATA (FLUTES)", "PARTITA 1 (VIOLIN)", "SONATA 1 (VIOLIN)", "SONATA 2 (VIOLIN)", "PARTITA 2 (VIOLIN)", "SONATA 3 (VIOLIN)", "PARTITA 3 (VIOLIN)", "SUITE 1006a (KEYBOARD)", "LUTE FUGUE 1000", "GAMBA SONATA 1027", "SUITE 1 (CELLO)", "SUITE 2 (CELLO)", "SUITE 3 (CELLO)", "SUITE 4 (CELLO)", "SUITE 5 (CELLO)", "SUITE 6 (CELLO)", "FLUTE SONATA 1030", "VIOLIN SONATA 1017", "FRENCH OVERTURE", "PARTITA 1", "PARTITA 2", "PARTITA 3", "PARTITA 4", "PARTITA 5", "PARTITA 6", "CONCERTO", "HARPSICHORD CONCERTOS", "MOTET", "CANTATA", "MASS IN B MINOR"]);
  assert.deepEqual(MORE_SECTIONS.map((s) => s.ids.length), [20, 16, 15, 15, 4, 12 + 4 + 3 + 1 /* D1681: 5; D1682: 914, 917, 953, 961; D1683: 904, 902 x2; D2084: 904-2 */, LITTLE - 2 /* D2168: 925, 931 set aside */, SCHUEBLER, ORGEL, 18 /* D1846 */, 6 /* D2168: 693, 723, 751 set aside; D1856: + 734, 735, 751; D1855: + 727; D1854: + 693, 721; D1853 */, 23 /* D1203: and 684, 686, 688; D1202: CLAVIER-ÜBUNG III */, 1, 18 /* D2168: 568 set aside; D2003: + 8; D1848, D1849, D1851, D1852 */, GOLD, 7, 9 /* D2117: 806 */, 6 /* D2114: 807 */, 6 /* D2100: 808 */, 6 /* D2112: 809 */, 6 /* D2120: 810 */, 7 /* D2123: 811 */, 5 /* D2126: 812 */, 6, 6 /* D2132: 814 */, 7, 8, 3, 1, 1 /* D1943: APPLICATIO */, 5 /* D1944: LUTE SUITE 997 */, 1, 3, 3, 4, 4 /* Dnew-imports-dec7 */, 3, 3, 3, 3, 3, 3, 4, 8 /* D1865 */, 4 /* D1866 */, 4 /* D1867 */, 5 /* D1868 */, 4 /* D1869 */, 7 /* D1870 */, 7 /* Dnew-imports-dec7b: 1006a */, 1 /* 1000 */, 4 /* 1027 */, 7 /* D1871 */, 7 /* D1872 */, 6 /* D1873 */, 7 /* D1874 */, 7 /* D1875 */, 7 /* D1876 */, 3 /* D1877 */, 4 /* D1878 */, 8 /* D1684, D2162 */, 6 /* D2144: 825 */, 6, 7, 7, 7, 7, 3, 42, 2, 2, MASS]);
  assert.equal(MORE_SECTIONS[0].ids.at(-1), "bwv1080-14");
  // D964: the Musical Offering whole, as one work: the ricercars first, the canons, the trio sonata's four movements.
  assert.deepEqual(MORE_SECTIONS[1].ids, ["bwv1079-ric3", "bwv1079-ric6", "bwv1079-3a", "bwv1079-3b", "bwv1079-3c", "bwv1079-3d", "bwv1079-3e", "bwv1079-4", "bwv1079-2", "bwv1079-9", "bwv1079-6", "bwv1079-7", "bwv1079-8a", "bwv1079-8b", "bwv1079-8c", "bwv1079-8d"]);
  assert.equal(CHORALE_IDS.length, 370);
  assert.equal(liteTabOf("bwv1080-14"), "AOF");
  assert.equal(liteTabOf("chor001"), "CHORALES");
  assert.equal(liteTabOf("wtc2f03"), "II");
  assert.ok(liteExtra("bwv772") && !liteExtra("wtc1f01"));
  assert.equal(liteNextOrder("bwv772")[liteNextOrder("bwv772").indexOf("bwv772") + 1], "bwv773");
  for (const id of ["bwv1080-05", "bwv772", "chor001"]) assert.ok(["EASY", "NORMAL", "HARD"].includes(liteLevel(id).label));
});

// --- One game of each kind, played through on LADDER, every note on time (as bench-protos' playThrough).
const [W, H] = [800, 400];
const ROWS: Rows = { yOf: (s) => 900 - s * 16, stepAt: (y) => Math.round((900 - y) / 16), rowH: 16, xOf: () => W / 2 };
function fakeChip(clock: { t: number }) {
  return {
    ctx: { get currentTime() { return clock.t; } },
    heard: () => clock.t,
    note: () => ({ stop: () => {}, bend: () => {}, glide: () => {}, muffle: () => {}, dyn: () => {} }),
    swoosh: () => {},
    tick: () => {},
  } as unknown as Chip;
}
function playThrough(piece: string, voice: number) {
  const f = fugueById(piece);
  const clock = { t: 0 };
  const g = new ProtoGame(f, [voice], startTick(f, 0), protoById("ladder"), { bpm: tempoOf(piece), legato: false }, fakeChip(clock));
  g.rows = ROWS;
  const runTo = (t: number) => {
    while (clock.t < t - 0.05) (clock.t += 0.05), g.step();
    clock.t = Math.max(clock.t, t);
  };
  const tr = g.tracks[0];
  const heads = tr.notes.map((n, i) => (n.ride || (i > 0 && tr.notes[i - 1].on === n.on) ? -1 : i)).filter((i) => i >= 0);
  let id = 0;
  for (const i of heads) {
    const n = tr.notes[i];
    const t0 = g.timeAt(n.on);
    runTo(t0);
    g.step();
    const top = Math.max(...tr.notes.filter((x) => x.on === n.on).map((x) => x.step));
    const c: Contact = { side: "left", x: W * 0.1, y: ROWS.yOf(top), w: W, h: H };
    g.down(++id, c, performance.now());
    runTo(t0 + 0.02);
    g.up(id, performance.now());
  }
  runTo(g.timeAt(g.end + 1));
  g.step();
  return g.results();
}

test("D340: a game of each kind runs headless to the end, every note right: a contrapunctus, a canon, a mirror fugue, a ricercar, an invention, a sinfonia, the concerto (Solo Violin II), a chorale (the band waiting after its fermatas)", () => {
  for (const [piece, voice] of [["bwv1080-03", 1], ["bwv1080-c17", 0], ["bwv1080-13i", 2], ["bwv1079-ric3", 0], ["bwv772", 0], ["bwv787", 2], ["bwv1043-2", 1], ["bwv228-2", 1], ["bwv54-3", 2], ["chor001", 0], ["chor002", 3]] as const) {
    const r = playThrough(piece, voice);
    assert.ok(r.of > 20 && r.right === r.of, `${piece} v${voice}: ${r.right}/${r.of} (wrong ${r.wrong}, missed ${r.missed})`);
  }
});

test("D341: BWV 228 in two sections (eight voices, then the fugue and chorale of choir I, choir II's last bars the band's) and BWV 54's arias, their non-commercial licences credited", () => {
  const a = fugueById("bwv228-1");
  const b = fugueById("bwv228-2");
  assert.deepEqual([a.voices.length, a.bars[0].n, a.bars.at(-1)!.n], [8, 1, 77]);
  assert.deepEqual([b.bars[0].n, b.bars.at(-1)!.n, b.bars[0].on], [78, 154, 0]);
  assert.deepEqual(voicesFrom(b, 0), [0, 1, 2, 3]);
  assert.equal(defaultVoice(b, voicesFrom(b, 0)), 1);
  // Choir II is silent from bar 78 to 148.
  const b149 = b.bars.find((x) => x.n === 149)!.on;
  assert.ok(b.voices.slice(4).every((v) => v.every((n) => n[0] >= b149)));
  assert.ok(b.entries.some((e) => e.voice >= 1 && e.voice <= 3), "the fugue's entries in alto, tenor, bass");
  assert.equal(PIECE_SOUND["bwv228-1"], "soloVoices");
  for (const id of ["bwv228-1", "bwv228-2"]) assert.match(fugueById(id).credit!, /CC BY-NC 3\.0/);
  const c = fugueById("bwv54-3");
  assert.deepEqual(c.voiceNames, ["Violins", "Violas", "Alto", "Continuo"]);
  assert.equal(defaultVoice(c, voicesFrom(c, 0)), 2);
  assert.equal(defaultVoice(fugueById("bwv54-1"), voicesFrom(fugueById("bwv54-1"), 0)), 4);
  for (const id of ["bwv54-1", "bwv54-3"]) assert.match(fugueById(id).credit!, /CC BY-NC-SA 4\.0/);
});
