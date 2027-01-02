/**
 * D340 (WTC 1.54): the MORE BACH and CHORALES tabs' tempi, in data/tempi/more-bach.json (read by
 * src/touch/tempi.ts beside tempi.json).
 *
 *   node tools/tempi/more-bach.ts
 *
 * The WTC's tempi come from MusicBrainz track lengths (compute.ts, D199). The new pieces have no such
 * sample yet (one request a second for hundreds of releases); their REFERENCE is editorial: a moderate,
 * historically informed tempo for each, about what harpsichord, organ and period-instrument recordings
 * take (the Art of Fugue: Leonhardt, Koopman, Musica Antiqua Köln, Akademie für Alte Musik; the
 * Inventions and Sinfonias: harpsichordists' usual pace; the concerto: period bands, a little under
 * their usual speed; the chorales: the chorale mode's own tempo, ♩ = 60, src/ui/ChoraleStudy.tsx).
 * NORMAL, the tempo played, is then made as compute.ts makes it (D312): the reference, lowered so that
 * the busiest voice keeps to 5.5 notes a second, but never under 75% of the reference (standing in for
 * "never under the slowest recording"). SLOW as compute.ts. `median` holds the reference (difficulty
 * and stars are measured at it, as the WTC's at the recordings' median). `n` is 0: no recordings.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { busiest60 as busiestOf, GAME_LOAD as CONCERTO_LOAD, REFERENCE as CONCERTO_REFERENCE } from "../touch/concertos.ts";

const ROOT = new URL("../../", import.meta.url);
type Piece = { id: string; meter: string; tpq: number; voices: [number, number, number, number][][]; collection?: string; playable?: number[] };
const load = (f: string): Piece[] => JSON.parse(readFileSync(new URL(`data/touch/${f}`, ROOT), "utf8"));
// D348: and the HARPSICHORD CONCERTOS (tools/touch/concertos.ts: their reference tempi there).
const pieces = [...load("more-bach.json"), ...load("chorales.json"), ...load("concertos.json")];

/**
 * D1540: the keyboard suites of batch 1 (BWV 806-811, 812-815, 817, 825-830): editorial, one tempo a dance by its name, quarter notes a minute
 * (the usual pace of the dance on harpsichord recordings, as D1085's French Suite 5); a 3/8, 2/8 or 9/16 dance a fifth slower in quarters.
 * Provisional like the pieces themselves: the game's own busiest-voice rule (below) still applies.
 */
