/** The computer's keys: what each does in play, on pause and off the game. */
import type { MutableRefObject } from "react";
import type { Run } from "../lessons.ts";
import type { KeyPress, ProtoGame } from "../proto-game.ts";
import { ARROW_KEYS, KEY_ROWS, keyId, keyRow, moveOf, type Proto } from "../protos.ts";
import type { Phase } from "./choice.ts";

/** What it is given by the main screen (src/bench/BenchApp.tsx), under the same names. */
export interface ComputerKeys {
  asking: boolean;
  canPause: boolean;
  game: MutableRefObject<ProtoGame | null>;
  keyDownRef: MutableRefObject<(id: number, k: KeyPress, ts: number) => void>;
  paused: boolean;
  pauseNow: (force?: unknown) => void;
  phase: Phase;
  proto: Proto;
  quit: () => void;
  resumeNow: () => void;
  run: Run | undefined;
  wheel: boolean;
}

export function listenToKeys({ asking, canPause, game, keyDownRef, paused, pauseNow, phase, proto, quit, resumeNow, run, wheel }: ComputerKeys) {
  const press = (e: KeyboardEvent): KeyPress | null => {
    if (proto.platform !== "computer") return e.code === "Space" ? {} : null;
    // D233, MIDI CONTROLLER: the MIDI keyboard plays (the letters no longer a piano); any key starts.
    if (proto.id === "piano") return game.current ? null : { velocity: 0.6 };
    if (proto.id === "arrows") {
      const a = ARROW_KEYS[e.code];
      return a ? { side: e.code.startsWith("Key") ? "left" : "right", move: moveOf(a), velocity: 0.6 } : null;
    }
    if (e.code === "Space") return { velocity: 0.5, code: "Space" };
    const r = keyRow(e.code);
    // D230, SCALE KEYS: the rows are degrees, not dynamics (one level; no trill row).
    if (r >= 0 && game.current?.scale) return r === 0 ? null : { velocity: 0.6, code: e.code };
    return r < 0 ? null : { velocity: KEY_ROWS[r].dyn, trill: KEY_ROWS[r].trill, code: e.code };
  };
  const down = (e: KeyboardEvent) => {
    // D308: paused, the keys are the overlay's (Escape quits, Enter or Space resumes); playing, Enter or Pause pauses.
    if (phase.kind === "play" && paused) {
      if (e.code === "Escape") return quit();
      if (e.code === "Enter" || e.code === "Space" || e.code === "Pause") return (e.preventDefault(), resumeNow());
      return;
    }
    if (phase.kind === "play" && (e.code === "Enter" || e.code === "Pause") && canPause && !e.repeat) return (e.preventDefault(), pauseNow());
    if (e.code === "Escape" && phase.kind === "play") return quit();
    // Keys meant for a control (the FROM slider; space or enter on a button off the game) or the
    // first screen are theirs (D184).
    const tgt = e.target instanceof Element ? e.target : null;
    if (asking || (phase.kind !== "play" && (phase.kind === "home" || wheel)) || tgt?.closest("input, select, textarea") || (phase.kind !== "play" && tgt?.closest("button") && (e.code === "Space" || e.code === "Enter"))) return;
    const g = game.current;
    if (proto.id === "keys" && g) {
      if (e.code === "ShiftLeft" || e.code === "ShiftRight") return g.pedal(true);
      if (e.code === "ArrowUp" || e.code === "ArrowDown") return (e.preventDefault(), g.bendHeld(e.code === "ArrowUp" ? 60 : -60));
      // TIMING: space a note, or the swoosh while one sounds; DIRECTION: space the repeated note.
      if (e.code === "Space" && phase.kind === "play" && !e.repeat && run?.easy === "timing") {
        e.preventDefault();
        // Space: a note if none sounds, else the swoosh.
        if (g.keysDown.size) return g.swooshNow();
      }
    }
    const k = press(e);
    if (!k) return;
    // A key held repeats: nothing more to play, but a game's keys (space, the arrows) must not scroll the page (D191).
    if (e.repeat) return void (g && e.preventDefault());
    // D237: off the game the keys start nothing (the pop-up's PLAY, the result's AGAIN take Enter).
    if (!g) return;
    e.preventDefault();
    // A phone's prototype: the keys only start it.
    if (proto.platform !== "computer") return void (g ? null : keyDownRef.current(0, k, e.timeStamp));
    if (proto.id === "piano" && !g) return void keyDownRef.current(0, k, e.timeStamp);
    g?.keysDown.add(e.code);
    keyDownRef.current(keyId(e.keyCode), k, e.timeStamp);
  };
  const up = (e: KeyboardEvent) => {
    const g = game.current;
    if (!g) return;
    if (e.code === "ShiftLeft" || e.code === "ShiftRight") return g.pedal(false);
    if (e.code === "ArrowUp" || e.code === "ArrowDown") return g.bendHeld(0);
    g.keysDown.delete(e.code);
    g.keyUp(keyId(e.keyCode), e.timeStamp);
  };

  window.addEventListener("keydown", down);
  window.addEventListener("keyup", up);
  return () => {
    window.removeEventListener("keydown", down);
    window.removeEventListener("keyup", up);
  };
}
