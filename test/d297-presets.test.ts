/**
 * D297: ten new presets after the five sounds: three after the research report "Polyphony on Game
 * Hardware" (§6.1-6.3: SUPER 16-BIT, NOCTURNE 32-BIT, MEGA FM), SID 64, TRACKER, CHAMBER ORGAN,
 * TEMPLE 64, AGENT 64, and the niche picks MODULAR and TOMITA; ANALOG SYNTH remade as SWITCHED-ON.
 */
import { fugueOfPrelude, preludeReady } from "../src/touch/prelude-plan.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { installFakeAudio } from "./fake-audio.ts";
import { ORGAN_SEND, PATCHES, patchFor, placeFor, presetById, PRESETS, sampledNow, setPreset, type PatchId } from "../src/touch/sound.ts";
import { BAKE_RATE, bake, BUDGET, decodedBytes, folderOf, noteInfo, PERIOD, planFor, SAMPLED, setFor, WIND_LOOP } from "../src/touch/sampled.ts";
import { Chip, HALL, REVERBS, SPC_ECHO, stairCurve, voicing } from "../src/touch/chip.ts";
import { PIECE_SOUND } from "../src/touch/piece-sound.ts";
import { COLOURS } from "../tools/touch/colour-plans/index.ts";
import { styleOf } from "../src/touch/phrasing.ts";
import { fugueById, PIECES } from "../src/touch/fugue.ts";

const ctxOf = installFakeAudio(0, true);
// D302: CHAMBER ORGAN remade as PIPE ORGAN (its id kept), TEMPLE 64 and AGENT 64 as FOREST 64 and PARTY 64, two singing voices added; D304: FOREST 64 and PARTY 64 withdrawn.
// D433: BLEEPS AND BLOOPS (modular) retired.
// D510: NOCTURNE 32-BIT withdrawn (the owner: "the mix doesn't work").
// D890: MEGA FM and TRACKER withdrawn.
const NEW = ["super16", "sid64", "chamberOrgan", "vocalSynth", "soloVoices", "tomita"];
/** The presets judged by the clarity rules here (every one but the niche picks bends none of them). */
const ALL = [...NEW, "analog"];

test("D297: the ten new presets follow the five; no piece opens on them; phrased plainly; SWITCHED-ON keeps ANALOG SYNTH's id", () => {
  assert.equal(presetById("analog").name, "SWITCHED-ON");
  assert.equal(presetById("carlos").id, "analog");
  // D365: then STRING CONSORT and LUTE (test/d365-consort-lute.test.ts).
  assert.deepEqual(PRESETS.slice(5, 11).map((p) => p.id), NEW);
  assert.deepEqual(PRESETS.slice(5, 11).map((p) => p.name), ["SUPER 16-BIT", "SID 64", "PIPE ORGAN", "VOCAL SYNTH", "SOLO VOICES", "TOMITA"]);
  for (const id of NEW) {
    // D340: but the MORE BACH and CHORALES tabs' asked-for exceptions (the chorales and the Ricercar a 6 on PIPE ORGAN, BWV 1043 on SUPER 16-BIT). D348: and the harpsichord concertos. D1088: and the Mass's Kyrie II on SOLO VOICES. D1092: Gratias and Dona nobis pacem on ORCHESTRA & ORGAN, provisional (the owner choosing). D1094: and the Mass's other movements (bwv232-NN). D1118: and the Orgelbüchlein (bwv599-644) on PIPE ORGAN.
    // D355: and the pieces given a sound of their own (tools/touch/colour-plans).
    // D980: a ready prelude on its fugue's sound, by its fugue's plan.
    assert.ok(!Object.entries(PIECE_SOUND).some(([p, s]) => s === id && !COLOURS[p] && !(preludeReady(p) && COLOURS[fugueOfPrelude(p)]) && !/^(chor\d{3}|bwv552-[12]|bwv6(5[1-9]|6[0-8]|69|7[0-9]|8[0-9])|bwv1043-\d|bwv1079-ric6|bwv1079-8[a-d]|bwv228-\d|bwv54-\d|bwv232-\d\d|bwv64[5-9]|bwv650|bwv10(5[2-9]|6[0-5])-\d|bwv5(2[5-9]|30)-\d|bwv1039-\d|bwv10(0[1-9]|1[0-2]|17|30)-\d|bwv997-\d|bwv(531|540|549|569|572)(-\d)?|bwv(693|72[0-47]|73[45]|751)|bwv994|bwv999|bwv10(42|47|14|15)-\d)$/.test(p) && !/^bwv(582|599|6[0-4]\d[a-z]?|537|542|543-2|544|578|53[36]-[12]|565|568)$/.test(p)), id); // D1155: and the organ fugues
    // D305: VOCAL SYNTH sung as singers sing.
    // D309: PIPE ORGAN the organ's way, SOLO VOICES the singers' legato.
    assert.equal(styleOf(id), id === "vocalSynth" ? "sung" : id === "chamberOrgan" ? "organ" : id === "soloVoices" ? "solo" : "plain");
    // No trademarks in the names.
    assert.ok(!/SNES|NINTENDO|SEGA|PLAYSTATION|MEGA DRIVE|GENESIS|ZELDA|GOLDENEYE|BOMBERMAN|MOOG|COMMODORE|AMIGA|VOCALOID|MIKU|UTAU|SYNTHESIZER V|CEVIO/.test(presetById(id).name), id);
  }
  assert.equal(presetById("super16").fx, "spc");
  assert.equal(presetById("nocturne32").id, "super16", "D510: withdrawn, on SUPER 16-BIT");
  // D890: MEGA FM, TRACKER and PET SOUNDS withdrawn: a stored id is no preset (CLASSIC CHIP stands in).
  for (const id of ["megaFm", "tracker", "petSounds"]) assert.equal(presetById(id).id, "chip", id);
});

