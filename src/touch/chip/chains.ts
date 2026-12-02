/** The band's effect chains, the effects input and the guitars' and touch stages. Moved out of Chip (chip.ts) as functions of the engine (code audit, Phase 2, D1135): each body as before, `this` written `self`; the method a one-line call. */
import { type Patch, preset } from "../sound.ts";
import { buildChain, TOP_Q } from "../band-fx.ts";
import type { Loaded } from "../sampled.ts";
import type { Bag } from "./bag.ts";
import { CHAIN, halt } from "./basics.ts";
import { roomOf } from "./timbre.ts";
import { ECHOES, REVERBS } from "./rooms.ts";
import { roomReverb, ROOMS } from "../room.ts";
import { darkHall } from "./curves.ts";
import { irLike, irReady } from "./ir.ts";
import type { Play } from "./play-types.ts";
import { FUZZ_GUITAR, HARD_PICK, LEFT_HAND, PICK, pickTone, STOMP } from "../guitar.ts";
import { WAH_Q, wahAt } from "../touch-expr.ts";
import type { Chip } from "../chip.ts";

/** D540: the band chain the preset now asks for, built or taken down (its tail let ring out, then disconnected). */
export function bandChain(self: Chip) {
  const spec = preset().chain ?? null;
  // D1010: a sound's own top (Preset.top), where it has no chain: a gentle lowpass between the notes' way in and the master.
  const top = spec ? 0 : (preset().top ?? 0);
  if ((self.chain?.spec ?? null) === spec && self.topHz === top) return;
  self.topHz = top;
  const old = self.chain;
  self.chain = null;
  self.laneMine.clear();
  try {
    self.bandIn.disconnect();
  } catch {
    /* none */
  }
  if (old) {
    const t = self.ctx.currentTime;
    const g = self.ctx.createGain();
    // The old chain rings out from its last notes (its input no longer fed), then is taken down.
    old.output.disconnect();
    old.output.connect(g).connect(self.master);
    g.gain.setValueAtTime(1, t);
    g.gain.setTargetAtTime(0, t + Math.min(2, old.tail), 0.2);
    setTimeout(() => (old.dispose(), g.disconnect()), (Math.min(2, old.tail) + 1.2) * 1000);
  }
  if (spec) {
    self.chain = buildChain(self.ctx, spec, { phone: self.phone });
    self.bandIn.connect(self.chain.input);
    self.chain.output.connect(self.master);
    if (self.lastBeatS) self.chain.setBeat(self.lastBeatS);
  } else if (top) {
    if (!self.top) {
      self.top = self.ctx.createBiquadFilter();
      self.top.type = "lowpass";
      self.top.Q.value = TOP_Q;
      self.top.connect(self.master);
    }
    self.top.frequency.value = top;
    self.bandIn.connect(self.top);
  } else self.bandIn.connect(self.master);
}

/**
 * D313, SOLO VOICES (sampled.ts Bake.chain): a note longer than its recording is not looped (D305's
 * 2 s loop, heard again and again, was the owner's "copy paste") but goes on with passages of the same
 * recording from places within its steady stretch `chain` that differ each time (a hash of the note's
 * pitch and time, so a render repeats), each crossfaded into the one before over CHAIN.xf before the
 * one before runs out (its rate allowing for a bend of 150 cents). A held straight tone is nearly
 * periodic, so two passages of it are correlated by their phase (D313 measured the sine law swelling
 * and sagging a crossfade by up to ±3 dB: a slow tremolo): each passage starts where its waveform
 * best matches the outgoing one's (`align`, within one period of the place drawn), and the crossfade's
 * gains are held to constant power for the two passages' correlation measured at each of its points
 * (`rho`; the recording's own samples); the first passage's place allows for the syllable's scoop or
 * glide (`scoop`: s of the recording gained or lost by it, scoopShift). Two nodes a passage (a source and its gain), only past the
 * recording's length (in the fugues 1% of notes outlast 3 s); after CHAIN.max passages the last loops.
 */