const SUITE_DANCE: Record<string, number> = {
  allemande: 66, allemanda: 66, courante: 84, corrente: 84, sarabande: 56, double: 84, gavotte: 100, "tempo di gavotta": 100, bourrée: 108,
  menuet: 120, "tempo di minuetto": 120, passepied: 90, gigue: 120, giga: 120, anglaise: 100, burlesca: 108, polonaise: 90, air: 72, aria: 72, trio: 100,
  prelude: 84, praeludium: 84, praeambulum: 84, toccata: 84, fantasia: 84, sinfonia: 72, ouverture: 72, capriccio: 120, rondeaux: 96, scherzo: 120,
};
const SUITE_NAME = new Map<string, string>(
  (JSON.parse(readFileSync(new URL("tools/touch/suite-specs.json", ROOT), "utf8")) as { id: string; movement: string }[]).map((r) => [r.id, r.movement]),
);
const suiteRef = (p: Piece): number | undefined => {
  const m = SUITE_NAME.get(p.id);
  if (!m) return undefined;
  const q = SUITE_DANCE[m.replace(/ (I|II)$/, "").toLowerCase()];
  if (!q) throw new Error(`no dance tempo for ${p.id} ${m}`);
  return ["3/8", "2/8", "1/8", "9/16"].includes(p.meter) ? Math.round(q * 0.8) : q;
};
/** Reference tempi, quarter notes a minute (in the meter's beat in the comment). */
const REFERENCE: Record<string, number> = {
  // The Art of Fugue.
  "bwv1080-01": 72, "bwv1080-02": 76, "bwv1080-03": 72, "bwv1080-04": 96, "bwv1080-05": 80,
  "bwv1080-06": 56, "bwv1080-07": 56, "bwv1080-08": 88, "bwv1080-09": 100, "bwv1080-10": 84, "bwv1080-11": 80,
  "bwv1080-12r": 84, "bwv1080-12i": 84, // 𝅗𝅥 = 42
  "bwv1080-13r": 96, "bwv1080-13i": 96,
  "bwv1080-c14": 72, "bwv1080-c15": 63 /* ♪. = 84 */, "bwv1080-c16": 75 /* ♩. = 50 */, "bwv1080-c17": 96,
  // The Musical Offering.
  "bwv1079-ric3": 88, "bwv1079-ric6": 72,
  // D964: the canons, the Fuga canonica and the trio sonata (editorial: a moderate, historically informed pace).
  "bwv1079-3a": 72, "bwv1079-3b": 60, "bwv1079-3c": 60, "bwv1079-3d": 54, "bwv1079-3e": 60, "bwv1079-4": 88 /* 𝅗𝅥 = 44 */,
  "bwv1079-2": 56, "bwv1079-9": 84 /* 𝅗𝅥 = 42 */, "bwv1079-6": 76, "bwv1079-7": 66,
  "bwv1079-8a": 48 /* Largo */, "bwv1079-8b": 100 /* Allegro, 2/4 */, "bwv1079-8c": 56 /* Andante */, "bwv1079-8d": 88 /* Allegro, ♩. = 59 */,
  // The Inventions.
  bwv772: 72, bwv773: 66, bwv774: 69 /* ♩. = 46 */, bwv775: 75 /* ♩. = 50 */, bwv776: 72, bwv777: 66 /* ♩. = 44 */,
  bwv778: 60, bwv779: 112, bwv780: 72, bwv781: 90 /* ♩. = 60 */, bwv782: 60, bwv783: 84 /* ♩. = 56 */,
  bwv784: 72, bwv785: 56, bwv786: 72,
  // The Sinfonias.
  bwv787: 76, bwv788: 69 /* ♩. = 46 */, bwv789: 72, bwv790: 60, bwv791: 50, bwv792: 75 /* ♩. = 50 */,
  bwv793: 56, bwv794: 80, bwv795: 46, bwv796: 96, bwv797: 60 /* ♩. = 40 */, bwv798: 80,
  bwv799: 66 /* ♩. = 44 */, bwv800: 60, bwv801: 63 /* ♪. = 84 */,
  // D751: the Four Duets (editorial: about what harpsichordists and organists take; 802's runs written in 32nds).
  bwv802: 44 /* ♪. = 29: a 3/8 bar about two seconds */, bwv803: 84, bwv804: 104 /* ♩. = 69 */, bwv805: 120 /* 𝅗𝅥 = 60 */,
  // D753: the Chromatic Fugue (harpsichordists about ♩ 72-84).
  "bwv903-2": 76,
  // D1590: the Italian Concerto (editorial, quarter notes a minute; the print marks no tempo words beyond the movement names): I [Allegro] 2/4 at
  // ♩ = 112; II Andante 3/4 at ♩ = 60 (the semiquavers of the right hand about 4 a second); III Presto 2/2 at 𝅗𝅥 = 88. Harpsichordists take about these.
  // D1680: Toccata in F-sharp minor, BWV 910 (editorial, quarter notes a minute; the print marks no tempo).
  bwv910: 80,
  // D1943: Applicatio, BWV 994 (editorial; the print marks no tempo).
  bwv994: 92,
  // D1944: Lute Suite BWV 997 (editorial; the print marks 60 and 100 for the first two, no more; 6/8 and 3/4 movements by the dotted or written pulse).
  "bwv997-1": 60, "bwv997-2": 66, "bwv997-3": 56, "bwv997-4": 84, "bwv997-5": 84,
  // Dnew-imports-dec7-6, tempi set by D2073: BWV 999, 1042, 1047, 1014, 1015 (editorial; the prints mark none). EVERY figure here is QUARTER NOTES A MINUTE,
  // as everywhere in this table (the Italian Concerto's "𝅗𝅥 = 88" is written 176): beatUnit() below turns it into the metre's own pulse (unitBpm), 2/2 into half notes
  // (quarters / 2), 6/8 and 3/8 into dotted quarters or eighths. The first import wrote the 2/2 figures as if they were half notes and so played them at half speed.
  // The comment gives the pulse the figure means: 999 ♩ = 66; 1042 I 𝅗𝅥 = 66, II ♩ = 54, III ♩. = 84; 1047 I 𝅗𝅥 = 60, II ♩ = 60, III ♩ = 120; 1014 I ♩ = 52, II 𝅗𝅥 = 56,
  // III ♩ = 62, IV ♩ = 112; 1015 I ♩. = 52, II ♩ = 112, III ♩ = 60, IV 𝅗𝅥 = 66 (docs/research/articulation/NEW-IMPORTS-DEC7.md).
  bwv999: 66,
  "bwv1042-1": 132, "bwv1042-2": 54, "bwv1042-3": 126 /* ♩. = 84 */,
  "bwv1047-1": 120 /* 𝅗𝅥 = 60 */, "bwv1047-2": 60, "bwv1047-3": 120,
  "bwv1014-1": 52, "bwv1014-2": 112 /* 𝅗𝅥 = 56 */, "bwv1014-3": 62, "bwv1014-4": 112,
  "bwv1015-1": 78 /* ♩. = 52 */, "bwv1015-2": 112, "bwv1015-3": 60, "bwv1015-4": 132 /* 𝅗𝅥 = 66 */,
  // D1681: batch 2's other keyboard pieces (editorial, quarter notes a minute; the prints mark none; 3/8 and 9/8 pieces by the dotted pulse).
  "bwv924": 72,
  "bwv926": 88,
  "bwv928": 72,
  "bwv933": 76,
  "bwv934": 88,
  "bwv935": 88,
  "bwv936": 80,
  "bwv937": 76,
  "bwv938": 88,
  "bwv939": 76,
  "bwv940": 72,
  "bwv941": 88,
  "bwv942": 80,
  "bwv943": 88,
  "bwv952": 84,
  "bwv953": 80,
  "bwv914": 84, "bwv917": 66,
  "bwv927": 84,
  "bwv929": 76,
  "bwv931": 72,
  "bwv961": 84,
  // D2084: BWV 904 whole (editorial, quarter notes a minute): the 2/2 Fantasia at half = 60 (3:42) and the Fugue at 72 (4:27), 8:09 together, inside the seven to eleven minutes
  // of the harpsichord recordings a web search reports from bach-cantatas.com (the page itself not read). The fragment's 72 was the half note's speed read as the quarter's.
  "bwv904": 120, "bwv904-2": 72,
  // D1683: editorial guesses (quarter notes a minute; the 3/8 fughetta by its eighths in threes).
  "bwv902-1": 80, "bwv902-2": 96, "bwv925": 88,
  "bwv895-1": 80,
  "bwv895-2": 72,
  "bwv944-1": 60,
  "bwv944-2": 84,
  "bwv971-1": 112, "bwv971-2": 60, "bwv971-3": 176 /* 𝅗𝅥 = 88 */,
  // D1700: the organ trio sonatas, BWV 528 and 529 (editorial, quarter notes a minute; Adagio about 56, Vivace 120, Andante 60, Allegro of 528 3/8 at ♪. = 66,
  // 529 I Allegro ♩ = 120, II Largo 6/8 at ♪ = 126, III Allegro 2/4 at ♩ = 120). Organists take about these.
  "bwv525-1": 100, "bwv525-2": 54, "bwv525-3": 126, "bwv1039-1": 63, "bwv1039-2": 120, "bwv1039-3": 56, "bwv1039-4": 168,
  "bwv528-1": 120, "bwv528-2": 60, "bwv528-3": 132,
  // D1865: Partita 1 for solo violin, BWV 1002 (editorial, quarter notes a minute; the print marks none; the Mutopia MIDI's 32, 76, 130, 109, 55, 140, 140, 160 are a typesetter's placeholders; the 9/8 Borea by its dotted pulse ♩. = 60).
  // D1866: Sonata 1 for solo violin, BWV 1001 (editorial; the print marks none; the 12/8 Siciliana and the 3/8 Presto by the dotted pulse).
  "bwv1001-1": 48, "bwv1001-2": 84, "bwv1001-3": 54, "bwv1001-4": 80,
  "bwv1003-1": 48, "bwv1003-2": 84, "bwv1003-3": 60, "bwv1003-4": 88,
  "bwv1004-1": 80, "bwv1004-2": 72, "bwv1004-3": 56, "bwv1004-4": 66, "bwv1004-5": 60, // D1868, editorial guesses
  "bwv1005-1": 48, "bwv1005-2": 80, "bwv1005-3": 46, "bwv1005-4": 100, // D1869, editorial guesses
  "bwv1006a-1": 100, "bwv1006a-2": 66, "bwv1006a-3": 104, "bwv1006a-4": 120, "bwv1006a-5": 120, "bwv1006a-6": 108, "bwv1006a-7": 100, "bwv1027-1": 54, "bwv1027-2": 108, "bwv1027-3": 60, "bwv1027-4": 76, "bwv1000-1": 80, // Dnew-imports-dec7b-1, editorial guesses, as 1006
  "bwv1006-1": 100, "bwv1006-2": 66, "bwv1006-3": 104, "bwv1006-4": 120, "bwv1006-5": 120, "bwv1006-6": 108, "bwv1006-7": 100, "bwv1007-1": 80, "bwv1007-2": 70, "bwv1007-3": 80, "bwv1007-4": 60, "bwv1007-5": 120, "bwv1007-6": 120, "bwv1007-7": 120, "bwv1008-1": 80, "bwv1008-2": 66, "bwv1008-3": 80, "bwv1008-4": 56, "bwv1008-5": 120, "bwv1008-6": 120, "bwv1008-7": 120, "bwv1009-1": 120, "bwv1009-2": 84, "bwv1009-3": 120, "bwv1009-4": 60, "bwv1009-5": 120, "bwv1009-6": 120, "bwv1010-1": 110, "bwv1010-2": 84, "bwv1010-3": 100, "bwv1010-4": 60, "bwv1010-5": 120, "bwv1010-6": 120, "bwv1010-7": 120, "bwv1011-1": 80, "bwv1011-2": 84, "bwv1011-3": 96, "bwv1011-4": 56, "bwv1011-5": 120, "bwv1011-6": 120, "bwv1011-7": 120, "bwv1012-1": 100, "bwv1012-2": 70, "bwv1012-3": 100, "bwv1012-4": 56, "bwv1012-5": 120, "bwv1012-6": 120, "bwv1012-7": 120, "bwv1030-1": 68, "bwv1030-2": 60, "bwv1030-3": 120, "bwv1017-1": 52, "bwv1017-2": 112, "bwv1017-3": 54, "bwv1017-4": 100, // D1872/D1876, editorial guesses (the print's MIDI tempi, 60/140/80, are placeholders)
  //  // D1871, the typesetter's MIDI tempi (editorial; the print marks none; quarter notes a minute)
  // D1870, editorial guesses (quarter notes a minute; the print marks none)
  "bwv1002-1": 60, "bwv1002-2": 72, "bwv1002-3": 120, "bwv1002-4": 100, "bwv1002-5": 56, "bwv1002-6": 90, "bwv1002-7": 84, "bwv1002-8": 96,
  // D1703: BWV 526 (Vivace ♩ 120, Largo 54, Allegro 132), 527 (Andante 72, Adagio e dolce 6/8 60, Vivace 96), 530 (Vivace 120, Lento 6/8 60, Allegro 126), editorial.
  "bwv526-1": 120, "bwv526-2": 54, "bwv526-3": 132, "bwv527-1": 72, "bwv527-2": 60, "bwv527-3": 96, "bwv530-1": 120, "bwv530-2": 60, "bwv530-3": 126,
  "bwv529-1": 120, "bwv529-2": 63, "bwv529-3": 120,
  // D754: the Albinoni Fugue (harpsichordists about ♩ 66-80).
  "bwv951": 72,
  // D755: the C minor Fantasia and its unfinished Fugue (editorial).
  "bwv906-1": 84,
  "bwv906-2": 72,
  // D757: the Goldberg Variations (editorial: harpsichordists' usual pace, quarter notes a minute).
  "bwv988-00": 56,
  "bwv988-01": 84,
  "bwv988-02": 80,
  "bwv988-03": 66, /* ♩. = 44 */
  "bwv988-04": 90, /* ♩. = 60 */
  "bwv988-05": 120,
  "bwv988-06": 81, /* ♩. = 54 */
  "bwv988-07": 90, /* ♩. = 60 */
  "bwv988-08": 100,
  "bwv988-09": 66,
  "bwv988-10": 120, /* 𝅗𝅥 = 60 */
  "bwv988-11": 84, /* ♩. = 56 */
  "bwv988-12": 80,
  "bwv988-13": 54,
  "bwv988-14": 104,
  "bwv988-15": 54,
  "bwv988-16": 76, /* the Ouverture 𝅗𝅥 = 38, its 3/8 fugue ♩. = 51: one tempo for both, D757 */
  "bwv988-17": 100,
  "bwv988-18": 112, /* 𝅗𝅥 = 56 */
  "bwv988-19": 100, /* ♩. = 67 */
  "bwv988-20": 96,
  "bwv988-21": 60,
  "bwv988-22": 112, /* 𝅗𝅥 = 56 */
  "bwv988-23": 96,
  "bwv988-24": 75, /* ♩. = 50 */
  "bwv988-25": 40,
  "bwv988-26": 92,
  "bwv988-27": 84, /* ♩. = 56 */
  "bwv988-28": 84,
  "bwv988-29": 92,
  "bwv988-30": 76,
  // D756: the E-flat Prelude, Fugue and Allegro (lutenists and harpsichordists about ♩. 56-66, ♩ 72-92, ♩. 60-76).
  "bwv998-1": 90 /* ♩. = 60 */, "bwv998-2": 80, "bwv998-3": 99 /* ♩. = 66 */,
  // D1085: French Suite 5 (editorial, one tempo a dance, no tempo map: the dances keep their pace; quarter notes a minute, the usual pace of the
  // dance on harpsichord recordings: the Allemande about ♩ 60-72, the Courante ♩ 80-92, the Sarabande ♩ 54-60, the Gavotte 𝅗𝅥 about 50-56,
  // the Bourrée 𝅗𝅥 about 52-58, the Loure ♩ 54-60, the Gigue ♩. about 66-76 in 12/16: three quarters a bar at ♩ 132).
  "bwv816-1": 66, "bwv816-2": 84, "bwv816-3": 60, "bwv816-4": 100, "bwv816-5": 108, "bwv816-6": 56, "bwv816-7": 132,
  // D1684: the French Overture, BWV 831 (editorial, quarter notes a minute: Ouverture grave, then dances at the usual harpsichord pace; Passepieds ♩. about 57).
  "bwv831-1": 60, "bwv831-2": 108, "bwv831-3": 120, "bwv831-4": 120, "bwv831-5": 86, "bwv831-6": 86, "bwv831-7": 45, "bwv831-8": 144, "bwv831-9": 144, "bwv831-10": 96, "bwv831-11": 90,
  // D1101: the Prelude in G minor, BWV 930 (editorial, quarter notes a minute: the print has no tempo word; the file's Presto ♩ = 184 is its typesetter's, too fast for the right hand's leaps).
  "bwv930": 120,
  // D1116: the Orgelbüchlein, Christmas (editorial, quarter notes a minute, the research's usual tempi: docs/research/ORGELBUECHLEIN.md §3; 610 Bach's Largo, ♩ = 40, the game's floor).
  "bwv603": 110 /* 𝅗𝅥 = 55 */, "bwv604": 50, "bwv605": 72, "bwv606": 56, "bwv607": 120 /* 𝅗𝅥 = 60 */, "bwv608": 150 /* 𝅗𝅥 = 75 */,
  // D1117: the Passacaglia and Fugue in C minor (editorial, ♩ = 72: the research's usual range ♩ = 66-80; one tempo for both halves).
  "bwv582": 72,
  // D1129: the St Anne fugue (editorial: section I's alla breve 4/2 at 𝅗𝅥 = 56, i.e. 112 quarter notes a minute, as organists commonly take the
  // stile antico); sections II and III by the piece's own tempo map (data/tempi/tempo-maps.json), the proportions the owner's choice by ear (D1130).
  "bwv552-2": 112 /* 𝅗𝅥 = 56 */,
  // D1144: the St Anne prelude (editorial, 𝅗𝅥 = 54: a French overture on the full organ, its dotted figures and semiquaver fugue at one pace; organists take about 𝅗𝅥 = 48-60).
  "bwv552-1": 108 /* 𝅗𝅥 = 54 */,
  // D1155: the organ fugues (editorial, quarter notes a minute; no tempo words in the print): 537 alla breve 𝅗𝅥 = 58 (a grave, chromatic fugue, about 4½
  // minutes); 542 ♩ = 76 (about 6 minutes); 543 in 6/8 ♩. = 72 (about 4 minutes); 544 ♩ = 72, calm (about 5 minutes); 578 ♩ = 72 (about 4 minutes).
  "bwv537": 116 /* 𝅗𝅥 = 58 */, "bwv542": 76, "bwv543-2": 108 /* ♩. = 72 */, "bwv544": 72, "bwv578": 72, "bwv533-1": 96, "bwv533-2": 84, "bwv536-1": 72, "bwv536-2": 96, "bwv565": 80, "bwv568": 69, "bwv693": 60, "bwv727": 56, "bwv721": 60, "bwv734": 60, "bwv735": 72, "bwv751": 60, "bwv720": 72, "bwv723": 66, "bwv724": 84,
  // D2003: the PDMX organ works (EDITORIAL GUESSES, quarter notes a minute; the print has no tempo words, only 572's French ones, which one tempo cannot follow): 531 prelude 66, fugue 72; 540 toccata in 3/8 at ♪ = 180 (quarter 90, about 7 minutes), fugue 2/2 at 𝅗𝅥 = 52; 549 prelude 72, fugue 76; 569 ♩ = 84 (about 5 minutes); 572 a middle 80 for Très vitement (♩. = 53), Gravement and Lentement alike.
  "bwv531-1": 66, "bwv531-2": 72, "bwv540-1": 90, "bwv540-2": 104, "bwv549-1": 72, "bwv549-2": 76, "bwv569": 84, "bwv572": 80,
  // D1143: Clavier-Übung III's "Allein Gott" settings (editorial; the print has no tempo words): the trio 676 in 6/8 at ♩. = 56 (84 quarter notes a
  // minute: about 4½ minutes, as organists commonly take it, an easy-going pastorale, not a gigue); the fughetta 677 at ♩ = 76 (about a minute, its
  // detached quavers clear; Mutopia's own MIDI tempo too).
  "bwv676": 84 /* ♩. = 56 */,
  "bwv677": 76,
  // D1160: the manualiter settings (editorial, quarter notes a minute; the print has no tempo words; ten pieces from about a minute to four): the small Kyries 672
  // ♩ = 72, 673 (6/8) ♩. = 50, 674 (9/8) ♩. = 60; 675's triplet runs ♩ = 72; the fughetta 679 (12/8) ♩. = 72; 681's French overture ♩ = 66; 683 (6/8, the hymn in
  // dotted crotchets) ♩. = 40; 685 ♩ = 60; 687 (Wolfram's 2/4: the hymn in minims) ♩ = 60; the fugue 689 ♩ = 66 (about four minutes).
  "bwv672": 72, "bwv673": 75 /* ♩. = 50 */, "bwv674": 90 /* ♩. = 60 */, "bwv675": 72, "bwv679": 108 /* ♩. = 72 */, "bwv681": 66, "bwv683": 60 /* ♩. = 40 */,
  "bwv685": 60, "bwv687": 60, "bwv689": 66,
  // D1202: the large cantus settings (editorial; no tempo words in the print): the stile antico Kyrie and Christe (669, 670, 4/2) at 𝅗𝅥 = 52 and the
  // pleno Kyrie 671 at 𝅗𝅥 = 52 (about 3, 4½ and 4½ minutes); 678 (6/4) ♩ = 72 (about 5 minutes); 680 ♩ = 72 (about 3 minutes); 682 ♩ = 46, slow (about 6 minutes).
  // D1203: 684 ♩ = 80 (the research's estimate), 686 ♩ = 86 (𝅗𝅥 = 43: about 5 minutes for the 54 bars as played once), 688 ♩ = 76 (the semiquaver leaps stay under 5.5 notes a second).
  "bwv684": 80, "bwv686": 86, "bwv688": 76,
  "bwv669": 104, "bwv670": 104, "bwv671": 104, "bwv678": 72, "bwv680": 72, "bwv682": 46,
  "bwv609": 60, "bwv610": 40, "bwv611": 60, "bwv612": 100,
  // D1154: the Orgelbüchlein, Advent, New Year and Candlemas (editorial, quarter notes a minute, the research's durations over the bars played: docs/research/ORGELBUECHLEIN.md §3).
  // 599 and 614 sit at the game's floor of 40 (614's estimate, 2:00 for 13 bars, would be ♩ 24: the floor holds); 600 𝅗𝅥 = 50, 615 𝅗𝅥 = 75, 617 𝅗𝅥. = 37 (the note-rate cap lowers the busy ones).
  "bwv599": 40, "bwv600": 100, "bwv601": 60, "bwv602": 50, "bwv613": 70, "bwv614": 40, "bwv615": 150, "bwv616": 60, "bwv617": 110,
  // D1845: the Orgelbüchlein, Passion to Trinity and the catechism chorales, BWV 618-644 (editorial, quarter notes a minute, the print has no tempo words; the note-rate cap lowers the busy ones).
  "bwv618": 56, "bwv619": 90, "bwv620": 60, "bwv621": 60, "bwv622": 50, "bwv623": 66, "bwv624": 66, "bwv625": 72, "bwv626": 84,
  "bwv627": 66, "bwv628": 90, "bwv629": 90, "bwv630": 100, "bwv631a": 72, "bwv632": 60, "bwv633": 60, "bwv634": 60, "bwv635": 66,
  "bwv636": 60, "bwv637": 60, "bwv638": 72, "bwv639": 50, "bwv640": 56, "bwv641": 66, "bwv642": 66, "bwv643": 60, "bwv644": 60,
  // D1847: the Leipzig Chorales, BWV 651-668 (editorial, quarter notes a minute; the print has no tempo words; the note-rate cap lowers the busy ones).
  "bwv651": 66, "bwv652": 60, "bwv653": 60, "bwv654": 60, "bwv655": 66, "bwv656": 56, "bwv657": 60, "bwv658": 66, "bwv659": 56,
  "bwv660": 60, "bwv661": 66, "bwv662": 50, "bwv663": 60, "bwv664": 56, "bwv665": 66, "bwv666": 66, "bwv667": 50, "bwv668": 56,
  // D1120: the Schübler Chorales (editorial, quarter notes a minute; the print has no tempo words): Wachet auf ♩ = 66 (organists commonly take it about 60-72).
  "bwv645": 66,
  // D1122: Ach bleib bei uns ♩ = 66; Kommst du nun, Jesu (9/8) ♩. = 56 (the file's own MIDI ♩. = 60; organists about 50-60).
  "bwv649": 66, "bwv650": 84 /* ♩. = 56 */,
  // D1123: Wo soll ich fliehen hin ♩ = 66; Wer nur den lieben Gott ♩ = 60; Meine Seele (6/8) ♩. = 40.
  "bwv646": 66, "bwv647": 60, "bwv648": 60 /* ♩. = 40 */,
  // D1096: Kyrie I (4/4; the long fugue's Largo ed uno poco piano, editorial ♩ = 66: the reference; its first four bars are an Adagio at ♩ = 40, by the tempo map).
  "bwv232-01": 66 /* ♩ = 66 */,
  // D1100: the remaining choruses (editorial, quarter notes a minute, the beat in the comment): Gloria 3/8 (♩. = 60), Et in terra pax ♩ = 72, Qui tollis ♩ = 54, Cum Sancto 3/4 ♩ = 100,
  // Patrem 2/2 𝅗𝅥 = 80, Crucifixus 3/2 𝅗𝅥 = 40, Et resurrexit 3/4 ♩ = 100, Et expecto 2/2 (Vivace e Allegro) 𝅗𝅥 = 84, Sanctus ♩ = 63, Pleni sunt coeli 3/8 ♩. = 66, Osanna 3/8 ♩. = 66.
  "bwv232-04": 90 /* ♩. = 60 */, "bwv232-05": 72 /* ♩ = 72 */, "bwv232-09": 54 /* ♩ = 54 */, "bwv232-12": 100 /* ♩ = 100 */,
  "bwv232-14": 160 /* 𝅗𝅥 = 80 */, "bwv232-17": 80 /* 𝅗𝅥 = 40 */, "bwv232-18": 100 /* ♩ = 100 */, "bwv232-21": 168 /* 𝅗𝅥 = 84 */,
  "bwv232-22": 63 /* ♩ = 63 */, "bwv232-22b": 99 /* ♩. = 66 */, "bwv232-23": 99 /* ♩. = 66 */,
  // D1091: Kyrie II of the Mass in B minor (4/2; the listening page's tempo, half note = 72, i.e. 144 quarter notes a minute).
  "bwv232-03": 144 /* 𝅗𝅥 = 72 */,
  // D1092: Gratias and Dona nobis pacem (alla breve, 4/2; editorial, half note = 60, i.e. 120 quarter notes a minute).
  "bwv232-07": 120 /* 𝅗𝅥 = 60 */, "bwv232-27": 120 /* 𝅗𝅥 = 60 */,
  // D1094: the Mass's arias and smaller choruses (editorial: a moderate, historically informed pace; quarter notes a minute, the beat in the comment).
  "bwv232-02": 66 /* ♩ = 66 */, "bwv232-06": 92 /* ♩ = 92 */, "bwv232-08": 72 /* ♩ = 72 */, "bwv232-10": 75 /* ♩. = 50 */, "bwv232-11": 108 /* ♩ = 108 */,
  "bwv232-13": 132 /* 𝅗𝅥 = 66 */, "bwv232-15": 72 /* ♩ = 72 */, "bwv232-16": 50 /* ♩ = 50 */, "bwv232-19": 72 /* ♩. = 48 */, "bwv232-20": 152 /* 𝅗𝅥 = 76 */,
  "bwv232-24": 60 /* ♩ = 60 */, "bwv232-26": 50 /* ♩ = 50 */,
  // The Concerto for Two Violins: moderate, historically informed (period bands play I at about ♩ = 100-112,
  // II at ♩. = 40-46, III at ♩ = 126-144).
  "bwv1043-1": 96, "bwv1043-2": 60 /* ♩. = 40 */, "bwv1043-3": 120,
  // D341: the motet BWV 228 (choirs' usual pace: the double-choir opening ♩ 84, the fugue under the chorale ♩ 72);
  // the cantata BWV 54 (the first aria's slow ♩ 56; the fugal aria alla breve, 𝅗𝅥 = 56).
  "bwv228-1": 84, "bwv228-2": 72, "bwv54-1": 56, "bwv54-3": 112,
};
/**
 * Dnew-dance-tempi-1 (owner, 6 Dec: "just make their default time as fast as canonical recordings"): the gavottes, bourrées, French courantes,
 * Italian correntes and passepieds of MORE BACH play at the tempo of canonical (period-instrument) recordings, quarter notes a minute, by piece.
 * They are NEVER lowered for playability (neither the 5.5 notes-a-second cap nor the 75% floor): the busiest ones pass 10 notes a second at the
 * default, the owner's choice. The slider's ceiling stays by load (150% at least). Pieces already at recording pace (nine) are not listed.
 */