test("D297: every voice its own instrument, pans within ±0.35, vibrato only on held upper voices, late, rates apart", () => {
  for (const id of ALL) {
    setPreset(id);
    for (const n of [2, 3, 4, 5]) {
      const ids: PatchId[] = presetById(id).by![n]!.map(([p]) => p);
      // D349: but PIPE ORGAN, one organ: every manual voice the same rank, the pedal its own division.
      if (id === "chamberOrgan") assert.deepEqual([new Set(ids.slice(0, -1)).size, ids[n - 1]], [1, "orgPedal"], `${id} ${n}: ${ids}`);
      else assert.equal(new Set(ids).size, n, `${id} ${n}: ${ids}`);
      const rates: number[] = [];
      for (let v = 0; v < n; v++) {
        const pt = patchFor(v, n)!;
        assert.equal(pt, PATCHES[ids[v]]);
        const pl = placeFor(v, n)!;
        assert.ok(Math.abs(pl.pan) <= 0.35, `${id} ${n} ${v}: pan ${pl.pan}`);
        assert.equal(voicing(v, n).pan, pl.pan);
        assert.ok(pl.level <= 1 && pl.level >= 0.8, "only a shade lighter (R9)");
        // (D305: a tape wow, under 1 Hz and a few cents, is not a vibrato: BLEEPS AND BLOOPS' tube.)
        if (pt.vib && pt.vib.rate < 1) assert.ok(pt.vib.depth <= 4, `${id}: a wow`);
        else if (pt.vib) {
          assert.ok(v < n - 1, `${id}: no vibrato on the bass`);
          assert.ok(pt.amp.s > 0, `${id}: vibrato only on a sustained voice`);
          // (D302: a singer's vibrato wider, as sung: up to 35 cents.)
          assert.ok(pt.vib.delay >= 0.2 && pt.vib.delay <= 0.5 && pt.vib.depth >= 4 && pt.vib.depth <= (pt.sing ? 35 : 22), ids[v]);
          rates.push(pt.vib.rate);
        }
      }
      rates.sort((a, b) => a - b);
      for (let i = 1; i < rates.length; i++) assert.ok(rates[i] - rates[i - 1] >= 0.6 - 1e-9, `${id} ${n}: rates ${rates}`);
    }
    // The slots are the five-voice layout (the list's tests read them).
    assert.deepEqual(presetById(id).slots, presetById(id).by![5]!.map(([p]) => p));
  }
  setPreset("chip");
});

