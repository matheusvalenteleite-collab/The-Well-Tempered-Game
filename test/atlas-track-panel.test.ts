/**
 * The Atlas LISTEN track panel (D2029, -2): the DRUMS row's choices (the game's own switch by default, read and never
 * written; OFF; the seven bands' drummers; every library style), what the engine does with them (a recorded take gives way, the export
 * carries them), and that each band's drummer really strikes under another sound.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Chip } from "../src/touch/chip.ts";
import { backingOn } from "../src/touch/sound.ts";
import { DRUMS, resetMixer, setStrip } from "../src/touch/chip/mixer.ts";
import { NO_DRUMS, STYLES, chosenStyle, drumStyleFor, styleInfo } from "../src/touch/drum-library.ts";
import { BAND_KITS, GAME_DRUMS_KEY, applyDrumChoice, drumOptions, gameDrumsLabel } from "../src/workshop/atlas-listen/drums.ts";
import { ListenEngine } from "../src/workshop/atlas-listen/engine.ts";
import { renderPiece } from "../src/workshop/atlas-listen/export.ts";
import { loadPiece } from "../src/touch/fugue.ts";
import { FakeAudioContext, installFakeAudio } from "./fake-audio.ts";

const src = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

/** A localStorage that remembers every write (the game's stored choice must never move). */
function spyStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  const writes: string[] = [];
  (globalThis as { localStorage?: unknown }).localStorage = {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => (writes.push(`set ${k}`), void data.set(k, v)),
    removeItem: (k: string) => (writes.push(`remove ${k}`), void data.delete(k)),
  };
  return writes;
}

test("atlas drums: the switch key is the game's", () => {
  assert.match(src("src/bench/LiteDrums.tsx"), /"tb-lite-drums"/);
  assert.equal(GAME_DRUMS_KEY, "tb-lite-drums");
});

test("atlas drums: by default the game's own switch, read, never written", () => {
  const writes = spyStorage();
  applyDrumChoice("wtc1f01", null);
  assert.equal(backingOn(), false, "the game's DRUMS off: the bands' own");
  assert.match(gameDrumsLabel("wtc1f01", "harpsichordSampled"), /OFF/);
  spyStorage({ "tb-lite-drums": "1" });
  applyDrumChoice("wtc1f01", null);
  assert.equal(backingOn(), true, "the game's DRUMS on: every sound drums");
  assert.match(gameDrumsLabel("wtc1f01", "harpsichordSampled"), /ON/);
  assert.equal(writes.length, 0);
});

test("atlas drums: a chosen drummer is this visit's, in memory: nothing stored", () => {
  const writes = spyStorage();
  applyDrumChoice("wtc1f01", "salsa");
  assert.equal(backingOn(), true);
  assert.equal(drumStyleFor("wtc1f01", "harpsichordSampled"), "salsa");
  applyDrumChoice("wtc1f01", NO_DRUMS);
  assert.equal(styleInfo(drumStyleFor("wtc1f01", "harpsichordSampled")).engine, "none", "OFF is silence, not the band's own");
  applyDrumChoice("wtc1f01", null);
  assert.equal(chosenStyle("wtc1f01"), null, "back to the game's own: the choice forgotten");
  assert.equal(backingOn(), false);
  assert.deepEqual(writes, [], "the game's stored drums choice is never written");
});

test("atlas drums: the row offers as the game, OFF, the seven bands' drummers and every library style", () => {
  spyStorage();
  const o = drumOptions("wtc1f01", "harpsichordSampled");
  assert.equal(o[0].style, null);
  assert.equal(o[1].style, NO_DRUMS);
  assert.equal(new Set(o.map((x) => x.key)).size, o.length, "every key once");
  const kits = o.filter((x) => x.group === "kits");
  assert.equal(kits.length, 7);
  assert.deepEqual(kits.map((k) => k.style), BAND_KITS.map((k) => k.style));
  for (const k of BAND_KITS) assert.ok(STYLES.some((s) => s.id === k.style), `${k.band}'s drummer is a library style`);
  for (const s of STYLES) assert.ok(o.some((x) => x.style === s.id), `${s.id} offered`);
  assert.equal(o.filter((x) => x.group === "sound").length, 1, "this sound's HOME, once");
});

test("atlas drums: a choice other than the game's gives way the recorded take; the export carries it", async () => {
  const eng = src("src/workshop/atlas-listen/engine.ts");
  assert.match(eng, /voiceMixNow\(\) \|\| mixerActive\(\) \|\| this\.drums !== null \? null : recordedUrl/);
  assert.match(eng, /!mixerActive\(\) && this\.drums === null \? recordedUrl/);
  assert.match(src("src/workshop/atlas-listen/main.tsx"), /drums: engine\.drums/);
  assert.match(src("src/workshop/atlas-listen/export.ts"), /e\.drums = s\.drums \?\? null/);
  // And the engine puts the choice into the sound state on the piece.
  spyStorage();
  installFakeAudio(0);
  (globalThis as { window?: unknown }).window = globalThis;
  (globalThis as { cancelAnimationFrame?: unknown }).cancelAnimationFrame ??= () => {};
  (globalThis as { requestAnimationFrame?: unknown }).requestAnimationFrame ??= () => 0;
  await loadPiece("wtc1f01");
  const e = new ListenEngine({ makeChip: () => new Chip() });
  e.drums = "bossa";
  await e.setPiece("wtc1f01", "harpsichordSampled");
  assert.equal(backingOn(), true);
  assert.equal(drumStyleFor("wtc1f01", "harpsichordSampled"), "bossa");
  e.stop();
  applyDrumChoice("wtc1f01", null);
});