export function chainOn(self: Chip, first: AudioBufferSourceNode, g0: GainNode, gain: number, r: Loaded, chain: [number, number], t: number, from: number, until: number, midi: number, fileHz: number, scoop: number, out: AudioNode, bag: Bag, add: (s: AudioBufferSourceNode) => void) {
  const ctx = self.ctx;
  const rate0 = first.playbackRate.value;
  const rate = rate0 * 2 ** (150 / 1200);
  const xf = CHAIN.xf;
  const data = typeof r.buffer.getChannelData === "function" ? r.buffer.getChannelData(0) : null;
  const sr = r.buffer.sampleRate || 44100;
  /** The normalised correlation of the recording at a and b (s) over w s (every `step`th sample). */
  const corr = (a: number, b: number, w: number, step = 2) => {
    if (!data) return 0;
    const i0 = Math.round(a * sr), j0 = Math.round(b * sr), n = Math.round(w * sr);
    if (i0 < 0 || j0 < 0 || i0 + n > data.length || j0 + n > data.length) return 0;
    let xy = 0, xx = 0, yy = 0;
    for (let i = 0; i < n; i += step) {
      const x = data[i0 + i], y = data[j0 + i];
      xy += x * y;
      xx += x * x;
      yy += y * y;
    }
    return xy / (Math.sqrt(xx * yy) + 1e-12);
  };
  const period = 1 / fileHz;
  /** The place within one period after `b` whose waveform best matches the recording at `a` (every
   * fourth sample, then the best's neighbours). */
  const align = (a: number, b: number) => {
    let best = -2, at = b;
    for (let d = 0; d < period; d += 4 / sr) {
      const c = corr(a, b + d, 0.02, 3);
      if (c > best) (best = c), (at = b + d);
    }
    const coarse = at;
    for (let d = -3; d <= 3; d++) {
      const c = corr(a, coarse + d / sr, 0.02, 1);
      if (d === -3 || c > best) (best = c), (at = coarse + d / sr);
    }
    return at;
  };
  const N = CHAIN.points;
  let src = first;
  let g = g0;
  let at = t;
  let pos = from;
  for (let k = 1; ; k++) {
    const runsOut = at + (r.onset + chain[1] - pos) / rate;
    if (runsOut >= until) return;
    const next = Math.max(at + xf, runsOut - xf);
    if (k > CHAIN.max) {
      // (A note held past every passage, e.g. the player's longest hold: the last one loops.)
      src.loop = true;
      src.loopStart = r.onset + chain[0];
      src.loopEnd = r.onset + chain[1];
      return;
    }
    const s = bag.src(ctx.createBufferSource());
    s.buffer = r.buffer;
    s.playbackRate.value = rate0;
    const spread = Math.max(0, chain[1] - chain[0] - CHAIN.least);
    const outAt = pos + (next - at) * rate0 + (k === 1 ? scoop * rate0 : 0);
    /** The two passages' correlation at each point of the crossfade, the incoming one from `b`. */
    const rhos = (b: number) =>
      Array.from({ length: N + 1 }, (_, q) => {
        const dx = ((q / N) * xf - 0.015) * rate0;
        return q === 0 || q === N ? 0 : corr(outAt + dx, b + dx, 0.03);
      });
    // Of CHAIN.tries places drawn, each aligned, the one whose waveform stays with the outgoing one
    // through the crossfade (the highest least correlation): the recording's slow wander of a few cents
    // can turn two passages aligned at its start against each other by its end.
    let best = -2;
    let rho: number[] = [];
    for (let j = 0; j < (data ? CHAIN.tries : 1); j++) {
      const h = Math.sin(midi * 78.233 + t * 12.9898 + k * 39.425 + j * 17.719) * 43758.5453;
      const b = align(outAt, r.onset + chain[0] + (h - Math.floor(h)) * Math.min(spread, CHAIN.spread));
      const rs = rhos(b);
      const score = Math.min(...rs.slice(1, N));
      if (score > best) (best = score), (pos = b), (rho = rs);
    }
    const gn = bag.add(ctx.createGain());
    for (let q = 0; q <= N; q++) {
      const x = q / N;
      const wa = Math.cos((x * Math.PI) / 2), wb = Math.sin((x * Math.PI) / 2);
      const c = 1 / Math.sqrt(wa * wa + wb * wb + 2 * wa * wb * Math.max(-0.6, Math.min(1, rho[q])));
      const when = next + x * xf;
      if (q === 0) (g.gain.setValueAtTime(gain, when), gn.gain.setValueAtTime(0, when));
      else (g.gain.linearRampToValueAtTime(gain * wa * c, when), gn.gain.linearRampToValueAtTime(gain * wb * c, when));
    }
    s.connect(gn).connect(out);
    s.start(next, pos);
    halt(src, next + xf + 0.02);
    add(s);
    src = s;
    g = gn;
    at = next;
  }
}