test("D297, D302: SUPER 16-BIT's echo from every voice (the strings and the flute most), longer and in stereo; the hall's sends; MEGA FM all FM, fed back", () => {
  for (const p of presetById("super16").slots!) {
    const pt = PATCHES[p];
    assert.ok(pt.send! >= 0.1 && pt.send! <= 0.3, p);
  }
  assert.ok(PATCHES.s16Strings.send! > PATCHES.s16Harpsi.send! && PATCHES.s16Flute.send! > PATCHES.s16Bassoon.send!);
  assert.deepEqual(SPC_ECHO, { delay: 0.16, right: 0.24, feedback: 0.4, lp: 3200, hp: 300 });
  assert.equal(HALL.predelay, 0.025);
  // D890: MEGA FM's fed-back lead kept as a donor: an FM patch at 9 bits, the lowpass open, its index falling, fed back, seated by no offered sound.
  const lead = PATCHES.fmLead;
  assert.ok(lead.fm && !lead.sample && lead.bits === 9 && lead.filter!.hz && lead.filter!.freq >= 10000);
  assert.ok(lead.fm.to < lead.fm.index && lead.fm.fb! >= 0.5 && lead.fm.ratio === 1);
  for (const p of PRESETS) assert.ok(!Object.values(p.by ?? {}).some((ls) => (ls ?? []).some(([id]) => id === "fmLead")) && !((p.slots ?? []) as readonly string[]).includes("fmLead"), p.id);
});

test("D297: the period sets: their folders, mono, baked loops for the loopless recordings, the organ's manual above its pedal", () => {
  assert.equal(folderOf("flute16"), "flute");
  assert.equal(folderOf("manualOrg"), "pipeOrgan");
  setPreset("super16");
  // D358: and the concertos' continuo cello.
  assert.deepEqual(sampledNow().sort(), ["bassoon16", "cello16", "flute16", "harpsi16", "strings16", "violin16"]);
  setPreset("chip");
  for (const [set, b] of Object.entries(PERIOD)) {
    // Crush 11 bits or more on the console samples (§8); 10 for the N64 ADPCM's grain; TRACKER's 8 (the Amiga's, asked for).
    assert.ok(b.hold ? b.bits === 8 : b.bits >= 10, set);
    assert.ok(b.lp < b.rate / 2, set);
  }
  assert.deepEqual(noteInfo("violin16", 64)!.loop, WIND_LOOP);
  assert.ok(noteInfo("pedalOrg", 36)!.loop, "the organ keeps its own loops");
  // One note: a quarter of the stereo harpsichord's bytes (mono, at half the rate).
  assert.ok(Math.abs(decodedBytes([{ set: "harpsi16", notes: [60] }]) * 4 - decodedBytes([{ set: "harpsichord", notes: [60] }])) <= 16);
  // D510: NOCTURNE 32-BIT's organ withdrawn; PIPE ORGAN's pedal takes its manual above B3 the same way.
  const organ = SAMPLED.organPedal;
  assert.equal(setFor(organ, 59), "pedalOrg");
  assert.equal(setFor(organ, 60), "manualOrg");
  const plan = planFor(organ, [40, 50, 60, 64]);
  assert.deepEqual(plan.map((p) => p.set), ["pedalOrg", "manualOrg"]);
  assert.ok(plan[0].notes.length && plan[1].notes.length && Math.min(...plan[0].notes) < Math.min(...plan[1].notes) && Math.max(...plan[0].notes) < Math.max(...plan[1].notes));
});

test("D297: every piece's recordings for a period preset fit a phone's budget (all its instruments together)", () => {
  for (const id of ["super16", "chamberOrgan", "soloVoices"]) {
    setPreset(id);
    let worst = 0;
    for (const p of PIECES) {
      const f = fugueById(p.id);
      const pitches = f.voices.flat().map((n) => n[2]);
      const total = sampledNow().reduce((s, i) => s + decodedBytes(planFor(SAMPLED[i], pitches, f.voices[0].map((n) => n[2]))), 0);
      worst = Math.max(worst, total);
    }
    assert.ok(worst < BUDGET.phone, `${id}: ${worst / 1e6} MB`);
  }
  setPreset("chip");
});

