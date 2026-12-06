/**
 * Dnew-claude-voice-split-round2-1: the MORE BACH pieces whose edition does not follow the lines are re-split into their real voices
 * (tools/touch/voice-resplit.ts, the codes in tools/touch/voice-resplit/<id>.json; BWV 827-6 by suite-voices.ts). No note is added or dropped:
 * the tool's machine check (the multiset of onset:length:midi, band-only notes too, identical before and after) is run when the split is made;
 * here the note totals, the lines and the playable sets are held.
 * id: [notes in all, names, playable].
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { loadExtras, MORE_BACH, type TouchFugue } from "../src/touch/fugue.ts";

await loadExtras();
const total = (f: TouchFugue) => f.voices.flat().length + (f.bandVoices ?? []).reduce((t, b) => t + b.notes.length, 0);
const SATB = ["Soprano", "Alto", "Tenor", "Bass"], SMB = ["Soprano", "Middle voice", "Bass"];
const PIECES: Record<string, [number, string[], number[]]> = {
  "bwv827-6": [388, SMB, [0, 1, 2]],
  bwv637: [503, SATB, [0, 1, 2, 3]],
  bwv939: [180, ["Soprano", "Middle voice", "Bass"], [0, 1, 2]],
  "bwv902-2": [643, SATB, [0, 1, 2, 3]],
  "bwv988-29": [717, SATB, [0, 1, 2, 3]],
};

test("Dnew-claude-voice-split-round2-1: five pieces split by line, every note kept, every line carrying notes", () => {
  for (const [id, [notes, names, playable]] of Object.entries(PIECES)) {
    const f = MORE_BACH.find((x) => x.id === id)!;
    assert.ok(f, id);
    assert.deepEqual(f.voiceNames, names, id);
    assert.equal(f.voices.length, names.length, id);
    assert.equal(total(f), notes, id);
    assert.deepEqual(f.playable ?? names.map((_, i) => i), playable, id);
    for (const v of f.voices) assert.ok(v.length >= 30, `${id}: every line carries notes`);
  }
});

test("Dnew-claude-voice-split-round2-1: BWV 721 stays as it was (four lines already follow the voices; its tenor's doubled line is chord tones)", () => {
  const f = MORE_BACH.find((x) => x.id === "bwv721")!;
  assert.deepEqual(f.voiceNames, SATB);
  assert.deepEqual(f.voices.map((v) => v.length), [51, 311, 335, 269]);
});