class FakeOffline extends FakeAudioContext {
  length: number;
  private waits: { t: number; go: () => void }[] = [];
  private finish: (b: unknown) => void = () => {};
  private data: Float32Array[];
  constructor(_ch: number, length: number, rate: number) {
    super();
    this.length = length;
    this.sampleRate = rate;
    this.data = [new Float32Array(length), new Float32Array(length)];
  }
  suspend(t: number) {
    return new Promise<void>((go) => this.waits.push({ t, go }));
  }
  resume() {
    this.waits.sort((a, b) => a.t - b.t);
    const w = this.waits.shift();
    if (w) {
      this.advance(w.t);
      w.go();
    } else {
      this.advance(this.length / this.sampleRate);
      this.finish({ getChannelData: (c: number) => this.data[c] });
    }
    return Promise.resolve();
  }
  startRendering() {
    return new Promise((done) => {
      this.finish = done;
      void this.resume();
    });
  }
}

test("atlas drums: each band's drummer strikes under another sound in the export; OFF strikes nothing", async () => {
  spyStorage();
  installFakeAudio(0);
  (globalThis as { OfflineAudioContext?: unknown }).OfflineAudioContext = FakeOffline;
  (globalThis as { window?: unknown }).window = globalThis;
  const id = "wtc1f01";
  await loadPiece(id);
  const methods = ["brushes", "rockDrums", "latin", "bossaDrums", "petDrums", "kit", "grid"] as const;
  let hits = 0;
  const proto = Chip.prototype as unknown as Record<string, (...a: unknown[]) => unknown>;
  const orig = methods.map((m) => proto[m]);
  methods.forEach((m, i) => {
    if (typeof orig[i] !== "function") return;
    proto[m] = function (this: Chip, ...a: unknown[]) {
      if (this.ctx instanceof FakeOffline && this.ctx.length > 44100) hits++;
      return orig[i].apply(this, a);
    };
  });
  const strikes = async (drums: string | null) => {
    hits = 0;
    await renderPiece({ piece: id, sound: "harpsichordSampled", voice: 0, rate: 1, mix: null, drums });
    return hits;
  };
  try {
    assert.equal(await strikes(null), 0, "the harpsichord alone, DRUMS off in the game: no drummer");
    assert.equal(await strikes(NO_DRUMS), 0, "OFF: none");
    for (const k of BAND_KITS) assert.ok((await strikes(k.style)) > 0, `${k.band}'s drummer strikes under the harpsichord`);
  } finally {
    methods.forEach((m, i) => {
      if (typeof orig[i] === "function") proto[m] = orig[i];
    });
    applyDrumChoice(id, null);
  }
});

test("atlas tracks: a row a voice with instrument, level, pan, M and S, and a DRUMS row, on the mixer's own state", () => {
  const t = src("src/workshop/atlas-listen/tracks.tsx");
  assert.match(t, /from "(?:\.\.\/)+touch\/chip\/mixer\.ts"/, "reuses mixer.ts");
  for (const w of ["level", "pan", "mute", "solo"]) assert.match(t, new RegExp(`aria-label=\\{\`\\$\\{name\\} ${w}\``), `${w} control`);
  assert.match(t, /className="al-track al-drums"/);
  assert.match(t, /<select\s+id="al-drums"/);
  const m = src("src/workshop/atlas-listen/main.tsx");
  assert.doesNotMatch(m, /applyLiteDrums\(false\)/, "Atlas no longer forces the drums off");
  assert.doesNotMatch(m + t, /setLiteDrums|chooseDrumPreset|localStorage/, "never writes the game's stored drums choice");
});

test("atlas sound and drums changes use the no-gap swap like the mix (D2031)", () => {
  const s = src("src/workshop/atlas-listen/engine.ts");
  const sound = s.slice(s.indexOf("async setSound("), s.indexOf("/** The listener's mixer changed"));
  const drums = s.slice(s.indexOf("async setDrums("), s.indexOf("/** Each voice's instrument now"));
  assert.match(s, /await swapMix\(port, next/);
  assert.match(sound, /swapSound\(/);
  assert.match(drums, /swapSound\(/);
  assert.doesNotMatch(sound + drums, /applySound\(\);\s*if \(this\.chip\) await this\.prepare/, "no state set before the load");
});

test("atlas drums fader: the drum bus gain follows it, and every drummer joins through that bus (owner bug, 6 Dec)", () => {
  installFakeAudio(0);
  const c = new Chip();
  try {
    assert.equal(c.drumOut(), c.master, "mixer at its default: the game's own route, bit for bit");
    setStrip(DRUMS, { level: 0.3 });
    const bus = c.drumOut() as GainNode;
    assert.notEqual(bus, c.master);
    assert.ok(Math.abs(bus.gain.value - 0.3) < 1e-6, "the strip's gain is the fader's");
  } finally {
    resetMixer();
  }
  // Every band groove (brushes, latin, rock, bossa, pet) ends in drumOut(), never straight in the master (the bug: the fader moved nothing).
  const s = src("src/touch/chip.ts");
  for (const m of ["brushes(", "latin(", "rockDrums(", "bossaDrums(", "petDrums("]) {
    const a = s.indexOf(`  ${m}`);
    const b = s.indexOf("\n  }\n", a);
    assert.ok(a > 0, m);
    assert.doesNotMatch(s.slice(a, b), /\.connect\(this\.master\)/, `${m} joins through drumOut()`);
  }
});
