/**
 * D1306 (trial, not offered): CAPELLA's ORCHESTRA BY MOVEMENT, the Mass in B minor complete. One entry per line of the piece in score
 * order (data/touch/more-bach.json voiceNames), then one per doubling seat in the piece's bandVoices order (tools/touch/more-bach.ts
 * `doublings`: the colla-parte instruments, -6 dB, D1088); "S", "A", "T", "B" mark a sung line and its voice (presets.ts capellaPreset seats the singers: the singers session's).
 * Each line on the instrument Bach wrote for it (capella.ts CAPELLA_ORCHESTRA): trumpets and timpani in Gloria, Et in terra pax, Gratias,
 * Cum Sancto, Patrem, Et resurrexit, Et expecto, Sanctus, Pleni, Osanna and Dona nobis; the corno da caccia and two bassoons in the Quoniam;
 * the oboes d'amore in Kyrie I, Qui sedes, Et in unum and Et in Spiritum; the flutes in Domine Deus, Qui tollis, Crucifixus; the solo violin
 * in Laudamus te; the Benedictus's unnamed obbligato (the print's "Violino solo"; the autograph names no instrument) on the transverse
 * flute, as most historically informed performances give it (its compass never goes below d', the flute's lowest note).
 * The orchestra session owns this file from here (patches, levels, pans behind the singers: the winds and brass behind on the right and
 * left, violins I left and II right, the continuo in the middle); this first pass is mechanical, by the parts' names, on existing patches.
 */
