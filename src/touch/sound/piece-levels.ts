/** Per-piece levels on each sound (the Art of Fugue, Inventions, Goldberg, Musical Offering...). Moved from sound.ts (code audit, Phase 2, D1119); move only. */
import { PRESETS } from "./presets.ts";

/**
 * D715: THE ART OF FUGUE'S LEVELS ON A PHONE (D593's Preset.levels: the whole mix, a constant of the piece and its sound).
 * Each piece on its own sound (D708) measured whole on the phone model (tools/touch/bass-phone/render.cjs `solo: "mix"`,
 * the player on the top voice, DRUMS off: mono, two 2nd-order 600 Hz high-passes, ebur128), against the 48 defaults'
 * median there (bass-phone-data.ts, the band runs' mix: -27.95 LUFS); those more than 1 LU under raised to about it.
 */
export const AOF_LEVELS: Readonly<Record<string, Readonly<Record<string, { phoneGain: number }>>>> = {
  jazzQuartet: { "bwv1080-02": { phoneGain: 1.22 } }, // -29.7 LUFS -> about -28
  sid64: { "bwv1080-08": { phoneGain: 1.3 } }, // -30.2
  chip: { "bwv1080-13r": { phoneGain: 1.33 }, "bwv1080-13i": { phoneGain: 1.3 } }, // -30.4, -29.6; D718: 13i -0.6 LU after the lift
  gameboy: { "bwv1080-c15": { phoneGain: 1.31 } }, // -30.3
  // D718: after the lift (D703's rule: back within 0.5 LU of D715's match): C5 -0.7 LU, C7 +1.0 LU
  bossaNova: { "bwv1080-05": { phoneGain: 1.08 }, "bwv1080-07": { phoneGain: 0.89 } },
};
for (const [sid, lv] of Object.entries(AOF_LEVELS)) {
  const p = PRESETS.find((x) => x.id === sid)!;
  p.levels = { ...(p.levels ?? {}), ...lv };
}
/**
 * D738: the Inventions' and Sinfonias' loudness matched on a phone (D715's way): each whole on its own sound with the player
 * lift (bass-phone/render.cjs `mix`, the player on the top voice, DRUMS off; the phone model), against the 48 defaults'
 * median there (-27.95 LUFS); those more than 1 LU off brought to about it. A phone's only (the computer's path as it was).
 */
export const INV_LEVELS: Readonly<Record<string, Readonly<Record<string, { phoneGain: number }>>>> = {
  chorinho: { bwv774: { phoneGain: 1.14 } }, // -29.1 LUFS
  sid64: { bwv775: { phoneGain: 1.47 }, bwv796: { phoneGain: 1.21 } }, // -31.3, -29.6 LUFS
  analog: { bwv779: { phoneGain: 1.4 }, bwv785: { phoneGain: 1.58 } }, // -30.9, -32.3 LUFS (785 held at D593's 4 dB: -28.6 after)
  gameboy: { bwv781: { phoneGain: 1.45 } }, // -31.2 LUFS
  jazzQuartet: { bwv783: { phoneGain: 1.28 } }, // -30.1 LUFS
  tomita: { bwv788: { phoneGain: 1.24 } }, // -29.8 LUFS
  chip: { bwv797: { phoneGain: 1.22 } }, // -29.7 LUFS
  super16: { bwv798: { phoneGain: 1.15 } }, // -29.2 LUFS
  salsa: { bwv800: { phoneGain: 1.18 } }, // -29.4 LUFS
  krautrock: { bwv801: { phoneGain: 1.3 } }, // -30.2 LUFS
};
/** D747: the Four Duets the same way (whole, with the lift, the phone model): the two more than 1 LU under raised to about -28. */
export const DUET_LEVELS: Readonly<Record<string, Readonly<Record<string, { phoneGain: number }>>>> = {
  gameboy: { bwv803: { phoneGain: 1.36 } }, // -30.6 LUFS
  jazzQuartet: { bwv804: { phoneGain: 1.33 } }, // -30.4 LUFS
};
/** D777: the Chromatic Fugue the same way: -29.2 LUFS whole with the lift, raised to about -28. */
export const F903_LEVELS: Readonly<Record<string, Readonly<Record<string, { phoneGain: number }>>>> = {
  fluteHarp: { "bwv903-2": { phoneGain: 1.15 } },
};
/**
 * D787: BWV 906's and 998's movements the same way (whole, with the lift, the phone model, against the 48's median, -27.95):
 * those more than 1 LU off raised to about it: the Fantasia (-29.1), the Fugue in C minor (-29.0), the Prelude (-30.1), the
 * Fugue in E-flat (-31.7); the Allegro (-32.8) held at D593's 4 dB (about -28.8 after).
 */
