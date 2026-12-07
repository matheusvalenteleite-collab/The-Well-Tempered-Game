/**
 * Dnew-claude-guitar-bass-refit-1: GUITAR QUARTET's bass within D645's BASS_GAP_DB of its loudest voice on the phone model (a listening-page
 * render found it 12 LU under: the 600 Hz phone cut leaves a bass guitar almost nothing). D645's own test reads only the sounds a player's
 * picker offers, so this prototype had no row; its measured rows (bass-phone-gq.ts) are held here for the baseline fugues.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { fugueById } from "../src/touch/fugue.ts";
import { bandTrimDb, liftDb } from "../src/touch/player-lift.ts";
import { BASS_GAP_DB, bassPatchOf, bassSig } from "../src/touch/bass-phone.ts";
import { BASS_PHONE_GQ } from "../src/touch/bass-phone-gq.ts";

const S = "guitarQuartet";
test("GUITAR QUARTET: its bass patch is as measured (else re-measure)", () => {
  for (const [id, m] of Object.entries(BASS_PHONE_GQ)) assert.equal(m.sig, bassSig(bassPatchOf(S, fugueById(id))), `${id}: re-measure`);
});
test(`GUITAR QUARTET: on a phone the bass within ${BASS_GAP_DB} LU of the loudest voice, in the band and as the player's`, () => {
  const bad: string[] = [];
  for (const [id, m] of Object.entries(BASS_PHONE_GQ)) {
    for (const [k, run, pv] of [["band", m.band, 0], ["player", m.player, m.band.lu.length - 1]] as const) {
      const nv = run.lu.length, b = nv - 1;
      const lv = run.lu.map((x, u) => x + (u === pv ? liftDb(id, S, u, nv, true) : bandTrimDb(id, S, u, nv, true)) - run.at[u]);
      const g = Math.max(...lv.slice(0, b)) - lv[b];
      if (g > BASS_GAP_DB) bad.push(`${id} ${k} ${g.toFixed(1)}`);
    }
  }
  assert.deepEqual(bad, []);
});