test("D297: the bake: band-limited to its rate, softened, a 120 Hz floor, quantised, the made loop joined", () => {
  const sr = 48000;
  const sine = (f: number, a = 0.5) => Float32Array.from({ length: sr * 5 }, (_, i) => a * Math.sin((2 * Math.PI * f * i) / sr));
  // The bake keeps its notes at half the rate (BAKE_RATE): seconds 1-4 of either.
  const rms = (x: Float32Array) => {
    const r = x.length === sr * 5 ? sr : sr * BAKE_RATE;
    return Math.sqrt(x.slice(r, 4 * r).reduce((s, v) => s + v * v, 0) / (3 * r));
  };
  // (D297's oboe16, retired with D302: 16 kHz, its lowpass 5.8 kHz, 11 bits, a made loop.)
  const b = { folder: "oboe", rate: 16000, lp: 5800, bits: 11, loop: true };
  const pass = rms(bake([sine(1000)], sr, { ...b, loop: false })) / rms(sine(1000));
  const top = rms(bake([sine(9000)], sr, { ...b, loop: false })) / rms(sine(9000));
  const low = rms(bake([sine(50)], sr, { ...b, loop: false })) / rms(sine(50));
  assert.ok(pass > 0.85 && pass < 1.1, `1 kHz ${pass}`);
  assert.ok(top < 0.1, `9 kHz (above 8 kHz, half of 16 kHz: at least 20 dB down) ${top}`);
  assert.ok(low < 0.25, `50 Hz under the 120 Hz floor ${low}`);
  // 11 bits against the peak: the values on a grid of peak/1024.
  const x = bake([sine(440)], sr, { ...b, loop: false });
  const peak = x.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
  const q = peak / 1024;
  for (let i = 0; i < x.length; i += 997) assert.ok(Math.abs(x[i] / q - Math.round(x[i] / q)) < 1e-3);
  // Stereo folded to one channel.
  assert.equal(bake([sine(440), sine(440)], sr, b).length, sr * 5 * BAKE_RATE);
  // The loop: just before its end the sound is what it was just before its start.
  const y = bake([sine(440)], sr, b);
  const plain = bake([sine(440)], sr, { ...b, loop: false });
  const l0 = Math.round(WIND_LOOP[0] * sr * BAKE_RATE);
  const l1 = Math.round(WIND_LOOP[1] * sr * BAKE_RATE);
  assert.ok(Math.abs(y[l1 - 1] - plain[l0 - 1]) < 0.01, `${y[l1 - 1]} vs ${plain[l0 - 1]}`);
  // The DAC's staircase: 2^bits levels, within ±1.
  const c = stairCurve(9);
  assert.equal(new Set(c).size, 513);
  assert.ok(c.every((v) => v >= -1 && v <= 1));
});

test("D297: on the sound: the shared room off for the period presets and back after; each effect built once, taken down after; FM's modulators", () => {
  setPreset("super16");
  const chip = new Chip();
  const ctx = ctxOf();
  const v = voicing(0, 3);
  chip.note(72, 0.1, 0.5, v);
  const rooms = [...ctx.nodes].filter((n) => n.kind === "convolver");
  const master = [...ctx.nodes].find((n) => n.kind === "gain" && n.targets.some((t) => (t as { kind?: string }).kind === "filter"));
  assert.ok(master, "the master");
  assert.ok(!master!.targets.includes(rooms[0]), "the room unwired");
  const delays = () => [...ctx.nodes].filter((n) => n.kind === "delay").length;
  assert.equal(delays(), 2, "the echo's delays (D302: one each side)");
  chip.note(74, 0.6, 0.5, voicing(0, 3));
  assert.equal(delays(), 2, "built once");
  setPreset("gameboy");
  chip.note(72, 2, 0.2, voicing(0, 3));
  assert.ok(master!.targets.includes(rooms[0]), "the room wired again");
  setPreset("chip");
});

test("D297: a whole fugue on each period preset leaves nothing wired but the preset's effect", async () => {
  for (const id of NEW) {
    setPreset(id);
    const chip = new Chip();
    const ctx = ctxOf();
    const f = fugueById("wtc1f02");
    await chip.prepare(f.voices.flat().map((n) => n[2]));
    // One note first: the effect is built (it stays while the preset plays).
    chip.note(60, 0, 0.1, voicing(0, 3));
    ctx.advance(1);
    const fixed = ctx.nodes.size;
    const room0 = chip.roomMaker.size;
    let t = 1;
    for (const [v, notes] of f.voices.entries()) for (const [on, dur, m] of notes.slice(0, 40)) chip.note(m, 1 + on / 1920 / 2, dur / 1920 / 2, voicing(v, 3));
    for (; t < 200; t += 0.25) ctx.advance(t);
    assert.equal(ctx.nodes.size - fixed - (chip.roomMaker.size - room0), 0, id); // D1750: the band's room nodes persist
    if (sampledNow().length) assert.ok((ctx.made.get("buffer") ?? 0) > 50, `${id}: played from the recordings`);
  }
  setPreset("chip");
});

