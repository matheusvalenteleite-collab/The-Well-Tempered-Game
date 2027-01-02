/**
 * D640-D642: THE AUDITS OVER EVERY PLAYABLE PIECE. D631's written octave and D635's stretch held beyond the 48 fugues: the
 * preludes and the Art of Fugue's XIV (pieces.json), the tutorial's pieces, MORE BACH (more-bach.json), the harpsichord
 * concertos (concertos.json) and the chorales (chorales.json), each on every sound a player can choose for it (one list
 * for every piece: PlayPop.tsx POP_SOUNDS) and the trials (tools/touch/stretch/collections.ts).
 *
 * Beyond the 48 a stretched read (more than STRETCH_MAX from a recording) is allowed by rule, not by a list (D641): it is
 * on the bass (which keeps its instrument), on a kept instrument within KEPT_MAX (VAUDEVILLE's xylophone on its line), or
 * on an upper voice whose instrument is the band's best for that line (the seats as tools/touch/octaves/seats.ts
 * seatsForPieces chooses them: no other instrument of the band leaves fewer notes stretched, its doubling parts counted).
 * The totals are held exactly here, so that any change is seen.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { STRETCH_MAX } from "../src/touch/sampled.ts";
import { OCTAVE_SEATS } from "../src/touch/octave-seats.ts";
import { SEATS as MORE_SEATS } from "../src/touch/seats/more-bach.ts";
import { SEATS as CONCERTO_SEATS } from "../src/touch/seats/concertos.ts";
import { SEATS as CHORALE_SEATS } from "../src/touch/seats/chorales.ts";
import { PRESET_MB, RESIDENT_MB, presetBudget } from "../src/touch/budget.ts";
import { loadExtras } from "../src/touch/fugue.ts";
import { AUDIT_SOUNDS } from "../tools/touch/octaves/audit.ts";
import { KEPT_MAX, STRETCH_KEPT, seatsForPieces } from "../tools/touch/octaves/seats.ts";
import { COLLECTIONS, auditCollection } from "../tools/touch/stretch/collections.ts";

/** D640: each collection's notes stretched and past their set's declared reach (all of them stretched ones), after D641-D642. */
const TOTALS: Readonly<Record<string, { pieces: number; stretched: number; undeclared: number }>> = {
  "WTC preludes": { pieces: 48, stretched: 191, undeclared: 69 }, // D1265: VAUDEVILLE retired: its xylophone's 111 stretched notes and 4 past its reach gone (each count exactly VAUDEVILLE's share). D1011: STRING CONSORT's TinySOL cello recorded to D#5 (II/21's G5 read 4 up, not 7): 1 fewer stretched, 1 fewer past its reach. D961: II/3's pedal back in its bass (the soprano no longer reaching C#2): 28 fewer stretched, 6 fewer past their reach. D957: Book II nos. 14, 16, 17, 19, 22 re-voiced: 17 more stretched, none more past their reach. D953: Book II nos. 1, 3, 4, 5, 9, 11 re-voiced: 26 more stretched, 10 more past their reach (each by rule, beyond STRETCH_MAX). D888: Book I nos. 16, 18, 19, 22, 23, 24 re-voiced: 16 more stretched, 6 more past their reach (each by rule, beyond STRETCH_MAX). D881: Book I nos. 7-10 and 12 re-voiced (their new inner voices seated): 21 more stretched, none more past their reach. D890: PET SOUNDS, TRACKER and MEGA FM withdrawn: 6 fewer stretched, 6 fewer past their reach
  "other fugues": { pieces: 1, stretched: 0, undeclared: 0 },
  tutorial: { pieces: 1, stretched: 0, undeclared: 0 }, // D1265: VAUDEVILLE's 2 gone.
  "more bach": { pieces: 561, stretched: 80822, undeclared: 4878 }, // D2159 (Partita 6's notes and voices). // D2153 (Partita 4's notes, two restored bars and voices). D2150 (Partita 3's voices and notes as the print has them) // D2147 (Partita 2's Courante in four voices; its notes as printed). D2144 (Partita 1); D2141: BWV 817's notes as printed (4 more stretched). D2135: BWV 815's notes as printed (2 more stretched). D2132: BWV 814's Menuet and Trio one piece (11 fewer stretched, 5 fewer past their reach). D2126: BWV 812's Menuets one piece. D2123: BWV 811's voices as printed (35 more stretched, 2 fewer past their reach), its Gavottes one piece. D2120: BWV 810's voices as printed (25 more stretched, 10 more past their reach), its Passepieds one piece. D2110-D2112: BWV 809's voices as printed, its Menuets one piece. D2104: BWV 808's voices as printed: 5 more past their reach. D2100: BWV 808's Gavottes one piece. D2096: BWV 808's Allemande and Courante in three voices: 3 and 5 more. D2093: BWV 54/3 on BEATLES as the owner set it, the violins on the tenor: his 194 notes over C#5 (each counted here), 5 pitches past his reach. D2079: BWV 619 pedal an octave up (58 fewer stretched, 18 fewer past reach). D2075: the 1047 trumpet an octave up (99 more stretched, 13 more past reach). Dnew-imports-dec7b: BWV 1006a, 1027, 1000 (12 pieces). D2022: the 14 big organ pieces get the Posaune 16′ (reed16; 4246 more stretched, 357 more past reach, band-only voice counted). D2003: the 8 PDMX organ pieces; D1856: BWV 734, 735, 751; D1854-D1855: BWV 693, 721, 727 (merged with Forkel 3). D1944: + BWV 997 (5 movements). D1943: + BWV 994 (1 piece, no stretch). D1865-D1878: Forkel 3 (80 pieces: the solo violin and cello works, 1030, 1017). D1853: BWV 720, 723, 724 (3 pieces).   D1852: BWV 568 (1 piece, none stretched or past reach).  D1851: BWV 565 (1 piece: 23 more stretched, 2 more past their set reach).  D1846: the Leipzig Chorales (18 pieces: 81 more stretched, 24 more past their set's reach). D1845: BWV 618-644 (27 pieces: 77 more stretched, 16 more past their set's reach, by rule; seats by tools/touch/octaves/seats.ts). D1680-D1684: batch 2 (42 pieces: 407 more stretched, 57 more past reach, by rule); D1733: 39 chordal dances split, playable lines decided per piece (+21 stretched, none undeclared); D1703: trio sonatas 525-530, 1039 (22 pieces; 17 more stretched, by rule). D1732: three more suite preludes in four voices (808-1, 806-1, 830-1: 13 more stretched). D1731: 826-6 and 828-1 (14 more stretched, 2 more past their reach). D1730: the eight fugal suite gigues in three voices (20 more stretched, 5 more past their set's reach, by rule; seats regenerated by tools/touch/octaves/seats.ts). D1590: the Italian Concerto, BWV 971 (3 pieces, 25 more stretched, 4 more past their set's reach, by rule; seats added by tools/touch/octaves/seats.ts). D1540: the keyboard suites of batch 1 (121 movements, BWV 806-811, 812-815, 817, 825-830: 110 more stretched, 28 more past their set's reach, by rule; seats added by tools/touch/octaves/seats.ts). D1265: VAUDEVILLE's 413 stretched and 39 past its reach gone. D1203: 684, 686, 688 (3 pieces, 17 notes stretched, 2 undeclared). D1202: Clavier-Übung III's six cantus settings (6 pieces, 7 notes stretched within their seats, none undeclared). D1200: the organ fugues' 16′ reed (D1173, Spec.reed16: the pedal an octave down, a band-only voice of the pedal on its own seat): 1678 more stretched and 140 more past their reach, as this audit reads every band voice on its line's instrument (as the Mass's doublings, D1088); in the game they sound only where the line-up seats them, on PIPE ORGAN's synthesized Posaune 16′. D1160: the ten manualiter settings (10 more pieces; their seats added by tools/touch/octaves/seats.ts: 5 more stretched, none more past their reach; the merged total with D1155's organ fugues, which brought the rest). D1154: the Orgelbüchlein's Advent, New Year and Candlemas preludes (9 more pieces; their seats added by tools/touch/octaves/seats.ts: 8 more stretched, by rule, 1 more past a set's reach). D1143, D1144: BWV 676, 677 and the St Anne prelude (3 more pieces; their seats added by tools/touch/octaves/seats.ts: 29 more stretched, by rule, on the sounds of other families; none more past their reach). D1137: the St Anne fugue (1 more piece; its seats regenerated: none more stretched or past its reach). D1134: the Schübler lines in pitch order (the bass last) and ZELENKA TRIO's bassoon declared to F1: 24 fewer stretched, 19 fewer past their reach. With the Schübler Chorales (D1120-D1123) merged: their stops' octaves put many notes past the sets' reach (their count, as merged; eight of their notes in 645, 646 and 649 still fail the reach rule above, as on their branch). D1126, D1127: the Orgelbüchlein's ten Christmas preludes and the Passacaglia and Fugue (11 more pieces; 60 more stretched and 16 more past their set's declared reach, by rule: the organ's low pedal and the preludes' wide tenor lines on the sounds of other families; seats added by tools/touch/octaves/seats.ts). D1101: the Prelude in G minor, BWV 930 (1 more piece; none more stretched, none more past their set's reach; one seat added). D1100: the Mass's eleven remaining choruses (11 more pieces; 38 more stretched and 16 more past their set's declared reach, by rule: the trumpets', flutes' and violins' top notes on the sounds that seat them by family; seats for 10-20 voices on every sound by family). D1096: Kyrie I, the first big chorus (1 more piece; 14 more stretched (the violins' and flutes' top notes on the sounds that seat them by family), none more past its reach; seats for thirteen voices on every sound by family). D1094: the Mass's arias and smaller choruses (12 more pieces; 130 more stretched, 32 more past their reach, by rule: the solo violin's and flute's top notes F#6-A6 and the viola/trumpet/organ lines on sounds the movements do not play on; and seven sets' reach declared a little wider in sampled.ts for the near ones: the harpsichord up 4, the consort viola and its spiccato up 5, the clarinet and the bossa alto flute up 4, the two brass trumpets up 5: data for the audits, no sound changes). D1092: Gratias and Dona nobis pacem (2 more pieces; none more stretched or past their reach; seats for nine voices on every sound). D1089: the Mass's Kyrie II (1 more piece; none more stretched or past its reach). D1085: French Suite 5's seven dances (2 more stretched, none more past their reach; seats regenerated: 12 lines). D964: the Musical Offering's canons and trio sonata (14 pieces): 67 stretched, 15 past their reach (by rule; Instruments to seat them). D1011: STRING CONSORT's TinySOL cello (to D#5, every two or three semitones) taking inner lines the viola stretched (seats.ts): 54 fewer stretched, 17 fewer past their reach. D900: the Goldberg's crossing lowest lines seated as upper voices: 1,683 fewer stretched, 423 fewer past their reach. D890: the three sounds withdrawn: 106 fewer stretched, 44 fewer past their reach. D781: BWV 906's Fantasia's left hand seated as an upper voice (seats.ts LOW_LINE_FREE): 208 fewer stretched, 42 fewer past their reach (its stretched left on SOLO VOICES, STRING CONSORT, BAROQUE BAND, VAUDEVILLE and ORCHESTRA & ORGAN, none of whose instruments reaches A♭5 and C2). D751: and the Four Duets (none stretched); D753: the Chromatic Fugue (7 stretched); D754: BWV 951 (7 stretched, 1 past its reach: by rule); D755: BWV 906 (367 stretched, 73 past their reach, by rule: the Fantasia's left hand crossing up to Ab5 on the bass instruments); D756: BWV 998 (13 stretched, 2 past their reach, by rule); D757: the Goldberg Variations (2652 stretched, 656 past their reach, by rule: their hand crossings, the lowest lines climbing into the treble; Instruments to seat them, as D781 the 906 Fantasia) // D1899: FLUTE & HARP's bass the bassoon (its range, not the cello's): −97 stretched, +25 past its reach
  concertos: { pieces: 42, stretched: 1044, undeclared: 101 }, // D1265: VAUDEVILLE's 52 and 3 gone. D1011: the same on STRING CONSORT: 8 fewer stretched, 2 fewer past their reach.
  chorales: { pieces: 370, stretched: 0, undeclared: 0 }, // D1265: VAUDEVILLE's 52 gone.
};
const extra = COLLECTIONS.filter(([name]) => name !== "WTC fugues");