const DANCE_DEFAULT: Record<string, number> = { "bwv816-2": 104, "bwv807-3": 112, "bwv809-3": 112, "bwv813-2": 104, "bwv814-2": 120, "bwv815-2": 104, "bwv817-2": 104, "bwv826-3": 112, "bwv828-3": 112, "bwv1007-3": 100, "bwv1008-3": 100, "bwv1010-3": 104, "bwv1011-3": 108, "bwv1012-3": 112, "bwv827-3": 126, "bwv829-3": 112, "bwv830-3": 96, "bwv1004-2": 108, "bwv816-4": 120, "bwv811-6": 120, "bwv811-7": 120, "bwv815-4": 120, "bwv817-4": 120, "bwv830-6": 120, "bwv1006-3": 132, "bwv1011-6": 120, "bwv1012-5": 128, "bwv1012-6": 128, "bwv816-5": 132, "bwv806-8": 132, "bwv806-9": 132, "bwv807-5": 132, "bwv807-6": 132, "bwv817-7": 132, "bwv1006-6": 132, "bwv1009-5": 132, "bwv1010-5": 132, "bwv1010-6": 132, "bwv810-5": 100, "bwv810-6": 100, "bwv829-6": 100, "bwv831-5": 100, "bwv831-6": 100 };
/**
 * D2102, SUITES MEASURED FROM RECORDINGS: each movement's median over the performers of data/tempi/<bwv>-recordings.csv (track durations, the
 * quarter notes played by the repeats each takes), in place of the values above, which were from memory. All movements of the suite, by D2028's rule
 * and D1175's: never lowered for playability. One suite at a time (the English Suites: 806 to 811; French Suites 1 to 6: 812 to 817; the Partitas: 825).
 */