export const F906_LEVELS: Readonly<Record<string, Readonly<Record<string, { phoneGain: number }>>>> = {
  jazzQuartet: { "bwv906-1": { phoneGain: 1.14 } },
  abbeyRoad: { "bwv906-2": { phoneGain: 1.13 } },
  chorinho: { "bwv998-1": { phoneGain: 1.28 } },
  salsa: { "bwv998-2": { phoneGain: 1.54 } },
  gameboy: { "bwv998-3": { phoneGain: 1.58 } },
};
/**
 * D896: the thirteen given a new sound (D893) the same way (whole, with the lift, the phone model, against the 48's median,
 * -27.95): those more than 1 LU off brought to about -28: I/15 (-29.8), Canon 16 (-30.3), Invention 15 (-29.0) raised;
 * Contrapunctus 12 rectus (-26.3, on the reworked BERLIN SCHOOL, D805), Invention 13 (-26.9) and Sinfonia 5 (-26.6) lowered. A phone's only.
 */
export const RETIRE_LEVELS: Readonly<Record<string, Readonly<Record<string, { phoneGain: number }>>>> = {
  berlinSchool: { "bwv1080-12r": { phoneGain: 0.85 }, wtc1f15: { phoneGain: 0.86 } }, // D715's limit: 1.5 dB down at most; D913: I/15 on it -26.6 LUFS
  salsa: { "bwv1080-c16": { phoneGain: 1.32 } }, // D923: 1.3 before (-28.0 LUFS on the phone model); D924: 1.43 measured -27.3 with D593's refreshed balance, 1.32
  oboeTrio: { bwv786: { phoneGain: 1.12 } },
  harpsichordSampled: { bwv784: { phoneGain: 0.88 } },
  baroqueBand: { bwv791: { phoneGain: 0.85 } },
};
/**
 * D905: the Goldberg Variations' loudness on a phone (D896's way: whole, with the lift, the phone model, against the 48's median,
 * -27.95): those more than 1 LU off brought to about -28 (raised up to 4 dB, lowered 1.5 dB at most: D715's limit). A phone's only.
 */
