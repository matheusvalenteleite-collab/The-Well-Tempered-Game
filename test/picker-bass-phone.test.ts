/**
 * Dnew-claude-picker-bass-refit-1: the bass of BERLIN MINIMAL, DETROIT TECHNO, MINIMAL and ORCHESTRA ORGAN within D645's BASS_GAP_DB of the
 * loudest voice on the phone model. D645's own rows did not cover them (their synthesized basses were 6 to 18 LU under); the measured rows
 * (bass-phone-picker.ts) are held here for the baseline fugues.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { fugueById } from "../src/touch/fugue.ts";
import { bandTrimDb, liftDb } from "../src/touch/player-lift.ts";
import { BASS_GAP_DB, bassPatchOf, bassSig } from "../src/touch/bass-phone.ts";
import { BASS_PHONE_PICKER } from "../src/touch/bass-phone-picker.ts";

test("picker sounds: each bass patch is as measured (else re-measure)", () => {
  for (const [s, fs] of Object.entries(BASS_PHONE_PICKER)) for (const [id, m] of Object.entries(fs)) assert.equal(m.sig, bassSig(bassPatchOf(s, fugueById(id))), `${s} ${id}: re-measure`);
});
test(`picker sounds: on a phone the bass within ${BASS_GAP_DB} LU of the loudest voice, in the band and as the player's`, () => {
  const bad: string[] = [];
  for (const [s, fs] of Object.entries(BASS_PHONE_PICKER)) {
    for (const [id, m] of Object.entries(fs)) {
      for (const [k, run, pv] of [["band", m.band, 0], ["player", m.player, m.band.lu.length - 1]] as const) {
        const nv = run.lu.length, b = nv - 1;
        const lv = run.lu.map((x, u) => x + (u === pv ? liftDb(id, s, u, nv, true) : bandTrimDb(id, s, u, nv, true)) - run.at[u]);
        const g = Math.max(...lv.slice(0, b)) - lv[b];
        if (g > BASS_GAP_DB) bad.push(`${s} ${id} ${k} ${g.toFixed(1)}`);
      }
    }
  }
  assert.deepEqual(bad, []);
});