Object.assign(DANCE_DEFAULT, { "bwv806-1": 102, "bwv806-2": 56, "bwv806-3": 137, "bwv806-4": 133, "bwv806-5": 133, "bwv806-6": 133, "bwv806-7": 45, "bwv806-8": 200, "bwv806-10": 90 }); // Courante II and its Doubles: one speed, one piece in the print
Object.assign(DANCE_DEFAULT, { "bwv807-1": 103, "bwv807-2": 49, "bwv807-3": 156, "bwv807-4": 45, "bwv807-5": 199, "bwv807-7": 197 });
Object.assign(DANCE_DEFAULT, { "bwv808-1": 97, "bwv808-2": 52, "bwv808-3": 152, "bwv808-4": 43, "bwv808-5": 169, "bwv808-7": 183 });
Object.assign(DANCE_DEFAULT, { "bwv809-1": 94, "bwv809-2": 50, "bwv809-3": 142, "bwv809-4": 43, "bwv809-5": 137, "bwv809-7": 187 });
Object.assign(DANCE_DEFAULT, { "bwv810-1": 96, "bwv810-2": 44, "bwv810-3": 149, "bwv810-4": 47, "bwv810-5": 94, "bwv810-7": 94 });
Object.assign(DANCE_DEFAULT, { "bwv811-1": 104, "bwv811-2": 44, "bwv811-3": 160, "bwv811-4": 105, "bwv811-5": 105, "bwv811-6": 144, "bwv811-8": 92 });
Object.assign(DANCE_DEFAULT, { "bwv812-1": 47, "bwv812-2": 127, "bwv812-3": 44, "bwv812-4": 136, "bwv812-6": 73 });
Object.assign(DANCE_DEFAULT, { "bwv813-1": 46, "bwv813-2": 158, "bwv813-3": 43, "bwv813-4": 87, "bwv813-5": 125, "bwv813-6": 101 });
Object.assign(DANCE_DEFAULT, { "bwv814-1": 54, "bwv814-2": 143, "bwv814-3": 44, "bwv814-4": 163, "bwv814-5": 153, "bwv814-7": 90 });
Object.assign(DANCE_DEFAULT, { "bwv815-1": 51, "bwv815-2": 103, "bwv815-3": 45, "bwv815-4": 123, "bwv815-5": 95, "bwv815-6": 93, "bwv815-7": 144 });
Object.assign(DANCE_DEFAULT, { "bwv816-1": 50, "bwv816-2": 100, "bwv816-3": 51, "bwv816-4": 158, "bwv816-5": 169, "bwv816-6": 87, "bwv816-7": 91 });
Object.assign(DANCE_DEFAULT, { "bwv817-1": 68, "bwv817-2": 106, "bwv817-3": 41, "bwv817-4": 135, "bwv817-5": 90, "bwv817-6": 100, "bwv817-7": 204, "bwv817-8": 110 });
Object.assign(DANCE_DEFAULT, { "bwv825-1": 39, "bwv825-2": 74, "bwv825-3": 121, "bwv825-4": 31, "bwv825-5": 144, "bwv825-7": 158 });
Object.assign(DANCE_DEFAULT, { "bwv826-1": 100, "bwv826-2": 48, "bwv826-3": 118, "bwv826-4": 36, "bwv826-5": 110, "bwv826-6": 98 }); // D2149: the medians of data/tempi/826-recordings.csv; the Sinfonia's is its Allegro's, the other two parts by data/tempi/tempo-maps.json
Object.assign(DANCE_DEFAULT, { "bwv827-1": 73, "bwv827-2": 34, "bwv827-3": 104, "bwv827-4": 40, "bwv827-5": 113, "bwv827-6": 113, "bwv827-7": 157 }); // D2152: the medians of data/tempi/827-recordings.csv
Object.assign(DANCE_DEFAULT, { "bwv828-1": 133, "bwv828-2": 47, "bwv828-3": 132, "bwv828-4": 95, "bwv828-5": 36, "bwv828-6": 116, "bwv828-7": 114 }); // D2155: the medians of data/tempi/828-recordings.csv
Object.assign(DANCE_DEFAULT, { "bwv829-1": 112, "bwv829-2": 46, "bwv829-3": 107, "bwv829-4": 53, "bwv829-5": 157, "bwv829-6": 85, "bwv829-7": 91 }); // D2158: the medians of data/tempi/829-recordings.csv
Object.assign(DANCE_DEFAULT, { "bwv830-1": 61, "bwv830-2": 41, "bwv830-3": 72, "bwv830-4": 152, "bwv830-5": 30, "bwv830-6": 124, "bwv830-7": 133 }); // D2161: the medians of data/tempi/830-recordings.csv
Object.assign(DANCE_DEFAULT, { "bwv831-1": 132, "bwv831-2": 127, "bwv831-3": 140, "bwv831-5": 81, "bwv831-7": 45, "bwv831-8": 186, "bwv831-10": 122, "bwv831-11": 97 }); // D2164: the French Overture, medians of up to 15 recordings (data/tempi/831-recordings.csv); the Ouverture's is its fast part
/**
 * D733: where the reference (lowered for the load) is faster than every recording measured (data/tempi/inv-recordings.csv,
 * track durations on Apple Music's store pages, 14 complete sets of the Inventions and Sinfonias), NORMAL is the
 * fastest of them, floored: Invention 9 (fastest 66.5, the reference 72) and Sinfonia 4 (50.6, the reference 60). The
 * reference itself (`median`: difficulty and stars) is unchanged. D783: and BWV 998's Fugue (data/tempi/998-recordings.csv:
 * fastest 78.98, the reference 80).
 */
