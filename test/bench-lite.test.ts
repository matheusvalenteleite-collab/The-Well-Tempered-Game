/**
 * D237: the streamlined flow (the pop-up's defaults, CONTINUE and NEXT straight into the count-in, the
 * tutorial behind `?dev=1`) and the minimal page for friends (play.html): its tiers shown five pieces
 * at a time, its own key, and none of the bench's extras.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { register } from "node:module";
import { fugueById } from "../src/touch/fugue.ts";
import { voicesFrom } from "../src/touch/voice-mode.ts";
import { defaultVoice, nextIn } from "../src/bench/flow.ts";
import { devFlag } from "../src/bench/config.ts";
import { LITE_KEY, liteLine, liteOrder, litePieces, liteTiers, liteToGo, readLite, recordLite, START_HERE } from "../src/bench/lite.ts";
import { VOICE_SCORES } from "../src/bench/voice-ease.ts";
import { benchSource } from "./bench-src.ts";


const store = new Map<string, string>();
(globalThis as { localStorage?: unknown }).localStorage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, String(v)), removeItem: (k: string) => void store.delete(k) };

const src = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const EASY = litePieces("EASY");
const MID = litePieces("INTERMEDIATE");
const HARD = litePieces("HARD");

test("D237: the minimal page opens on the EASY pairs, prelude and fugue each, Prelude 1 in C major first", () => {
  assert.deepEqual(liteTiers(new Set()), ["EASY"]);
  const order = liteOrder(new Set());
  assert.equal(order[0], START_HERE);
  assert.equal(START_HERE, "wtc1p01");
  assert.equal(order[1], "wtc1f01");
  assert.equal(order.length, 20, "the ten EASY pairs, both pieces");
  assert.ok(order.every((id) => /^wtc1[pf]\d\d$/.test(id)), "Book I only");
  assert.equal(liteLine(new Set()), "5 MORE TO UNLOCK INTERMEDIATE");
});

test("D237: five pieces finished (preludes and fugues alike) show the next tier; the BOSS after all the others", () => {
  const four = new Set([EASY[0], EASY[1], EASY[2], EASY[4]]);
  assert.deepEqual(liteTiers(four), ["EASY"]);
  assert.equal(liteLine(four), "1 MORE TO UNLOCK INTERMEDIATE");
  const five = new Set([...four, EASY[7]]);
  assert.deepEqual(liteTiers(five), ["EASY", "INTERMEDIATE"]);
  assert.equal(liteLine(five), "5 MORE TO UNLOCK HARD");
  assert.equal(liteOrder(five).length, 20 + MID.length);
  const mid = new Set([...five, ...MID.slice(0, 5)]);
  assert.deepEqual(liteTiers(mid), ["EASY", "INTERMEDIATE", "HARD"]);
  const others = EASY.length + MID.length + HARD.length;
  assert.equal(others, 46);
  assert.equal(liteToGo("BOSS", mid), others - 10);
  assert.match(liteLine(mid), /^36 MORE TO UNLOCK BOSS$/);
  const all = new Set([...EASY, ...MID, ...HARD]);
  assert.deepEqual(liteTiers(all), ["EASY", "INTERMEDIATE", "HARD", "BOSS"]);
  assert.deepEqual(liteOrder(all).slice(-2), ["wtc1p24", "wtc1f24"]);
  assert.equal(liteLine(all), "");
  // HARD needs INTERMEDIATE shown first (pieces of a hidden tier cannot open the one after it).
  assert.deepEqual(liteTiers(new Set(MID.slice(0, 5))), ["EASY"]);
});

test("D237: a run finished is kept in tb-lite-v1 (a failed one is not), and the tier it opens returned", () => {
  store.clear();
  assert.deepEqual(recordLite("wtc1p01", true), [], "failed: nothing kept");
  assert.deepEqual(readLite().beaten, []);
  for (const id of EASY.slice(0, 4)) assert.deepEqual(recordLite(id, false), []);
  assert.deepEqual(recordLite(EASY[0], false), [], "the same piece again counts once");
  assert.deepEqual(recordLite(EASY[5], false), ["INTERMEDIATE"]);
  assert.equal(JSON.parse(store.get(LITE_KEY)!).beaten.length, 5);
  assert.deepEqual(recordLite("wtc2f01", false), [], "Book II is not on the page");
  assert.ok(![...store.keys()].some((k) => k.startsWith("tb-stages") || k.startsWith("tb-feats")), "the bench's progress untouched");
});

test("D237: the pop-up's default voice: a prelude's upper hand; D454: a WTC fugue's easiest voice (not the first entry's)", () => {
  const p = fugueById("wtc1p01");
  assert.equal(defaultVoice(p, voicesFrom(p, 0)), 0);
  for (const id of ["wtc1f01", "wtc1f02", "wtc1f04", "wtc1f08", "wtc1f12"]) {
    const f = fugueById(id);
    const s = VOICE_SCORES[id];
    assert.equal(s[defaultVoice(f, voicesFrom(f, 0))], Math.min(...s), id);
  }
  // I/1 opens with the alto alone: no longer offered (D454: the tenor, the easiest).
  assert.equal(fugueById("wtc1f01").voiceNames[defaultVoice(fugueById("wtc1f01"), voicesFrom(fugueById("wtc1f01"), 0))].toLowerCase(), "tenor");
});

test("D237: NEXT is the next card (wrapping), skipping what is not open", () => {
  const order = ["a", "b", "c", "d"];
  assert.equal(nextIn(order, "b"), "c");
  assert.equal(nextIn(order, "d"), "a");
  assert.equal(nextIn(order, "b", (x) => x !== "c"), "d");
  assert.equal(nextIn(order, "x"), null);
  assert.equal(nextIn(["a"], "a"), null);
});

test("D237: the pop-up: the formal title, the default voice pressed, ▶ PLAY and ✕; no LEARN unless asked", async () => {
  register("./tsx-hooks.mjs", import.meta.url);
  const { createElement } = await import("react");
  const { renderToStaticMarkup } = await import("react-dom/server");
  const { PlayPop } = await import("../src/bench/PlayPop.tsx");
  const f = fugueById("wtc1f01");
  const v = defaultVoice(f, voicesFrom(f, 0));
  const html = renderToStaticMarkup(createElement(PlayPop, { id: "wtc1f01", voice: v, singing: voicesFrom(f, 0), setVoice: () => {}, play: () => {}, close: () => {} }));
  assert.match(html, /BWV 846\/2 · FUGUE IN C MAJOR/);
  assert.match(html, new RegExp(`id="voice-${v}" class="on"[^>]*aria-pressed="true"`));
  assert.match(html, /id="play"[^>]*>▶ PLAY</);
  assert.match(html, /id="pop-close"/);
  assert.doesNotMatch(html, /LEARN THIS MODE/);
  const pre = renderToStaticMarkup(createElement(PlayPop, { id: "wtc1p01", voice: 0, singing: [0, 1], setVoice: () => {}, play: () => {}, close: () => {} }));
  assert.match(pre, /BWV 846\/1 · PRELUDE IN C MAJOR/);
  assert.match(pre, /YOU PLAY THE RIGHT HAND/);
});

test("D251: a prelude's pop-up offers no hand to choose; the game starts on the prelude's own part, whatever was chosen before", async () => {
  register("./tsx-hooks.mjs", import.meta.url);
  const { createElement } = await import("react");
  const { renderToStaticMarkup } = await import("react-dom/server");
  const { PlayPop } = await import("../src/bench/PlayPop.tsx");
  const { PRELUDE_PART, preludePart } = await import("../src/bench/stages.ts");
  const pre = renderToStaticMarkup(createElement(PlayPop, { id: "wtc1p01", voice: 0, singing: [0, 1], setVoice: () => {}, play: () => {}, close: () => {} }));
  assert.doesNotMatch(pre, /id="voice-\d"/, "no hand buttons");
  assert.doesNotMatch(pre, /YOUR HAND|LEFT HAND/);
  assert.match(pre, /id="pop-part"[^>]*>YOU PLAY THE RIGHT HAND</);
  // A fugue keeps its voices.
  const fug = renderToStaticMarkup(createElement(PlayPop, { id: "wtc1f01", voice: 1, singing: [0, 1, 2, 3], setVoice: () => {}, play: () => {}, close: () => {} }));
  assert.match(fug, /YOUR VOICE/);
  assert.equal(fug.match(/id="voice-\d"/g)?.length, 4);
  // Every prelude's part is the right hand (voice 0) unless the map names another (D950: I/2's left hand).
  assert.deepEqual(PRELUDE_PART, { wtc1p02: 1, wtc2p23: 1 });
  for (let n = 1; n <= 24; n++) {
    const id = `wtc1p${String(n).padStart(2, "0")}`;
    const part = id === "wtc1p02" ? 1 : 0;
    assert.equal(preludePart(id), part, id);
    const p = fugueById(id);
    assert.equal(defaultVoice(p, voicesFrom(p, 0)), part, id);
  }
  // The pick: a prelude's left hand chosen (or kept) before gives its own part; on the bench and on play.html.
  const { APP } = await import("../src/bench/config.ts");
  const { sane } = await import("../src/bench/main-screen/choice.ts");
  const was = { proto: "ladder", piece: "wtc1p01", voice: 1, share: 0, legato: false, her: false, mine: "on", keys: "home" } as Parameters<typeof sane>[0];
  assert.equal(sane(was).voice, 0);
  assert.equal(sane({ ...was, voice: -1 }).voice, 0);
  assert.equal(sane({ ...was, share: 0.5 }).voice, 0, "from a later bar too");
  APP.lite = true;
  try {
    // D343: play.html is played on phones only (a computer is shown MOBILE ONLY): no preludes there, so a
    // prelude kept from before gives its fugue (D988: the normal view keeps D263 for now).
    assert.equal(sane(was).piece, "wtc1f01");
    assert.equal(sane({ ...was, piece: "wtc2f07", voice: -1 }).piece, "wtc2f07", "D489: Book II open to the friends");
    // Unlocked (a computer may then play, as before D343): a prelude's own part, whatever was chosen.
    store.set("tb-unlock-all", "1");
    assert.equal(sane(was).piece, "wtc1p01", "unlocked: the computer's preludes");
    // D980, D988 (reverses D263 in the developer view): a ready prelude is played on a phone; I/1 offers its right hand.
    assert.equal(sane({ ...was, piece: "wtc1p03", voice: 1 }).voice, 1, "D983: a ready prelude's voice is chosen (I/3's left hand)");
    assert.equal(sane(was).voice, 0);
    assert.equal(sane({ ...was, voice: -1 }).voice, 0);
    // D275: a Book II fugue is kept on play.html (it fell back to Book I's first).
    assert.equal(sane({ ...was, piece: "wtc2f07", voice: -1 }).piece, "wtc2f07");
  } finally {
    APP.lite = false;
    store.delete("tb-unlock-all");
  }
  // A fugue's voice chosen is kept.
  const f2 = fugueById("wtc2f01");
  const alt = defaultVoice(f2, voicesFrom(f2, 0)) === 1 ? 0 : 1;
  assert.equal(sane({ ...was, piece: "wtc2f01", voice: alt }).voice, alt);
});

test("D237: CONTINUE and NEXT start the game at once; a card opens the pop-up; the tutorial only with ?dev=1", () => {
  const app = benchSource();
  assert.match(app, /const begin = \(piece: string\) => \{\s*const go = \(\) => \(setOpened\(piece\), start\(true\)\);\s*if \(piece === pick\.piece\) return go\(\);\s*setPick\(\{ piece, [^}]*\}, go\);/, "begin: straight into the count-in, once the piece\'s notes are in (D2106)");
  assert.match(app, /<Home\s+current=\{pick\.piece\}\s+on=\{\{ play: begin,/, "HOME's CONTINUE begins");
  assert.match(app, /id="next"[^>]*onClick=\{\(\) => begin\(phase\.next!\)\}/, "NEXT begins");
  assert.match(app, /pick=\{open\}/, "the wheel's card opens the pop-up");
  assert.doesNotMatch(app, /function Title\(/, "the title card is gone");
  assert.match(app, /tutorial: APP\.dev \?/);
  assert.match(app, /useState\(\(\) => APP\.dev && !APP\.lite && askFirst\(platform\)\)/, "HAVE YOU PLAYED BEFORE? only with ?dev=1");
  assert.match(app, /learn=\{APP\.dev &&/);
  assert.equal(devFlag("?dev=1"), true);
  assert.equal(devFlag(""), false);
  assert.equal(devFlag("?dev=0"), false);
});

test("D237: HOME without the tutorial button unless given one", async () => {
  register("./tsx-hooks.mjs", import.meta.url);
  store.clear();
  const { createElement } = await import("react");
  const { renderToStaticMarkup } = await import("react-dom/server");
  const { Home } = await import("../src/bench/Home.tsx");
  const on = { play: () => {}, choose: () => {}, achievements: () => {}, settings: () => {} };
  assert.doesNotMatch(renderToStaticMarkup(createElement(Home, { current: "wtc1p01", on })), /TUTORIAL/);
  assert.match(renderToStaticMarkup(createElement(Home, { current: "wtc1p01", on: { ...on, tutorial: () => {} } })), /TUTORIAL/);
});

test("D237: play.html: built beside bench.html, the grid only: no tutorial, achievements, interfaces, Kimiko or seals", async () => {
  register("./tsx-hooks.mjs", import.meta.url);
  store.clear();
  const page = src("play.html");
  assert.match(page, /src="\/src\/bench\/lite-main\.tsx"/);
  assert.match(src("vite.config.ts"), /play: fileURLToPath\(new URL\("\.\/play\.html"/);
  const main = src("src/bench/lite-main.tsx");
  assert.match(main, /APP\.lite = true;/);
  assert.ok(!existsSync(new URL("../src/touch/ui", import.meta.url)), "D265, D1050: one look, the other interfaces deleted");
  assert.doesNotMatch(main, /keepUiUnder/, "D265: one look");
  const { createElement } = await import("react");
  const { renderToStaticMarkup } = await import("react-dom/server");
  const { LiteGrid } = await import("../src/bench/LiteGrid.tsx");
  const html = renderToStaticMarkup(createElement(LiteGrid, { beaten: [], open: () => {}, settings: () => {} }));
  // D264: all open from the start (48 cards on a computer, 24 fugues on a phone), each with its difficulty.
  assert.equal(html.match(/class="tb-lite-card/g)?.length, 48);
  // D489: for the friends Book I and Book II from the start (D343's Book I alone retired).
  assert.match(html, /id="tab-book-II"/);
  const two = renderToStaticMarkup(createElement(LiteGrid, { beaten: [], open: () => {}, settings: () => {}, fuguesOnly: true, book: "II" }));
  assert.match(two, /id="card-wtc2f/);
  // D276: once unlocked (unlock.ts), Book I's tab first (Book II's fugues behind the other tab).
  store.set("tb-unlock-all", "1");
  try {
    const full = renderToStaticMarkup(createElement(LiteGrid, { beaten: [], open: () => {}, settings: () => {} }));
    assert.match(full, /id="tab-book-I"[^>]*aria-selected="true"/);
    // D276: BOOK II now a tab.
    assert.match(full, /id="tab-book-II"/);
    const two = renderToStaticMarkup(createElement(LiteGrid, { beaten: [], open: () => {}, settings: () => {}, fuguesOnly: true, book: "II" }));
    assert.equal(two.match(/class="tb-lite-card/g)?.length, 24, "D275: Book II's 24 fugues");
    assert.match(two, /id="card-wtc2f01"/);
    assert.doesNotMatch(two, /id="card-wtc1f01"/);
  } finally {
    store.delete("tb-unlock-all");
  }
  assert.match(html, /id="card-wtc1p01"[^>]*>.*?START HERE/);
  assert.doesNotMatch(html, /MORE TO UNLOCK/);
  assert.match(html, /id="card-wtc1f02".*?NORMAL/);
  const phone = renderToStaticMarkup(createElement(LiteGrid, { beaten: [], open: () => {}, settings: () => {}, fuguesOnly: true }));
  assert.equal(phone.match(/class="tb-lite-card/g)?.length, 24);
  assert.match(phone, /id="card-wtc1f01"[^>]*>.*?START HERE/);
  assert.match(html, /id="lite-settings"/);
  for (const word of ["TUTORIAL", "ACHIEVEMENT", "INTERFACE", "KIMIKO", "SEAL", "LESSON"]) assert.doesNotMatch(html, new RegExp(word, "i"), word);
  // The whole app on the minimal page, as it first renders: the grid, nothing of the bench's.
  const { APP } = await import("../src/bench/config.ts");
  APP.lite = true;
  try {
    const { BenchApp } = await import("../src/bench/BenchApp.tsx");
    const app = renderToStaticMarkup(createElement(BenchApp));
    // D371: on a phone the selection screen in three columns (Selection.tsx), the title page over it.
    assert.match(app, /class="tb-sel[^"]*" id="selection"/);
    assert.match(app, /id="intro"/);
    for (const id of ["home-tutorial", "home-achievements", "played-yes", "interface", "her"]) assert.doesNotMatch(app, new RegExp(`id="${id}`), id);
    assert.doesNotMatch(app, /ACHIEVEMENTS|INTERFACE|KIMIKO/);
    // D343: every device on play.html is a phone or tablet, so its tutorial is the manual's card (D342),
    // not the bench's; and for the friends no TOOLS, no other book or tab.
    // D868: no tutorial for the friends (the developer view keeps it).
    assert.doesNotMatch(app, /id="card-tutorial"/);
    assert.match(app, /id="tab-book-II"/, "D489: Book II open from the start");
    for (const id of ["lite-tools", "tab-book-MORE", "tab-book-CHORALES"]) assert.doesNotMatch(app, new RegExp(`id="${id}"`), id);
  } finally {
    APP.lite = false;
  }
});

test("D237: bench.css's braces balance (an unclosed @media once swallowed every rule after it, the diptych's and the pop-up's)", () => {
  const css = src("src/bench/bench.css").replace(/\/\*[\s\S]*?\*\//g, "");
  let depth = 0;
  for (const ch of css) {
    if (ch === "{") depth++;
    else if (ch === "}") depth--;
    assert.ok(depth >= 0);
  }
  assert.equal(depth, 0);
  assert.match(css, /\n\.tb-pop-veil \{ position: fixed;/, "the pop-up's rule at the top level");
});

test("D263: on a phone the minimal page has the fugues only: its cards, its start (Fugue 1) and its unlocking count fugues", async () => {
  const { litePieces, liteTiers, liteLine, startHere } = await import("../src/bench/lite.ts");
  const easy = litePieces("EASY", true);
  assert.ok(easy.length === 10 && easy.every((id) => /^wtc1f/.test(id)));
  assert.equal(startHere(true), "wtc1f01");
  assert.equal(startHere(false), "wtc1p01");
  assert.deepEqual(liteTiers(new Set(), true), ["EASY"]);
  assert.equal(liteLine(new Set(), true), "5 MORE TO UNLOCK INTERMEDIATE");
  assert.deepEqual(liteTiers(new Set(easy.slice(0, 5)), true), ["EASY", "INTERMEDIATE"]);
  assert.deepEqual(liteTiers(new Set(easy.slice(0, 4)), true), ["EASY"]);
});

test("D264: every piece open from the start, in Bach's order; each card's difficulty EASY (green), NORMAL (yellow) or HARD (red)", async () => {
  const { liteAll, liteLevel } = await import("../src/bench/lite.ts");
  assert.equal(liteAll(true).length, 48, "D275: Book I's fugues, then Book II's");
  assert.deepEqual([liteAll(true)[23], liteAll(true)[24], liteAll(true)[47]], ["wtc1f24", "wtc2f01", "wtc2f24"]);
  assert.deepEqual(liteAll(true).slice(0, 3), ["wtc1f01", "wtc1f02", "wtc1f03"]);
  assert.deepEqual(liteAll(false).slice(0, 4), ["wtc1p01", "wtc1f01", "wtc1p02", "wtc1f02"]);
  assert.equal(liteLevel("wtc1f01").label, "EASY");
  assert.equal(liteLevel("wtc1f02").label, "NORMAL");
  assert.equal(liteLevel("wtc1f03").label, "HARD");
  assert.equal(liteLevel("wtc1f24").label, "HARD", "the BOSS among the hard");
  // D980: a prelude by its own stars (difficulty.ts PRELUDE_STAR_CUTS), no longer its fugue's tier; I/5 at the slow tempo it is played at.
  assert.equal(liteLevel("wtc1p02").label, "HARD");
  assert.equal(liteLevel("wtc1p04").label, "EASY");
  assert.equal(liteLevel("wtc1p05").label, "EASY", "I/5 measured at its slow tempo");
});

test("D863: no locks: every piece's sound open from the start (D265/D417's B unlock withdrawn); the best grade still kept", async () => {
  store.clear();
  const { recordLite, soundUnlocked, readLite } = await import("../src/bench/lite.ts");
  assert.equal(soundUnlocked("wtc1f01"), true);
  assert.equal(soundUnlocked("bwv772"), true);
  recordLite("wtc1f01", false, true, "B");
  recordLite("wtc1f01", false, true, "C");
  assert.equal(readLite().best.wtc1f01, "B", "the best kept");
});

test("D308: each card shows the piece's best grade stamped on its picture and its best score in its words; nothing for a piece not played", async () => {
  register("./tsx-hooks.mjs", import.meta.url);
  const { createElement } = await import("react");
  const { renderToStaticMarkup } = await import("react-dom/server");
  const { LiteGrid } = await import("../src/bench/LiteGrid.tsx");
  const html = renderToStaticMarkup(createElement(LiteGrid, { beaten: ["wtc1f01"], best: { wtc1f01: "S" }, scores: { wtc1f01: 12340 }, open: () => {}, settings: () => {}, fuguesOnly: true, book: "I" }));
  assert.match(html, /id="grade-wtc1f01"[^>]*>S</);
  assert.match(html, /id="best-wtc1f01"[^>]*>BEST 12,340</);
  assert.doesNotMatch(html, /id="grade-wtc1f02"|id="best-wtc1f02"/);
});

test("D337, D445: bests from another judging (before 1.52, or before the 2.16 scoring) are kept apart, marked BEFORE 2.16; the new best counts afresh, per voice, kept with its judging", async () => {
  store.clear();
  // A device that played before 1.52: bests with no judging named.
  store.set(LITE_KEY, JSON.stringify({ beaten: ["wtc1f01"], seen: [], volume: 1, best: { wtc1f01: "S", wtc1f02: "B", wtc1f03: "A" }, bestV: { wtc1f03: "1.52" }, scores: { wtc1f01: 50000 } }));
  const { readLite, recordLite, recordLiteBest, soundUnlocked, JUDGING } = await import("../src/bench/lite.ts");
  const st = readLite();
  assert.deepEqual([st.best, st.scores], [{}, {}]);
  assert.deepEqual([st.bestOld, st.scoresOld], [{ wtc1f01: "S", wtc1f02: "B", wtc1f03: "A" }, { wtc1f01: 50000 }], "a 1.52 best apart too (D445)");
  assert.equal(soundUnlocked("wtc1f01"), true, "what was earned stays earned");
  // The first run since: a first score, the old best beside it, never beaten or replaced by it.
  assert.deepEqual(recordLiteBest("wtc1f01", 30000), { before: null, fresh: true, old: 50000 });
  recordLite("wtc1f01", false, true, "B");
  const after = readLite();
  assert.deepEqual([after.scores["wtc1f01@0"], after.scoresV["wtc1f01@0"], after.best.wtc1f01, after.bestV.wtc1f01], [30000, JUDGING, "B", JUDGING]);
  assert.deepEqual([after.scoresOld.wtc1f01, after.bestOld.wtc1f01], [50000, "S"], "the old bests kept");
  assert.deepEqual(JSON.parse(store.get(LITE_KEY)!).scoresOld, { wtc1f01: 50000 }, "written back apart");
  assert.deepEqual(recordLiteBest("wtc1f01", 20000), { before: 30000, fresh: false, old: 50000 });
  assert.equal(JUDGING, "2.16");
  // The cards: today's best, and the one from before 1.52 apart; a piece with only an old grade shows it dimmed.
  register("./tsx-hooks.mjs", import.meta.url);
  const { createElement } = await import("react");
  const { renderToStaticMarkup } = await import("react-dom/server");
  const { LiteGrid } = await import("../src/bench/LiteGrid.tsx");
  const html = renderToStaticMarkup(createElement(LiteGrid, { beaten: ["wtc1f01"], best: after.best, scores: after.scores, bestOld: after.bestOld, scoresOld: after.scoresOld, open: () => {}, settings: () => {}, fuguesOnly: true, book: "I" }));
  assert.match(html, /id="grade-wtc1f01"[^>]*>B</);
  assert.match(html, /id="best-wtc1f01"[^>]*>BEST 30,000</);
  assert.match(html, /id="best-old-wtc1f01"[^>]*>BEST 50,000 · BEFORE 2.16</);
  assert.match(html, /class="tb-lite-grade tb-lite-old" id="grade-wtc1f02"[^>]*>B</);
});
