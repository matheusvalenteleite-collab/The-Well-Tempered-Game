/**
 * Atlas phase 4: the game's tabs (collections) and its ways of playing (modes), written to
 * docs/catalogue/atlas/collections.json. Tabs come from lite.ts (LITE_TABS and the "open to everyone" flags),
 * their contents from pieces.json (so run build-pieces first), modes from protos.ts, tiers.ts and lite.ts.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { LITE_TABS, AOF_FOR_ALL, INV_FOR_ALL, GOLD_FOR_ALL, bookTwoOpen, RULE_LEVELS } from "../../src/bench/lite.ts";
import { PROTOS } from "../../src/bench/protos.ts";
import { TIER_ORDER, TIER_NEEDS, tierFugues } from "../../src/bench/tiers.ts";

export const COLL_OUT = "docs/catalogue/atlas/collections.json";

interface P { id: string; title: string; col: string; group: string; texture: string; live: boolean; voices: number }

const TAB_TEXT: Record<string, string> = {
  I: "The 24 fugues of Book I of the Well-Tempered Clavier, each with its own picture and world. The first thing a new player sees.",
  II: "The 24 fugues of Book II. Open from the start.",
  AOF: "The Art of Fugue: its fugues and canons, as a grid of tiles like the two books.",
  INV: "The 15 two-part Inventions and the 15 three-part Sinfonias.",
  GOLD: "The Goldberg Variations: the aria, the variations and the closing pieces.",
  MORE: "Everything else: the Musical Offering, the suites and partitas, concertos, organ works, motets and more. Hidden from ordinary players.",
  CHORALES: "Bach's four-part chorales, in plain four-voice texture. Hidden from ordinary players.",
};
const COL_TEXT: Record<string, string> = {
  wtc: "The Well-Tempered Clavier", aof: "The Art of Fugue", mo: "The Musical Offering", inv: "Two-part Inventions", sin: "Three-part Sinfonias",
  duet: "Duets", keyboard: "Free keyboard and lute works", goldberg: "Goldberg Variations", suite: "French, English suites and Partitas",
  concerto: "Violin concertos", motet: "Motets", cantata: "Cantata chorales (as pieces)", mass: "Latin church works", little: "Little Prelude",
  orgel: "Orgelbüchlein", schuebler: "Schübler Chorales", cu3: "Clavier-Übung III and organ works", ofugue: "Organ fugues",
  hconcerto: "Harpsichord concertos", chorale: "Four-part chorales",
};
const MODE_TEXT: Record<string, string> = {
  ladder: "The phone's way: two bars, one under each thumb. Touch a bar higher when the tune rises, lower when it falls; slide for a run.",
  keys: "The computer's way: notes come down lanes and a home-row key takes each lane.",
  arrows: "The computer's way: press the arrow or letter drawn on each note.",
  piano: "A MIDI keyboard: play the key each falling note lands on. Offered only when a keyboard is connected.",
};
const LEVEL_TEXT: Record<string, string> = {
  keys: "Rules shown for the computer's lane mode",
  highway: "Rules shown for the lanes used by the preludes",
  ladder: "Rules shown for the phone's two-bar mode",
};

export function buildCollections() {
  const pieces: P[] = JSON.parse(readFileSync("docs/catalogue/atlas/pieces.json", "utf8")).pieces;
  const open: Record<string, boolean> = { I: true, II: bookTwoOpen(), AOF: AOF_FOR_ALL, INV: INV_FOR_ALL, GOLD: GOLD_FOR_ALL };
  const inTab = (t: string, p: P): boolean => {
    if (t === "I") return p.col === "wtc" && p.group === "Book I" && p.texture === "fugue";
    if (t === "II") return p.col === "wtc" && p.group === "Book II" && p.texture === "fugue";
    if (t === "AOF") return p.col === "aof";
    if (t === "INV") return p.col === "inv" || p.col === "sin";
    if (t === "GOLD") return p.col === "goldberg";
    if (t === "CHORALES") return p.col === "chorale";
    return !["wtc", "aof", "inv", "sin", "goldberg", "chorale"].includes(p.col);
  };
  const tabs = LITE_TABS.map(([id, name]) => {
    const ps = pieces.filter((p) => inTab(id, p));
    const groups: Record<string, number> = {};
    for (const p of ps) groups[p.group] = (groups[p.group] ?? 0) + 1;
    return { id, name, access: open[id] ? "everyone" : "passphrase", text: TAB_TEXT[id] ?? "", pieces: ps.length, playable: ps.filter((p) => p.live).length,
      groups: Object.entries(groups).map(([g, n]) => ({ name: g, count: n })), sample: ps.slice(0, 4).map((p) => p.title) };
  });
  const colIds = [...new Set(pieces.map((p) => p.col))];
  const collections = colIds.map((id) => {
    const ps = pieces.filter((p) => p.col === id);
    const t = tabs.find((x) => pieces.filter((p) => p.col === id).some((p) => inTab(x.id, p)));
    const hidden = id === "wtc" ? ps.filter((p) => p.texture === "prelude").length : 0;
    return { id, name: COL_TEXT[id] ?? id, count: ps.length, playable: ps.filter((p) => p.live).length, tab: t?.name ?? "", access: t?.access ?? "passphrase", hiddenPreludes: hidden };
  });
  const modes = PROTOS.map((p) => ({ id: p.id, name: p.name, platform: p.platform === "mobile" ? "Phone" : "Computer", how: p.how, short: p.short, text: MODE_TEXT[p.id] ?? "" }));
  const tiers = TIER_ORDER.map((t) => {
    const n = TIER_NEEDS[t];
    return { id: t, fugues: tierFugues(t).length, opens: n.of === "ALL" ? `after finishing ${n.count} other Book I fugues` : n.count === 0 ? "open from the start" : `after finishing ${n.count} ${n.of.toLowerCase()} fugues` };
  });
  const levels = Object.entries(RULE_LEVELS).map(([id, l]) => ({ id, text: LEVEL_TEXT[id] ?? id, basics: l.basics.length, intermediate: l.intermediate.length, advanced: l.advanced.length }));
  const problems: string[] = [];
  for (const t of tabs) if (!t.pieces) problems.push(`tab ${t.id} has no pieces`);
  return { tabs, collections, modes, tiers, levels, problems };
}

export function renderCollections(): string { return JSON.stringify(buildCollections(), null, 1) + "\n"; }

if (process.argv[1]?.endsWith("build-collections.ts")) {
  writeFileSync(COLL_OUT, renderCollections());
  const c = buildCollections();
  console.log(`collections: ${c.tabs.length} tabs, ${c.collections.length} collections, ${c.modes.length} modes, ${c.tiers.length} tiers` + (c.problems.length ? ` | PROBLEMS: ${c.problems.join("; ")}` : ""));
}
