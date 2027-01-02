/** Two small controls of the workshop's title card (WITH KIMIKO ISHIZAKA, PRACTICE FROM) and the drums row's count. */
import { Choice } from "../../touch/Panels.tsx";
import { curatedFor, homeFor } from "../../touch/drum-library.ts";
import { barAt, type TouchFugue } from "../../touch/fugue.ts";
import type { Pick } from "./choice.ts";

/** D453: the DRUMS row's quick round: HOME, then the sound's family and the fugue's own picks. */
export const quickDrums = (piece: string, sound: string) => 1 + curatedFor(piece, sound).filter((s) => s !== homeFor(piece, sound)).length;

/** D219: WITH KIMIKO ISHIZAKA (D233: once unlocked; where her recording exists), and then YOUR VOICE. */
export function HerSwitch({ pick, setPick }: { pick: Pick; setPick: (p: Partial<Pick>) => void }) {
  return (
    <>
      <Choice id="her" label="WITH KIMIKO ISHIZAKA" options={[["on", "ON"], ["off", "OFF"]]} value={pick.her ? "on" : "off"} set={(v) => setPick({ her: v === "on" })} />
      {pick.her && <Choice id="mine" label="YOUR VOICE" options={[["on", "ON"], ["soft", "SOFT"], ["off", "OFF"]]} value={pick.mine} set={(mine) => setPick({ mine })} />}
    </>
  );
}

export function From({ f, pick, setPick, from }: { f: TouchFugue; pick: Pick; setPick: (p: Partial<Pick>) => void; from: number }) {
  return (
    <label className="tg-from">
      <span>
        PRACTICE FROM {Math.round(pick.share * 100)}% · BAR {barAt(f, from)}
      </span>
      <input type="range" id="from" min={0} max={99} step={1} value={Math.round(pick.share * 100)} onChange={(e) => setPick({ share: Number(e.target.value) / 100 })} />
    </label>
  );
}
