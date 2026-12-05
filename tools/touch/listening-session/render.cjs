const { chromium } = require('/opt/node-tools/node_modules/playwright');
const fs = require('fs');
const { SRC } = require('/home/user/The-Well-Tempered-Game/tools/touch/render-check/standin.cjs');
// D1312: RATE=<Hz> (or SR=<Hz>, D1318) renders at that sample rate (48000 for the Gloria pilot's stems; 32000 as before).
const PORT = process.env.PORT || '5300', SR = +(process.env.RATE || process.env.SR || 32000), MAXS = +(process.env.MAXS || 70);
const [outDir, ...only] = process.argv.slice(2);
const list = JSON.parse(fs.readFileSync(process.env.LIST || (__dirname + '/pieces-A.json'), 'utf8'));
const UNSLIM = !!process.env.UNSLIM, SUF = process.env.SUF || '', NO_READING = !!process.env.NO_READING;
// D1189: FROM_BAR / TO_BAR render a passage (bars inclusive; else bar 1 to MAXS); ARTIC=subject,metre,words(,short: D1277's detached quick notes; ,join: D1318's releases halved) gives the piece the band's
// articulation by the music (src/touch/music-articulation.ts, D1173; words: D1189) on this render's sound only (the game untouched).
// TEMPO=<factor> (the listening assortment, 1 Dec): the whole piece at this share of the game's tempo, its own tempo map scaled
// with it (docs/design/LISTENING-ASSORTMENT.md); the clip still reaches about MAXS seconds of sound. BY_SOUND=1 names the files
// <sound>--<id><SUF> (one piece on several sounds).
const TEMPO = +(process.env.TEMPO || 1), BY_SOUND = !!process.env.BY_SOUND;
// D1318: STEP=slow|default|fast renders at the game's tempo step (the recorded band's three files), else TEMPO's share.
const STEP = process.env.STEP || '';
// D1313: PREROLL=<s> keeps that much before tick 0 (the sung consonants and breaths come before the beat; the recorded band's PRE_S is 0.5);
// the JSON's `preroll` says how much (sample 0 = tick 0 - preroll).
const PREROLL = +(process.env.PREROLL || 0);
// D1280: PRE=<js> runs in the page before the render (an async body; a trial's patch change for this render only, the game untouched).
const PRE = process.env.PRE || '';
// D1308: PLAYER=<voice> plays that voice as the player (the demonstration's thumbs through the player's own path: CAPELLA's sung line);
// BEND=1 with it pushes each of its notes held past 0.3 s (alternately darker and brighter, in, held, eased back: vox-bend.ts's demonstration).
const PLAYER = process.env.PLAYER === undefined ? -1 : +process.env.PLAYER, BEND = !!process.env.BEND;
// D1280, D1270: DRUMS=<style> (e.g. none) overrides the piece's home drums for this render.
// D1275: UNSET=<patch>.<field>,... renders without those patch fields (CAPELLA's violone: UNSET=capContinuo.sub); the game untouched.
const UNSET = process.env.UNSET || '';
const DRUMS = process.env.DRUMS || '', TUNING = !!process.env.TUNING, MUTE = process.env.MUTE || '', PAD = process.env.PAD || 0, FROM_BAR = +(process.env.FROM_BAR || 0), TO_BAR = +(process.env.TO_BAR || 0), ARTIC = process.env.ARTIC ? Object.fromEntries(process.env.ARTIC.split(',').map((k) => [k, true])) : null;
// D1166: READING=<wtc-reading/2 file> plays the piece by that reading (injected for this render only; the game is untouched).
const pick = (o, ks) => Object.fromEntries(ks.filter((k) => o[k] !== undefined && o[k] !== null).map((k) => [k, o[k]]));
const INJECT = process.env.READING ? (() => {
  const B = JSON.parse(fs.readFileSync(process.env.READING, 'utf8'));
  return { id: 'busoni', author: 'TRIAL', work: B.title, year: 0, pages: null, tempo: null, tempoText: B.tempo?.text ?? null, character: B.character ?? null,
    basis: 'explicit', quote: null, notes: [], legato: false, slurs: [], level: null, shape: null, plan: [], restQuote: null, restSummary: null,
    whole: { heading: B.tempo?.text ?? null,
      tempo: [...(B.tempo?.changes ?? []), ...(B.tempo?.notes ?? [])].map((x) => pick(x, ['on', 'text', 'kind'])).sort((a, b) => a.on - b.on),
      marks: (B.marks ?? []).map((m) => pick(m, ['v', 'on', 'art'])), slurs: (B.slurs ?? []).map((x) => pick(x, ['v', 'from', 'to', 'kind', 'lastShort'])),
      dyn: (B.dyn ?? []).map((x) => pick(x, ['on', 'voices', 'mark'])), hairpins: (B.hairpins ?? []).map((x) => pick(x, ['voices', 'from', 'to', 'dir'])),
      text: (B.text ?? []).map((x) => pick(x, ['on', 'voices', 'text', 'span'])), breaths: (B.breaths ?? []).map((x) => pick(x, ['v', 'on', 'kind'])),
      rules: (B.rules ?? []).map((x) => pick(x, ['scope', 'art'])), sections: [], ornaments: (B.ornaments ?? []).map((x) => pick(x, ['v', 'on', 'sign', 'optional', 'realisation'])) } };
})() : null;
(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  for (const [sound, id, force] of list) {
    if (only.length && !only.includes(id)) continue;
    const key = (BY_SOUND ? `${sound}--` : '') + id + SUF;
    if (fs.existsSync(`${outDir}/${key}.json`)) continue;
    // D1270: MIX=computer renders the computer's mix (headphones: no touch, so not the phone's), else the phone's.
    const ctx = await b.newContext(process.env.MIX === 'computer' ? { viewport: { width: 1280, height: 800 } } : { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
    const p = await ctx.newPage();
    if (STEP || process.env.NOTES || process.env.REC || process.env.LIFT_DB || process.env.SCORE || process.env.PROTO || process.env.EASY) await p.addInitScript(([s, nt, rc, lf, sc, pt, ez]) => { window.__renderStep = s; window.__renderNotes = nt; window.__renderRec = rc; window.__renderLift = lf; window.__renderScore = sc; window.__renderProto = pt; window.__renderEasy = ez; }, [STEP, !!process.env.NOTES, process.env.REC || '', process.env.LIFT_DB || '', !!process.env.SCORE, process.env.PROTO || '', process.env.EASY || '']);
    if (process.env.PLAYED) await p.addInitScript(() => { window.__renderPlayed = true; });
    p.on('pageerror', (e) => console.error('pageerror', id, e.message));
    await p.goto(`http://localhost:${PORT}/bench.html`);
    await p.addScriptTag({ content: SRC });
    await p.waitForTimeout(1500);
    const t0 = Date.now();
    const r = await p.evaluate(async ([sound, id, SR, MAXS, force, UNSLIM, INJECT, NO_READING, FROM_BAR, TO_BAR, ARTIC, PAD, TEMPO, PRE, DRUMS, TUNING, MUTE, process_sets, UNSET, PLAYER, BEND, PREROLL_]) => {
      const N = 512, dt = N / SR;
      const fm = await import('/src/touch/fugue.ts');
      await fm.loadExtras(); await fm.loadPiece(id);
      const f = fm.fugueById(id);
      const chipM = await import('/src/touch/chip.ts');
      const { setPreset, setBacking, presetById, playerSound } = await import('/src/touch/sound.ts');
      const PS = await import('/src/touch/piece-sound.ts');
      const own = playerSound(PS.PIECE_SOUND[id] ?? 'chip');
      if (own !== sound && !force) throw new Error(`default of ${id} is ${own}, not ${sound}`);
      const { drumStyleFor, setDrumStyle } = await import('/src/touch/drum-library.ts');
      const { ProtoGame } = await import('/src/bench/proto-game.ts');
      const { protoById, easyOf } = await import('/src/bench/protos.ts');
      const { playReading } = await import('/src/touch/readings.ts');
      const { tempoOf } = await import('/src/touch/tempi.ts');
      const { loadColours } = await import('/src/touch/colour.ts');
      await loadColours().catch(() => {});
      for (const path of UNSET.split(',').filter(Boolean)) { const [k, fld] = path.split('.'); const { PATCHES } = await import('/src/touch/sound/patches.ts'); delete PATCHES[k][fld]; }
      if (PRE) await (new Function('return (async () => {' + PRE + '\n})()'))();
      setPreset(sound); setBacking(true); setDrumStyle(f.id, DRUMS || 'home');
      // D1270: TUNING=1 renders at the sound's own tuning (INSTRUMENT DEFAULT, as the game sets it: CAPELLA at A = 415); else as before.
      if (TUNING) { const T = await import('/src/touch/instrument-tuning.ts'); const tu = T.resolveTuning('instrument', sound, f.id); (await import('/src/touch/tuning.ts')).setTuning(tu.id, tu.a); }
      const drums = drumStyleFor(f.id, sound);
      const pr = presetById(sound); if (UNSLIM) pr.slim = undefined; const trio = await import('/src/touch/trio.ts');
      const n0 = f.voices.length;
      const base = sound === trio.TRIO_ID ? trio.trioLayout(f).slots : pr.pieces?.[f.id]?.[n0] ?? pr.by?.[n0];
      window.__wtc.standIn(f, pr, base);
      const voice = PLAYER >= 0 ? PLAYER : n0;
      // D1318: STEP=slow|default|fast: the game's own tempo step exactly (tempo-steps.ts stepTempi), as the recorded band is rendered.
      const STEP = (window.__renderStep || '');
      const stT = STEP ? (await import('/src/bench/tempo-steps.ts')).stepTempi(f.id) : null;
      const bpm = stT ? stT[STEP] : tempoOf(f.id) * TEMPO;
      // D1470: PLAYED=1 gives the modules that read the played tempo (the drummer, the texture, the sfx: src/touch/played-tempo.ts) this render's bpm; without it they keep the piece's default (the game before D1470).
      if (window.__renderPlayed) (await import('/src/touch/played-tempo.ts')).setPlayedTempo(f.id, bpm);
      const beat = fm.beatOf(f);
      // The piece's own tempo map (D1129: its metre changes), as the game plays it; its default set to the played tempo so every
      // section scales by the same TEMPO (at TEMPO 1 exactly the game's: refBpm = defaultBpm).
      const { tempoMapSpecOf } = await import('/src/bench/tempo-map-flag.ts');
      const spec = tempoMapSpecOf(f.id), tempoMap = spec ? { spec, defaultBpm: bpm } : undefined;
      const mline = spec ? (await import('/src/touch/tempo-map.ts')).buildTempoMap(f, spec, { refBpm: bpm, defaultBpm: bpm }) : null;
      const mwarp = mline?.moves ? mline.over({ warp: (t) => t, unwarp: (w) => w }, f.length) : null;
      const tsec = (tick) => (mwarp ? mwarp.warp(tick) : tick) / f.tpq * 60 / bpm;
      // last bar ending within MAXS seconds (at least one bar), else the whole piece
      let toBar = 1; const nb = f.bars?.length ?? 9999;
      for (let b = 1; b <= nb; b++) { const e = b === nb ? f.length : fm.barStart(f, b + 1); // D1318: the last bar too (the whole piece, its final ritard)
        if (e === undefined || Number.isNaN(e)) break; if (tsec(e) > MAXS) break; toBar = b; if (e >= f.length) break; }
      if (TO_BAR) toBar = TO_BAR;
      const until = Math.min(f.length, fm.barStart(f, toBar + 1) ?? f.length);
      const from = FROM_BAR > 1 ? fm.barStart(f, FROM_BAR) : 0;
      if (ARTIC) (await import('/src/touch/music-articulation.ts')).MUSIC_ARTICULATION[f.id] = { subject: !!ARTIC.subject, metre: !!ARTIC.metre, words: !!ARTIC.words, ...(ARTIC.short ? { short: 0.3 } : {}), ...(ARTIC.join ? { scale: 0.5 } : {}), sounds: [sound] };
      const secs = tsec(until) - tsec(from);
      const dur = secs + 6 + +(PAD || 0); // D1189: PAD=<s> where a tempo map runs slower than the piece's tempo
      if (INJECT) (await import('/src/touch/readings.ts')).READINGS[f.id] = [INJECT];
      // D1187: NO_READING=1 renders the piece with no reading (a before/after against the game's).
      if (NO_READING) (await import('/src/touch/readings.ts')).READINGS[f.id] = [];
      const reading = playReading(f.id, sound); // D1188: the sound decides a PERIOD RULES reading
      const Real = window.AudioContext; let ac = null;
      window.AudioContext = function () { ac = new OfflineAudioContext(2, Math.ceil(SR * dur), SR); return ac; };
      const ch = new chipM.Chip(); window.AudioContext = Real; ch.lag = 0;
      await ch.prepare(f.voices.flat().map((n) => n[2]), f.voices[voice].map((n) => n[2]), chipM.openingOf(f));
      const SM = await import('/src/touch/sampled.ts'); const sets = process_sets.length ? Object.fromEntries(process_sets.map((k) => [k, SM.loadedMidis(k).length])) : undefined;
      const proto = protoById(window.__renderProto || 'ladder');
      const g = new ProtoGame(f, [voice], from, proto, { bpm, legato: false, easy: window.__renderEasy || easyOf(proto.id), fail: false, until, reading, ornHint: false, scale: false, demo: true, ...(tempoMap ? { tempoMap } : {}), ...(MUTE ? { mute: MUTE === 'instruments' ? f.voices.map((_, i) => i).filter((i) => i < n0 && !f.families?.[i]?.startsWith('voice')) : MUTE.split(',').map(Number) } : {}) }, ch);
      g.wall = () => 0;
      // D1318: REC=1 plays the band as its recording (recorded-band.ts: the whole band, "all"), for the sync check.
      // D1382: REC=all plays every line's file in the mix of the render (phone or computer; REC=1 as before: the computer's); REC=skip plays the band without the player's line (the game's v<k> set, the phone's mix on a phone) and the player's line
      // live, lifted as the game lifts it (PLAYER_LIFT_DB); LIFT_DB=<dB> lifts the player's live line further (POP CHOIR + YOU's level).
      if (window.__renderRec || window.__renderLift) { const RB = await import('/src/bench/game/recorded-band.ts');
        if (window.__renderRec === 'skip' || window.__renderLift) ch.mine.gain.value *= 10 ** (((window.__renderRec === 'skip' ? RB.PLAYER_LIFT_DB : 0) + +(window.__renderLift || 0)) / 20); }
      if (window.__renderRec) { const RB = await import('/src/bench/game/recorded-band.ts'); const skip = window.__renderRec === 'skip', ph = (skip || window.__renderRec === 'all') && ch.phone; const u = RB.recordedUrl(f.id, sound, bpm, skip ? [voice] : null, ph); const buf = u ? await RB.loadRecorded(u, ac, ph) : null; window.__recInfo = { u, dur: buf ? ("bufs" in buf ? buf.bufs[0].duration : buf.duration) : null, secs: RB.recordedSeconds(f.id, bpm) }; if (buf) g.recBand = new RB.RecordedBand(ch, buf, RB.recordedSeconds(f.id, bpm)); }
      const bends = [];
      if (BEND) { const tn = g.touchNote.bind(g); let k = 0; g.touchNote = (...a) => { const sd = tn(...a); if (sd.synth) bends.push({ sd, t0: a[1], dir: k++ % 2 ? 1 : -1 }); return sd; }; }
      const bendTick = (now) => { for (const b of bends) { const e = now - b.t0; const env = e < 0.3 ? 0 : e < 0.6 ? (e - 0.3) / 0.3 : e < 1.0 ? 1 : e < 1.3 ? 1 - (e - 1.0) / 0.3 : 0; if (e < 1.5) b.sd.synth({ kind: 'push', v: b.dir * 0.95 * env }); } };
      const log = window.__wtc.watch(ch);
      // D1318: NOTES=1 logs every note the band sends to the engine (Chip.single: pitch, time, length after the articulation, patch,
      // seat pan, level and the play options): tools/playback/capella/offline_render.py renders the recorded band from it.
      const notes = window.__renderNotes ? [] : null;
      if (notes) {
        const PT = (await import('/src/touch/sound/patches.ts')).PATCHES; const TU = await import('/src/touch/tuning.ts');
        const pick = (o, ks) => Object.fromEntries(ks.filter((k) => o && o[k] !== undefined && o[k] !== null).map((k) => [k, o[k]]));
        const s0 = ch.single.bind(ch);
        ch.single = (midi, at, dur, v, pl) => {
          const pid = Object.keys(PT).find((k) => PT[k] === v.patch) ?? v.patch?.sample ?? null;
          notes.push({ midi, hz: TU.hz(midi), at, dur, patch: pid, sample: v.patch?.sample ?? null, pan: v.pan, gain: v.gain, ...pick(pl, ['level', 'slur', 'legato', 'tie', 'apart', 'bowChange', 'give', 'trill', 'steps', 'accent', 'vel', 'final', 'from', 'continuo', 'retake', 'soft', 'bright', 'glideIn']) });
          return s0(midi, at, dur, v, pl);
        };
      }
      { const st = g.notes.map((n) => n.step), mid = (Math.min(...st) + Math.max(...st)) / 2, rowH = 12, y0 = 200 + mid * rowH; g.rows = { yOf: (s) => y0 - s * rowH, stepAt: (y) => Math.round((y0 - y) / rowH), rowH, xOf: () => 0 }; }
      const first = g.timeAt(from), z = g.timeAt(until);
      let k = 1, done = false;
      const tick = () => { if (!done) done = g.step(); if (BEND) bendTick(k * dt); k++; if (k * dt < dur - dt) ac.suspend(k * dt).then(tick); ac.resume(); };
      ac.suspend(dt).then(tick);
      const buf = await ac.startRendering();
      const L = buf.getChannelData(0), R = buf.getChannelData(1);
      const pre = Math.min(PREROLL_, first), i0 = Math.round((first - pre) * SR), n = Math.min(L.length - i0, Math.round((z - first + pre + 2.5) * SR));
      const st = new Float32Array(n * 2);
      for (let i = 0; i < n; i++) { st[2 * i] = L[i0 + i] ?? 0; st[2 * i + 1] = R[i0 + i] ?? 0; }
      const u8 = new Uint8Array(st.buffer); let s = '';
      for (let j = 0; j < u8.length; j += 0x8000) s += String.fromCharCode(...u8.subarray(j, j + 0x8000));
      const check = window.__wtc.check(f, g, log, from, until, [...Array(n0).keys()], first + (z - first));
      // D1382: EASY=<level> the demonstration judged at that level (timing: every touch on time is right, so the written note sounds).
      // D1382: PROTO=<id> plays the demonstration in that mode (keys: a tap a note, no slides; default ladder).
      // D1382: SCORE=1 returns every line's written notes in the passage (`score[v]`; `fromS`: the clip's sample 0 on the recording's clock less PRE_S) (start and end in the clip's seconds, pitch): the machine check's truth.
      const score = window.__renderScore ? f.voices.map((vn) => vn.filter((n) => n[0] >= from && n[0] < until).map((n) => [g.timeAt(n[0]) - first + pre, g.timeAt(n[0] + n[1]) - first + pre, n[2]])) : null;
      return { ...(score ? { score, player: voice, fromS: g.timeAt(from) - g.timeAt(0) - pre } : {}), ...(notes ? { notes, first, t0: g.timeAt(0) } : {}), ...(window.__recInfo ? { rec: window.__recInfo } : {}), preroll: pre, sets, tempo: TEMPO, tmap: !!mwarp, reading: reading ? reading.work : null, artic: ARTIC, fromBar: FROM_BAR || 1, id, sound, name: f.name, voices: n0, drums, bpm, toBar, secs: z - first, check, stolen: ch.stolen, stolenOwn: ch.stolenOwn, stolenSounding: ch.stolenSounding, stolenAny: ch.stolenAnySounding, cap: ch.cap, failed: ch.failed, pcm: btoa(s) };
    }, [sound, id, SR, MAXS, force, UNSLIM, INJECT, NO_READING, FROM_BAR, TO_BAR, ARTIC, PAD, TEMPO, PRE, DRUMS, TUNING, MUTE, (process.env.SETS || '').split(',').filter(Boolean), UNSET, PLAYER, BEND, PREROLL]).catch((e) => ({ error: String(e) }));
    if (r.error) { console.log(id, 'ERROR', r.error); await ctx.close(); continue; }
    fs.writeFileSync(`${outDir}/${key}.f32`, Buffer.from(r.pcm, 'base64')); delete r.pcm;
    fs.writeFileSync(`${outDir}/${key}.json`, JSON.stringify({...r, forced: !!force, unslim: UNSLIM}));
    { const { notes, ...rest } = r; console.log(id, ((Date.now() - t0) / 1000).toFixed(0) + 's', notes ? notes.length + ' notes' : '', JSON.stringify(rest).slice(0, 800)); }
    await ctx.close();
  }
  await b.close();
})();
