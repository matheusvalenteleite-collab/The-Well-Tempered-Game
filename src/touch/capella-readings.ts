/**
 * D1309 (trial, CAPELLA only): the Mass's "print and words" readings (articulation C, D1189: the Bach-Gesellschaft's slurs, dots and
 * levels where kuwitt's and CCARH's transcriptions agree, and every melisma joined), one per movement (data/touch/capella-readings.json,
 * tools/touch/listening-session/capella-readings.cjs). Loaded only when a CAPELLA sound is chosen (sound.ts setPreset: a chunk of its own,
 * nothing for any other sound) and played only on CAPELLA's sounds (readings.ts wholeReadingOf); every other sound plays the Mass as before.
 */
import type { Reading } from "./readings.ts";

/** The sounds that play by these readings (presets.ts PROTOTYPES: CAPELLA, CAPELLA CHOIR, CAPELLA 440). */
export const CAPELLA_READING_SOUNDS: ReadonlySet<string> = new Set(["capella", "capellaChoir", "capella440", "capellaRec"]);
/** The readings by piece, once loaded. */
export const CAPELLA_READINGS = new Map<string, Reading>();
let loading: Promise<void> | null = null;
/** Brings the readings in (once; later calls share the first). */
export function loadCapellaReadings(): Promise<void> {
  loading ??= import("./capella-readings-data.ts").then((m) => {
    for (const [id, r] of Object.entries(m.CAPELLA_READINGS_DATA as unknown as Record<string, Reading>)) CAPELLA_READINGS.set(id, r);
  });
  loading.catch(() => (loading = null));
  return loading;
}
/** The sound now chosen (sound.ts setPreset): the callers that ask for a piece's reading without naming a sound (the score's events). */
let soundNow: string | null = null;
export const setCapellaSoundNow = (id: string) => void (soundNow = id);
/** The reading a CAPELLA sound plays a piece by (null: another sound, another piece, or not yet loaded); no sound named: the sound now chosen. */
export const capellaReading = (id: string, sound?: string | null): Reading | null => {
  const s = sound ?? soundNow;
  return s && CAPELLA_READING_SOUNDS.has(s) ? (CAPELLA_READINGS.get(id) ?? null) : null;
};
