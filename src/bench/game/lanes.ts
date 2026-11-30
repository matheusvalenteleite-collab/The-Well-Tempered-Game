/** Lanes, the pedal and the arcs' cues. Moved out of ProtoGame (proto-game.ts) as functions of the engine (code audit, Phase 2, D1145): each body as before, `this` written `self`; the method a one-line call. */
import { planLanes } from "../protos.ts";
import { echoHalves } from "../echo.ts";
import { barStart } from "../../touch/fugue.ts";
import type { ProtoGame } from "../proto-game.ts";

/** D217: a track's lanes (SUBJECT's second line has its own). */
export function lanesOf(self: ProtoGame, k: number): number[] {
  if (self.lanesMemo[k]) return self.lanesMemo[k];
  // D230, SCALE KEYS: the lane is the key's place (a raised or lowered note between two home lanes).
  const sk = k === 0 ? self.scale : null;
  if (sk) return (self.lanesMemo[k] = sk.map((x) => x.pos));
  const { notes, moves: mv } = self.tracks[k];
  const heads = notes.map((n, i) => !n.ride && !(i > 0 && notes[i - 1].on === n.on));
  // D252, BOTH HANDS: each hand planned in its own lanes (laneRegion), then placed there.
  if (self.hands) {
    const r = self.laneRegion(k);
    const freeH = notes.map((_, i) => self.isFree(i, k) && !self.spaceGem(i, k));
    const softH = notes.map((_, i) => self.soft(i, k));
    const local = planLanes(mv, heads, freeH, r.count, self.proto.id === "keys", softH);
    const plainH = notes.map((_, i) => heads[i] && !self.isFree(i, k) && !self.spaceGem(i, k));
    self.echoMemo[k] = echoHalves(self.f, notes, mv, heads, plainH, local, r.count);
    return (self.lanesMemo[k] = local.map((l) => l + r.from));
  }
  // D229: on a computer a repeat goes on in the lane of the note before (a SPACE gem), even after a rest (where any key still answers it).
  const free = notes.map((_, i) => self.isFree(i, k) && !self.spaceGem(i, k));
  const soft = notes.map((_, i) => self.soft(i, k));
  const lanes = planLanes(mv, heads, free, self.laneCount, self.proto.id === "keys", soft);
  // D244: a figure stated twice in a prelude's bar keeps its lanes the second time.
  const plain = notes.map((_, i) => heads[i] && !self.isFree(i, k) && !self.spaceGem(i, k));
  self.echoMemo[k] = echoHalves(self.f, notes, mv, heads, plain, lanes, self.laneCount);
  // D250: while the pedal is held in the first lane, the figure is laid in the others.
  const pl = k === 0 ? self.pedalList : [];
  if (pl.length) {
    const sub = planLanes(mv, heads, free, self.laneCount - 1, self.proto.id === "keys", soft);
    const echoSub = echoHalves(self.f, notes, mv, heads, plain, sub, self.laneCount - 1);
    const inSpan = (i: number) => pl.some((bp) => notes[i].on >= bp.on && notes[i].on < bp.end);
    notes.forEach((_, i) => {
      if (inSpan(i)) lanes[i] = sub[i] + 1;
    });
    self.echoMemo[k] = new Set([...self.echoMemo[k]].filter((i) => !inSpan(i)).concat([...echoSub].filter(inSpan)));
  }
  // D258: a line handed to a lower voice (Prelude 4's bass going down to its lowest note) laid by pitch
  // across the road, its highest note in the top lane and its lowest in the bottom: the descent travels
  // the road's width (planned step by step it piled up in the bottom lane).
  const tk = k === 0 && self.take && !self.scale ? self.take : null;
  if (tk) {
    const span = notes.map((n, i) => (n.on >= tk.on && n.on < tk.end ? i : -1)).filter((i) => i >= 0);
    const ms = span.map((i) => notes[i].midi);
    const lo = Math.min(...ms);
    const hi = Math.max(...ms);
    for (const i of span) lanes[i] = hi > lo ? Math.round(((notes[i].midi - lo) / (hi - lo)) * (self.laneCount - 1)) : 2;
    // A chord keeps its head's lane.
    for (const i of span) if (i > 0 && notes[i - 1].on === notes[i].on) lanes[i] = lanes[i - 1];
  }
  // D262, THE LINE: its first notes in the lanes of their pitch (the path drawn through its notes the same way).
  const tr = self.tracks[k].traces;
  if (tr) notes.forEach((n, i) => {
    if (tr.has(n.on)) lanes[i] = self.traceLane(n.midi, k);
  });
  self.lanesMemo[k] = lanes;
  return lanes;
}

