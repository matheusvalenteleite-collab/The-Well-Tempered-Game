// D-seek: a jump in Atlas LISTEN. The old game had scheduled drum strokes and notes up to a look-ahead (0.25 s, a phone's 0.5 s) ahead on the audio
// clock; game.stopAll() never reached them (they sit in no game list), so they struck on the OLD bar grid just after the output reopened at the
// new place: drums "drifting" after a tap or drag on the timeline. A jump now cuts them (Chip.cutDrums) while the output is shut.
import { test } from "node:test";
import assert from "node:assert/strict";
import { Chip } from "../src/touch/chip.ts";
import { fugueById } from "../src/touch/fugue.ts";
import { setPreset } from "../src/touch/sound.ts";
import { installFakeAudio } from "./fake-audio.ts";

test("a jump cuts the strokes and notes the old game had scheduled ahead", () => {
  const ctxOf = installFakeAudio(0);
  setPreset("krautrock");
  const chip = new Chip();
  const ctx = ctxOf();
  const f = fugueById("wtc1f04");
  chip.worldFor(f);
  chip.drumsFor(f);
  const now = ctx.currentTime;
  // Three beats of the old game's groove, up to a second ahead, and two notes ahead.
  for (let k = 0; k < 3; k++) chip.groove(now + 0.1 + k * 0.4, 0.4, f.tpq * k, k, 4, false, { tick: f.bars[2].on + f.tpq * k, beat: f.tpq, fills: [], end: f.length, piece: f });
  chip.note(60, now + 0.3, 0.3, { patch: "pluck", gain: 1 } as never, {});
  chip.note(64, now + 0.8, 0.3, { patch: "pluck", gain: 1 } as never, {});
  const ahead = () => [...ctx.sources].filter((s) => s.startAt !== null && s.startAt > now + 0.12 && s.stopAt > s.startAt);
  assert.ok(ahead().length >= 4, `strokes and notes are scheduled ahead (${ahead().length})`);
  ctx.advance(now + 0.07); // the 60 ms of the fade-out
  const cut = chip.cutDrums();
  assert.ok(cut >= 4, `cutDrums stopped ${cut} sources`);
  ctx.advance(now + 0.07);
  assert.equal(ahead().filter((s) => s.stopAt > s.startAt!).length, 0, "nothing scheduled ahead is left to sound");
});
