/** Wave shapes (D209) and their harmonics. Moved from sound.ts (code audit, Phase 2, D1119); move only. */
export type Wave = "saw" | "square" | "triangle" | "sine" | "pulse12" | "pulse25" | "pulse50" | "organ" | "reed" | "bell" | ShapedWave;

const TAU = 2 * Math.PI;
/**
 * D209: the consoles' own wave shapes, drawn sample by sample over one cycle (x, the phase, 0 to 1;
 * the value -1 to 1) and played from their harmonics (one PeriodicWave each, built once: no cost per note).
 */
export const SHAPES = {
  /** The NES triangle: 32 steps of 4 bits (15 down to 0 and back up), the stair audible as a faint buzz. */
  tri4: (x: number) => {
    const k = Math.floor(x * 32) % 32;
    return (k < 16 ? 15 - k : k - 16) / 7.5 - 1;
  },
  /** A Game Boy wave-channel sample (32 steps of 4 bits), DMG style: a quick rise and a long ramp down, reedy. */
  gbRamp: (x: number) => {
    const k = Math.floor(x * 32) % 32;
    return Math.round(k < 6 ? (k / 5) * 15 : 15 - ((k - 6) / 25) * 15) / 7.5 - 1;
  },
  /** A Game Boy Color-era wave sample: a rounded, sine-like hump in 4 bits, the octave a little in it. */
  gbRound: (x: number) => {
    const k = Math.floor(x * 32) % 32;
    const v = Math.sin((TAU * (k + 0.5)) / 32) + 0.25 * Math.sin((2 * TAU * (k + 0.5)) / 32);
    return Math.round(7.5 + 6.2 * v) / 7.5 - 1;
  },
  /**
   * D294, GAME BOY: the wave channel's bass sample: a falling 4-bit sawtooth (32 steps, 15 down to 0,
   * each level twice). Every harmonic in it (1/n), so a bass a phone's speaker can follow (D291), and
   * the stair's faint buzz of the real channel.
   */
  gbSaw: (x: number) => {
    const k = Math.floor(x * 32) % 32;
    return Math.round(15 - (k * 15) / 31) / 7.5 - 1;
  },
  /**
   * D294: the wave channel's second sample, for a further voice: a 4-bit square with stepped shoulders
   * (two steps up, fourteen held, two down, fourteen held): hollow (odd harmonics), its top softer than a
   * pulse's, so it stands apart from the pulses and from the sawtooth bass.
   */
  gbHollow: (x: number) => {
    const k = Math.floor(x * 32) % 32;
    const v = k < 2 ? 5 + k * 5 : k < 16 ? 15 : k < 18 ? 15 - (k - 15) * 5 : 0;
    return Math.round(v) / 7.5 - 1;
  },
  /** The VRC6 sawtooth (Akumajou Densetsu): an accumulator reset every seventh step, a 7-step stair. */
  saw7: (x: number) => Math.floor((x % 1) * 7) / 3 - 1,
  /** YM2612 FM, one carrier under a modulator fed by another (feedback-like): the gritty Mega Drive bass. */
  fmBass: (x: number) => Math.sin(TAU * x + 2.2 * Math.sin(TAU * x + 0.9 * Math.sin(TAU * x))),
  /** FM brass: a 1:1 modulator, index 1.6 (a rounded sawtooth with a bite). */
  fmBrass: (x: number) => Math.sin(TAU * x + 1.6 * Math.sin(TAU * x)),
  /** An FM bell / electric piano: a 1:7 modulator (partials 1, 6, 8, 13, 15): glassy. */
  fmBell: (x: number) => Math.sin(TAU * x + 1.3 * Math.sin(7 * TAU * x)),
  /**
   * D292: an FM piano's string: a 1:1 modulator (index 1.3) with a little of the octave (0.35), so the
   * low harmonics a struck string has (1 to about 6), falling smoothly; the patch's filter closes on it
   * as a piano's tone darkens while it dies away.
   */
  fmPiano: (x: number) => Math.sin(TAU * x + 1.3 * Math.sin(TAU * x) + 0.35 * Math.sin(2 * TAU * x)),
  /** D292: the FM piano's bass string: a deeper 1:1 index (2.1), so its overtones reach a phone's speaker (D291). */
  fmPianoBass: (x: number) => Math.sin(TAU * x + 2.1 * Math.sin(TAU * x) + 0.4 * Math.sin(2 * TAU * x)),
  // D297, CHAMBER ORGAN: a positive organ's stops, each drawn from its partials (amplitudes, harmonic 1 up).
  /** Principal 8' with the Octave 4' drawn: every harmonic, the even ones (the 4') strong: bright, singing. */
  stopPrincipal: (x: number) => partials(x, [1, 0.95, 0.35, 0.5, 0.18, 0.22, 0.08, 0.12, 0.04, 0.05]),
  /** Gedackt 8' (a stopped flute): the fundamental and the odd harmonics a little, hollow; the twelfth (3) for a phone. */
  stopGedackt: (x: number) => partials(x, [1, 0.04, 0.42, 0.03, 0.16, 0.02, 0.07]),
  /** Krummhorn 8' (a reed with a cylindrical resonator): the odd harmonics strong far up, nasal and buzzy. */
  stopKrummhorn: (x: number) => partials(x, [0.7, 0.12, 1, 0.12, 0.85, 0.1, 0.7, 0.1, 0.55, 0.08, 0.42, 0.06, 0.3, 0.05, 0.22]),
  /** Spitzflöte 8' (a conical flute): soft, every harmonic falling; between the Gedackt and the Principal (enough upper ones for a phone). */
  stopSpitz: (x: number) => partials(x, [1, 0.6, 0.45, 0.3, 0.2, 0.12, 0.08]),
  /** The pedal's Posaune 8' (a trombone reed): every harmonic, slowly falling, so it carries on a phone (D291). */
  stopPosaune: (x: number) => partials(x, [0.8, 1, 0.85, 0.75, 0.62, 0.55, 0.45, 0.4, 0.32, 0.28, 0.22, 0.18, 0.14, 0.12, 0.1, 0.08]),
  /** D302, PIPE ORGAN: Trompete 8' (a conical reed, its brass): every harmonic, the 2nd to 5th strongest, bright far up. */
  stopTrompete: (x: number) => partials(x, [0.55, 0.85, 1, 0.95, 0.85, 0.74, 0.62, 0.52, 0.44, 0.36, 0.3, 0.25, 0.2, 0.17, 0.14, 0.12, 0.1, 0.08, 0.07, 0.06, 0.05, 0.045, 0.04, 0.035, 0.03, 0.026, 0.022, 0.019, 0.016, 0.014]),
  /**
   * D302, VOCAL SYNTH: the source under the formants: a pulse train nearly flat in its harmonics (n^-0.4),
   * as formant synthesis wants, so that each formant sounds at its tabled level (VOWELS) whatever the pitch.
   */
  glottal: (x: number) => partials(x, Array.from({ length: 64 }, (_, k) => 1 / (k + 1) ** 0.4)),
  /**
   * D304: a softer glottis (a more open phase: a mezzo's, a second soprano's): the harmonics falling
   * about 5 dB an octave (n^-0.8), so the high ones no longer buzz through the formants' skirts.
   */
  glottalWarm: (x: number) => partials(x, Array.from({ length: 64 }, (_, k) => 1 / (k + 1) ** 0.8)),
  /**
   * D304: a man's voice sung gently: about 7 dB an octave (n^-1.2). The flat source made the tenor and
   * the bass a buzzing, trumpet-like pulse train (each glottal pulse a click above 5 kHz: 1,700 in the
   * bass's 20 s alone, measured); steeper (12 dB an octave was tried) left them 15 dB softer through a
   * phone's speaker than on a full-range one (D291).
   */
  glottalLow: (x: number) => partials(x, Array.from({ length: 64 }, (_, k) => 1 / (k + 1) ** 1.2)),
  /**
   * D304, MODULAR: a West-coast wavefolder (a Buchla 259's timbre): a triangle folded back on itself
   * (sin of 3 times it, a little offset): the fundamental strongest, the 2nd and 3rd 3-6 dB under, then
   * the odd harmonics falling slowly (-18 dB at the 5th, -29 at the 9th): a woody buzz.
   */
  folded: (x: number) => Math.sin(3 * (1 - 4 * Math.abs(((x + 0.25) % 1) - 0.5)) + 0.6),
  /**
   * D304, MODULAR: a hard-synced sawtooth (an East-coast lead's): a slave sawtooth reset by the master
   * every period, running 1.5 times as fast, over the master's own sawtooth: the fundamental strongest,
   * a formant-like lift about the 3rd and 6th harmonics (the sync's tearing edge).
   */
  hardSync: (x: number) => (0.7 * (2 * ((1.5 * x) % 1) - 1) + 0.6 * (2 * x - 1)) / 1.3,
  /** D302: a 4' flute (Rohrflöte): the fundamental, a little of the 2nd and 3rd (the chimney's). */
  stopFlute4: (x: number) => partials(x, [1, 0.1, 0.2, 0.04]),
  /**
   * D543, KRAUTROCK v2: a transistor combo organ's tone (the Farfisa Compact's divider boards, Irmin Schmidt's in Can): a
   * square (the dividers' flip-flops: the odd harmonics) with a 25% pulse (its "oboe"/"trumpet" tabs: the even ones too,
   * all but every fourth), reedy and buzzing; the patch adds the 4' an octave up, the lane the formant.
   */
  comboOrgan: (x: number) => 0.6 * ((x % 1) < 0.5 ? 1 : -1) + 0.4 * ((x % 1) < 0.25 ? 1 : -1),
  /**
   * D544, ABBEY ROAD v2: a tonewheel organ's drawbars (a Hammond's, Billy Preston's on the 1969 sessions), as one wave over
   * the 16' (played an octave under the note): 16' at 6, 8' at 8, 5 1/3' at 7, 4' at 6, 2 2/3' at 3, 2' at 4 (each drawbar
   * step about 3 dB): "68 7603 400", the gospel-rock registration, the 8' the pitch heard. Each tonewheel a pure sine.
   */
  tonewheel: (x: number) => partials(x, [0.5, 1, 0.7, 0.5, 0, 0.18, 0, 0.25]),
  /**
   * D545, PET SOUNDS v2: an accordion's free reed (the brass tongue through its slot: every harmonic, falling slowly, the
   * even ones nearly as strong as the odd: brighter and more open than a clarinet's), for the musette's three reeds.
   */
  freeReed: (x: number) => partials(x, [1, 0.75, 0.62, 0.5, 0.42, 0.33, 0.28, 0.22, 0.18, 0.15, 0.12, 0.1, 0.08, 0.06]),
} satisfies Record<string, (x: number) => number>;
export type ShapedWave = keyof typeof SHAPES;
/** D297: a periodic wave from its partials' amplitudes (sines in phase), over their sum (within -1..1; the PeriodicWave normalises it anyway). */
function partials(x: number, amps: number[]): number {
  let y = 0;
  for (let k = 0; k < amps.length; k++) y += amps[k] * Math.sin(TAU * (k + 1) * x);
  return y / amps.reduce((a, b) => a + b, 0);
}
export const isShaped = (w: Wave): w is ShapedWave => w in SHAPES;

/** A shape's Fourier coefficients (cosine, sine) up to harmonic n - 1, for createPeriodicWave. */
export function harmonicsOf(shape: (x: number) => number, n = 64): { real: Float32Array; imag: Float32Array } {
  const M = 1024;
  const real = new Float32Array(n);
  const imag = new Float32Array(n);
  for (let j = 0; j < M; j++) {
    const x = (j + 0.5) / M;
    const y = shape(x);
    for (let k = 1; k < n; k++) {
      real[k] += (2 / M) * y * Math.cos(TAU * k * x);
      imag[k] += (2 / M) * y * Math.sin(TAU * k * x);
    }
  }
  return { real, imag };
}