/** D250: a touch (key) on the pedal's lane takes the pedal: true if it did. */
export function pedalTake(self: ProtoGame, id: number, lane: number) {
  // D262, THE ARRIVAL: near the first pedal's end a left touch takes the pedal that follows (not the one ending).
  const cur = self.bassPedal;
  const nx = cur ? self.pedalList.find((q) => !q.done && q !== cur) : undefined;
  if (self.arc?.charge && cur && nx && nx.on === cur.end && nx.id === null && self.now >= cur.end - self.beat && lane >= 0 && (self.hands ? self.laneTrack(lane) === 1 : lane === nx.lane)) {
    self.startPedal(nx, id);
    self.arrive();
    return true;
  }
  const p = self.bassPedal;
  // D253: with both hands any of the left hand's lanes takes the pedal (its own lane is only shown).
  // D254: or the right hand's first lane, by the line, while no right-hand note is due.
  const onIt = self.hands ? lane >= 0 && lane <= self.laneRegion(0).from : lane === p?.lane;
  // D254: a second touch on the left hand's lanes while the pedal is held takes it over (the thumb moved
  // down to C): in the far lane, or by the line where the right hand has nothing due (else it is the right thumb's).
  if (p && self.hands && p.id !== null && lane >= 0 && self.laneTrack(lane) === 1 && (lane < self.laneRegion(0).from - 1 || !self.dueAt(0, self.wall()))) {
    p.id = id;
    return true;
  }
  if (!p || p.done || p.id !== null || !onIt || self.now < p.on - self.beat) return false;
  // Not while a note is due in that lane (the last before the pedal; D254: the right hand's, in any lane).
  const k = self.laneTrack(lane);
  const lanes = self.lanesOf(k);
  const due = self.tracks[k].notes.some((n, i) => n.state === "pending" && !n.ride && (k === 0 && self.hands ? true : lanes[i] === lane) && n.on <= self.now + self.earlyAt(n.on) && n.on >= self.now - self.lateAt(n.on));
  if (due) return false;
  self.startPedal(p, id);
  if (self.arc?.charge && p !== self.pedalList[0]) self.arrive();
  return true;
}

/**
 * D252: each new thing announced as it first comes (one new mechanic at a time, taught where it
 * begins): the lower row, a beat before its first note; the left hand, a bar before it joins.
 */
export function arcCues(self: ProtoGame) {
  if (!self.arc || self.o.wait) return;
  const ahead = (on: number, by: number) => on - self.now <= by && on >= self.now;
  if (!self.cued.has("row") && self.arc.rows && self.road) {
    const i = self.notes.findIndex((n, j) => !n.ride && self.rowOf(j, 0) === 1);
    if (i >= 0 && ahead(self.notes[i].on, 2 * self.beat)) {
      self.cued.add("row");
      self.banner = { text: "THE FIGURE AGAIN: THE LOWER ROW", at: performance.now() };
    }
  }
  if (!self.cued.has("hands") && self.hands) {
    const first = self.tracks[1].notes.find((n) => !n.ride);
    if (first && ahead(first.on, self.f.barTicks)) {
      self.cued.add("hands");
      // D261: where the left thumb holds the bass, the banner says so (a tail: hold until it ends).
      const holds = self.arc.strike?.lh === "bass";
      self.banner = { text: holds ? (self.road ? "LEFT THUMB: HOLD EACH BASS AS LONG AS ITS TAIL" : "LEFT KEYS: HOLD EACH BASS AS LONG AS ITS TAIL") : self.road ? "LEFT THUMB: THE LEFT HAND" : "LEFT KEYS: THE LEFT HAND", at: performance.now() };
    }
  }
}