// D2024 (owner, 6 Dec): Canon a 2 violini in unisono 1.4x the old default (60 -> 84); the reference stays 60.
const OWNER_NORMAL: Record<string, number> = { "bwv1079-3b": 84, "bwv998-2": 105 }; // (D2023/D2024: two sessions each declared this; merged into one)
const RECORDED_MAX: Record<string, number> = { bwv780: 66, bwv790: 50, "bwv998-2": 78 };
/**
 * D2023: NORMAL set by the owner's ear, overriding every rule above (6 Dec 2026, BWV 998's Fugue on SALSA:
 * "sounds nice", wants ♩ = 105, about x1.34 the 78 it had). The reference (`median`) stays 80.
 */
/**
 * D1175: pieces never slowed for playability (the owner, 1 Dec 2026: "slowing down a piece … to make it playable is prohibited"; "put 543
 * back at 72 with shared runs"): NORMAL is the reference; the runs too quick for the player are shared with the band instead (the
 * player strikes every other note, the band sounds the ones between: src/bench/shared-runs.ts).
 */
// D1201: and the organ works the busiest rule had slowed (the owner, 1 Dec 2026: "proceed with the organ works"; the rule above): the
// Orgelbüchlein's 607, 612, 616, 617, the Schübler 650, Clavier-Übung III's 675 and 676.
const NEVER_SLOWED = new Set(["bwv543-2", "bwv607", "bwv612", "bwv616", "bwv617", "bwv650", "bwv675", "bwv676", "bwv669", "bwv670", "bwv671", "bwv678", "bwv680", "bwv682", "bwv684", "bwv686", "bwv688"]);
/** The chorales: the chorale mode's ♩ = 60; a chorale in 3/2 at 𝅗𝅥 = 40. */
const choraleRef = (p: Piece) => (p.meter === "3/2" ? 80 : 60);

