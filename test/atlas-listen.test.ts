/**
 * The Atlas LISTEN tab (src/workshop/atlas-listen/, docs/catalogue/atlas/listen/ built by `npm run atlas:listen`):
 * its piece list is the game's (every piece once), its instrument picker is the game's (the lite card's `soundsFor`), and its
 * sample packs are built the same way twice (byte for byte).
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { createHash } from "node:crypto";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { listenGroups } from "../src/workshop/atlas-listen/pieces.ts";
import { SET_ASIDE } from "../src/bench/lite.ts";
import { CHORALE_INDEX, MORE_INDEX, PIECES } from "../src/touch/fugue.ts";
import { benchSource } from "./bench-src.ts";

const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

test("atlas listen: every piece of the game, once", () => {
  const ids = listenGroups().flatMap((g) => g.ids);
  assert.equal(new Set(ids).size, ids.length, "a piece listed twice");
  const game = new Set([...PIECES.map((p) => p.id), ...MORE_INDEX.map(([id]) => id).filter((id) => !SET_ASIDE.includes(id)), ...CHORALE_INDEX]);
  const mine = new Set(ids);
  assert.deepEqual([...game].filter((id) => !mine.has(id)), [], "pieces of the game missing from LISTEN");
  assert.deepEqual([...mine].filter((id) => !game.has(id)), [], "pieces in LISTEN the game does not hold");
});

test("atlas listen: the instrument picker is the game's (soundsFor, own sound)", () => {
  const page = read("src/workshop/atlas-listen/main.tsx");
  assert.match(page, /<SoundSelect id="al-sound".*sounds={sounds} own={ownSoundFor\(f\.id\)} \/>/);
  assert.match(page, /const sounds = f \? soundsFor\(f\.id\) : \[\]/);
  // The game's lite card offers the same list.
  assert.match(benchSource(), /sounds: soundsFor\(f\.id\), own: ownSoundFor\(f\.id\)/);
  // No sound of its own: the engine only drives the game's Chip and ProtoGame.
  const eng = read("src/workshop/atlas-listen/engine.ts");
  assert.doesNotMatch(eng, /createOscillator|createBufferSource|new AudioContext/);
});

test("atlas listen: the sample packs build the same twice", () => {
  const hashes = () => {
    const out = mkdtempSync(join(tmpdir(), "al-packs-"));
    try {
      execFileSync(process.execPath, ["tools/atlas/listen-packs.mjs", out], { cwd: new URL("..", import.meta.url), stdio: "pipe" });
      const h = createHash("sha256");
      for (const f of readdirSync(join(out, "packs")).sort()) h.update(f).update(readFileSync(join(out, "packs", f)));
      return h.digest("hex");
    } finally {
      rmSync(out, { recursive: true, force: true });
    }
  };
  assert.equal(hashes(), hashes());
});

test("atlas listen: in sync with the game (its sounds, every sample file, its pieces)", () => {
  // Sounds: the page's picker reads the game's own list (soundsFor) and the game's PRESETS; nothing of its own.
  assert.doesNotMatch(read("src/workshop/atlas-listen/main.tsx"), /PRESETS\s*=|const SOUNDS\b/);
  // Samples: every file the game can fetch under public/samples is packed (MP3 wire; Opus/AAC/Ogg copies aside).
  const out = mkdtempSync(join(tmpdir(), "al-sync-"));
  try {
    execFileSync(process.execPath, ["tools/atlas/listen-packs.mjs", out], { cwd: new URL("..", import.meta.url), stdio: "pipe" });
    const index = JSON.parse(readFileSync(join(out, "packs", "index.json"), "utf8")) as Record<string, unknown>;
    const root = new URL("../public/", import.meta.url).pathname;
    const walk = (d: string): string[] => readdirSync(join(root, d), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${d}/${e.name}`) : [`${d}/${e.name}`]));
    const game = walk("samples").filter((f) => !/\.(webm|m4a|ogg)$/.test(f) && !f.endsWith("/pack.mp3"));
    assert.deepEqual(game.filter((f) => !(f in index)), [], "sample files of the game missing from the Atlas packs: run npm run atlas:listen");
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

test("atlas listen: each piece says where it lives in the game (main, developer mode, or not at all)", async () => {
  const { whereInGame } = await import("../src/workshop/atlas-listen/pieces.ts");
  const groups = listenGroups();
  const more = groups.find((g) => g.sectionId)!;
  assert.equal(whereInGame("wtc1f01"), "In the main game");
  assert.equal(whereInGame(more.ids[0]), "Developer mode only");
  assert.equal(whereInGame("bwv99999-not-in-the-game"), "Not in the game");
  assert.match(read("src/workshop/atlas-listen/main.tsx"), /whereInGame\(f\.id\)/);
});