/** D297: the input of the preset's own effect (built once, kept while the preset plays), or null. */
export function fxInput(self: Chip): AudioNode | null {
  // D540: a band's own reverb (its chain's one convolver) in place of the preset's effect.
  if (self.chain?.send) return self.chain.send;
  const kind = preset().fx;
  if (!kind) return null;
  const room = roomOf(preset().id);
  if (self.fx?.kind === kind && self.fx.room === room) return self.fx.nodes[0];
  const ctx = self.ctx;
  const node = <T extends AudioNode>(n: T, nodes: AudioNode[]) => (nodes.push(n), n);
  const filter = (type: BiquadFilterType, f: number, q: number, nodes: AudioNode[]) => {
    const b = node(ctx.createBiquadFilter(), nodes);
    b.type = type;
    b.frequency.value = f;
    b.Q.value = q;
    return b;
  };
  const nodes: AudioNode[] = [];
  let seconds = 0.5;
  const input = node(ctx.createGain(), nodes);
  const ret = ctx.createGain();
  if (kind === "spc" || kind === "echo") {
    // An echo (ECHOES): e.g. the SNES's (§6.1; D302: longer and in stereo): each side its own delay,
    // its output, through the FIR's stand-in (a lowpass and a high-pass), both heard and fed back
    // into the other side's delay (each repeat darker, softer, and across the stereo field).
    const E = ECHOES[kind];
    const merge = node(ctx.createChannelMerger(2), nodes);
    const side = (time: number) => {
      const sum = node(ctx.createGain(), nodes);
      const delay = node(ctx.createDelay(0.5), nodes);
      delay.delayTime.value = time;
      const lp = filter("lowpass", E.lp, 0.5, nodes);
      const hp = filter("highpass", E.hp, 0.5, nodes);
      const fb = node(ctx.createGain(), nodes);
      fb.gain.value = E.feedback;
      input.connect(sum).connect(delay).connect(lp).connect(hp).connect(fb);
      return { sum, hp, fb };
    };
    const l = side(E.delay);
    const r = side(E.right);
    l.fb.connect(r.sum);
    r.fb.connect(l.sum);
    l.hp.connect(merge, 0, 0);
    r.hp.connect(merge, 0, 1);
    merge.connect(ret);
  } else {
    // A reverb (REVERBS): e.g. the PlayStation's hall (§6.2): the sends pre-delayed 25 ms and
    // high-passed at 350 Hz (the organ's pedal does not flood the tail), a dark generated impulse,
    // the return lowpassed at 5.5 kHz (its half-rate core).
    // D357: PIPE ORGAN's church as the ROOM button sets it (room.ts), its send's level on the input.
    const r = room ? roomReverb(REVERBS[kind], room) : REVERBS[kind];
    if (room) input.gain.value = ROOMS[room].send;
    seconds = self.phone ? r.phoneSeconds : r.seconds;
    if (r.echo) {
      const e = r.echo;
      const sum = node(ctx.createGain(), nodes);
      const delay = node(ctx.createDelay(1), nodes);
      delay.delayTime.value = e.delay;
      const lp = filter("lowpass", e.lp, 0.5, nodes);
      const fb = node(ctx.createGain(), nodes);
      fb.gain.value = e.feedback;
      const lvl = node(ctx.createGain(), nodes);
      lvl.gain.value = e.level;
      input.connect(sum).connect(delay).connect(lp);
      lp.connect(fb).connect(sum);
      lp.connect(lvl).connect(ret);
    }
    const pre = node(ctx.createDelay(0.1), nodes);
    pre.delayTime.value = r.predelay;
    const hp = filter("highpass", self.phone ? (r.phoneHp ?? r.hp) : r.hp, 0.7071, nodes);
    const conv = node(ctx.createConvolver(), nodes);
    const hall = darkHall(ctx, self.phone ? r.phoneSeconds : r.seconds, self.phone ? (r.phoneRt60 ?? r.rt60) : r.rt60, r.brightness);
    // D1319: the sound's own recorded room where it has arrived (CAPELLA · RECORDED's church), at the hall's energy.
    conv.buffer = irLike(ctx, preset().ir, hall) ?? hall;
    const lp = filter("lowpass", r.lp, 0.7071, nodes);
    input.connect(pre).connect(hp).connect(conv).connect(lp).connect(ret);
  }
  // The return through the master (the volume, the limiter), not into the shared room.
  ret.connect(self.master);
  nodes.push(ret);
  self.fx = { kind, nodes, room, seconds, ir: irReady(preset().ir) };
  return input;
}

