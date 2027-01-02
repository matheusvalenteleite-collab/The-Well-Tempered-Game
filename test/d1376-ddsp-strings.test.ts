/**
 * D1376: DDSP STRINGS and DDSP STRINGS + YOU on Fugue I/2 (D1370, D1375): MIDI-DDSP's violin, viola and cello rendered in advance, the player's
 * line too (DDSP STRINGS), or live on STRING CONSORT's own instrument (DDSP STRINGS + YOU). Both offered on Fugue I/2 only, kept once chosen.
 */
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { playerSound, presetById } from "../src/touch/sound.ts";
import { soundFor } from "../src/touch/piece-sound.ts";
import { RECORDED_BANDS, playsPreparedLine, preparedUrl, recordedSeconds, recordedUrl, stemUrls } from "../src/bench/game/recorded-band.ts";
import { stepTempi } from "../src/bench/tempo-steps.ts";
import { resolveTuning } from "../src/touch/instrument-tuning.ts";
import { bowedNow } from "../src/bench/bowing.ts";
import { BOWED_PRESETS } from "../src/bench/bowing.ts";

import { forceUnlocked } from "../src/bench/unlock.ts";
import { benchSource } from "./bench-src.ts";

const P = "wtc1f02";
// D1373: DDSP STRINGS and its twin are the developer view's now: these checks run on an unlocked device (a player's is in d1373-developer-only.test.ts).
before(() => forceUnlocked(true));
after(() => forceUnlocked(false));

test("D1376: both offered on Fugue I/2 only, kept once chosen (D1311's lesson), at A = 440 equal", () => {
  for (const id of ["ddspStrings", "ddspYou"]) {
    assert.equal(playerSound(id), id, `${id} survives playerSound`);
    assert.equal(soundFor(P, { [P]: id }, "chip"), id, `${id} survives soundFor`);
    assert.equal(presetById(id).id, id);
    const t = resolveTuning("instrument", id, P);
    assert.equal(t.a, 440);
    assert.equal(t.id, "equal");
    assert.ok(BOWED_PRESETS.has(id), `${id}: STRING CONSORT's bowing`);
  }
  assert.equal(presetById("ddspStrings").name, "DDSP STRINGS");
  assert.equal(presetById("ddspYou").name, "DDSP STRINGS + YOU");
  // (capella-sounds.ts imports a .tsx the test runner cannot load: read as source, as d1360's test does)
  const src = readFileSync(new URL("../src/bench/capella-sounds.ts", import.meta.url), "utf8");
  assert.match(src, /DDSP_PIECES: ReadonlySet<string> = new Set\(\["wtc1f02"\]\)/);
  assert.match(src, /DDSP_SOUNDS: readonly \[id: string, name: string\]\[\] = \[\["ddspStrings", "DDSP STRINGS"\], \["ddspYou", "DDSP STRINGS \+ YOU"\]\]/);
  assert.match(src, /if \(DDSP_PIECES\.has\(piece\)\) return visibleSounds\(\[\.\.\.pop, \.\.\.DDSP_SOUNDS\]\)/); // D1373: developer view only
  assert.equal(typeof bowedNow, "function");
});

test("D1376: the files for every step, line and mix; the player's prepared line only on DDSP STRINGS", () => {
  const r = RECORDED_BANDS[P];
  assert.equal(r.sound, "ddspStrings");
  assert.deepEqual([...(r.also ?? [])], ["ddspYou"]);
  assert.deepEqual([...r.voices], [0, 1, 2]);
  const index = JSON.parse(readFileSync(`public/recorded/${P}/index.json`, "utf8"));
  for (const step of ["slow", "default", "fast"] as const) {
    const bpm = stepTempi(P)![step];
    assert.ok(Math.abs(recordedSeconds(P, bpm) - index[step].len) < 1e-3, `${step}'s length as written`);
    for (const sound of ["ddspStrings", "ddspYou"])
      for (const who of [null, ...r.voices.map((v) => [v])])
        for (const phone of [false, true]) {
          const u = recordedUrl(P, sound, bpm, who, phone)!;
          assert.ok(u, `${sound}: a recording`);
          const st = stemUrls(u)!;
          assert.equal(st.urls.length, 3, "three tracks");
          for (const f of st.urls) assert.ok(existsSync(`public/${f}`), `${sound} ${f}`);
        }
    for (const v of r.voices) {
      const u = preparedUrl(P, "ddspStrings", bpm, [v]);
      assert.equal(u, `recorded/${P}/${step}-solo-v${v}.ogg`);
      assert.ok(existsSync(`public/${u}`), u);
      assert.equal(preparedUrl(P, "ddspYou", bpm, [v]), null, "YOU: the player's line is live");
    }
  }
  assert.equal(recordedUrl(P, "ddspYou", 50, [1], false), null, "a practice speed: the live band");
  assert.equal(recordedUrl(P, "stringConsort", stepTempi(P)!.default, [1], false), null, "STRING CONSORT stays live");
  assert.equal(recordedUrl(P, "ddspYou", stepTempi(P)!.default, [1], false, { mute: [2] }), null, "a voice muted");
  assert.ok(existsSync(`public/${r.prepared!.room}`), "the room");
});

test("D1381: the game's gate: DDSP STRINGS + YOU's player line is live, DDSP STRINGS' and POP CHOIR's prepared", () => {
  assert.equal(playsPreparedLine(P, "ddspStrings"), true);
  assert.equal(playsPreparedLine(P, "ddspYou"), false, "YOU: no PreparedLine, the live instrument");
  assert.equal(playsPreparedLine(P, "stringConsort"), false);
  assert.equal(playsPreparedLine("wtc1f01", "popChoir"), true);
  const src = benchSource();
  assert.match(src, /buf\.skip !== null && playsPreparedLine\(f\.id, presetById\(soundNow\)\.id\)\) g\.prepLine = new PreparedLine/, "BenchApp gates the prepared line by the sound");
});