test("D297: SID 64: each voice its own waveform and motion; vibrato on the top only; no arpeggios", () => {
  const slots = presetById("sid64").slots!;
  const kinds = slots.map((s) => {
    const pt = PATCHES[s];
    return `${pt.osc.map((o) => o.wave).join("+")}/${pt.pwm ? `${pt.pwm.width}~${pt.pwm.depth}@${pt.pwm.rate}` : "-"}`;
  });
  assert.equal(new Set(kinds).size, 5, `${kinds}`);
  const lead = PATCHES.sidLead.pwm!;
  assert.ok(lead.width - lead.depth >= 0.25 - 1e-9 && lead.width + lead.depth <= 0.45 + 1e-9 && lead.rate === 0.7);
  assert.deepEqual(slots.filter((s) => PATCHES[s].vib), ["sidLead"]);
  for (const s of slots) assert.ok(PATCHES[s].amp.a >= 0.002 && PATCHES[s].amp.a <= 0.005, s);
  const bass = PATCHES.sidBass;
  assert.ok(bass.filter!.hz && bass.filter!.freq >= 1200 && bass.filter!.q! >= 2, "a resonant filter, its body kept for phones");
});

test("D302, D349: PIPE ORGAN: one organ: the manuals one rank, the pedal its division, the plenum and its pedal recorded, a church", () => {
  const pr = presetById("chamberOrgan");
  assert.equal(pr.name, "PIPE ORGAN");
  assert.deepEqual(pr.slots, ["orgPrincipal", "orgPrincipal", "orgPrincipal", "orgPrincipal", "orgPedal"]);
  assert.deepEqual(pr.also, ["orgPleno", "orgPedalPleno"]);
  assert.equal(PATCHES.orgPedalPleno.sample, "organPedal");
  assert.equal(PATCHES.orgPleno.sample, "organPleno");
  assert.equal(SAMPLED.organPedal.set, "pedalOrg");
  assert.equal(SAMPLED.organPleno.set, "plenoOrg");
  assert.equal(folderOf("plenoOrg"), "pipeOrgan");
  assert.equal(folderOf("pedalOrg"), "pipePedal");
  assert.ok(noteInfo("pedalOrg", 36)!.loop && noteInfo("plenoOrg", 60)!.loop, "the recordings' own loops");
  // The pedal recording up to B3, the plenum above (as an organist takes a high bass on a manual).
  assert.equal(setFor(SAMPLED.organPedal, 59), "pedalOrg");
  assert.equal(setFor(SAMPLED.organPedal, 60), "manualOrg");
  assert.ok(PATCHES.orgTrompete.osc.every((o) => o.wave === "stopTrompete") && PATCHES.orgTrompete.filter!.freq >= 4500 && PATCHES.orgTrompete.amp.a <= 0.012);
  for (const s of ["orgPrincipal", "orgFlute", "orgTrompete", "orgPleno", "orgPedal", "orgPedal8", "orgPedalSoft", "orgPedalPleno"] as const) {
    const pt = PATCHES[s];
    assert.equal(pt.vib, undefined, `${s}: no tremulant`);
    assert.equal(pt.drift, undefined, `${s}: no voice wandering`);
    assert.ok(pt.amp.s === 1 && pt.pipe, s);
    assert.equal(pt.send, ORGAN_SEND, `${s}: one church`);
    if (!pt.sample) assert.ok(pt.chiff && pt.chiff.time >= 0.012 && pt.chiff.time <= 0.05, s);
  }
  assert.equal(pr.fx, "cathedral");
  const c = REVERBS.cathedral;
  // D349: a church of Bach's (RT60 2-3 s; Boren 2021), shorter on a phone, the pedal's fundamentals in it.
  assert.ok(c.rt60 >= 2.3 && c.rt60 <= 3 && (c.phoneRt60 ?? c.rt60) < c.rt60 && c.phoneSeconds < c.seconds && c.hp <= 120 && c.lp <= 6000);
  assert.ok(c.rt60 > REVERBS.hall.rt60);
});