/**
 * D1061-D1065, a guitar note's own stage (Play.guitar; guitar.ts): `fbIn` where the amp's feedback joins the string; the pick's
 * place (a high shelf, the bridge's twang, the neck's warmth: pickTone; the middle no change); the snap (a high shelf at 0 dB,
 * raised by a hard pick, Sounding.guitar, and a pull-off's own); `acc` the hard pick's little accent; PSYCH's stompbox
 * (Play.guitar.stomp: the vibe's four swept phase stages, the fuzz's clip, on the fuzz guitar the treble boost), each levelled.
 */
export function guitarStage(self: Chip, src: AudioNode, p: Play, pt: Patch, t: number, bag: Bag): { out: AudioNode; fbIn: GainNode; snap: BiquadFilterNode; acc: GainNode; oscs: AudioScheduledSourceNode[] } {
  const ctx = self.ctx;
  const oscs: AudioScheduledSourceNode[] = [];
  const fbIn = bag.add(ctx.createGain());
  src.connect(fbIn);
  let out: AudioNode = fbIn;
  const biq = (type: BiquadFilterType, hz: number, db: number, q = 0.7071) => {
    const f = bag.add(ctx.createBiquadFilter());
    f.type = type;
    f.frequency.value = hz;
    f.gain.value = db;
    f.Q.value = q;
    out = out.connect(f);
    return f;
  };
  if (p.pick !== undefined) {
    const tn = pickTone(p.pick);
    if (tn.shelf) biq("highshelf", PICK.shelfHz, tn.shelf);
    if (tn.twang) biq("peaking", PICK.twangHz, tn.twang, PICK.twangQ);
    if (tn.warm) biq("peaking", PICK.warmHz, tn.warm, PICK.warmQ);
  }
  const snap = biq("highshelf", HARD_PICK.snapHz, 0);
  if (p.guitar?.lh === "pull") {
    // D1063: the pull-off's small snap (the finger plucking the string as it leaves it).
    snap.gain.setValueAtTime(LEFT_HAND.pull.snapDb, t);
    snap.gain.setTargetAtTime(0, t + 0.004, LEFT_HAND.pull.snapTau);
  }
  const acc = bag.add(ctx.createGain());
  out = out.connect(acc);
  const st = p.guitar?.stomp;
  if (st === "fuzz" && pt.sample === FUZZ_GUITAR) {
    // D1065: on the fuzz guitar the treble boost into its fuzz: more bite and drive, levelled.
    const b = STOMP.boost;
    biq("highshelf", b.shelfHz, b.shelfDb);
    const pre = bag.add(ctx.createGain());
    pre.gain.value = b.drive;
    const ws = bag.add(ctx.createWaveShaper());
    ws.curve = self.curveOf(1.5, 0);
    ws.oversample = "2x";
    const post = bag.add(ctx.createGain());
    post.gain.value = 10 ** (b.trimDb / 20);
    out = out.connect(pre).connect(ws).connect(post);
  } else if (st === "fuzz") {
    // D1065: the Fuzz Face: a germanium clip, asymmetric, its top rolled off, levelled.
    const z = STOMP.fuzz;
    const ws = bag.add(ctx.createWaveShaper());
    ws.curve = self.curveOf(z.drive, z.bias);
    ws.oversample = "2x";
    out = out.connect(ws);
    biq("lowpass", z.lp, 0);
    const post = bag.add(ctx.createGain());
    post.gain.value = 10 ** (z.trimDb / 20);
    out = out.connect(post);
  } else if (st === "vibe") {
    // D1065: the Uni-Vibe: four phase stages swept together by one slow LFO (on the clock's phase: one pedal for every note), mixed
    // with the dry string; the level throbbing a little with it.
    const vb = STOMP.vibe;
    const lfo = bag.src(ctx.createOscillator());
    lfo.frequency.value = vb.rate;
    oscs.push(lfo);
    const dry = bag.add(ctx.createGain());
    dry.gain.value = 1 - vb.wet;
    const wet = bag.add(ctx.createGain());
    wet.gain.value = vb.wet;
    out.connect(dry);
    let w: AudioNode = out;
    for (const hz of vb.stages) {
      const ap = bag.add(ctx.createBiquadFilter());
      ap.type = "allpass";
      ap.frequency.value = hz;
      ap.Q.value = 0.5;
      const d = bag.add(ctx.createGain());
      d.gain.value = hz * vb.depth;
      lfo.connect(d).connect(ap.frequency);
      w = w.connect(ap);
    }
    w.connect(wet);
    const sum = bag.add(ctx.createGain());
    dry.connect(sum);
    wet.connect(sum);
    const throb = bag.add(ctx.createGain());
    const th = (1 - 10 ** (-vb.throbDb / 20)) / 2;
    throb.gain.value = (1 - th) * 10 ** (vb.trimDb / 20);
    const td = bag.add(ctx.createGain());
    td.gain.value = th * 10 ** (vb.trimDb / 20);
    lfo.connect(td).connect(throb.gain);
    out = sum.connect(throb);
    const period = 1 / vb.rate;
    lfo.start(Math.max(ctx.currentTime, t - (t - Math.floor(t / period) * period)));
  }
  return { out, fbIn, snap, acc, oscs };
}

