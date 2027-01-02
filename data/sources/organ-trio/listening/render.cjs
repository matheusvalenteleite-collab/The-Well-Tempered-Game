// Dnew-claude-organ-trio-colours-1: a copy of data/sources/organ-fugues/listening/render.cjs for the organ trio page (workshop/listening/organ-trio/).
// D1155: the organ fugues' listening page (workshop/listening/organ-fugues/): the Schübler harness (data/sources/schuebler/listening/render.cjs, D1134, D1140:
// every line by the band, a silent stand-in line the player's), with per clip: `preset` (the sound), `tuning` [temperament, A in Hz] set after the
// sound, `reed` (the pedal doubled an octave down on a 16' reed seat: registration, no note added to the score), `detached` (the band's notes
// released early, a fraction of their length: the organ's articulated touch). `solo`: that line alone (every other seat 80 dB down).
// usage: node render.cjs <port> <clips.json> <outDir>   (writes <name>.f32 stereo 32 kHz and <name>.json)
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const fs = require('fs');
const [port, clipsPath, outDir] = process.argv.slice(2);
const clips = JSON.parse(fs.readFileSync(clipsPath, 'utf8'));
const all = JSON.parse(fs.readFileSync(require('path').join(__dirname, '../../../touch/more-bach.json'), 'utf8'));
const SR = 32000;
(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  for (let c of clips) {
    if (fs.existsSync(`${outDir}/${c.name}.json`)) continue;
    // `pieceFile`: a piece made for the page (the 543 prelude's line prototype), not in more-bach.json.
    const piece = JSON.parse(JSON.stringify((c.pieceFile ? JSON.parse(fs.readFileSync(require('path').join(__dirname, c.pieceFile), 'utf8')) : all).find((x) => x.id === c.id)));
    // D1140: every line by the band. The demonstration (Herr Bach on the offered line, judged against this harness's stand-in rows)
    // sounded wrong notes in the first clips; the band plays the score as written. The game needs one line of the player's, so a
    // silent stand-in line (one note, its seat 120 dB down) is added and given to him.
    piece.id = `${piece.id}-band`; // registered afresh (the game's own copy of the piece has no stand-in line)
    if (c.bandMute) delete piece.bandVoices;
    // Dnew-claude-organ-trio-colours-1: the data's own 16′ reed seat (Spec.reed16) dropped; a clip that wants it says `reed` (below), after the stand-in.
    if (piece.bandVoices) piece.bandVoices = piece.bandVoices.filter((bv) => !bv.as);
    // The band's touch: each note released early (`detached`: that fraction of its length, at most a sixteenth).
    // `articulate: "music"` (D1164): each note released by what follows it in its line, as organists articulate a fugue: a repeated note
    // a quarter of its length early (at most an eighth), a leap 15% (at most a sixteenth), a step 5% (at most a thirty-second); a note
    // before a rest as written. D1169: `meterArt`: a note on a strong beat (the bar's first or its middle) released half as much, one off the
    // beat 1.3 times as much (length only, never loudness). `subjectArt`: the subject articulated once, as an organist plans it (a note of a
    // quarter or more 25%, at most an eighth; a quicker note 5%, but 20% where it closes its beat, a small breath; a repeated note 25%), that
    // articulation given to every entry at the same places (by its time from the entry's start), the rest of the music by the rules above.
    if (c.articulate === 'music') {
      const T = piece.tpq, bar = piece.barTicks ?? 4 * T;
      const barOn = (t) => piece.bars.filter((b) => b.on <= t).at(-1)?.on ?? 0;
      const metre = (on) => { const x = on - barOn(on); return x % (bar / 2) === 0 ? 0.5 : x % T === 0 ? 1 : 1.3; };
      const rel = (dur, k, cap, m) => Math.max(Math.round(dur * 0.5), dur - Math.min(Math.round(dur * k * m), Math.round(T * cap * m)));
      const ruleE = (v, i) => {
        const [on, dur, m] = v[i]; const nx = v[i + 1];
        if (!nx || nx[0] > on + dur) return null;
        const iv = Math.abs(nx[2] - m);
        return iv === 0 ? [0.25, 0.5] : iv > 2 ? [0.15, 0.25] : [0.05, 0.125];
      };
      // The subject's plan, from its first statement: offset from the entry's start -> [share, cap].
      let plan = null;
      if (c.subjectArt && piece.entries?.length) {
        const e0 = piece.entries[0];
        plan = new Map();
        e0.notes.forEach(([on, dur, m], i) => {
          const nx = e0.notes[i + 1];
          if (!nx) return;
          const closesBeat = (on + dur - e0.on) % T === 0;
          const k = nx[2] === m ? [0.25, 0.5] : dur >= T ? [0.25, 0.5] : closesBeat ? [0.2, 0.125] : [0.05, 0.125];
          plan.set(on - e0.on, k);
        });
      }
      const inEntry = new Map();
      if (plan) for (const e of piece.entries) for (const n of e.notes) { const k = plan.get(n[0] - e.on); if (k) inEntry.set(`${e.voice}:${n[0]}`, k); }
      let byPlan = 0, byRule = 0;
      piece.voices = piece.voices.map((v, vi) => v.map((n, i) => {
        const [on, dur, m, d] = n;
        const nx = v[i + 1];
        if (!nx || nx[0] > on + dur) return n;
        const kp = inEntry.get(`${vi}:${on}`);
        const k = kp ?? ruleE(v, i);
        if (!k) return n;
        if (kp) byPlan++; else byRule++;
        return [on, rel(dur, k[0], k[1], c.meterArt ? metre(on) : 1), m, d];
      }));
      console.log(c.name, 'articulated: by the subject plan', byPlan, 'by the rules', byRule, plan ? `(plan ${plan.size} places, ${piece.entries.length} entries)` : '');
    }
    if (c.detached) piece.voices = piece.voices.map((v) => v.map(([on, dur, m, d]) => [on, Math.max(Math.round(dur * 0.5), dur - Math.min(Math.round(dur * c.detached), piece.tpq * (c.detachedMax ?? 0.25))), m, d]));
    const real = piece.voices.length;
    piece.voices.push([[piece.voices[0][0][0], 1, 60, 0]]);
    if (piece.voiceNames) piece.voiceNames.push('stand-in');
    c = { ...c, voice: piece.voices.length - 1, slots: [...c.slots, ['orgFlute', 0, 1e-6]] };
    // A 16' reed in the pedal: the pedal's notes an octave down on a seat of their own after the stand-in's (a band-only voice of the pedal's).
    if (c.reed) {
      const ped = piece.voices[real - 1].map(([on, dur, m, d]) => [on, dur, m - 12, d - 7]);
      piece.bandVoices = [...(piece.bandVoices ?? []), { of: real - 1, notes: ped, as: { seat: piece.voices.length, gain: 1 } }];
      c.slots = [...c.slots, c.reed];
    }
    // A line alone: every other seat 80 dB down (the notes all played, so the game runs as it does).
    if (c.solo !== undefined) c.slots = c.slots.map((sl, i) => (i === c.solo || (c.reed && c.solo === real - 1 && i === c.slots.length - 1) ? sl : [sl[0], sl[1], (sl[2] ?? 1) * 1e-4]));
    const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => console.error('pageerror', c.name, e.message));
    await p.goto(`http://localhost:${port}/bench.html`);
    await p.waitForTimeout(1500);
    const t0 = Date.now();
    const r = await p.evaluate(async ([c, piece, SR]) => {
      const N = 512, dt = N / SR;
      const fm = await import('/src/touch/fugue.ts');
      fm.registerPieces([piece]);
      const f = fm.fugueById(piece.id);
      const chipM = await import('/src/touch/chip.ts');
      const { setPreset, setBacking, presetById } = await import('/src/touch/sound.ts');
      const { ProtoGame } = await import('/src/bench/proto-game.ts');
      const { protoById, easyOf } = await import('/src/bench/protos.ts');
      const { playReading } = await import('/src/touch/readings.ts');
      const { loadColours } = await import('/src/touch/colour.ts');
      await loadColours().catch(() => {});
      const PRESET = c.preset ?? 'chamberOrgan';
      // A Posaune 16' for the listening page only (the Trompete's reed, its 110 Hz high-pass opened for the pedal's octave).
      const { PATCHES } = await import('/src/touch/sound/patches.ts');
      PATCHES.orgPosaune16 ??= { ...PATCHES.orgTrompete, hp: 24, level: PATCHES.orgTrompete.level, reed: { ...PATCHES.orgTrompete.reed, compass: { low: 0, high: -4 } } };
      const pr = presetById(PRESET);
      pr.pieces = { ...(pr.pieces ?? {}), [piece.id]: { [f.voices.length]: c.slots } };
      setPreset(PRESET);
      setBacking(true);
      // `mech`: developer switches for the clip (D1163's organTrillJoined).
      const { MECH } = await import('/src/bench/mechanics.ts');
      Object.assign(MECH, c.mech ?? {});
      // `noDrums`: the piece without percussion (D1163: the organ fugues on BACH BRASS; the harness's renamed piece needs it set by hand).
      // `gamePath` (D1173): the game's own articulation by the music for the original piece (music-articulation.ts), under the renamed id.
      if (c.gamePath) { const mam = await import('/src/touch/music-articulation.ts'); mam.MUSIC_ARTICULATION[piece.id] = mam.MUSIC_ARTICULATION[c.id]; const op = await import('/src/touch/ornament-play.ts'); if (op.ORGAN_TRILL_PIECES.has(c.id)) op.ORGAN_TRILL_PIECES.add(piece.id); }
      // Dnew-claude-organ-trio-colours-1: `ownStops`: each hand keeps its own stop (the form's registration stands aside: fugue-form.ts OWN_HAND_STOPS), under the renamed id.
      if (c.ownStops) { const ff = await import('/src/touch/fugue-form.ts'); ff.OWN_HAND_STOPS.add(piece.id); }
      if (c.noDrums) { const dl = await import('/src/touch/drum-library.ts'); dl.setDrumStyle(piece.id, dl.NO_DRUMS); }
      const { setTuning } = await import('/src/touch/tuning.ts');
      setTuning(c.tuning[0], c.tuning[1]);
      const voice = c.voice;
      const from = fm.barStart(f, c.from), until = fm.barStart(f, c.to + 1);
      // (ProtoGame's bpm counts quarter notes, whatever the metre.)
      const secs = (until - from) / f.tpq * 60 / c.bpm;
      const dur = secs + 5;
      const Real = window.AudioContext;
      let ac = null;
      window.AudioContext = function () { ac = new OfflineAudioContext(2, Math.ceil(SR * dur), SR); return ac; };
      const ch = new chipM.Chip();
      window.AudioContext = Real;
      ch.lag = 0;
      await ch.prepare(f.voices.flat().map((n) => n[2]), f.voices[voice].map((n) => n[2]), chipM.openingOf(f));
      const proto = protoById('ladder');
      const g = new ProtoGame(f, [voice], from, proto, { bpm: c.bpm, legato: false, easy: easyOf(proto.id), fail: false, until, reading: playReading(f.id), ornHint: false, scale: false, demo: true }, ch);
      g.wall = () => 0;
      { const st = g.notes.map((n) => n.step), mid = (Math.min(...st) + Math.max(...st)) / 2, rowH = 12, y0 = 200 + mid * rowH; g.rows = { yOf: (s) => y0 - s * rowH, stepAt: (y) => Math.round((y0 - y) / rowH), rowH, xOf: () => 0 }; }
      const first = g.timeAt(from);
      let k = 1, done = false;
      const tick = () => { if (!done) done = g.step(); k++; if (k * dt < dur - dt) ac.suspend(k * dt).then(tick); ac.resume(); };
      ac.suspend(dt).then(tick);
      const buf = await ac.startRendering();
      const L = buf.getChannelData(0), R = buf.getChannelData(1);
      const i0 = Math.round(first * SR), n = Math.min(L.length - i0, Math.round((secs + 2.5) * SR));
      const st = new Float32Array(n * 2);
      for (let i = 0; i < n; i++) { st[2 * i] = L[i0 + i] ?? 0; st[2 * i + 1] = R[i0 + i] ?? 0; }
      const u8 = new Uint8Array(st.buffer);
      let s = '';
      for (let j = 0; j < u8.length; j += 0x8000) s += String.fromCharCode(...u8.subarray(j, j + 0x8000));
      return { secs, first, stolen: ch.stolen, failed: ch.failed, pcm: btoa(s) };
    }, [c, piece, SR]);
    fs.writeFileSync(`${outDir}/${c.name}.f32`, Buffer.from(r.pcm, 'base64'));
    delete r.pcm;
    fs.writeFileSync(`${outDir}/${c.name}.json`, JSON.stringify(r));
    console.log(c.name, ((Date.now() - t0) / 1000).toFixed(0) + 's', JSON.stringify(r));
    await ctx.close();
  }
  await b.close();
})();