export const GOLD_LEVELS: Readonly<Record<string, Readonly<Record<string, { phoneGain: number }>>>> = {
  abbeyRoad: { "bwv988-06": { phoneGain: 1.26 } }, // 06 -30.0 LUFS
  berlinSchool: { "bwv988-23": { phoneGain: 0.85 } }, // 23 -26.5 LUFS
  bossaNova: { "bwv988-19": { phoneGain: 0.85 } }, // 19 -26.0 LUFS
  chorinho: { "bwv988-12": { phoneGain: 1.41 } }, // 12 -31.0 LUFS
  gameboy: { "bwv988-05": { phoneGain: 1.12 }, "bwv988-17": { phoneGain: 1.17 }, "bwv988-20": { phoneGain: 1.2 } }, // 05 -29.0, 17 -29.4, 20 -29.6 LUFS
  harpsichordSampled: { "bwv988-08": { phoneGain: 0.85 }, "bwv988-15": { phoneGain: 0.85 } }, // 08 -26.2, 15 -25.9 LUFS
  jazzQuartet: { "bwv988-07": { phoneGain: 1.12 } }, // 07 -29.0 LUFS
  krautrock: { "bwv988-02": { phoneGain: 1.14 }, "bwv988-03": { phoneGain: 1.17 } }, // 02 -29.1, 03 -29.4 LUFS
  salsa: { "bwv988-26": { phoneGain: 1.43 }, "bwv988-28": { phoneGain: 1.51 } }, // 26 -31.1, 28 -31.6 LUFS
  super16: { "bwv988-00": { phoneGain: 1.3 }, "bwv988-13": { phoneGain: 1.29 } }, // 00 -30.3, 13 -30.2 LUFS
  tomita: { "bwv988-21": { phoneGain: 1.3 }, "bwv988-24": { phoneGain: 1.26 } }, // 21 -30.3, 24 -30.0 LUFS
  vocalSynth: { "bwv988-25": { phoneGain: 0.85 } }, // 25 -26.2 LUFS
};
for (const [sid, lv] of Object.entries(GOLD_LEVELS)) {
  const p = PRESETS.find((x) => x.id === sid)!;
  p.levels = { ...(p.levels ?? {}), ...lv };
}
for (const [sid, lv] of Object.entries(RETIRE_LEVELS)) {
  const p = PRESETS.find((x) => x.id === sid)!;
  p.levels = { ...(p.levels ?? {}), ...lv };
}
for (const [sid, lv] of Object.entries(F906_LEVELS)) {
  const p = PRESETS.find((x) => x.id === sid)!;
  p.levels = { ...(p.levels ?? {}), ...lv };
}
/**
 * D1045: the Musical Offering's canons, Fuga canonica and trio sonata the same way (D645's mix with the lift, the phone model,
 * against the 48's median, -27.95): those more than 1 LU off brought nearer, a phone's only: the Canon super Thema Regium (-29.5)
 * and the Fuga canonica (-29.0) raised, the Canon a 2 (-30.5: its two voices low, D4 and C3) raised; per motum contrarium and
 * per augmentationem (-26.8) lowered; the Canon a 4 (-24.4) and the trio sonata's four (-26.0, -25.8, -26.3, -26.3) lowered by
 * D715's 1.5 dB at most. The others within 1 LU.
 */
export const MO_LEVELS: Readonly<Record<string, Readonly<Record<string, { phoneGain: number }>>>> = {
  bachBrass: { "bwv1079-2": { phoneGain: 1.2 }, "bwv1079-6": { phoneGain: 1.34 } },
  salsa: { "bwv1079-3c": { phoneGain: 0.88 } },
  berlinSchool: { "bwv1079-3d": { phoneGain: 0.88 } },
  vocalSynth: { "bwv1079-7": { phoneGain: 0.85 } },
  super16: { "bwv1079-8a": { phoneGain: 0.85 }, "bwv1079-8b": { phoneGain: 0.85 }, "bwv1079-8c": { phoneGain: 0.85 }, "bwv1079-8d": { phoneGain: 0.85 } },
  // D1265: VAUDEVILLE retired: the Fuga canonica on ZELENKA TRIO measured -25.8 (with its lift), lowered by D715's 1.5 dB at
  // most (about -27.2 after); the canon in unisono on FLUTE & HARP -28.1, within 1 LU: no level.
  oboeTrio: { "bwv1079-4": { phoneGain: 0.85 } },
};
for (const [sid, lv] of Object.entries(MO_LEVELS)) {
  const p = PRESETS.find((x) => x.id === sid)!;
  p.levels = { ...(p.levels ?? {}), ...lv };
}
for (const [sid, lv] of Object.entries(F903_LEVELS)) {
  const p = PRESETS.find((x) => x.id === sid)!;
  p.levels = { ...(p.levels ?? {}), ...lv };
}
for (const [sid, lv] of Object.entries(DUET_LEVELS)) {
  const p = PRESETS.find((x) => x.id === sid)!;
  p.levels = { ...(p.levels ?? {}), ...lv };
}
for (const [sid, lv] of Object.entries(INV_LEVELS)) {
  const p = PRESETS.find((x) => x.id === sid)!;
  p.levels = { ...(p.levels ?? {}), ...lv };
}
