/**
 * D233: ⚙ SOUND folded like TUNING and INTERFACE: one button showing the choice ("SOUND ·
 * HARPSICHORD (SAMPLED)"); it opens the sounds (D292: five); choosing one applies and closes.
 * D303: now one dropdown (SoundSelect.tsx), the piece's own sound first and starred; DRUMS beside it
 * where the sound has them.
 */
import { DrumsToggle } from "../touch/Panels.tsx";
import { creditFor } from "../touch/sound.ts";
import { POP_SOUNDS } from "./PlayPop.tsx";
import { visibleSounds } from "./capella-sounds.ts";
import { SoundSelect } from "./SoundSelect.tsx";

/** D1273: `extra`, sounds offered on this piece besides the usual (D1310: CAPELLA's two on the Mass, capella-sounds.ts). */
export function SoundFold({ value, set, own, extra = [] }: { value: string; set: (id: string) => void; own?: string; extra?: readonly (readonly [string, string])[] }) {
  return (
    <div className="tb-sound-fold">
      <SoundSelect id="sound-select" value={value} set={set} sounds={visibleSounds(extra.length ? [...POP_SOUNDS, ...extra] : POP_SOUNDS)} own={own} />
      <DrumsToggle sound={value} />
      {creditFor(value) && <p className="tg-credit">{creditFor(value)}</p>}
    </div>
  );
}
