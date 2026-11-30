// D1142: what the offline listening-page renderers share (the Schübler page's fix, D1140, for every harness built the same way).
// The harnesses give ProtoGame stand-in rows (g.rows) and a demonstration (`demo: true`) judged against them: Herr Bach's taps are
// misjudged and a misjudged tap sounds the wrong pitch. Fix: a silent stand-in line (one note, its seat at 1e-6) is the player's, so
// the band plays every real line. This source is put into the page (page.addScriptTag({ content: SRC })) and gives window.__wtc:
//   standIn(f, pr, slots)  adds the line to the piece in memory (same id: the piece's seats, form and colours stay) and puts the
//                           piece's line-up for n+1 lines on the preset (the given slots, or none: null, with the silent seat after the real lines'
//                           seats and before any doubling seats, whose band-only voices' `as.seat` move up one);
//   watch(ch)              records every note the engine is asked to sound (pitch, time) into an array;
//   check(f, g, log, from, until, voices, tmax)  per voice: how many of its notes (0.12 s or longer in the passage, starting before the clock `tmax`: what the render ran to) have a sounded note
//                           of the same pitch class within 70 ms of where the game puts them (one-to-one); {voice: [right, all]}.
exports.SRC = `
window.__wtc = {
  standIn(f, pr, slots) {
    const n = f.voices.length;
    f.voices.push([[f.voices[0][0][0], 1, 60, 0]]);
    if (f.voiceNames) f.voiceNames.push('stand-in');
    if (f.families) f.families.push(f.families[0]);
    for (const b of f.bandVoices ?? []) if (b.as && b.as.seat >= n) b.as.seat += 1;
    if (!slots) return n; // a sound with no line-up of its own (the classic chip, GAME BOY): its own seating takes the line; the one note lies before every passage kept
    const out = [...slots.slice(0, n), ['orgFlute', 0, 1e-6], ...slots.slice(n)];
    pr.pieces = { ...(pr.pieces ?? {}) };
    pr.pieces[f.id] = { ...(pr.pieces[f.id] ?? {}), [n + 1]: out };
    return n;
  },
  watch(ch) {
    const log = [];
    const o = ch.voiceNote;
    ch.voiceNote = function (m, at, ...r) { log.push([m, at]); return o.call(this, m, at, ...r); };
    return log;
  },
  check(f, g, log, from, until, voices, tmax = 1e9, dur0 = 0.12) {
    const res = {};
    const used = new Set();
    for (const v of voices) {
      let ok = 0, all = 0;
      for (const nt of f.voices[v]) {
        if (nt[0] < from || nt[0] >= until) continue;
        const t = g.timeAt(nt[0]), d = g.timeAt(nt[0] + nt[1]) - t;
        if (d < dur0 || t > tmax) continue;
        all++;
        const k = log.findIndex((e, i) => !used.has(i) && Math.abs(e[1] - t) < 0.07 && (((e[0] - nt[2]) % 12) + 12) % 12 === 0);
        if (k >= 0) { used.add(k); ok++; }
      }
      res[v] = [ok, all];
    }
    return res;
  },
};`;
