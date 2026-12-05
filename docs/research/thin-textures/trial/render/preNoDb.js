// Lengths only on the piano: the game's slur and mark loudness (whole-reading.ts bandDb: slurShapeDb, BAND_MARK_DB) taken out.
// bandDb reads plan.notes with get(); the lengths (wholeMarks, phrasing's arts) read the same notes otherwise.
if (!Map.prototype.__noDb) { const g0 = Map.prototype.get; Map.prototype.__noDb = true;
  Map.prototype.get = function (k) { const v = g0.call(this, k);
    if (v && typeof v === 'object' && v.arts instanceof Set && 'markDb' in v && /bandDb/.test(new Error().stack || '')) return { ...v, slur: undefined, markDb: 0 };
    return v; }; }
