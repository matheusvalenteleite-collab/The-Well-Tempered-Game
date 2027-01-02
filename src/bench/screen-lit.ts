/**
 * D2172: THE SCREEN STAYS LIT while a piece plays (a phone dims after half a minute without a touch: a long
 * rest, LISTEN, KIMIKO), by the browser's screen wake lock. The browser drops the lock whenever the page is
 * hidden: asked for again when it is back. Where there is none, or it is refused (battery saver), nothing
 * happens: the phone dims as it always has.
 */
import { useEffect } from "react";

export function keepLit(): () => void {
  let lock: WakeLockSentinel | null = null;
  let over = false;
  const ask = async () => {
    if (over || document.visibilityState !== "visible") return;
    try {
      const got = await navigator.wakeLock?.request("screen");
      if (!got) return;
      // (Let go while it was being granted, or two asked at once: one is kept at most.)
      if (over || (lock && !lock.released)) void got.release();
      else lock = got;
    } catch {
      /* refused: as if there were none */
    }
  };
  const back = () => void ask();
  document.addEventListener("visibilitychange", back);
  void ask();
  return () => {
    over = true;
    document.removeEventListener("visibilitychange", back);
    void lock?.release().catch(() => undefined);
    lock = null;
  };
}

/** Lit while `on` (a piece playing, not paused). */
export function useScreenLit(on: boolean) {
  useEffect(() => (on ? keepLit() : undefined), [on]);
}
