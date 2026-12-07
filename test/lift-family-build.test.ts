/**
 * D2008: the family lift (owner chose C, 6 Dec): for the harpsichord, strings, oboe, organ and piano sounds only, each instrument's lift
 * at the subject's entries; the player's own subject +1.5 dB, the band's 0 dB. Colour only on the player's own notes; the organ's one
 * registration from entry to rest; every other sound byte for byte as before.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { installFakeAudio } from "./fake-audio.ts";
import { Chip, type Play, type Voicing } from "../src/touch/chip.ts";
import { fugueById } from "../src/touch/fugue.ts";
import { PRESETS, setPreset } from "../src/touch/sound.ts";
import { startTick } from "../src/touch/voice-mode.ts";
import { protoById } from "../src/bench/protos.ts";
import { ProtoGame } from "../src/bench/proto-game.ts";
import { FAMILY, famEntryGain, type FamilyId } from "../src/touch/lift-family.ts";

const ctxOf = installFakeAudio(5, true);
const SOUNDS: Record<string, FamilyId> = { harpsichordSampled: "harpsichord", stringConsort: "strings", oboeTrio: "oboe", chamberOrgan: "organ", pianoSampled: "piano", pianoB1: "piano", pianoB2: "piano" };
type Call = { midi: number; at: number; dur: number; v: Voicing; p: Play };

function run(piece: string, sound: string, force: FamilyId | null | undefined, seconds = 25) {
  setPreset(sound);
  FAMILY.force = force;
  try {
    const chip = new Chip();
    const ctx = ctxOf();
    const calls: Call[] = [];
    const note = chip.note.bind(chip);
    chip.note = (midi, at, dur, v, p = {}) => (calls.push({ midi, at, dur, v, p }), note(midi, at, dur, v, p));
    const f = fugueById(piece);
    const g = new ProtoGame(f, [0], startTick(f, 0), protoById("ladder"), { bpm: 90, legato: false, fail: false }, chip);
    for (let t = 0; t < seconds; t += 1 / 60) { ctx.advance(t); if (g.step()) break; }
    ctx.advance(ctx.currentTime + 12);
    return { f, g, calls };
  } finally { FAMILY.force = undefined; }
}
const PIECE = "wtc1f02";

test("the family follows the sound: the five sounds, no other; no settings switch", () => {
  for (const p of PRESETS) {
    setPreset(p.id);
    assert.equal(FAMILY.on, SOUNDS[p.id] ?? null, p.id);
    assert.equal(famEntryGain(true) !== null, p.id in SOUNDS, p.id);
  }
  setPreset("harpsichordSampled");
  assert.ok(Math.abs(20 * Math.log10(famEntryGain(true)!) - 1.5) < 1e-9);
  assert.equal(famEntryGain(false), 1);
});

test("the five sounds: the same notes on and off, none added or dropped", () => {
  for (const s of Object.keys(SOUNDS)) {
    const on = run(PIECE, s, undefined), off = run(PIECE, s, null);
    const key = (c: Call) => c.midi;
    assert.ok(on.calls.length > 50, s);
    assert.deepEqual(on.calls.map(key).sort(), off.calls.map(key).sort(), `${s}: same notes`);
    const sig = (r: typeof on) => JSON.stringify(r.calls.map((c) => [c.at, c.dur, c.p]));
    assert.notEqual(sig(on), sig(off), `${s}: the lift does something`);
  }
});

test("the player's own notes take colour only, never timing or articulation", () => {
  const COLOUR = new Set(["level", "tone", "crisp", "vib", "layer", "famReg"]);
  for (const s of Object.keys(SOUNDS)) {
    setPreset(s);
    const { g, f } = run(PIECE, s, undefined, 1);
    setPreset(s);
    let n = 0;
    for (let v = 0; v < f.voices.length; v++) for (const [on] of f.voices[v]) {
      const e: Play = { lead: true } as Play;
      FAMILY.force = undefined;
      const b = g.balanced(e, v, on);
      for (const k of Object.keys(b)) if (!(k in e)) assert.ok(COLOUR.has(k), `${s}: ${k} is colour`);
      n++;
    }
    assert.ok(n > 50);
  }
});

test("the organ: a voice keeps one registration from entry to rest, the player's line as the band's", () => {
  setPreset("chamberOrgan");
  const { g, f } = run(PIECE, "chamberOrgan", undefined, 1);
  setPreset("chamberOrgan");
  let stretches = 0, reeds = 0;
  for (let v = 0; v < f.voices.length; v++) {
    let end = -1, reg = "";
    for (const [on, dur] of [...f.voices[v]].sort((a, b) => a[0] - b[0])) {
      const r = (g.balanced({ lead: true } as Play, v, on).famReg ?? []).join("+");
      assert.ok(r, "every organ note of the player has a registration");
      if (end >= 0 && on <= end) assert.equal(r, reg, `voice ${v} tick ${on}: no change inside a stretch`);
      else { stretches++; if (r === "reed") reeds++; }
      reg = r; end = Math.max(end, on + dur);
    }
  }
  assert.ok(stretches > 3 && reeds >= 1 && reeds < stretches);
});

test("the harpsichord: its means touch no level", () => {
  const { calls } = run(PIECE, "harpsichordSampled", undefined);
  assert.ok(calls.length > 50);
  setPreset("harpsichordSampled");
  assert.deepEqual(FAMILY.lv, { subj: 1, other: 1 });
});

test("every other sound is byte for byte as before", () => {
  for (const s of ["harpsichord", "organ", "bachBrass", "fluteHarp"]) {
    if (!PRESETS.some((p) => p.id === s)) continue;
    const a = run(PIECE, s, undefined, 15), b = run(PIECE, s, null, 15);
    assert.equal(JSON.stringify(a.calls.map((c) => [c.midi, c.at, c.dur, c.p])), JSON.stringify(b.calls.map((c) => [c.midi, c.at, c.dur, c.p])), s);
  }
  const other = PRESETS.find((p) => !(p.id in SOUNDS))!;
  const a = run(PIECE, other.id, undefined, 15), b = run(PIECE, other.id, null, 15);
  assert.equal(JSON.stringify(a.calls.map((c) => [c.midi, c.at, c.dur, c.p])), JSON.stringify(b.calls.map((c) => [c.midi, c.at, c.dur, c.p])), other.id);
});