test("D640: every playable piece beyond the 48, on every sound: no note in another octave; past its set's declared reach only where stretched (D641's)", () => {
  assert.deepEqual(
    extra.map(([n]) => n),
    Object.keys(TOTALS),
  );
  let notes = 0;
  for (const [name, pieces] of extra) {
    const r = auditCollection(name, pieces);
    notes += r.notes;
    assert.equal(r.moves, 0, `${name}: octave moves`);
    for (const u of r.undeclared) assert.ok(Math.abs(u.shift) > STRETCH_MAX, `${name} ${u.sound} ${u.piece} v${u.voice} ${u.patch} ${u.written}: past its declared reach, read ${u.shift}`);
    const st = r.stretched.reduce((a, s) => a + s.n, 0);
    assert.deepEqual({ pieces: r.pieces, stretched: st, undeclared: r.undeclared.length }, TOTALS[name], name);
    // A kept instrument within KEPT_MAX (D641), else the seat chooser's (the next test).
    for (const s of r.stretched) if (STRETCH_KEPT[s.sound]?.includes(s.patch as never)) assert.ok(Math.abs(s.shift) <= KEPT_MAX, `${name} ${s.sound} ${s.piece} ${s.patch} ${s.shift}`);
  }
  assert.ok(notes > 14_000_000, `${notes} notes checked`);
});

