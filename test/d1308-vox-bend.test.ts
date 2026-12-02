/**
 * D1308 (trial): CAPELLA's player line bends its vowel with the push: the neighbours by brightness (u o a e i), never past the ends,
 * at most BEND.max of the way, the level kept (the gains sum to 1), the written vowel alone at rest; the player's note is given its
 * syllable where the sound's singers sing (play.ts), and a live note's consonants are not squeezed away (vox-cons.ts).
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { BEND, bendMix, neighbours } from "../src/touch/vox-bend.ts";

test("D1308: the vowels' neighbours by brightness, none past the ends", () => {
  assert.deepEqual(neighbours("a"), { dark: "o", bright: "e" });
  assert.deepEqual(neighbours("u"), { bright: "o" });
  assert.deepEqual(neighbours("i"), { dark: "e" });
  assert.deepEqual(neighbours("o"), { dark: "u", bright: "a" });
});

test("D1308: the bend's gains: the written vowel alone at rest, never wholly the neighbour, the level kept", () => {
  assert.deepEqual(bendMix(0), { main: 1, dark: 0, bright: 0 });
  for (const p of [-1, -0.5, 0.3, 1, 2, -3, NaN]) {
    const m = bendMix(p);
    assert.ok(Math.abs(m.main + m.dark + m.bright - 1) < 1e-9);
    assert.ok(m.main >= 1 - BEND.max - 1e-9);
    assert.ok(m.dark === 0 || m.bright === 0);
  }
  assert.ok(bendMix(-1).dark > 0 && bendMix(1).bright > 0);
});

test("D1308: the player's note sings its syllable on a singer's patch; a live note's consonants kept", () => {
  const play = readFileSync(new URL("../src/bench/game/play.ts", import.meta.url), "utf8");
  assert.match(play, /if \(voiceV\.patch\?\.vox\) \{\s*const sw = sungAt\(self\.f, self\.voiceOf\(h\.k, i\), notes\[i\]\.on\);/);
  const cons = readFileSync(new URL("../src/touch/chip/vox-cons.ts", import.meta.url), "utf8");
  assert.match(cons, /Math\.max\(c\.live \? 0\.6 : 0,/);
});
