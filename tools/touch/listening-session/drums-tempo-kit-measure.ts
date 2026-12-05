import { tempoOf } from "/home/user/The-Well-Tempered-Game/src/touch/tempi.ts";
import { setPlayedTempo } from "/home/user/The-Well-Tempered-Game/src/touch/played-tempo.ts";
import { stylesFor } from "/home/user/The-Well-Tempered-Game/src/touch/drum-presets.ts";
import { FUGUES } from "/home/user/The-Well-Tempered-Game/src/touch/fugue.ts";
let flips = 0, tot = 0; const ex: string[] = [];
for (const f of FUGUES) { const t0 = tempoOf(f.id); const base = JSON.stringify(stylesFor(f.id)); tot++;
  for (const k of [0.5, 0.75, 1.5, 2]) { setPlayedTempo(f.id, t0 * k); if (JSON.stringify(stylesFor(f.id)) !== base) { flips++; if (ex.length < 4) ex.push(f.id + " x" + k); break; } }
  setPlayedTempo(f.id, null); }
console.log("pieces", tot, "whose legacy kit changes with the slider:", flips, ex.join(", "));
