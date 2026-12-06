/**
 * Atlas phase 3: the mechanics and the standing rules, written to docs/catalogue/atlas/mechanics.json.
 * Mechanics are read from the lab's own registry (src/bench/mechanics.ts: MECH_SPEC rows with MECH_DEFAULTS and
 * MECH_CLASSIC), so a new control appears here by itself. Rules come from rules.json, each checked against its test.
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { MECH_SPEC, MECH_DEFAULTS, MECH_CLASSIC, PAGE_MECH } from "../../src/bench/mechanics.ts";

export const MECH_OUT = "docs/catalogue/atlas/mechanics.json";
const SRC = "src/bench/mechanics.ts";

const GROUP_TEXT: Record<string, string> = {
  "TIMING UNITS": "How the timing windows scale with the tempo",
  TIMING: "How near its time a touch must land to take a note",
  LADDER: "How a thumb's move up or down is judged",
  INTENTION: "Reading what the player meant",
  LEGATO: "Joining notes",
  SLIDES: "Sliding between notes",
  ORNAMENTS: "Trills, mordents and other ornaments",
  "READING ACCENTS": "Accents the player can give",
  EXPRESSION: "Loudness and colour from the thumb",
  SLURS: "Slurs",
  PREPARED: "Preparing a note before it sounds",
  DRAG: "Dragging a thumb",
  SENSOR: "Tilt, shake and the phone's sensors",
  DYNAMICS: "Loudness over time",
  "BAND TIME": "How the band follows the player",
  MECHANICS: "General",
  CANCELS: "Gestures that cancel a note",
};

function shown(v: unknown): string {
  if (typeof v === "boolean") return v ? "on" : "off";
  return String(v);
}

export function buildMechanics() {
  const lines = readFileSync(SRC, "utf8").split("\n");
  const lineOf = (key: string) => {
    const i = lines.findIndex((l) => new RegExp(`^  ${key}:`).test(l));
    return i < 0 ? 0 : i + 1;
  };
  const defs = MECH_DEFAULTS as Record<string, unknown>;
  const classic = MECH_CLASSIC as unknown as Record<string, unknown>;
  const onPage = new Set<string>(PAGE_MECH as readonly string[]);
  const mechanics = MECH_SPEC.map((s) => {
    const help = s.help;
    const d = [...new Set(help.match(/\bD\d{2,4}\b/g) || [])];
    const text = help.replace(/WTC \d+\.\d+'s/g, "the earlier game's").replace(/\b(D\d{2,4}|WTC \d+\.\d+)[,:.]?\s*/g, "").replace(/REFERENCE IOI/g, "the reference time between notes").replace(/\bIOI\b/g, "time between notes").replace(/\s+/g, " ").trim();
    const def = defs[s.key];
    const row: Record<string, unknown> = {
      key: s.key, group: s.group, groupText: GROUP_TEXT[s.group] || "", label: s.label, text,
      kind: s.kind, default: shown(def), classic: shown(classic[s.key]), file: SRC, line: lineOf(s.key), d,
      onPage: onPage.has(s.key),
    };
    if (s.kind === "number") { row.min = s.min; row.max = s.max; row.step = s.step; row.unit = s.unit || ""; }
    if (s.kind === "choice") row.options = s.options.map(([v, l]) => ({ value: v, label: l }));
    return row;
  });
  const rulesFile = JSON.parse(readFileSync("docs/catalogue/atlas/rules.json", "utf8"));
  const problems: string[] = [];
  const rules = rulesFile.rules.map((r: any) => {
    const tests = (r.tests || []).map((t: any) => {
      let ok = false;
      if (existsSync(t.file)) ok = readFileSync(t.file, "utf8").toLowerCase().includes(String(t.needle).toLowerCase());
      if (!ok) problems.push(`${r.id}: ${t.file} missing or lacks "${t.needle}"`);
      return { file: t.file, ok };
    });
    return { id: r.id, title: r.title, text: r.text, d: r.d || [], tests, tool: r.tool || "" };
  });
  const groups = [...new Set(mechanics.map((m) => m.group as string))].map((g) => ({ group: g, text: GROUP_TEXT[g] || "" }));
  return { mechanics, groups, rules, problems };
}

export function renderMechanics(): string {
  const { problems, ...rest } = buildMechanics();
  void problems;
  return JSON.stringify(rest, null, 1) + "\n";
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const b = buildMechanics();
  writeFileSync(MECH_OUT, renderMechanics());
  console.log(`mechanics: ${b.mechanics.length} controls in ${b.groups.length} groups, ${b.rules.length} rules`);
  for (const p of b.problems) console.log("WARN " + p);
}