test("D304: FOREST 64 and PARTY 64 withdrawn (the owner: 0 each), they and TEMPLE 64 and AGENT 64 opening on NOCTURNE 32-BIT (D510: SUPER 16-BIT)", () => {
  for (const gone of ["temple64", "agent64", "forest64", "party64"]) {
    assert.equal(presetById(gone).id, "super16", gone);
    assert.ok(!PRESETS.some((p) => p.id === gone), gone);
  }
  for (const id of ["nylon26", "strings26", "bassoon26", "trumpet26", "guitar26", "sax26", "ebass26"]) assert.equal(PERIOD[id], undefined, id);
  // (D305: BLEEPS AND BLOOPS' spring, kept with its patches; D339: the sampled piano's and harpsichord's salon; D430: BAROQUE BAND's room; D504: ZELENKA TRIO's chamber; D503: JAZZ QUARTET's club; D523: ABBEY ROAD's studio; D525: KRAUTROCK's inner room.)
  assert.deepEqual(Object.keys(REVERBS).sort(), ["band", "bossa", "cathedral", "chamber", "club", "goldStar", "hall", "inner", "plate", "salon", "space", "spring", "studio"]);
});

test("D297: SWITCHED-ON and MODULAR drift; TOMITA's wash only from the inner voices; the niche picks' sends capped", () => {
  for (const s of presetById("analog").slots!) assert.ok(PATCHES[s].drift && PATCHES[s].drift!.cents <= 3, s);
  const rates = presetById("analog").slots!.map((s) => PATCHES[s].drift!.rate);
  assert.equal(new Set(rates).size, 5, "each voice wanders on its own");
  // D433: BLEEPS AND BLOOPS retired; its patches kept, drifting.
  for (const s of ["modVibe", "modOrgan", "modBongo", "modBell", "modBass"] as const) assert.ok(PATCHES[s].drift, s);
  const t = presetById("tomita");
  assert.equal(t.fx, "space");
  const [top, , , , bass] = t.slots!.map((s) => PATCHES[s].send!);
  const inner = t.slots!.slice(1, 4).map((s) => PATCHES[s].send!);
  for (const x of inner) assert.ok(x > top && x > bass && x <= 0.3, `${inner}`);
  // A note's tuning drifts with the clock: two notes far apart differ, the same moment is the same.
  setPreset("analog");
  const chip = new Chip();
  const ctx = ctxOf();
  chip.note(60, 1, 0.3, voicing(0, 4));
  chip.note(60, 6, 0.3, voicing(0, 4));
  const det = [...ctx.nodes].filter((n) => n.kind === "oscillator").map((n) => (n.detune as { value: number }).value);
  assert.ok(det.some((d) => Math.abs(d) > 0.5) && det.every((d) => Math.abs(d) <= 3), `${det}`);
  setPreset("tomita");
  chip.note(60, 7, 0.3, voicing(1, 4));
  assert.equal([...ctx.nodes].filter((n) => n.kind === "delay").length, 2, "the space echo and the reverb's pre-delay");
  setPreset("chip");
});

test("D302: TOMITA's colour: the whistle's portamento, the phased strings and choir, sweeping filters, a wandering stereo within ±0.35", () => {
  assert.ok(PATCHES.tomWhistle.slide! >= 0.05);
  assert.ok(PATCHES.tomStrings.phaser && PATCHES.tomChoir.phaser);
  assert.ok(PATCHES.tomStrings.filter!.sweep && PATCHES.tomFlute.filter!.sweep);
  for (const s of ["tomWhistle", "tomFlute"] as const) assert.ok(PATCHES[s].autopan!.depth <= 0.15, s);
  setPreset("tomita");
  const chip = new Chip();
  const ctx = ctxOf();
  const before = new Set(ctx.nodes);
  chip.note(67, 1, 2, voicing(0, 4));
  const pan = [...ctx.nodes].find((n) => !before.has(n) && n.kind === "panner")!;
  const p = pan.pan as unknown as { events: { v: number }[] };
  assert.ok(p.events.length > 10 && p.events.every((e) => Math.abs(e.v) <= 0.35), "the pan moves, within ±0.35");
  // Joined, the whistle glides from the note before.
  const b2 = new Set(ctx.nodes);
  chip.note(69, 3, 0.5, voicing(0, 4), { legato: true, from: 67 });
  const osc = [...ctx.nodes].find((n) => !b2.has(n) && n.kind === "oscillator")!;
  const f = osc.frequency as unknown as { valueAt: (t: number) => number };
  assert.ok(f.valueAt(3) < f.valueAt(3.3) * 0.92, "from G up to A");
  setPreset("chip");
});
