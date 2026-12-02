/**
 * D1311: a chosen CAPELLA or CAPELLA CHOIR is kept (it fell back to CLASSIC CHIP: the owner, 2 Dec, "i cannot choose capella or
 * caplle achoir … it doesn't behave as the other buttons do"), on a Mass movement and through soundFor's path.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { playerSound } from "../src/touch/sound.ts";
import { soundFor } from "../src/touch/piece-sound.ts";
import { capellaPieces } from "../src/touch/sound/capella-seats.ts";

test("D1311: CAPELLA and CAPELLA CHOIR survive the player's choice", () => {
  assert.equal(playerSound("capella"), "capella");
  assert.equal(playerSound("capellaChoir"), "capellaChoir");
  assert.equal(playerSound("capella440"), "chip", "the comparison sound stays out");
  const mass = Object.keys(capellaPieces("capSop", "capAlt", "capTen", "capBas"))[0];
  assert.ok(mass, "the Mass has CAPELLA line-ups");
  assert.equal(soundFor(mass, { [mass]: "capellaChoir" }, "chip"), "capellaChoir");
});
