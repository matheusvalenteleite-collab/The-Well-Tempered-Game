/**
 * D1360, POP CHOIR (D1340-D1346): every line sung in advance by AI singers, the player's too; D1364: each line's own track (format E,
 * D1363), the game mixing the band. Offered on each piece the owner has heard and kept once chosen; its files there for every run;
 * the player's prepared line answers the thumbs as way C (D1344) with the smooth release (D1345).
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { playerSound, presetById } from "../src/touch/sound.ts";
import { soundFor } from "../src/touch/piece-sound.ts";
import { POP_BANDS, POP_PANS, POP_ROOM, bandFor, encoderLead, preparedUrl, recordedSeconds, recordedUrl, stemUrls } from "../src/bench/game/recorded-band.ts";
import { POP_CHOIR_INDEX } from "../src/bench/game/pop-choir-pieces.ts";
import { CONS_S, FRESH_BACK_S, JOIN_LATE_S, RELEASE_S, TAIL_S, recEndOf, releaseOf, sliceOf } from "../src/bench/game/prepared-line.ts";
import { stepTempi } from "../src/bench/tempo-steps.ts";
import { resolveTuning } from "../src/touch/instrument-tuning.ts";

const P = "wtc1f01";
const POP_CHOIR_PIECES = Object.keys(POP_CHOIR_INDEX);

test("D1360, D1364: POP CHOIR offered on each piece it sings, kept once chosen, at A = 440", () => {
  assert.equal(playerSound("popChoir"), "popChoir");
  assert.equal(soundFor(P, { [P]: "popChoir" }, "chip"), "popChoir");
  assert.equal(presetById("popChoir").name, "POP CHOIR");
  assert.ok(POP_CHOIR_PIECES.includes(P));
  // capella-sounds.ts (read as text: it imports the pop-up's .tsx): offered on every built piece, beside CAPELLA's on the Mass.
  const src = readFileSync(new URL("../src/bench/capella-sounds.ts", import.meta.url), "utf8");
  assert.match(src, /POP_CHOIR_PIECES: ReadonlySet<string> = new Set\(Object\.keys\(POP_CHOIR_INDEX\)\)/);
  assert.match(src, /POP_CHOIR_PIECES\.has\(piece\) \? \[POP_CHOIR_SOUND\] : \[\]/);
  const offered = readFileSync("tools/playback/popchoir/offered.txt", "utf8").split("\n").filter((l) => l.trim() && !l.startsWith("#"));
  assert.deepEqual([...POP_CHOIR_PIECES].sort(), offered.sort(), "offered: the pieces the owner has heard (offered.txt)");
  const t = resolveTuning("instrument", "popChoir", P);
  assert.equal(t.a, 440);
  assert.equal(t.id, "equal");
});

test("D1364: every POP CHOIR piece: each line's own track at each step (the game mixes the band), its lengths as written", () => {
  for (const id of POP_CHOIR_PIECES) {
    const r = POP_BANDS[id];
    assert.equal(r.sound, "popChoir");
    assert.equal(bandFor(id, "popChoir"), r);
    assert.equal(r.dir, `popchoir/${id}`, "its own folder, beside another recorded sound's (D1376's DDSP STRINGS on Fugue I/2)");
    const index = JSON.parse(readFileSync(`public/recorded/${r.dir}/index.json`, "utf8"));
    const lines = r.prepared!.pans.length;
    assert.deepEqual(r.voices, Array.from({ length: lines }, (_, k) => k), `${id}: every line playable`);
    assert.equal(lines, POP_PANS[lines].length);
    for (const step of ["slow", "default", "fast"] as const) {
      const bpm = stepTempi(id)![step];
      assert.equal(index[step].lines, lines, `${id} ${step}: its lines`);
      assert.ok(Math.abs(recordedSeconds(id, bpm) - index[step].len) < 1e-3, `${id} ${step}'s length as written`);
      for (const who of [null, ...r.voices.map((v) => [v])]) {
        const u: string = recordedUrl(id, "popChoir", bpm, who, true)!;
        assert.equal(u, `recorded/${r.dir}/${step}-${who ? `v${who[0]}` : "all"}.stems`);
        const st = stemUrls(u)!;
        assert.equal(st.skip, who ? who[0] : null);
        assert.equal(st.urls.length, lines);
        for (const f of st.urls) assert.ok(existsSync(`public/${f}`), f);
      }
      for (const v of r.voices) assert.equal(preparedUrl(id, "popChoir", bpm, [v]), `recorded/${r.dir}/${step}-solo-v${v}.ogg`);
    }
    // D1363: format E: no ready-made mixes kept.
    assert.deepEqual(readdirSync(`public/recorded/${r.dir}`).filter((f) => !/^(slow|default|fast)-solo-v\d\.ogg$|^index\.json$/.test(f)), [], `${id}: only the singers' tracks`);
  }
  assert.equal(preparedUrl(P, "popChoir", stepTempi(P)!.default, null), null, "LISTEN: no player's line");
  assert.equal(preparedUrl(P, "soloVoices", stepTempi(P)!.default, [1]), null, "another sound");
  assert.equal(preparedUrl(P, "popChoir", 50, [1]), null, "a practice speed: the live singer");
  assert.equal(preparedUrl("bwv232-04", "capellaRec", 83, [11]), null, "the Gloria's player's line stays live");
  assert.equal(stemUrls(recordedUrl("bwv232-04", "capellaRec", 83, [11], false)!), null, "the Gloria: one mixed file");
  assert.ok(existsSync(`public/${POP_ROOM}`), "the room");
});

test("D1364: an Opus track's pre-skip read only where a browser has left it in", () => {
  const b = (duration: number) => ({ duration }) as AudioBuffer;
  assert.equal(encoderLead(b(100), 100, true), 0);
  assert.equal(encoderLead(b(100 + 312 / 48000), 100, true), 312 / 48000);
  assert.equal(encoderLead(b(100 + 1105 / 48000), 100), 1105 / 48000, "LAME's, the Gloria's");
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