export type CapellaSeat = readonly [patch: string, pan: number] | "S" | "A" | "T" | "B";
export const CAPELLA_LINEUP: Readonly<Record<string, readonly CapellaSeat[]>> = {
  // Flauto II, Oboe d'amore I, Oboe d'amore II, Fagotto I, Violino I, Violino II, Viola, Soprano I, Soprano II, Alto, Tenore, Basso, Continuo, (doubling) Flauto traverso I
  "bwv232-01": [["capFlute", 0.3], ["capOboeDamore", 0.22], ["capOboeDamore2", 0.34], ["capBassoon", 0.12], ["capViolin", -0.45], ["capViolin", 0.45], ["capViola", -0.28], "S", "S", "A", "T", "B", ["capContinuo", 0.04], ["capFlute", 0.26]],
  // Violino I, Soprano I, Soprano II, Continuo
  "bwv232-02": [["capViolin", -0.45], "S", "S", ["capContinuo", 0.04]],
  // Soprano, Alto, Tenore, Basso, Continuo, (doubling) Flauto traverso I, (doubling) Flauto traverso II, (doubling) Oboe d'Amore I, (doubling) Oboe d'Amore II, (doubling) Violino I, (doubling) Violino II, (doubling) Viola, (doubling) Fagotto I
  "bwv232-03": ["S", "A", "T", "B", ["capContinuo", 0.04], ["capFlute", 0.3], ["capFlute", 0.26], ["capOboeDamore", 0.22], ["capOboeDamore2", 0.34], ["capViolin", -0.45], ["capViolin", 0.45], ["capViola", -0.28], ["capBassoon", 0.12]],
  // Tromba I, Tromba II, Tromba III, Timpani, Oboe I, Oboe II, Violino I, Violino II, Viola, Soprano I, Soprano II, Alto, Tenore, Basso, Continuo, (doubling) Flauto traverso I, (doubling) Fagotto I
  "bwv232-04": [["capTrumpet", -0.22], ["capTrumpet", -0.15], ["capTrumpet", -0.08], ["capTimpani", -0.32], ["capOboe", 0.22], ["capOboe2", 0.34], ["capViolin", -0.45], ["capViolin", 0.45], ["capViola", -0.28], "S", "S", "A", "T", "B", ["capContinuo", 0.04], ["capFlute", 0.3], ["capBassoon", 0.12]],
  // Tromba I, Tromba II, Tromba III, Timpani, Oboe I, Oboe II, Fagotto I, Violino I, Violino II, Viola, Soprano I, Soprano II, Alto, Tenore, Basso, Continuo
  "bwv232-05": [["capTrumpet", -0.22], ["capTrumpet", -0.15], ["capTrumpet", -0.08], ["capTimpani", -0.32], ["capOboe", 0.22], ["capOboe2", 0.34], ["capBassoon", 0.12], ["capViolin", -0.45], ["capViolin", 0.45], ["capViola", -0.28], "S", "S", "A", "T", "B", ["capContinuo", 0.04]],
  // Violino solo, Violino I, Violino II, Viola, Soprano II, Continuo
  "bwv232-06": [["capViolin", -0.3], ["capViolin", -0.45], ["capViolin", 0.45], ["capViola", -0.28], "S", ["capContinuo", 0.04]],
  // Soprano, Alto, Tenore, Basso, Tromba I, Tromba II, Tromba III, Timpani, Continuo, (doubling) Flauto traverso I, (doubling) Flauto traverso II, (doubling) Oboe I, (doubling) Violino I, (doubling) Oboe II, (doubling) Violino II, (doubling) Viola, (doubling) Fagotto I
  "bwv232-07": ["S", "A", "T", "B", ["capTrumpet", -0.22], ["capTrumpet", -0.15], ["capTrumpet", -0.08], ["capTimpani", -0.32], ["capContinuo", 0.04], ["capFlute", 0.3], ["capFlute", 0.26], ["capOboe", 0.22], ["capViolin", -0.45], ["capOboe2", 0.34], ["capViolin", 0.45], ["capViola", -0.28], ["capBassoon", 0.12]],
  // Flauto traverso, Violino I, Violino II, Viola, Soprano I, Tenore, Continuo
  "bwv232-08": [["capFlute", 0.3], ["capViolin", -0.45], ["capViolin", 0.45], ["capViola", -0.28], "S", "T", ["capContinuo", 0.04]],
  // Flauto I, Flauto II, Violino I, Violino II, Viola, Soprano II, Alto, Tenore, Basso, Violoncello e Continuo, (doubling) Continuo
  "bwv232-09": [["capFlute", 0.3], ["capFlute", 0.26], ["capViolin", -0.45], ["capViolin", 0.45], ["capViola", -0.28], "S", "A", "T", "B", ["capContinuo", 0.04], ["capContinuo", 0.04]],
  // Oboe d'amore, Violino I, Violino II, Viola, Alto, Continuo
  "bwv232-10": [["capOboeDamore", 0.22], ["capViolin", -0.45], ["capViolin", 0.45], ["capViola", -0.28], "A", ["capContinuo", 0.04]],
  // Corno da caccia, Fagotto I, Fagotto II, Basso, Continuo
  "bwv232-11": [["capHorn", -0.22], ["capBassoon", 0.12], ["capBassoon", 0.16], "B", ["capContinuo", 0.04]],
  // Tromba I, Tromba II, Tromba III, Timpani, Flauto II, Oboe I, Violino I, Violino II, Viola, Soprano I, Soprano II, Alto, Tenore, Basso, Continuo, (doubling) Flauto traverso I, (doubling) Oboe II, (doubling) Fagotto I, (doubling) Fagotto II
  "bwv232-12": [["capTrumpet", -0.22], ["capTrumpet", -0.15], ["capTrumpet", -0.08], ["capTimpani", -0.32], ["capFlute", 0.3], ["capOboe", 0.22], ["capViolin", -0.45], ["capViolin", 0.45], ["capViola", -0.28], "S", "S", "A", "T", "B", ["capContinuo", 0.04], ["capFlute", 0.26], ["capOboe2", 0.34], ["capBassoon", 0.12], ["capBassoon", 0.16]],
  // Violino I, Violino II, Soprano I, Soprano II, Alto, Tenore, Basso, Continuo
  "bwv232-13": [["capViolin", -0.45], ["capViolin", 0.45], "S", "S", "A", "T", "B", ["capContinuo", 0.04]],
  // Tromba I, Tromba II, Tromba III, Timpani, Oboe I, Oboe II, Violino I, Violino II, Viola, Soprano, Alto, Tenore, Basso, Continuo
  "bwv232-14": [["capTrumpet", -0.22], ["capTrumpet", -0.15], ["capTrumpet", -0.08], ["capTimpani", -0.32], ["capOboe", 0.22], ["capOboe2", 0.34], ["capViolin", -0.45], ["capViolin", 0.45], ["capViola", -0.28], "S", "A", "T", "B", ["capContinuo", 0.04]],
  // Oboe d'amore II, Violino I, Violino II, Viola, Soprano I, Alto, Continuo, (doubling) Oboe d'Amore I
  "bwv232-15": [["capOboeDamore2", 0.34], ["capViolin", -0.45], ["capViolin", 0.45], ["capViola", -0.28], "S", "A", ["capContinuo", 0.04], ["capOboeDamore", 0.22]],
  // Violino I, Soprano I, Soprano II, Alto, Tenore, Basso, Continuo, (doubling) Violino II
  "bwv232-16": [["capViolin", -0.45], "S", "S", "A", "T", "B", ["capContinuo", 0.04], ["capViolin", 0.45]],
  // Flauto I, Flauto II, Violino I, Violino II, Viola, Soprano II, Alto, Tenore, Basso, Continuo
  "bwv232-17": [["capFlute", 0.3], ["capFlute", 0.26], ["capViolin", -0.45], ["capViolin", 0.45], ["capViola", -0.28], "S", "A", "T", "B", ["capContinuo", 0.04]],
  // Tromba I, Tromba II, Tromba III, Timpani, Flauto I, Flauto II, Oboe I, Oboe II, Violino I, Violino II, Viola, Soprano I, Soprano II, Alto, Tenore, Basso, Continuo
  "bwv232-18": [["capTrumpet", -0.22], ["capTrumpet", -0.15], ["capTrumpet", -0.08], ["capTimpani", -0.32], ["capFlute", 0.3], ["capFlute", 0.26], ["capOboe", 0.22], ["capOboe2", 0.34], ["capViolin", -0.45], ["capViolin", 0.45], ["capViola", -0.28], "S", "S", "A", "T", "B", ["capContinuo", 0.04]],
  // Oboe d'amore I, Oboe d'amore II, Basso, Continuo
  "bwv232-19": [["capOboeDamore", 0.22], ["capOboeDamore2", 0.34], "B", ["capContinuo", 0.04]],
  // Soprano I, Soprano II, Alto, Tenore, Basso, Continuo
  "bwv232-20": ["S", "S", "A", "T", "B", ["capContinuo", 0.04]],
  // Tromba I, Tromba II, Tromba III, Timpani, Flauto I, Flauto II, Oboe II, Violino I, Violino II, Viola, Soprano I, Soprano II, Alto, Tenore, Basso, Continuo, (doubling) Oboe I
  "bwv232-21": [["capTrumpet", -0.22], ["capTrumpet", -0.15], ["capTrumpet", -0.08], ["capTimpani", -0.32], ["capFlute", 0.3], ["capFlute", 0.26], ["capOboe2", 0.34], ["capViolin", -0.45], ["capViolin", 0.45], ["capViola", -0.28], "S", "S", "A", "T", "B", ["capContinuo", 0.04], ["capOboe", 0.22]],
  // Tromba I, Tromba II, Tromba III, Timpani, Oboe I, Oboe II, Oboe III, Violino I, Violino II, Viola, Soprano I, Soprano II, Alto I, Alto II, Tenore, Basso, Continuo
  "bwv232-22": [["capTrumpet", -0.22], ["capTrumpet", -0.15], ["capTrumpet", -0.08], ["capTimpani", -0.32], ["capOboe", 0.22], ["capOboe2", 0.34], ["capOboe2", 0.38], ["capViolin", -0.45], ["capViolin", 0.45], ["capViola", -0.28], "S", "S", "A", "A", "T", "B", ["capContinuo", 0.04]],
  // Tromba I, Tromba II, Tromba III, Timpani, Oboe I, Oboe II, Oboe III, Violino I, Violino II, Viola, Soprano I, Soprano II, Alto I, Alto II, Tenore, Basso, Continuo
  "bwv232-22b": [["capTrumpet", -0.22], ["capTrumpet", -0.15], ["capTrumpet", -0.08], ["capTimpani", -0.32], ["capOboe", 0.22], ["capOboe2", 0.34], ["capOboe2", 0.38], ["capViolin", -0.45], ["capViolin", 0.45], ["capViola", -0.28], "S", "S", "A", "A", "T", "B", ["capContinuo", 0.04]],
  // Tromba I, Tromba II, Tromba III, Timpani, Flauto I, Flauto II, Oboe I, Oboe II, Violino I, Violino II, Viola, Soprano I, Alto I, Tenore I, Basso I, Soprano II, Alto II, Tenore II, Basso II, Continuo
  "bwv232-23": [["capTrumpet", -0.22], ["capTrumpet", -0.15], ["capTrumpet", -0.08], ["capTimpani", -0.32], ["capFlute", 0.3], ["capFlute", 0.26], ["capOboe", 0.22], ["capOboe2", 0.34], ["capViolin", -0.45], ["capViolin", 0.45], ["capViola", -0.28], "S", "A", "T", "B", "S", "A", "T", "B", ["capContinuo", 0.04]],
  // Violino solo, Tenore, Continuo
  "bwv232-24": [["capFlute", -0.3], "T", ["capContinuo", 0.04]],
  // Violino I, Alto, Continuo
  "bwv232-26": [["capViolin", -0.45], "A", ["capContinuo", 0.04]],
  // Soprano, Alto, Tenore, Basso, Tromba I, Tromba II, Tromba III, Timpani, Continuo, (doubling) Flauto traverso I, (doubling) Oboe I, (doubling) Violino I, (doubling) Flauto traverso II, (doubling) Oboe II, (doubling) Violino II, (doubling) Viola
  "bwv232-27": ["S", "A", "T", "B", ["capTrumpet", -0.22], ["capTrumpet", -0.15], ["capTrumpet", -0.08], ["capTimpani", -0.32], ["capContinuo", 0.04], ["capFlute", 0.3], ["capOboe", 0.22], ["capViolin", -0.45], ["capFlute", 0.26], ["capOboe2", 0.34], ["capViolin", 0.45], ["capViola", -0.28]],
};
/** The number of the piece's own lines (its voices; the doubling seats follow them in CAPELLA_LINEUP). */
export const CAPELLA_LINEUP_LINES: Readonly<Record<string, number>> = {
  "bwv232-01": 13,
  "bwv232-02": 4,
  "bwv232-03": 5,
  "bwv232-04": 15,
  "bwv232-05": 16,
  "bwv232-06": 6,
  "bwv232-07": 9,
  "bwv232-08": 7,
  "bwv232-09": 10,
  "bwv232-10": 6,
  "bwv232-11": 5,
  "bwv232-12": 15,
  "bwv232-13": 8,
  "bwv232-14": 14,
  "bwv232-15": 7,
  "bwv232-16": 7,
  "bwv232-17": 10,
  "bwv232-18": 17,
  "bwv232-19": 4,
  "bwv232-20": 6,
  "bwv232-21": 16,
  "bwv232-22": 17,
  "bwv232-22b": 17,
  "bwv232-23": 20,
  "bwv232-24": 3,
  "bwv232-26": 3,
  "bwv232-27": 9,
};
