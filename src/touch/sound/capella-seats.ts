/**
 * D1278 (trial, not offered), CAPELLA's line-up by movement for the whole Mass in B minor (the Baroque orchestra session; the singers'
 * patches, defaults and levels are the CAPELLA 2 session's). Each movement's lines in the game's order (tools/touch/more-bach.ts: the
 * file's score order, the continuo last), then its doubling seats (BandVoice.as: the instruments playing a sung or instrumental line in
 * unison, in more-bach.ts's `doublings` order), each on the instrument Bach wrote for it, in D1277's style (capella.ts: ORCHESTRA &
 * ORGAN's strings, Bach's own winds bright, quick notes detached). The seats as Kyrie I's and Cum Sancto's (D1270): violins I left and
 * II right, the viola left of centre, the winds behind on the right, trumpets behind on the left with the timpani, the continuo in the
 * middle, the singers in front within ±0.18. Arias and duets (Christe, Laudamus, Domine Deus, Qui sedes, Quoniam, Et in unum, Et in
 * Spiritum, Benedictus, Agnus Dei) are sung by the soloists on both CAPELLA sounds; the choruses by the sound's own singers (CAPELLA's
 * soloists, CAPELLA CHOIR's choir). Bach's own colours where his parts ask for them: the Quoniam's corno da caccia and two bassoons,
 * the Domine Deus's continuo pizzicato (the Dresden parts' marking, as the editions print it; to be checked against the parts).
 */
import type { PatchId } from "./patches.ts";

type Seat = readonly [PatchId, number] | readonly [PatchId, number, number];
type Lineup = Readonly<Record<string, Readonly<Record<number, readonly Seat[]>>>>;

/** The soloists: the arias and duets always theirs. */
const SOLO: Record<"S" | "A" | "T" | "B", PatchId> = { S: "capSop", A: "capAlt", T: "capTen", B: "capBas" };

/** Pans: the orchestra wide and behind, the singers in front and narrow. */
const AT = {
  vln1: -0.45, vln2: 0.45, vla: -0.28, cont: 0.04, solo: -0.36,
  tr1: -0.22, tr2: -0.15, tr3: -0.08, timp: -0.32,
  fl1: 0.26, fl2: 0.3, ob1: 0.22, ob2: 0.34, ob3: 0.28, fag1: 0.12, fag2: 0.16, horn: -0.2,
  s1: -0.18, s2: -0.09, a: 0, a2: 0.05, t: 0.09, b: 0.18,
} as const;

