/** Echoes and rooms (REVERBS). Moved from chip.ts (code audit, Phase 2, D1135); move only. */
import type { FxKind } from "../sound.ts";

export const CHIP_TRIANGLE = 10 ** (-3 / 20);

/**
 * D297, SUPER 16-BIT's echo (the report §6.1, after the S-DSP's: EDL 5 = 80 ms, a positive EFB of 0.35,
 * the 8-tap FIR's usual lowpass stood in for by a 2.8 kHz lowpass and a 300 Hz high-pass in the loop).
 * Its return is 1: a voice's `send` is its echo's level (0.10-0.22: the first repeat 13-20 dB under it).
 * Not modelled: the right channel 8 ms later (a stereo nicety, R7), the 64 ms of fast fugues.
 * D302 (SUPER 16-BIT "lush", as the SNES's ensembles were: the owner rated it 4): longer and in stereo,
 * as the later soundtracks set it: 160 ms on the left, 240 ms on the right, each repeat fed to the
 * other side (0.4), through 3.2 kHz.
 */
export const SPC_ECHO = { delay: 0.16, right: 0.24, feedback: 0.4, lp: 3200, hp: 300 };
/** D302, MEGA FM's echo: short and dark (some of the console's soundtracks spent a channel on one). */
export const FM_ECHO = { delay: 0.12, right: 0.18, feedback: 0.22, lp: 3000, hp: 300 };
/** D302: the presets' echoes (Preset.fx "spc", "echo"): each side its own delay (s), the repeats crossing over. */
export const ECHOES: Record<"spc" | "echo", { delay: number; right: number; feedback: number; lp: number; hp: number }> = { spc: SPC_ECHO, echo: FM_ECHO };
/**
 * D297, the presets' own reverbs (Preset.fx): the sends pre-delayed (`predelay` s, onsets stay clean)
 * and high-passed (`hp` Hz: no bass in the tail), a generated impulse (`darkHall`: decaying to -60 dB
 * in `rt60` s, `seconds` long, shorter on a phone where the convolver costs most, darker as it decays
 * by `brightness`), the return lowpassed (`lp` Hz). `echo`: a tape echo beside it (a delay fed back
 * through a lowpass), at `level` of the send.
 */
