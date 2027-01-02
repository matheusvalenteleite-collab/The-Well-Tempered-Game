/** A MIDI keyboard's notes, where the browser has Web MIDI (the workshop's page on a computer only). */
import type { Dispatch, MutableRefObject, SetStateAction } from "react";
import { APP } from "../config.ts";
import { midiInputNames } from "../home.ts";
import type { KeyPress, ProtoGame } from "../proto-game.ts";
import { midiId, type Platform } from "../protos.ts";

/** What it is given by the main screen (src/bench/BenchApp.tsx), under the same names. */
export interface MidiInput {
  game: MutableRefObject<ProtoGame | null>;
  keyDownRef: MutableRefObject<(id: number, k: KeyPress, ts: number) => void>;
  platform: Platform;
  setMidi: Dispatch<SetStateAction<string[]>>;
}

export function listenToMidi({ game, keyDownRef, platform, setMidi }: MidiInput) {
  const nav = navigator as Navigator & { requestMIDIAccess?: () => Promise<MIDIAccess> };
  // MIDI: a computer's (D182).
  // D237: not on the minimal page (no permission asked of a friend).
  if (!nav.requestMIDIAccess || platform !== "computer" || APP.lite) return setMidi([]);
  let access: MIDIAccess | null = null;
  // D191: a promise resolving after the effect is gone (StrictMode, a quick switch of platform)
  // attaches nothing, and a device plugged in later re-attaches nothing.
  let alive = true;
  const listen = () => {
    if (!alive) return;
    access?.inputs.forEach((input) => {
      input.onmidimessage = (e: MIDIMessageEvent) => {
        const [st, n, vel] = e.data ?? [];
        const kind = st & 0xf0;
        if (kind === 0x90 && vel > 0) keyDownRef.current(midiId(n), { midi: n, velocity: vel / 127, touch: vel / 127, side: n < 60 ? "left" : "right" }, e.timeStamp);
        else if (kind === 0x80 || (kind === 0x90 && vel === 0)) game.current?.keyUp(midiId(n), e.timeStamp);
      };
    });
    // D233: MIDI CONTROLLER shown or hidden as inputs come and go.
    setMidi(midiInputNames(access));
  };
  nav
    .requestMIDIAccess()
    .then((a) => {
      if (!alive) return;
      access = a;
      listen();
      a.onstatechange = listen;
    })
    .catch(() => alive && setMidi([]));
  return () => {
    alive = false;
    if (!access) return;
    access.onstatechange = null;
    access.inputs.forEach((i) => (i.onmidimessage = null));
  };
}
