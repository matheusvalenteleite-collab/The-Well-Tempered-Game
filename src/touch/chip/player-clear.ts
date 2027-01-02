/**
 * D1223, CLEAR VOICE: the player's own line a little more distinct from the band's in the many-voiced pieces (the Mass in
 * B minor above all), by its colour and its place, not by its level (the standing rules: loudness never tied to the score;
 * any loudness effect on the player's own voice subtle, D508). A treatment on the player's own bus (Chip.mine, and each
 * band lane's copy of it), the same for every note of the run: a constant of the switch, the piece's line-up and the seat,
 * never of the play (right or wrong alike), and nothing added to the notes (no doubling, no ornament).
 *
 *   PRESENCE. A broad peak in the voice's presence band (`presHz`, `presDb`, `presQ`): where a phone's speaker is best and
 *     where the ear separates one line from many (the singer's "formant" region).
 *   CLARITY. A gentle low shelf down (`lowDb` under `lowHz`): the player's line thinner at the bottom, so it masks the
 *     others less and the bass keeps its room; never when the player's seat is the lowest line (the bass audible, D645).
 *   FOCUS. The line drawn a little toward the middle (`width`, 1: its seat's place as it is; 0: the middle), the soloist's
 *     place in front of the band; its side kept.
 *   LEVEL. `db`, the makeup that keeps the player's line as loud as without the switch (measured: tools/touch/player-clear/),
 *     each path its own (D703), never raised by more than CLEAR_MAX_DB.
 *
 * Off (the default for the smaller pieces), the bus is exactly as before: nothing is inserted.
 */
export interface ClearSpec {
  /** The presence peak: its centre (Hz), gain (dB) and Q. */
  presHz: number;
  presDb: number;
  presQ: number;
  /** The low shelf: its corner (Hz) and gain (dB, 0 or less); not on the lowest line. */
  lowHz: number;
  lowDb: number;
  /** The stereo width of the player's line (1: as it is; 0: the middle). */
  width: number;
  /** The makeup level (dB) on a computer, and on a phone (D703: each path its own): the line's loudness kept. */
  db: number;
  dbPhone: number;
}

/** The most the makeup may raise the player's level (dB): the standing rule, a subtle effect only (D508). */
export const CLEAR_MAX_DB = 1;
/** The most it may lower it (dB): a brighter line brought back to its own loudness, never further. */
export const CLEAR_MAX_CUT_DB = 3;

/**
 * The candidates measured and put on the listening page (workshop/listening/player-distinct/): A the presence alone; B presence,
 * clarity and a little focus; C the same, stronger. Each one's makeup measured so that the player's line alone is as loud as
 * without it (tools/touch/player-clear/measure.py: the mean over seven seats, full range for a computer, the phone model for a
 * phone). D1223: C chosen (the measure in docs/decisions/D1200-D1299.md).
 */
export const CLEAR_CANDIDATES: Readonly<Record<"A" | "B" | "C", ClearSpec>> = {
  A: { presHz: 3000, presDb: 3, presQ: 0.8, lowHz: 300, lowDb: 0, width: 1, db: -0.5, dbPhone: -1.1 },
  B: { presHz: 3000, presDb: 3, presQ: 0.8, lowHz: 300, lowDb: -3, width: 0.7, db: -0.1, dbPhone: -1.0 },
  C: { presHz: 2800, presDb: 5, presQ: 0.7, lowHz: 300, lowDb: -4, width: 0.6, db: -0.7, dbPhone: -2.2 },
};

/** The treatment the game plays (mutable for the measurement's renders and the listening page; the game never changes it). */
export const CLEAR: { spec: ClearSpec } = { spec: { ...CLEAR_CANDIDATES.C } };

/** D1223: the switch's default: on for a piece of CLEAR_FROM lines or more (the Mass's choruses, the five-voice fugues). */
export const CLEAR_FROM = 5;
/**
 * D1335 (the owner: "clear voice button needs not appear for pieces where it is unactive … let it appear only for pieces where it can be used"):
 * the switch is offered only where it is on by default, from CLEAR_FROM lines (D1223 offered it from three; below five it did nothing the player
 * asked for and took room on the card, the pop-up and the pause box).
 */
export const CLEAR_OFFERED_FROM = CLEAR_FROM;