/** The busiest voice's 90th-percentile onsets a second (2-second window, every 0.5 s) at ♩ = 60 (compute.ts's). */
function busiest60(f: Piece): number {
  let worst = 0;
  for (const v of f.voices) {
    const ons = [...new Set(v.map((n) => n[0]))].sort((a, b) => a - b).map((t) => t / f.tpq);
    if (ons.length < 2) continue;
    const d: number[] = [];
    let a = 0;
    let b = 0;
    for (let t = ons[0]; t < ons[ons.length - 1]; t += 0.5) {
      while (a < ons.length && ons[a] < t) a++;
      while (b < ons.length && ons[b] < t + 2) b++;
      d.push((b - a) / 2);
    }
    const s = d.sort((x, y) => x - y);
    worst = Math.max(worst, s[Math.min(s.length - 1, Math.floor(0.9 * s.length))]);
  }
  return worst;
}

/** The conventional beat of a meter (compute.ts's beatUnit; 12/8, 9/16 added). */
function beatUnit(meter: string): { unit: string; perQuarter: number } {
  const [n, d] = meter.split("/").map(Number);
  if (d === 2) return { unit: "𝅗𝅥", perQuarter: 0.5 };
  if (d === 4) return n === 6 ? { unit: "𝅗𝅥.", perQuarter: 1 / 3 } : { unit: "♩", perQuarter: 1 };
  if (d === 8) return n % 3 === 0 && n > 3 ? { unit: "♩.", perQuarter: 2 / 3 } : { unit: "♪", perQuarter: 2 };
  if (d === 16) return { unit: "♪.", perQuarter: 4 / 3 };
  throw new Error(meter);
}

