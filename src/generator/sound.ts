/**
 * The generator page's sound: the WTC screen's controls (instrument, temperament, tempo, volume), with
 * the instruments kept light (the owner, 29 November 2026): modelled ones, which need no recordings, and
 * the smaller recorded sets (organ, harmonium, the FluidR3 choir, oboe and bassoon), about 3 MB in all,
 * each loaded only when chosen. And each voice on or off, as on the chorale screens.
 */
import { restoreSound, type SoundState } from "../audio/sound.ts";
import { SYNTH_PRESETS, type SynthSettings } from "../audio/synth-settings.ts";
import { CHORALE_CHANNELS, choraleGates } from "../audio/chorale-performance.ts";
import { WELL, type TemperamentId } from "../audio/temperament.ts";
import { audio } from "../ui/shared.ts";

const preset = (id: string): SynthSettings => ({ ...SYNTH_PRESETS.find((x) => x.id === id)!.settings });
const recorded = (sampleSet: SynthSettings["sampleSet"], o: Partial<SynthSettings> = {}): SynthSettings => ({ ...preset("violinSampled"), sampleSet, ...o });
/** The formant voice (no recording), for the bass of the choir: the recorded choir does not reach it. */
const sung = (vowel: number, tone: number): SynthSettings => ({ ...preset("choir"), formantVowel: vowel, formantBreath: 0.18, vibrato: 9, tone, detune: 9, attack: 0.2, reverbMode: "hall", reverbMix: 0.3 });
const aahs = (o: Partial<SynthSettings> = {}): SynthSettings => ({ ...sung(0.3, 4600), model: "sampled", sampleSet: "choirAahs", attack: 0.09, decay: 0.05, sustain: 1, release: 0.35, tone: 12000, detune: 0, ...o });

export interface Instrument {
  id: string;
  name: string;
  /** What it is, and what it costs to load. */
  note: string;
  /** Soprano, alto, tenor, bass. */
  voices: [SynthSettings, SynthSettings, SynthSettings, SynthSettings];
}

const all = (s: SynthSettings): Instrument["voices"] => [s, { ...s }, { ...s }, { ...s }];

export const INSTRUMENTS: Instrument[] = [
  { id: "harpsichord", name: "Harpsichord", note: "Modelled", voices: all(preset("harpsichord")) },
  { id: "fluteOrgan", name: "Flute organ", note: "Recorded organ, 1.3 MB", voices: all(preset("fluteOrgan")) },
  { id: "pipeOrgan", name: "Pipe organ", note: "Recorded organ, 1.3 MB", voices: [preset("pipeOrgan"), preset("pipeOrgan"), preset("pipeOrgan"), { ...preset("pipeOrgan"), tone: 6000 }] },
  { id: "harmonium", name: "Harmonium", note: "Recorded, 0.6 MB", voices: all(preset("harmoniumSampled")) },
  { id: "choir", name: "Choir", note: "Recorded choir, 0.4 MB; modelled bass", voices: [aahs(), aahs(), aahs(), sung(3.4, 3000)] },
  { id: "reeds", name: "Oboes and bassoons", note: "Recorded, 0.8 MB", voices: [recorded("oboe"), recorded("oboe"), preset("bassoonSampled"), preset("bassoonSampled")] },
  { id: "fortepiano", name: "Fortepiano", note: "Modelled", voices: all(preset("fortepiano")) },
];

export const TEMPERAMENTS: { id: TemperamentId; name: string }[] = WELL.map((id) => ({
  id,
  name: { werckmeister3: "Werckmeister III", kirnberger3: "Kirnberger III", vallotti: "Vallotti", equal: "Equal temperament" }[id as string] ?? String(id),
}));

export interface SoundChoice {
  instrument: string;
  temperament: TemperamentId;
  /** Crotchets a minute. */
  tempo: number;
  /** 0..100. */
  volume: number;
  /** Soprano, alto, tenor, bass heard. */
  heard: boolean[];
}

export const DEFAULT_CHOICE: SoundChoice = { instrument: "fluteOrgan", temperament: "werckmeister3", tempo: 72, volume: 75, heard: [true, true, true, true] };

/** The engine set to a choice (it may change while the chorale plays). */
export function applySound(c: SoundChoice) {
  const ins = INSTRUMENTS.find((i) => i.id === c.instrument) ?? INSTRUMENTS[0];
  const s: SoundState = restoreSound(null);
  // the channels the chorale does not use: a modelled sound, so that no recording the page lacks is fetched
  s.synth.cantus = preset("harpsichord");
  for (const id of Object.keys(s.versionSynth) as (keyof SoundState["versionSynth"])[]) s.versionSynth[id] = preset("harpsichord");
  CHORALE_CHANNELS.forEach((ch, v) => (s.synth[ch] = { ...ins.voices[v] }));
  // the melody forward: the lower voices about 3 dB under it (the chorale screens' balance)
  for (const ch of ["second", "third", "fux"] as const) s.mix[ch].volume = 0.71;
  s.mix.counterpoint.pan = -0.1;
  s.mix.fux.pan = 0.1;
  audio.setSoundState(s);
  audio.loop = false;
  audio.drums = false;
  audio.setGates(choraleGates(c.heard, null));
  audio.temperament = c.temperament;
  // the engine's tempo counts minims (the WTC screen's ♩ = 2 × tempo)
  audio.tempo = c.tempo / 2;
  audio.setVolume(c.volume / 100);
}
