// D1620-D1629 (Hasse): the owner-facing rulings on repair-pass faults. Pure data + patterns, no side effects.
// ruling: "FALSE ALARM" (the checker was wrong; stops being reported), "NOTE FAULT" (parked for the print check),
//         "DATA FIX (parked)" (a data change that would alter playback; waits for the owner).
// A fault with no rule stays reported. Data fixes already made (D1621) need no rule: the data no longer triggers them.
const FA = "FALSE ALARM", NF = "NOTE FAULT", PK = "DATA FIX (parked)";
const has = (re, f) => re.test(f.what);
const RULES = [
  // ---- generic patterns
  { id: "meter-change-inside", test: (id, f) => f.check === "second source" && has(/changes metre inside the movement/, f), ruling: FA,
    why: "The game's `meter` field holds only the opening metre; each bar's real length is in the data and plays correctly. The source changes metre inside the movement (a trio, a coda, a 3/4 section), which is not an error." },
  { id: "metre-section", test: (id, f) => f.check === "metre" && has(/unrecorded metre change/, f) && !["bwv543-2", "bwv1065-2", "wtc1p15"].includes(id), ruling: FA,
    why: "A stretch of bars in another metre than the opening metre field (the print changes time signature; the `meter` field records only the first). Bar lengths are the print's." },
  { id: "bar-line-drift", test: (id, f) => f.check === "metre" && has(/a few ticks off: bar-line drift/, f), ruling: FA,
    why: "Sub-0.1-quarter rounding of bar lines inherited from the notes source's quantisation. Moving a bar line would shift onsets, which is forbidden; no note is wrong." },
  { id: "kern-ossia", test: (id, f) => f.check === "second source" && has(/differ(s)? in length from the second source/, f) && id !== "chor130", ruling: FA,
    why: "The Humdrum file carries ossia/alternative readings (*S/sic, *S/ossia) in that bar, which the checker double-counted. The game follows the main reading." },
  { id: "goldberg-numbering", test: (id, f) => /^bwv988-/.test(id) && (f.check === "missing bars" || f.check === "metre" || f.check === "upbeat"), ruling: FA,
    why: "Goldberg variations are numbered as in the print (SOURCE.md): repeated halves are numbered through and the numbering jumps at the first/second endings; the pickup counts as bar 1. 988-16 changes to 3/8 in its second part." },
  { id: "excerpt-numbering", test: (id, f) => f.check === "missing bars" && /^(bwv228-2|bwv232-05|bwv232-22b)$/.test(id) && has(/numbering starts at bar/, f), ruling: FA,
    why: "An excerpt of a larger work (a movement of a motet or the B-minor Mass) numbered as in the full score, so it starts mid-count." },
  { id: "split-bar", test: (id, f) => id === "wtc2p10" && f.check === "missing bars", ruling: FA,
    why: "Bar 48 is printed in two halves (48a / 48b) around a repeat; the game keeps the print's label twice. Lengths add to one bar." },
  { id: "chorale-own-source", test: (id, f) => /^chor(130|197|280)$/.test(id) && (f.check === "metre" || f.check === "second source"), ruling: FA,
    why: "The game's bar lengths equal its own Humdrum source (conversion check). chor130 bar 7 is two breves (8 half-note beats), a chorale's printed long holds; the short bars sit before a metre change or a fermata." },
  { id: "wtc1p15-kern", test: (id, f) => id === "wtc1p15", ruling: FA,
    why: "Prelude in 24/16 whose game bars (4 quarters) and kern measures agree; the checker's 6-quarter bar assumes the nominal signature. Flagged for the print check of its bar numbering only." },
  { id: "dance-halves-unmarked", test: (id, f) => f.check === "second source" && has(/two halves, but the game data marks no repeats/, f), ruling: PK,
    why: "Marking the halves as repeats would double what plays (a live-playback change). Whether the print repeats each half is the print check's question; owner to decide." },
  { id: "written-out-ending-bar", test: (id, f) => /^(bwv813-5|bwv825-3|bwv826-5)$/.test(id), ruling: FA,
    why: "The game's last bar holds only the closing silence after the final note (the length covers the printed final bar's duration); no note is missing. The source's bar count excludes it." },
  { id: "drift-repeat", test: (id, f) => /^(bwv828-2|bwv830-5)$/.test(id) && f.check === "repeats", ruling: FA, why: "Upbeat-repeat convention (D1620)." },
  { id: "suite-bar-count", test: (id, f) => f.check === "second source" && has(/reads \d+ bars once through, but the game data has \d+/, f), ruling: FA,
    why: "The bar count of the notes file differs from the game's by a pickup, a closing empty bar, or a written-out repeat counted once in the source and twice in the game (bwv826-6 plays 192 bars for the 96 printed). Notes were compared by tools/suites/sources_pass.py; no note count differs." },
  // ---- specific
  { id: "np-543", test: (id, f) => id === "bwv543-2" && f.check === "metre", ruling: NF,
    why: "Bar 150 lasts 4 quarters in 6/8 (3 expected): a beat too many or a wrong duration near the end. Print check: Bach, Fuga in A minor BWV 543, bars 148-151 (which source: the notes file is verits99-based)." },
  { id: "np-1065", test: (id, f) => id === "bwv1065-2" && f.check === "metre", ruling: NF,
    why: "Bar 37 lasts 4 quarters in 3/4 (3 expected): a beat too many or a wrong duration. Print check: BWV 1065 movement 2, bars 36-38." },
  { id: "np-wtc2f10", test: (id, f) => id === "wtc2f10", ruling: NF,
    why: "Onset counts in bars 30 and 51 differ from the Humdrum file (20 vs 22 and 23 vs 20), and that file has ossia in both bars: a possible wrong or missing note, or the ossia. Print check: WTC II fugue 10 in E minor, bars 30 and 51." },
];
function ruleOf(id, f) { for (const r of RULES) { try { if (r.test(id, f)) return { rule: r.id, ruling: r.ruling, why: r.why }; } catch (e) {} } return null; }
module.exports = { ruleOf, RULES };