/** D311: the player's note's expression stage: the landing's lowpass, and for holding a swell (messa di voce) or a wah's peak (at rest, none). */
export function touchStage(self: Chip, src: AudioNode, p: Play, f0: number, bag: Bag): { out: AudioNode; messa?: GainNode; wah?: { node: BiquadFilterNode; f0: number }; breath?: { gain: GainNode; shelf: BiquadFilterNode }; bowed?: boolean } {
  const ctx = self.ctx;
  let out = src;
  if (p.lp) {
    const f = bag.add(ctx.createBiquadFilter());
    f.type = "lowpass";
    f.Q.value = 0.7071;
    f.frequency.value = p.lp;
    out = out.connect(f);
  }
  let wah: { node: BiquadFilterNode; f0: number } | undefined;
  let messa: GainNode | undefined;
  if (p.hold === "wah") {
    const node = bag.add(ctx.createBiquadFilter());
    node.type = "peaking";
    node.Q.value = WAH_Q;
    node.frequency.value = wahAt(0, f0).hz;
    node.gain.value = 0;
    out = out.connect(node);
    wah = { node, f0 };
  }
  if (p.hold === "messa" || p.hold === "swell") {
    messa = bag.add(ctx.createGain());
    messa.gain.value = 1;
    out = out.connect(messa);
  }
  // D504: a wind's swell (touch-expr.ts "breath"): the level and, with it, the brightness (a high shelf).
  let breath: { gain: GainNode; shelf: BiquadFilterNode } | undefined;
  // D1016: the bow's contact point (touch-expr.ts "bow") on the breath's two nodes, its own ranges (touchShape).
  // D1055: a bowed note (Play.bow) has its bow instead (Sounding.bow): no contact point.
  if (p.hold === "breath" || (p.hold === "bow" && p.bow === undefined)) {
    const gain = bag.add(ctx.createGain());
    gain.gain.value = 1;
    const shelf = bag.add(ctx.createBiquadFilter());
    shelf.type = "highshelf";
    shelf.frequency.value = Math.max(1500, Math.min(4000, f0 * 4));
    shelf.gain.value = 0;
    out = out.connect(gain).connect(shelf);
    breath = { gain, shelf };
  }
  return { out, messa, wah, breath, ...(p.hold === "bow" && breath ? { bowed: true } : {}) };
}