/** D258: the sweep (two beats before the first spread chord) and the line handed over (a bar ahead). */
export function arcCues2(self: ProtoGame) {
  if (!self.arc || self.o.wait) return;
  const ahead = (on: number, by: number) => on - self.now <= by && on >= self.now;
  // D261: the right thumb's taps named as they begin.
  if (self.arc.strike?.rh === "tops" && !self.cued.has("tops")) {
    const first = self.tracks[0]?.notes.find((n) => !n.ride);
    if (first && ahead(first.on, 2 * self.beat)) {
      self.cued.add("tops");
      self.banner = { text: self.road ? (self.arc.echo ? "RIGHT THUMB: THE TOP NOTE · ITS ECHO ON THE LOWER ROW" : "RIGHT THUMB: TAP THE TOP NOTE OF EACH FIGURE") : "TAP THE TOP NOTE OF EACH FIGURE", at: performance.now() };
    }
  }
  const sw = self.tracks[0]?.sweeps;
  if (sw?.size && !self.cued.has("sweep")) {
    const first = Math.min(...sw);
    if (ahead(first, 2 * self.beat)) {
      self.cued.add("sweep");
      self.banner = { text: self.road ? "A CHORD: SLIDE YOUR THUMB ACROSS IT" : "A CHORD: IT SPREADS UPWARD", at: performance.now() };
    }
  }
  const trc = self.arc.trace;
  if (trc && !self.cued.has("trace") && ahead(barStart(self.f, trc[0]), self.f.barTicks)) {
    self.cued.add("trace");
    self.banner = { text: self.road ? "THE FREE LINE: STRIKE ITS FIRST NOTE, THEN SLIDE ALONG IT" : "THE FREE LINE: IT PLAYS ON FROM ITS FIRST NOTE", at: performance.now() };
  }
  const tk = self.arc.takeover;
  if (tk && self.take && !self.cued.has("take") && ahead(self.take.on, self.f.barTicks)) {
    self.cued.add("take");
    self.banner = { text: tk.cue, at: performance.now() };
  }
}

/** D250: the pedal's announcement two bars ahead, its end scored (a bonus by the share held). */
export function pedalStep(self: ProtoGame) {
  const p = self.bassPedal;
  if (!p || p.done) return;
  if (!p.announced && self.now >= p.on - 2 * self.f.barTicks) {
    p.announced = true;
    const key = "ASDF"[p.lane] ?? "A";
    self.banner = { text: self.road ? (self.arc?.charge && p === self.pedalList[0] ? `LEFT THUMB: HOLD THE ${p.name} PEDAL · HOLDING BUILDS THE MUSIC` : `LEFT THUMB: HOLD THE ${p.name} PEDAL`) : `HOLD ${key}: THE ${p.name} PEDAL`, at: performance.now() };
  }
  // D262: the arrival announced a bar ahead (lift, and press the next).
  const after = self.arc?.charge ? self.pedalList.find((q) => !q.done && q !== p) : undefined;
  if (after && !after.announced && after.on === p.end && self.now >= after.on - self.f.barTicks) {
    after.announced = true;
    self.banner = { text: self.road ? `HOME: LIFT, THEN PRESS ${after.name}` : `HOME: LET GO, THEN PRESS ${after.name}`, at: performance.now() };
  }
  // D253: a left thumb already down when the pedal begins (held from the bar before) becomes the pedal.
  if (self.hands && p.id === null && self.now >= p.on && !(self.arc?.charge && p !== self.pedalList[0])) {
    const lh = [...self.held.entries()].find(([, h]) => h.k === 1);
    if (lh) {
      const [hid, h] = lh;
      self.held.delete(hid);
      for (const sd of [...h.sounds, ...(h.fx ?? [])]) sd.stop();
      self.startPedal(p, hid);
    }
  }
  if (self.now < p.end) return;
  if (p.from !== null) p.held += Math.max(0, p.end - p.from);
  const carry = p.id;
  p.from = p.id !== null ? p.end : null;
  p.done = true;
  // D253: a pedal held to its end goes on into the next if it follows at once (G into C), the thumb unmoved.
  // D262: not where the next is the arrival (pressed anew).
  const nx = self.bassPedal;
  if (carry !== null && nx && nx.on === p.end && nx.id === null && !self.arc?.charge) {
    p.id = null;
    p.sounds = [];
    self.startPedal(nx, carry);
  }
  p.share = Math.min(1, p.held / Math.max(1, p.end - p.on));
  const bonus = Math.round(40 * p.share) * self.mult;
  self.earn("bonus", bonus);
  self.pops.push({ tick: p.end, step: 0, text: `PEDAL ${Math.round(p.share * 100)}%${bonus ? ` +${bonus}` : ""}`, at: performance.now(), gold: p.share >= 0.9 });
}