/** CAPELLA's `pieces` (Preset.pieces): S, A, T, B the sound's own singers for the choruses. */
export function capellaPieces(s: string, a: string, t: string, b: string): Lineup {
  const [S, A, T, B] = [s, a, t, b] as PatchId[];
  const trumpets: Seat[] = [["capTrumpet", AT.tr1], ["capTrumpet", AT.tr2], ["capTrumpet", AT.tr3], ["capTimpani", AT.timp]];
  const strings: Seat[] = [["capViolin", AT.vln1], ["capViolin2", AT.vln2], ["capViola", AT.vla]];
  const choir5: Seat[] = [[S, AT.s1], [S, AT.s2], [A, AT.a], [T, AT.t], [B, AT.b]];
  const choir4: Seat[] = [[S, AT.s1], [A, AT.a], [T, AT.t], [B, AT.b]];
  const cont: Seat = ["capContinuo", AT.cont];
  return {
    // 1. Kyrie I: Flauto II, Oboe d'amore I, II, Fagotto I, Violino I, II, Viola, Soprano I, II, Alto, Tenore, Basso, Continuo; flute I (of oboe d'amore I).
    "bwv232-01": { 13: [["capFlute", AT.fl2], ["capOboeDamore", AT.ob1], ["capOboeDamore2", AT.ob2], ["capBassoon", AT.fag1], ...strings, ...choir5, cont, ["capFlute", AT.fl1]] },
    // 2. Christe (duet): Violini I-II in unison, Soprano I, II, Continuo.
    "bwv232-02": { 4: [["capViolin", -0.3], [SOLO.S, -0.12], [SOLO.S, 0.12], cont] },
    // 3. Kyrie II: S, A, T, B, Continuo; flutes I-II, oboe d'amore I and violins I with the soprano, oboe d'amore II and violins II with the alto,
    // the viola with the tenor, bassoon I with the bass.
    "bwv232-03": { 5: [...choir4, cont, ["capFlute", AT.fl1], ["capFlute", AT.fl2], ["capOboeDamore", AT.ob1], ["capOboeDamore2", AT.ob2], ["capViolin", AT.vln1], ["capViolin2", AT.vln2], ["capViola", AT.vla], ["capBassoon", AT.fag1]] },
    // 4. Gloria: Tromba I-III, Timpani, Oboe I, II, Violino I, II, Viola, S I, S II, A, T, B, Continuo; flute I (of oboe I), bassoon (of the continuo).
    "bwv232-04": { 15: [...trumpets, ["capOboe", AT.ob1], ["capOboe2", AT.ob2], ...strings, ...choir5, cont, ["capFlute", AT.fl1], ["capBassoon", AT.fag1]] },
    // 5. Et in terra pax: Tromba I-III, Timpani, Oboe I, II, Fagotto I, Violino I, II, Viola, S I, S II, A, T, B, Continuo.
    "bwv232-05": { 16: [...trumpets, ["capOboe", AT.ob1], ["capOboe2", AT.ob2], ["capBassoon", AT.fag1], ...strings, ...choir5, cont] },
    // 6. Laudamus te (aria): Violino solo, Violino I, II, Viola, Soprano II, Continuo.
    "bwv232-06": { 6: [["capViolin", AT.solo], ["capViolin", AT.vln1], ["capViolin2", AT.vln2], ["capViola", AT.vla], [SOLO.S, -0.06], cont] },
    // 7. Gratias: S, A, T, B, Tromba I-III, Timpani, Continuo; flutes I-II, oboe I and violins I with the soprano, oboe II and violins II with
    // the alto, the viola with the tenor, bassoon I with the continuo.
    "bwv232-07": { 9: [...choir4, ...trumpets, cont, ["capFlute", AT.fl1], ["capFlute", AT.fl2], ["capOboe", AT.ob1], ["capViolin", AT.vln1], ["capOboe2", AT.ob2], ["capViolin2", AT.vln2], ["capViola", AT.vla], ["capBassoon", AT.fag1]] },
    // 8. Domine Deus (duet): Flauto traverso, Violino I, II, Viola, Soprano I, Tenore, Continuo (pizzicato).
    "bwv232-08": { 7: [["capFlute", AT.fl1], ["capViolin", AT.vln1], ["capViolin2", AT.vln2], ["capViola", AT.vla], [SOLO.S, -0.1], [SOLO.T, 0.1], ["capContinuoPizz", AT.cont]] },
    // 9. Qui tollis: Flauto I, II, Violino I, II, Viola, S II, A, T, B, Violoncello e Continuo; the continuo's own part (of the cello's line) a
    // second bass, lighter.
    "bwv232-09": { 10: [["capFlute", AT.fl1], ["capFlute", AT.fl2], ...strings, [S, AT.s2], [A, AT.a], [T, AT.t], [B, AT.b], cont, ["capContinuo", 0.08, 0.7]] },
    // 10. Qui sedes (aria): Oboe d'amore, Violino I, II, Viola, Alto, Continuo.
    "bwv232-10": { 6: [["capOboeDamore", AT.ob1], ...strings, [SOLO.A, 0], cont] },
    // 11. Quoniam (aria): Corno da caccia, Fagotto I, II, Basso, Continuo.
    "bwv232-11": { 5: [["capHorn", AT.horn], ["capBassoon", AT.fag1], ["capBassoon", AT.fag2], [SOLO.B, 0.04], cont] },
    // 12. Cum Sancto: Tromba I-III, Timpani, Flauto II, Oboe I, Violino I, II, Viola, S I, S II, A, T, B, Continuo; flute I (of oboe I), oboe II
    // (of flute II), bassoons I, II (of the continuo).
    "bwv232-12": { 15: [...trumpets, ["capFlute", AT.fl2], ["capOboe", AT.ob1], ...strings, ...choir5, cont, ["capFlute", AT.fl1], ["capOboe2", AT.ob2], ["capBassoon", AT.fag1], ["capBassoon", AT.fag2]] },
    // 13. Credo: Violino I, II, S I, S II, A, T, B, Continuo.
    "bwv232-13": { 8: [["capViolin", AT.vln1], ["capViolin2", AT.vln2], ...choir5, cont] },
    // 14. Patrem: Tromba I-III, Timpani, Oboe I, II, Violino I, II, Viola, Soprano, Alto, Tenore, Basso, Continuo.
    "bwv232-14": { 14: [...trumpets, ["capOboe", AT.ob1], ["capOboe2", AT.ob2], ...strings, ...choir4, cont] },
    // 15. Et in unum (duet): Oboe d'amore II, Violino I, II, Viola, Soprano I, Alto, Continuo; oboe d'amore I (of violin I).
    "bwv232-15": { 7: [["capOboeDamore2", AT.ob2], ...strings, [SOLO.S, -0.1], [SOLO.A, 0.1], cont, ["capOboeDamore", AT.ob1]] },
    // 16. Et incarnatus: Violino I, S I, S II, A, T, B, Continuo; violin II (of violin I).
    "bwv232-16": { 7: [["capViolin", AT.vln1], ...choir5, cont, ["capViolin2", AT.vln2]] },
    // 17. Crucifixus: Flauto I, II, Violino I, II, Viola, S II, A, T, B, Continuo.
    "bwv232-17": { 10: [["capFlute", AT.fl1], ["capFlute", AT.fl2], ...strings, [S, AT.s2], [A, AT.a], [T, AT.t], [B, AT.b], cont] },
    // 18. Et resurrexit: Tromba I-III, Timpani, Flauto I, II, Oboe I, II, Violino I, II, Viola, S I, S II, A, T, B, Continuo.
    "bwv232-18": { 17: [...trumpets, ["capFlute", AT.fl1], ["capFlute", AT.fl2], ["capOboe", AT.ob1], ["capOboe2", AT.ob2], ...strings, ...choir5, cont] },
    // 19. Et in Spiritum (aria): Oboe d'amore I, II, Basso, Continuo.
    "bwv232-19": { 4: [["capOboeDamore", AT.ob1], ["capOboeDamore2", AT.ob2], [SOLO.B, 0.04], cont] },
    // 20. Confiteor: S I, S II, A, T, B, Continuo.
    "bwv232-20": { 6: [...choir5, cont] },
    // 21. Et expecto: Tromba I-III, Timpani, Flauto I, II, Oboe II, Violino I, II, Viola, S I, S II, A, T, B, Continuo; oboe I (of violin I).
    "bwv232-21": { 16: [...trumpets, ["capFlute", AT.fl1], ["capFlute", AT.fl2], ["capOboe2", AT.ob2], ...strings, ...choir5, cont, ["capOboe", AT.ob1]] },
    // 22. Sanctus, and the Pleni sunt coeli: Tromba I-III, Timpani, Oboe I-III, Violino I, II, Viola, S I, S II, A I, A II, T, B, Continuo.
    "bwv232-22": { 17: [...trumpets, ["capOboe", AT.ob1], ["capOboe2", AT.ob2], ["capOboe", AT.ob3], ...strings, [S, AT.s1], [S, AT.s2], [A, -0.03], [A, AT.a2], [T, AT.t], [B, AT.b], cont] },
    "bwv232-22b": { 17: [...trumpets, ["capOboe", AT.ob1], ["capOboe2", AT.ob2], ["capOboe", AT.ob3], ...strings, [S, AT.s1], [S, AT.s2], [A, -0.03], [A, AT.a2], [T, AT.t], [B, AT.b], cont] },
    // 23. Osanna (double choir): Tromba I-III, Timpani, Flauto I, II, Oboe I, II, Violino I, II, Viola, S I, A I, T I, B I, S II, A II, T II, B II,
    // Continuo: choir I left of centre, choir II right.
    "bwv232-23": { 20: [...trumpets, ["capFlute", AT.fl1], ["capFlute", AT.fl2], ["capOboe", AT.ob1], ["capOboe2", AT.ob2], ...strings, [S, -0.18], [A, -0.13], [T, -0.08], [B, -0.03], [S, 0.03], [A, 0.08], [T, 0.13], [B, 0.18], cont] },
    // 24. Benedictus (aria): the obbligato line (named Violino solo in the edition used), Tenore, Continuo.
    "bwv232-24": { 3: [["capViolin", -0.2], [SOLO.T, 0.06], cont] },
    // 26. Agnus Dei (aria): Violini in unison, Alto, Continuo.
    "bwv232-26": { 3: [["capViolin", -0.3], [SOLO.A, 0.06], cont] },
    // 27. Dona nobis pacem (the Gratias's music): S, A, T, B, Tromba I-III, Timpani, Continuo; flute I, oboe I and violins I with the soprano,
    // flute II, oboe II and violins II with the alto, the viola with the tenor.
    "bwv232-27": { 9: [...choir4, ...trumpets, cont, ["capFlute", AT.fl1], ["capOboe", AT.ob1], ["capViolin", AT.vln1], ["capFlute", AT.fl2], ["capOboe2", AT.ob2], ["capViolin2", AT.vln2], ["capViola", AT.vla]] },
  };
}
