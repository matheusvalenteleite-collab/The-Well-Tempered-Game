/**
 * The Atlas LISTEN tab (src/atlas-listen/, docs/catalogue/atlas/listen/ built by `npm run atlas:listen`):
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
import { listenGroups } from "../src/atlas-listen/pieces.ts";
import { CHORALE_INDEX, MORE_INDEX, PIECES } from "../src/touch/fugue.ts";

const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

test("atlas listen: every piece of the game, once", () => {
  const ids = listenGroups().flatMap((g) => g.ids);
  assert.equal(new Set(ids).size, ids.length, "a piece listed twice");
  const game = new Set([...PIECES.map((p) => p.id), ...MORE_INDEX.map(([id]) => id), ...CHORALE_INDEX]);
  const mine = new Set(ids);
  assert.deepEqual([...game].filter((id) => !mine.has(id)), [], "pieces of the game missing from LISTEN");
  assert.deepEqual([...mine].filter((id) => !game.has(id)), [], "pieces in LISTEN the game does not hold");
});

test("atlas listen: the instrument picker is the game's (soundsFor, own sound)", () => {
  const page = read("src/atlas-listen/main.tsx");
  assert.match(page, /<SoundSelect id="al-sound".*sounds={sounds} own={ownSoundFor\(f\.id\)} \/>/);
  assert.match(page, /const sounds = f \? soundsFor\(f\.id\) : \[\]/);
  // The game's lite card offers the same list.
  assert.match(read("src/bench/BenchApp.tsx"), /sounds: soundsFor\(f\.id\), own: ownSoundFor\(f\.id\)/);
  // No sound of its own: the engine only drives the game's Chip and ProtoGame.
  const eng = read("src/atlas-listen/engine.ts");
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