test("D641, D700: beyond the 48 every upper voice on the band's best instrument for its line (octave-seats.ts and the chunks of src/touch/seats/ as seatsForPieces makes them)", () => {
  const pieces = extra.flatMap(([, ps]) => ps);
  const ids = new Set(pieces.map((p) => p.id));
  for (const sound of AUDIT_SOUNDS) {
    const { seats } = seatsForPieces(sound, pieces);
    // (D700: the main file's and the three chunks', together.)
    const all = [OCTAVE_SEATS, MORE_SEATS, CONCERTO_SEATS, CHORALE_SEATS].flatMap((t) => Object.entries(t[sound] ?? {}));
    const have = Object.fromEntries(all.filter(([id]) => ids.has(id)));
    assert.deepEqual(have, seats, `${sound}: run tools/touch/octaves/seats.ts`);
  }
});

test("D642: every sound within D540's budget over every playable piece (25 MB decoded, 40 MB resident)", async () => {
  await loadExtras();
  const ids = extra.flatMap(([, ps]) => ps.map((p) => p.id));
  for (const sound of AUDIT_SOUNDS) {
    const b = presetBudget(sound, ids);
    assert.ok(b.mb <= PRESET_MB, `${sound}: ${b.mb.toFixed(2)} MB (${b.piece} v${b.voice})`);
    assert.ok(b.residentMb <= RESIDENT_MB, `${sound}: ${b.residentMb.toFixed(2)} MB resident`);
  }
});

test("D739: the Inventions and Sinfonias on their own sounds (D731): no note in another octave, none read past STRETCH_MAX, none past its set's declared reach", async () => {
  const { PIECE_SOUND } = await import("../src/touch/piece-sound.ts");
  const more = COLLECTIONS.find(([n]) => n === "more bach")![1];
  // D748: and the Four Duets (BWV 802-805).
  // D778: and the Chromatic Fugue (BWV 903-2).
  const inv = more.filter((p) => (/^bwv\d{3}$/.test(p.id) && +p.id.slice(3) >= 772 && +p.id.slice(3) <= 805) || p.id === "bwv903-2" || p.id === "bwv951");
  assert.equal(inv.length, 36);
  for (const p of inv) {
    const r = auditCollection("more bach", [p], [PIECE_SOUND[p.id]]);
    // (A synthesized sound reads no recording: nothing to audit there.)
    assert.equal(r.moves, 0, `${p.id}: octave moves`);
    assert.deepEqual(r.stretched, [], `${p.id}: stretched on ${PIECE_SOUND[p.id]}`);
    assert.deepEqual(r.undeclared, [], `${p.id}: past its declared reach`);
  }
});