const KEY = "wtg.clearVoice";
type Saved = Record<string, boolean>;
function readSaved(): Saved {
  try {
    const s = typeof localStorage !== "undefined" ? localStorage.getItem(KEY) : null;
    const o = s ? (JSON.parse(s) as unknown) : null;
    return o && typeof o === "object" ? (o as Saved) : {};
  } catch {
    return {};
  }
}
/** Whether the switch is offered for a piece of `lines` lines. */
export const clearOffered = (lines: number): boolean => lines >= CLEAR_OFFERED_FROM;
/** The switch's default for a piece of `lines` lines. */
export const clearDefault = (lines: number): boolean => lines >= CLEAR_FROM;
/** CLEAR VOICE for a piece: the player's own choice for it if made (kept), else the default by its lines. */
export function clearOn(id: string, lines: number): boolean {
  if (!clearOffered(lines)) return false;
  const s = readSaved()[id];
  return typeof s === "boolean" ? s : clearDefault(lines);
}
/** The player's choice for a piece, kept (localStorage; a private window simply forgets it). */
export function setClearOn(id: string, on: boolean) {
  try {
    const s = readSaved();
    s[id] = on;
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* not kept */
  }
}

/** The makeup bounded (dB). */
const bound = (db: number) => Math.max(-CLEAR_MAX_CUT_DB, Math.min(CLEAR_MAX_DB, db));
/**
 * The spec as the seat and the path play it: the low shelf off on the lowest line (the bass audible); the path's makeup
 * (`db` set to the phone's on a phone), bounded.
 */
export function clearFor(spec: ClearSpec, lowest: boolean, phone: boolean): ClearSpec {
  const db = bound(phone ? spec.dbPhone : spec.db);
  return { ...spec, lowDb: lowest ? 0 : Math.min(0, spec.lowDb), db, dbPhone: db, width: Math.max(0, Math.min(1, spec.width)) };
}

/** One copy of the treatment between a player's bus and where it joins (the master's way in, or a band lane). */
export interface ClearChain {
  input: AudioNode;
  set(spec: ClearSpec): void;
  disconnect(): void;
}

/** The chain: makeup → presence → low shelf → focus (a mid/side width; skipped where the context has no splitter) → `dest`. */
export function clearChain(ctx: BaseAudioContext, dest: AudioNode): ClearChain {
  const g = ctx.createGain();
  const pres = ctx.createBiquadFilter();
  pres.type = "peaking";
  const low = ctx.createBiquadFilter();
  low.type = "lowshelf";
  g.connect(pres).connect(low);
  const nodes: AudioNode[] = [g, pres, low];
  let w: { same: GainNode[]; cross: GainNode[] } | null = null;
  if (typeof ctx.createChannelSplitter === "function" && typeof ctx.createChannelMerger === "function") {
    const split = ctx.createChannelSplitter(2);
    const merge = ctx.createChannelMerger(2);
    // A mono line (no panner) taken as both sides, not as the left alone: the shelf made to put out two channels.
    low.channelCount = 2;
    low.channelCountMode = "explicit";
    low.channelInterpretation = "speakers";
    low.connect(split);
    const same = [ctx.createGain(), ctx.createGain()];
    const cross = [ctx.createGain(), ctx.createGain()];
    // L' = a·L + b·R, R' = a·R + b·L, a = (1+w)/2, b = (1-w)/2: the side shrunk by w, the middle kept.
    split.connect(same[0], 0).connect(merge, 0, 0);
    split.connect(cross[0], 1).connect(merge, 0, 0);
    split.connect(same[1], 1).connect(merge, 0, 1);
    split.connect(cross[1], 0).connect(merge, 0, 1);
    merge.connect(dest);
    nodes.push(split, merge, ...same, ...cross);
    w = { same, cross };
  } else low.connect(dest);
  return {
    input: g,
    set(s: ClearSpec) {
      g.gain.value = 10 ** (s.db / 20);
      pres.frequency.value = s.presHz;
      pres.Q.value = s.presQ;
      pres.gain.value = s.presDb;
      low.frequency.value = s.lowHz;
      low.gain.value = s.lowDb;
      if (w) {
        const a = (1 + s.width) / 2;
        for (const x of w.same) x.gain.value = a;
        for (const x of w.cross) x.gain.value = 1 - a;
      }
    },
    disconnect() {
      for (const n of nodes) n.disconnect();
    },
  };
}