const GAME_LOAD = 5.5, FLOOR_SHARE = 0.75;
const SLOW_SHARE = 0.62, MIN_SHARE = 0.45, LOAD = 3.0, FLOOR = 30;
const even = (x: number) => Math.round(x / 2) * 2;

const out: string[] = [];
for (const f of pieces) {
  const concerto = f.collection === "hconcerto";
  const ref = f.id.startsWith("chor") ? choraleRef(f) : concerto ? CONCERTO_REFERENCE[f.id] : (DANCE_DEFAULT[f.id] ?? REFERENCE[f.id] ?? suiteRef(f));
  if (!ref) throw new Error(`no reference tempo for ${f.id}`);
  // D348: a concerto movement by the lines the player may take, and the cap holds (no floor): the busiest at most 5.5 notes a second.
  const l = concerto ? busiestOf(f, f.playable) : busiest60(f);
  const normal = OWNER_NORMAL[f.id] ?? (NEVER_SLOWED.has(f.id) || f.id in DANCE_DEFAULT ? ref : Math.min(
    RECORDED_MAX[f.id] ?? Infinity,
    concerto ? Math.min(ref, Math.floor((CONCERTO_LOAD / l) * 60)) : Math.round(Math.max(FLOOR_SHARE * ref, Math.min(ref, (GAME_LOAD / l) * 60))),
  ));
  const slow = Math.max(FLOOR, even(Math.max(MIN_SHARE * normal, Math.min(SLOW_SHARE * normal, (LOAD / l) * 60))));
  const { unit, perQuarter } = beatUnit(f.meter);
  const t = {
    normal, median: ref, slow, unit, unitBpm: { normal: Math.round(normal * perQuarter), slow: Math.round(slow * perQuarter) },
    n: 0, iqr: [ref, ref], range: [ref, ref], busiest: Math.round(l * (normal / 60) * 10) / 10, flag: "editorial",
  };
  out.push(`  ${JSON.stringify(f.id)}: ${JSON.stringify(t)}`);
  if (!f.id.startsWith("chor") || f.id === "chor001") console.log(`${f.id.padEnd(14)} ${f.meter.padEnd(5)} ref ${ref} normal ${normal} slow ${slow} (${unit} ${t.unitBpm.normal}) busiest ${t.busiest}/s`);
}
writeFileSync(new URL("data/tempi/more-bach.json", ROOT), `{\n${out.join(",\n")}\n}\n`);
console.log(`wrote data/tempi/more-bach.json: ${out.length} pieces`);
