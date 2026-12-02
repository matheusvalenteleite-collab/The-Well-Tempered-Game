/**
 * D1360, POP CHOIR (D1340-D1346): every line of Fugue I/1 sung in advance by AI singers, the player's too. Offered on Fugue I/1 only and
 * kept once chosen; its files there for every run the game can ask for; the player's prepared line answers the thumbs as way C (D1344)
 * with the smooth release (D1345).
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { playerSound, presetById } from "../src/touch/sound.ts";
import { soundFor } from "../src/touch/piece-sound.ts";
import { RECORDED_BANDS, preparedUrl, recordedSeconds, recordedUrl } from "../src/bench/game/recorded-band.ts";
import { CONS_S, FRESH_BACK_S, JOIN_LATE_S, RELEASE_S, TAIL_S, recEndOf, releaseOf, sliceOf } from "../src/bench/game/prepared-line.ts";
import { stepTempi } from "../src/bench/tempo-steps.ts";
import { resolveTuning } from "../src/touch/instrument-tuning.ts";

const P = "wtc1f01";

test("D1360: POP CHOIR offered on Fugue I/1 only, kept once chosen, at A = 440", () => {
  assert.equal(playerSound("popChoir"), "popChoir");
  assert.equal(soundFor(P, { [P]: "popChoir" }, "chip"), "popChoir");
  assert.equal(presetById("popChoir").name, "POP CHOIR");
  const src = readFileSync(new URL("../src/bench/capella-sounds.ts", import.meta.url), "utf8");
  assert.match(src, /POP_CHOIR_PIECES: ReadonlySet<string> = new Set\(\["wtc1f01"\]\)/);
  assert.match(src, /if \(POP_CHOIR_PIECES\.has\(piece\)\) return \[POP_CHOIR_SOUND\]/);
  const t = resolveTuning("instrument", "popChoir", P);
  assert.equal(t.a, 440);
  assert.equal(t.id, "equal");
});

test("D1360: the band without the player's line, and the player's line alone, for each step and line", () => {
  const r = RECORDED_BANDS[P];
  assert.equal(r.sound, "popChoir");
  const index = JSON.parse(readFileSync(`public/recorded/${P}/index.json`, "utf8"));
  for (const step of ["slow", "default", "fast"] as const) {
    const bpm = stepTempi(P)![step];
    assert.ok(Math.abs(recordedSeconds(P, bpm) - index[step].len) < 1e-3, `${step}'s length as written`);
    for (const who of [null, ...r.voices.map((v) => [v])])
      for (const phone of [false, true]) {
        const u = recordedUrl(P, "popChoir", bpm, who, phone)!;
        assert.ok(u && existsSync(`public/${u}`), u);
      }
    for (const v of r.voices) {
      const u = preparedUrl(P, "popChoir", bpm, [v]);
      assert.equal(u, `recorded/${P}/${step}-solo-v${v}.mp3`);
      assert.ok(existsSync(`public/${u}`), u);
    }
  }
  assert.equal(preparedUrl(P, "popChoir", stepTempi(P)!.default, null), null, "LISTEN: no player's line");
  assert.equal(preparedUrl(P, "soloVoices", stepTempi(P)!.default, [1]), null, "another sound");
  assert.equal(preparedUrl(P, "popChoir", 50, [1]), null, "a practice speed: the live singer");
  assert.equal(preparedUrl("bwv232-04", "capellaRec", 83, [11]), null, "the Gloria's player's line stays live");
  assert.ok(existsSync(`public/${r.prepared!.room}`), "the room");
});

test("D1344: way C: early waits for the beat, slightly late joins in place, later sings the note from its start", () => {
  const on = 10, end = 10.5;
  const early = sliceOf(9.8, on, end)!;
  assert.ok(Math.abs(early.delay - (on - CONS_S - 9.8)) < 1e-9);
  assert.equal(early.offset, on - CONS_S, "from its consonant, on time");
  const join = sliceOf(on + 0.03, on, end)!;
  assert.equal(join.delay, 0);
  assert.equal(join.offset, on + 0.03, "in place");
  assert.ok(JOIN_LATE_S >= 0.03);
  const late = sliceOf(on + 0.12, on, end)!;
  assert.equal(late.delay, 0);
  assert.equal(late.offset, on - FRESH_BACK_S, "the note from its start, a little late");
  assert.ok(Math.abs(late.len - (end - (on - FRESH_BACK_S))) < 1e-9);
  assert.equal(sliceOf(10.6, on, end), null, "nothing left");
});

test("D1360: a slice runs to the next note's consonant, or its own end and a tail before a rest", () => {
  assert.equal(recEndOf(11, 11), 11 - CONS_S);
  assert.equal(recEndOf(11, 11.5), 11 + TAIL_S);
  assert.equal(recEndOf(11, null), 11 + TAIL_S);
});

test("D1345: an early lift lets go smoothly, never past the note's own end", () => {
  assert.equal(releaseOf(5, 6), RELEASE_S);
  assert.equal(RELEASE_S, 0.25);
  assert.ok(Math.abs(releaseOf(5, 5.15) - 0.15) < 1e-9);
  assert.equal(releaseOf(5, 5.02), 0.1);
});
