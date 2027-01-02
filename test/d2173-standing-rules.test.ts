/**
 * D2173 (clean-version plan, step 6): the owner's standing rules that no test guarded.
 * - Loudness is never tied to the score: the same strikes, right or wrong, sound equally loud, the band's notes too.
 * - Every version has its WHAT'S NEW entry (D1721).
 * - Every piece in MORE BACH says whose edition it is made from and on what licence, and opens on a sound with an instrument for every voice.
 * - Every decision the code cites can be looked up.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { fugueById, loadExtras, PIECES } from "../src/touch/fugue.ts";
import type { Chip, Play } from "../src/touch/chip.ts";
import type { Voicing } from "../src/touch/chip/play-types.ts";
import { ProtoGame } from "../src/bench/proto-game.ts";
import { KEY_ROWS, protoById } from "../src/bench/protos.ts";
import { MORE_SECTIONS } from "../src/bench/lite.ts";
import { WHATS_NEW } from "../src/bench/whats-new.ts";
import { patchFor, preset, setPreset } from "../src/touch/sound.ts";
import { soundFor } from "../src/touch/piece-sound.ts";

await loadExtras();
const root = fileURLToPath(new URL("..", import.meta.url));
const read = (f: string) => readFileSync(root + f, "utf8");
const MORE = MORE_SECTIONS.flatMap((s) => s.ids);
const HOME = KEY_ROWS.find((r) => r.codes.includes("KeyA"))!.codes;

/** The piece's first sixty notes struck in time, equally hard, each in its lane or (`right` false) the wrong way from it: how loud every note was asked for. */
function loudness(id: string, sound: string, voice: number, right: boolean) {
  setPreset(sound);
  const clock = { t: 0 };
  const heard: string[] = [];
  const sounding = { stop() {}, bend() {}, glide() {}, muffle() {}, dyn() {} };
  const chip = {
    ctx: { get currentTime() { return clock.t; } },
    heard: () => clock.t,
    note: (_m: number, at: number, _d: number, v: Voicing, p: Play = {}) => {
      heard.push([at.toFixed(3), v.gain, p.level, p.bright, p.soft, p.accent, p.touch].join(" "));
      return sounding;
    },
    chime: () => heard.push("chime"),
    swoosh: () => {},
    tick: () => {},
  } as unknown as Chip;
  const g = new ProtoGame(fugueById(id), voice, 0, protoById("keys"), { bpm: 60, legato: false, easy: "direction" }, chip);
  for (let i = 0, key = 0; i < Math.min(60, g.notes.length); i++) {
    const n = g.notes[i];
    if ((i > 0 && g.notes[i - 1].on === n.on) || n.ride) continue;
    const t = g.timeAt(n.on);
    while (clock.t < t - 0.03) (clock.t += 0.03), g.step();
    clock.t = Math.max(clock.t, t);
    g.step();
    const dir = g.moves[i].dir;
    const wrong = Math.max(0, Math.min(4, dir ? g.lanes[i] - 2 * dir : (g.lanes[i] + 2) % 5));
    g.keyDown(++key, { velocity: 0.5, code: right ? (dir === 0 && !g.isFree(i) ? "Space" : HOME[g.lanes[i]]) : HOME[wrong] }, performance.now());
    g.keyUp(key, performance.now());
  }
  return { heard: heard.sort(), points: g.earned.notes };
}

test("loudness is never tied to the score: struck alike, a passage played right and one played wrong are equally loud, every note of it", () => {
  for (const [id, sound, voice] of [
    ["wtc1f02", "harpsichordSampled", 1],
    ["wtc1f02", "pianoSampled", 1],
    ["wtc1f16", "chip", 2],
    ["wtc2f09", "stringConsort", 0],
    ["bwv903-2", "chamberOrgan", 0],
  ] as const) {
    const a = loudness(id, sound, voice, true);
    const b = loudness(id, sound, voice, false);
    assert.ok(a.heard.length > 40, `${id}: ${a.heard.length} notes heard`);
    assert.ok(a.points > 3 * b.points, `${id}: played right ${a.points}, wrong ${b.points}`);
    assert.deepEqual(b.heard, a.heard, `${id} on ${sound}`);
  }
});

test("D1721: the version on the title screen has the newest WHAT'S NEW entry", () => {
  const v = /"(WTC \d+\.\d+)"/.exec(read("src/bench/version.ts"))![1];
  assert.equal(WHATS_NEW[0].v, v);
  assert.ok(WHATS_NEW[0].p.length > 0);
  assert.equal(new Set(WHATS_NEW.map((e) => e.v)).size, WHATS_NEW.length, "one entry a version");
});

test("every piece of MORE BACH names its edition, its licence and where it is from", () => {
  for (const id of MORE) {
    const f = fugueById(id);
    assert.ok(f.title && f.bwv, `${id}: title and number`);
    assert.match(f.credit ?? "", /PUBLIC DOMAIN|CC0|CC BY/, `${id}: ${f.credit}`);
    assert.match(f.source ?? "", /^https?:/, `${id}: ${f.source}`);
  }
});

test("every piece opens on a sound that has an instrument for each of its voices", () => {
  for (const id of [...PIECES.map((p) => p.id), ...MORE]) {
    setPreset(soundFor(id, {}, "chip"));
    // CLASSIC CHIP has no instruments (`slots` null): its voices are the chip's own.
    if (preset().slots === null) continue;
    const n = fugueById(id).voices.length;
    for (let v = 0; v < n; v++) assert.ok(patchFor(v, n), `${id}: voice ${v + 1} of ${n} on ${preset().id}`);
  }
});

/** Cited, and with no row of their own: early drafts' numbers, each told in the row given. */
const TOLD_ELSEWHERE: Readonly<Record<string, string>> = { D654: "D658", D977: "D2087", D1040: "D1074", D1898: "D1971" };

test("every decision the code cites has its row in docs/decisions", () => {
  const rows = new Set<string>();
  for (const f of readdirSync(root + "docs/decisions")) for (const m of read("docs/decisions/" + f).matchAll(/^\| ?(D\d+)[a-z]? \|/gm)) rows.add(m[1]);
  const lost = new Map<string, string>();
  for (const f of readdirSync(root + "src", { recursive: true }) as string[]) {
    if (!/\.(ts|tsx|css)$/.test(f)) continue;
    for (const m of read("src/" + f).matchAll(/\bD\d{1,4}\b/g)) if (!rows.has(m[0]) && !TOLD_ELSEWHERE[m[0]]) lost.set(m[0], f);
  }
  assert.deepEqual([...lost], []);
  for (const [d, at] of Object.entries(TOLD_ELSEWHERE)) assert.ok(rows.has(at) && !rows.has(d), `${d}: ${at}`);
});
