/** The band's drum grooves (grooveHits). Moved from sound.ts (code audit, Phase 2, D1119); move only. */
import type { Groove } from "./presets.ts";

// D514: and the drum presets' crash, open hat and toms (drum-presets.ts), synthesized where a recording is not loaded.
export type Drum = "kick" | "snare" | "hat" | "ride" | "rim" | "brush" | "shaker" | "clap" | "crash" | "openhat" | "tomHigh" | "tomLow";

/**
 * The rhythm section's hits in one beat: which drum, where in the beat (0 to 1), how strong. `b` is
 * the beat's place in the bar, `bar` the bar's number, `per` the beats in a bar, `compound` whether
 * the beat divides in three.
 */
export function grooveHits(g: Groove, b: number, bar: number, per: number, compound: boolean): { drum: Drum; at: number; vel: number }[] {
  const subs = compound ? [0, 1 / 3, 2 / 3] : [0, 0.5];
  const back = per % 2 === 0 ? b % 2 === 1 : b > 0;
  const out: { drum: Drum; at: number; vel: number }[] = [];
  switch (g) {
    // D193: every loop lighter, after the bossa's: the snare under the voices, the hats softer.
    case "rock":
      if (b === 0 || (per === 4 && b === 2)) out.push({ drum: "kick", at: 0, vel: 0.75 });
      if (back) out.push({ drum: "snare", at: 0, vel: 0.55 });
      for (const s of subs) out.push({ drum: "hat", at: s, vel: s ? 0.32 : 0.5 });
      if (per === 4 && b === 2) out.push({ drum: "kick", at: subs[subs.length - 1], vel: 0.45 });
      break;
    case "jazz":
      out.push({ drum: "ride", at: 0, vel: 0.8 });
      if (back) out.push({ drum: "ride", at: subs[subs.length - 1], vel: 0.5 }, { drum: "hat", at: 0, vel: 0.6 });
      if (b === 0) out.push({ drum: "kick", at: 0, vel: 0.35 });
      break;
    case "bossa": {
      for (const s of subs) out.push({ drum: "shaker", at: s, vel: s ? 0.4 : 0.6 });
      if (b === 0 || (per === 4 && b === 2)) out.push({ drum: "kick", at: 0, vel: 0.6 });
      if (b === per - 1) out.push({ drum: "kick", at: subs[subs.length - 1], vel: 0.45 });
      // The clave-like rim over two bars.
      const pattern = bar % 2 === 0 ? [0, 3, 6] : [2, 4];
      for (const k of pattern) if (Math.floor(k / subs.length) === b) out.push({ drum: "rim", at: subs[k % subs.length], vel: 0.6 });
      break;
    }
    // D193: the acoustic ensembles' loop: the bossa's shaker and soft kick, a frame-drum rim on the
    // bar's last beat; no backbeat (the music's own metre leads).
    case "chamber":
      for (const s of subs) out.push({ drum: "shaker", at: s, vel: s ? 0.28 : 0.42 });
      if (b === 0) out.push({ drum: "kick", at: 0, vel: 0.42 });
      if (b === per - 1) out.push({ drum: "rim", at: subs[subs.length - 1], vel: 0.35 });
      break;
    // D503: JAZZ QUARTET's brushes, synthesized where the recordings are not loaded (chip.ts brushes plays jazz-drums.ts on them).
    // D523: ABBEY ROAD's rock drums, synthesized where the kit is not loaded (chip.ts rockDrums plays rock-drums.ts on it).
    // D525: KRAUTROCK's motorik beat, synthesized likewise (the kick, the snare's backbeat, even hats).
    case "motorik":
      if (!back) out.push({ drum: "kick", at: 0, vel: 0.6 });
      else out.push({ drum: "snare", at: 0, vel: 0.5 });
      for (const s of subs) out.push({ drum: "hat", at: s, vel: 0.26 });
      break;
    case "abbeyRock":
    case "beatlesRock":
      if (b === 0 || (per === 4 && b === 2)) out.push({ drum: "kick", at: 0, vel: 0.6 });
      if (back) out.push({ drum: "snare", at: 0, vel: 0.5 });
      for (const s of subs) out.push({ drum: "hat", at: s, vel: s ? 0.22 : 0.3 });
      break;
    case "brushJazz":
      out.push({ drum: "brush", at: 0, vel: 0.5 }, { drum: "ride", at: 0, vel: 0.4 });
      if (back) out.push({ drum: "hat", at: 0, vel: 0.35 });
      break;
    // D520/D522: the Latin bands' stand-ins (chip.ts latin plays latin-drums.ts on the recordings, given the piece's plan).
    case "salsaBand":
      out.push({ drum: "rim", at: 0, vel: 0.45 });
      if (back) out.push({ drum: "shaker", at: subs[subs.length - 1], vel: 0.35 });
      break;
    case "choroBand":
      for (const s of subs) out.push({ drum: "shaker", at: s, vel: s ? 0.3 : 0.45 });
      if (back) out.push({ drum: "kick", at: 0, vel: 0.4 });
      break;
    // D524: PET SOUNDS' drums, synthesized where the recordings are not loaded (chip.ts petDrums plays pet-drums.ts on them).
    case "petSounds":
      if (b === 0 || (per === 4 && b === 2)) out.push({ drum: "kick", at: 0, vel: 0.55 });
      if (back) out.push({ drum: "snare", at: 0, vel: 0.45 });
      for (const s of subs) out.push({ drum: "shaker", at: s, vel: s ? 0.25 : 0.35 });
      break;
    // D521: BOSSA NOVA's drums, synthesized where the recordings are not loaded (chip.ts bossaDrums plays bossa-drums.ts on them).
    case "bossaNova": {
      if (b === 0 || (per === 4 && b === 2)) out.push({ drum: "kick", at: 0, vel: 0.5 });
      out.push({ drum: "brush", at: 0, vel: 0.4 });
      const pattern = bar % 2 === 0 ? [0, 3, 6] : [2, 5];
      for (const k of pattern) if (Math.floor(k / subs.length) === b) out.push({ drum: "rim", at: subs[k % subs.length], vel: 0.45 });
      break;
    }
    case "brushes":
      out.push({ drum: "brush", at: 0, vel: 0.7 });
      if (back) out.push({ drum: "hat", at: 0, vel: 0.4 });
      if (b === 0) out.push({ drum: "kick", at: 0, vel: 0.3 });
      break;
    // D181, the consoles' loops (CHIP).
    case "chipMarch":
      if (b === 0 || (per === 4 && b === 2)) out.push({ drum: "kick", at: 0, vel: 0.7 });
      if (back) out.push({ drum: "snare", at: 0, vel: 0.5 });
      for (const s of subs) out.push({ drum: "hat", at: s, vel: 0.26 });
      break;
    case "chipDrive":
      out.push({ drum: "kick", at: 0, vel: b === 0 ? 0.7 : 0.5 });
      if (back) out.push({ drum: "snare", at: 0, vel: 0.52 });
      out.push({ drum: "hat", at: subs[subs.length - 1], vel: 0.38 });
      break;
    case "chipHalf":
      if (b === 0) out.push({ drum: "kick", at: 0, vel: 0.7 });
      if (b === Math.floor(per / 2) && per > 1) out.push({ drum: "snare", at: 0, vel: 0.5 });
      for (const s of subs) out.push({ drum: "hat", at: s, vel: s ? 0.25 : 0.4 });
      break;
    case "chipArcade":
      if (b === 0) out.push({ drum: "kick", at: 0, vel: 0.7 });
      if (b === 1) out.push({ drum: "kick", at: subs[subs.length - 1], vel: 0.5 });
      if (back) out.push({ drum: "snare", at: 0, vel: 0.5 });
      for (const s of subs) out.push({ drum: "hat", at: s, vel: 0.24 });
      break;
    // D209: a bouncing platformer's loop (kick on the downbeat, hats off the beat, a bongo-like click
    // before the next beat) and a Mega Drive funk (a syncopated kick, the backbeat, every hat).
    case "chipBounce":
      if (b === 0 || (per === 4 && b === 2)) out.push({ drum: "kick", at: 0, vel: 0.65 });
      if (back) out.push({ drum: "snare", at: 0, vel: 0.4 });
      if (subs.length > 1) out.push({ drum: "hat", at: subs[1], vel: 0.3 });
      out.push({ drum: "rim", at: subs[subs.length - 1], vel: b === per - 1 ? 0.4 : 0.25 });
      break;
    case "chipFunk":
      if (b === 0) out.push({ drum: "kick", at: 0, vel: 0.7 });
      if (b === Math.max(1, per - 2)) out.push({ drum: "kick", at: subs[subs.length - 1], vel: 0.5 });
      if (back) out.push({ drum: "snare", at: 0, vel: 0.5 });
      for (const s of subs) out.push({ drum: "hat", at: s, vel: s ? 0.22 : 0.32 });
      break;
    // The analog drum machines' loops (MOOG).
    case "cr78":
      for (const s of subs) out.push({ drum: "hat", at: s, vel: s ? 0.3 : 0.45 });
      if (b === 0) out.push({ drum: "kick", at: 0, vel: 0.8 });
      if (b === per - 1) out.push({ drum: "kick", at: subs[subs.length - 1], vel: 0.55 });
      if (back) out.push({ drum: "rim", at: 0, vel: 0.5 });
      break;
    case "funk808":
      if (b === 0) out.push({ drum: "kick", at: 0, vel: 0.75 });
      if (b === 1) out.push({ drum: "kick", at: subs[subs.length - 1], vel: 0.55 });
      if (back) out.push({ drum: "snare", at: 0, vel: 0.45 }, { drum: "clap", at: 0, vel: 0.35 });
      for (const s of subs) out.push({ drum: "hat", at: s, vel: s ? 0.25 : 0.36 });
      break;
    case "analogRock":
      if (b === 0 || (per === 4 && b === 2)) out.push({ drum: "kick", at: 0, vel: 0.72 });
      if (back) out.push({ drum: "snare", at: 0, vel: 0.52 });
      for (const s of subs) out.push({ drum: "hat", at: s, vel: 0.3 });
      break;
    case "analogSoft":
      if (b === 0) out.push({ drum: "kick", at: 0, vel: 0.6 });
      for (const s of subs) out.push({ drum: "shaker", at: s, vel: s ? 0.25 : 0.4 });
      if (b === per - 1) out.push({ drum: "rim", at: subs[subs.length - 1], vel: 0.45 });
      break;
    // D200: the loops once given to single fugues, after the bossa's (D193): soft, above the voices;
    // no snare, no clap, nothing after the downbeat louder than it, so the written metre leads.
    case "tactus":
      // The stile antico's beat: a breath of kick on the bar, a soft shaker on each beat.
      if (b === 0) out.push({ drum: "kick", at: 0, vel: 0.32 });
      out.push({ drum: "shaker", at: 0, vel: b === 0 ? 0.26 : 0.17 });
      break;
    case "lament":
      // A slow heartbeat on the bar's first beat, and nothing else.
      if (b === 0) out.push({ drum: "kick", at: 0, vel: 0.36 }, { drum: "kick", at: 0.3, vel: 0.2 });
      break;
    case "toccata":
      // A light motor: the shaker in sixteenths (or the beat's thirds), a soft kick on the bar and its
      // middle, a rim lifting into the next bar.
      for (const s of compound ? subs : [0, 0.25, 0.5, 0.75]) out.push({ drum: "shaker", at: s, vel: s === 0 ? 0.34 : s === 0.5 ? 0.24 : 0.16 });
      if (b === 0) out.push({ drum: "kick", at: 0, vel: 0.48 });
      else if (per === 4 && b === 2) out.push({ drum: "kick", at: 0, vel: 0.34 });
      if (b === per - 1 && per > 1) out.push({ drum: "rim", at: subs[subs.length - 1], vel: 0.3 });
      break;
    case "gigue":
      // The long-short lilt: the shaker on the beat and its last third, the kick on the bar (softer on
      // the bar's middle beat), a rim on the last third of the bar.
      if (compound) {
        out.push({ drum: "shaker", at: 0, vel: b === 0 ? 0.38 : 0.28 }, { drum: "shaker", at: 2 / 3, vel: 0.22 });
        if (b === 0) out.push({ drum: "kick", at: 0, vel: 0.5 });
        else if (per === 4 && b === 2) out.push({ drum: "kick", at: 0, vel: 0.34 });
        if (b === per - 1) out.push({ drum: "rim", at: 2 / 3, vel: 0.3 });
      } else {
        out.push({ drum: "shaker", at: 0, vel: b === 0 ? 0.36 : 0.24 }, { drum: "shaker", at: 0.75, vel: 0.2 });
        if (b === 0) out.push({ drum: "kick", at: 0, vel: 0.48 });
      }
      break;
    case "passepied":
      // Quick triple time felt one in a bar: the kick on the bar, the shaker on each beat, the rim lifting the last.
      if (b === 0) out.push({ drum: "kick", at: 0, vel: 0.48 });
      out.push({ drum: "shaker", at: 0, vel: b === 0 ? 0.34 : 0.2 });
      if (b === per - 1 && per > 1) out.push({ drum: "rim", at: 0, vel: 0.26 });
      break;
    case "minuet":
      // Triple time: the kick on one, the shaker in the halves, a soft rim on the last beat.
      for (const s of subs) out.push({ drum: "shaker", at: s, vel: s ? 0.18 : b === 0 ? 0.32 : 0.24 });
      if (b === 0) out.push({ drum: "kick", at: 0, vel: 0.46 });
      if (b === per - 1 && per > 1) out.push({ drum: "rim", at: 0, vel: 0.28 });
      break;
    case "sarabande":
      // The weight on the second beat of three: a soft kick on one, a brush on two, a breath on three
      // (in 6/4 the same within each dotted half).
      if (compound) {
        if (b === 0) out.push({ drum: "kick", at: 0, vel: 0.42 });
        out.push({ drum: "shaker", at: 0, vel: 0.2 }, { drum: "brush", at: 1 / 3, vel: 0.34 }, { drum: "shaker", at: 2 / 3, vel: 0.14 });
      } else {
        if (b === 0) out.push({ drum: "kick", at: 0, vel: 0.42 }, { drum: "shaker", at: 0, vel: 0.22 });
        else if (b === 1) out.push({ drum: "brush", at: 0, vel: 0.34 });
        else out.push({ drum: "shaker", at: 0, vel: 0.14 });
      }
      break;
    case "gavotte":
      // Two in a bar, phrased from the half bar: the kick on one, a rim on the half bar's upbeat, the shaker in the halves.
      for (const s of subs) out.push({ drum: "shaker", at: s, vel: s ? 0.18 : 0.3 });
      if (b === 0) out.push({ drum: "kick", at: 0, vel: 0.46 });
      if (b === per - 1 && per > 1) out.push({ drum: "rim", at: 0, vel: 0.3 });
      break;
    case "overture":
      // The French overture: a timpani-like kick on one (and, softer, three), the shaker dotted (the beat and its last sixteenth).
      if (b === 0) out.push({ drum: "kick", at: 0, vel: 0.5 });
      else if (per === 4 && b === 2) out.push({ drum: "kick", at: 0, vel: 0.38 });
      out.push({ drum: "shaker", at: 0, vel: b === 0 ? 0.32 : 0.24 }, { drum: "shaker", at: 0.75, vel: 0.2 });
      break;
    case "triplet":
      // A beat in three in simple time: the shaker on the triplets, the kick on one, a rim on the bar's last triplet.
      for (const s of [0, 1 / 3, 2 / 3]) out.push({ drum: "shaker", at: s, vel: s === 0 ? 0.32 : s > 0.5 ? 0.22 : 0.16 });
      if (b === 0) out.push({ drum: "kick", at: 0, vel: 0.48 });
      if (b === per - 1 && per > 1) out.push({ drum: "rim", at: 2 / 3, vel: 0.28 });
      break;
  }
  return out;
}