export interface Reverb {
  predelay: number;
  hp: number;
  lp: number;
  seconds: number;
  phoneSeconds: number;
  rt60: number;
  /** D349: a phone's own (shorter) decay, where it differs. */
  phoneRt60?: number;
  /** D357: a phone's own send high-pass (Hz), where it differs (room.ts: a long room's low tail is mud on a small speaker). */
  phoneHp?: number;
  brightness: number;
  echo?: { delay: number; feedback: number; lp: number; level: number };
}
export const REVERBS: Record<Exclude<FxKind, "spc" | "echo">, Reverb> = {
  // NOCTURNE 32-BIT's hall (§6.2: the PlayStation's half-rate reverb: dark, 5.5 kHz at most).
  hall: { predelay: 0.025, hp: 350, lp: 5500, seconds: 1.9, phoneSeconds: 1.2, rt60: 1.9, brightness: 0.3 },
  // D302, PIPE ORGAN's large church: a later first reflection (45 ms), a long and darkening tail (RT60
  // 2.8 s; on a phone 1.8 s of impulse), the highs damped (4.8 kHz): the organ's lines carried, not drowned.
  // D304: smaller (RT60 2.2 s) and a little brighter (5.5 kHz): the inner lines were muddled in it.
  // D349: one church for the whole organ: RT60 2.6 s (Boren 2021: the Thomaskirche simulated as in 1723,
  // occupied, 2.3 s at 1 kHz; empty today about 4 s; its decay as long at 125 Hz as at 1 kHz), on a phone
  // 1.7 s (the small speaker smears a long tail); the send high-passed at 110 Hz (was 250: the pedal's
  // fundamentals were left dry, as if in another room), the first reflection at 30 ms.
  cathedral: { predelay: 0.03, hp: 110, lp: 5500, seconds: 2.8, phoneSeconds: 1.7, rt60: 2.6, phoneRt60: 1.7, brightness: 0.3 },
  // D302, VOCAL SYNTH's plate: bright and short (RT60 1.5 s), the singers' consonants kept clear (D304: its highs
  // 6.5 kHz, was 8.5: no glitter in the tail).
  plate: { predelay: 0.03, hp: 300, lp: 6500, seconds: 1.5, phoneSeconds: 1.1, rt60: 1.5, brightness: 0.45 },
  // TOMITA's space: a long reverb and a tape echo (a third of a second, darkening) beside it.
  space: { predelay: 0.03, hp: 250, lp: 6500, seconds: 2.8, phoneSeconds: 1.6, rt60: 2.8, brightness: 0.45, echo: { delay: 0.33, feedback: 0.32, lp: 3000, level: 0.5 } },
  // D305, BLEEPS AND BLOOPS' small spring (an organ amplifier's tank): short (RT60 1.3 s), thin (the
  // lows out from 400 Hz) and dark (4.2 kHz), with the spring's flutter: a 37 ms echo fed back (0.35).
  spring: { predelay: 0.012, hp: 400, lp: 4200, seconds: 1.3, phoneSeconds: 1.0, rt60: 1.3, brightness: 0.4, echo: { delay: 0.037, feedback: 0.35, lp: 3500, level: 0.3 } },
  // D339, the sampled piano's and harpsichord's music room (they shared the bands' room: a second of white
  // noise, no pre-delay, as bright at its end as at its start): a salon or small hall, the first reflection
  // 18 ms on, RT60 1.4 s (on a phone 1.0 s of impulse), darkening as it decays, nothing under 180 Hz in it
  // (the bass's lines kept clear) and nothing over 6.5 kHz: the strings' release heard into a space, not
  // into a dry box, with the pedal kept off (the owner's "no sustain pedal", after Schiff).
  salon: { predelay: 0.018, hp: 180, lp: 6500, seconds: 1.4, phoneSeconds: 1.0, rt60: 1.4, brightness: 0.4 },
  // D430, BAROQUE BAND's music room: a chamber band's (a Kapelle in a hall of a court or a coffee house, a little larger
  // than the salon's two or three players), the first reflection 22 ms on, RT60 1.25 s (on a phone 0.85 s, its impulse
  // 0.9 s: a phone's speaker smears a tail), darkening as it decays, high-passed at 150 Hz (the cello's and the
  // harpsichord's lines heard in the room too, not dry under it), nothing over 6 kHz. Sent BAND_SEND (sound.ts).
  band: { predelay: 0.022, hp: 150, lp: 6000, seconds: 1.3, phoneSeconds: 0.9, rt60: 1.25, phoneRt60: 0.85, brightness: 0.38 },
  // D504, ZELENKA TRIO's room: intimate, a music room of a Dresden court with three or four players close to the
  // listener: the first reflection 14 ms on, RT60 1.05 s (on a phone 0.75 s on a 0.8 s impulse), darkening as it
  // decays, high-passed at 140 Hz (the bassoon's and the continuo's lines in the room too), nothing over 6.5 kHz
  // (the reeds' edge not glittering in the tail). Sent TRIO_SEND (sound.ts).
  chamber: { predelay: 0.014, hp: 140, lp: 6500, seconds: 1.1, phoneSeconds: 0.8, rt60: 1.05, phoneRt60: 0.75, brightness: 0.4 },
  // D503, JAZZ QUARTET's club: a small room with people in it, short and warm (RT60 0.8 s, on a phone 0.6 s), the first
  // reflection close (12 ms), darker than the salon (5 kHz at most, darkening as it decays), the bass's line in it from
  // 140 Hz. Sent JAZZ_SEND (sound.ts), the brushes a little less (JAZZ_DRUMS.send).
  club: { predelay: 0.012, hp: 140, lp: 5000, seconds: 0.9, phoneSeconds: 0.7, rt60: 0.8, phoneRt60: 0.6, brightness: 0.32 },
  // D523, ABBEY ROAD's: EMI Studio Two and its echo chamber (the room the band played in, fed to the chamber below it):
  // a first reflection 20 ms on, RT60 1.1 s (on a phone 0.8 s), a little brighter than the club (the chamber's tiled
  // walls: 6 kHz), nothing under 200 Hz (the bass and the kick kept dry, as the engineers kept them out of the chamber).
  studio: { predelay: 0.02, hp: 200, lp: 6000, seconds: 1.2, phoneSeconds: 0.9, rt60: 1.1, phoneRt60: 0.8, brightness: 0.4 },
  // D525, KRAUTROCK's: a dry working room (Can's Inner Space, a converted cinema hung with mattresses; Conny Plank's
  // studio): short (RT60 0.6 s, a phone 0.45), close (10 ms), dark (5 kHz), from 180 Hz: the motorik pulse kept tight;
  // the guitar's space its tape echo (BAND_ECHO), not the room.
  inner: { predelay: 0.01, hp: 180, lp: 5000, seconds: 0.7, phoneSeconds: 0.55, rt60: 0.6, phoneRt60: 0.45, brightness: 0.34 },
  // D521, BOSSA NOVA's studio: a small, warm room of the Rio and New York sessions (the players close, a short plate-like
  // tail): the first reflection 15 ms on, RT60 0.95 s (on a phone 0.65 s), darkening, the bass's line in it from 150 Hz,
  // nothing over 5.5 kHz (the flute's breath and the guitar's nails not glittering). Sent BOSSA_SEND (sound.ts).
  // D524, PET SOUNDS' room: the echo chamber of a 1966 Hollywood session (Gold Star's, Western's): a live, bright-ish tail
  // (RT60 1.5 s, on a phone 0.95 s), the first reflection 20 ms on, nothing under 160 Hz in it (the bass's line dry, as the
  // records kept it) and nothing over 6 kHz. Sent PET_SEND (sound.ts); the snare and the timpani a good share of it.
  goldStar: { predelay: 0.02, hp: 160, lp: 6000, seconds: 1.6, phoneSeconds: 1.0, rt60: 1.5, phoneRt60: 0.95, brightness: 0.4 },
  bossa: { predelay: 0.015, hp: 150, lp: 5500, seconds: 1.0, phoneSeconds: 0.75, rt60: 0.95, phoneRt60: 0.65, brightness: 0.36 },
};
