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
// LIFT STUDY: LIFT_MODE=none|now|player|perf|carve sets the entry lift for this render only (player-lift.ts ENTRY, PERF); unset = the game as it is.
// none: entries 0/0 dB; now: the game's (player 2, band 1); player: 2/0; perf (version D): 0/0 plus lift-perf.ts's time and touch; carve (version E): 0/0 (the cut is made offline, lift-study/carve.cjs).
const LIFT_PRE = process.env.LIFT_MODE ? `const PL = await import('/src/touch/player-lift.ts'); const m = ${JSON.stringify(process.env.LIFT_MODE)}; if (m === 'now') { PL.ENTRY.player = 2; PL.ENTRY.band = 1; } else if (m === 'player') { PL.ENTRY.player = 2; PL.ENTRY.band = 0; } else if (m === 'none' || m === 'carve' || m === 'perf') { PL.ENTRY.player = 0; PL.ENTRY.band = 0; if (m === 'perf') PL.PERF.on = true; } else throw new Error('LIFT_MODE ' + m);\n` : '';
const PRE = LIFT_PRE + (process.env.PRE || '');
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
      rules: (B.rules ?? []).map((x) => pick(x, ['scope', 'art'])), sections: [], ornaments: (B.ornaments ?? []).map((x) => pick(x, ['v', 'on', 'sign', 'optional', 'realisation'])), ...(B.lengthsOnly ? { lengthsOnly: true } : {}) } }; // D1587: as the game (no lean, no overhold)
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
    const r = await p.evaluate(async ([sound, id, SR, MAXS, force, UNSLIM, INJECT, NO_READING, FROM_BAR, TO_BAR, ARTIC, PAD, TEMPO, PRE, DRUMS, TUNING, MUTE, process_sets, UNSET, PLAYER, BEND, PREROLL_, process_bow, process_bowline, process_breathline]) => {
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
      // D1480: PLAYED=1 gives the modules that read the played tempo (the drummer, the texture, the sfx: src/touch/played-tempo.ts) this render's bpm; without it they keep the piece's default (the game before D1480).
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
      // D1475: BOW=1 bows the player's held notes by a script (the free bow's listening page, docs/design/STRINGS-FREE-EXPRESSION.md):
      // the same gestures fed to each held thumb's bow (bowing.ts BowHand: today's colour, or THE FREE BOW under MECH.freeBow):
      // a note of 1 s or more a messa di voce (the bow from slow to fast and back, turning at the bar's ends: bow changes) with a
      // vibrato rocked in from 35% of it (±5 px at 5.5 Hz); 0.4-1 s a steady quick stroke with a light rock; shorter, a tap.
      const BOWV = process_bow === '1', bowSt = new Map(); if (process_bow) g.evMs = () => g.chip.heard() * 1000; /* one clock (the audio's) for the landings and the script */ window.__bowDbg = { held: 0, hands: 0, moves: 0 };
      const bowTick = () => { if (!BOWV) return; const ms = g.evMs(), barPx = 1000 * 0.22;
        for (const [id, h] of g.held) { window.__bowDbg.held++; if (h.bow) window.__bowDbg.hands++; if (!h.bow || h.passive || !h.sounds.length) continue;
          /* the written note sounding under this thumb: its pitch, at the game's tick now (one clock: the score's) */
          const nt = g.tracks[h.k].notes.find((n) => n.midi === h.midi && n.on <= g.now + 1 && g.now < n.on + n.dur); if (!nt) continue;
          const D = g.timeAt(nt.on + nt.dur) - g.timeAt(nt.on), e = g.timeAt(g.now) - g.timeAt(nt.on); if (D < 0.4 || e < 0) continue;
          let st = bowSt.get(id); if (!st || st.t0 !== nt.on) { st = { t0: nt.on, x: 110, dir: 1, last: ms }; bowSt.set(id, st); }
          const v = D >= 1 ? 0.12 + 2.5 * Math.sin(Math.PI * Math.min(1, e / D)) ** 2 : 1.0;
          st.x += st.dir * v * barPx * (ms - st.last) / 1000; st.last = ms;
          if (st.x > 210) { st.x = 420 - st.x; st.dir = -1; } else if (st.x < 10) { st.x = 20 - st.x; st.dir = 1; }
          const amp = D >= 1 ? 5 : 2.5, on = D >= 0.6 ? Math.min(1, Math.max(0, (e - 0.35 * D) / 0.3)) : 0;
          window.__bowDbg.moves++; if (window.__bowDbg.moves % 15 === 1) (window.__bowDbg.s ??= []).push([Math.round(ms), Math.round(st.x), +h.bow.tr.speed(ms).toFixed(2), +(h.bow.free?.db ?? NaN).toFixed(2), +e.toFixed(2), +D.toFixed(2), g.bowSounds(h).length]); window.__bowDbg.free = !!h.bow.free; h.bow.move(ms, st.x, g.bowSounds(h), undefined, 200 + amp * on * Math.sin(2 * Math.PI * 5.5 * e)); } };
      // D1475: BOWLINE=<voice> plays that line by script, deterministically (the demonstration skips and delays notes on slow fugues):
      // the band plays every other line (the line muted from the band: MUTE it too), each written note struck on time through the
      // player's own sound (ProtoGame.touchNote: Play.lead, the bow), a note joined to the one before (no rest) passed thumb to thumb:
      // under THE FREE BOW a slur carrying the bow's level (bowing.ts), else today's join (a bow change); after a rest a fresh stroke
      // at the line's level (relaxDb). Each held note's bow fed by BOWLINE_GEST=1's gestures (the messa di voce and the rocked
      // vibrato above), or left still (its BowHand only ticked).
      const BL = process_bowline;
      const blState = BL ? { i: 0, live: [], last: null, BH: await import('/src/bench/bowing.ts'), BOWM: await import('/src/touch/bow.ts'), WR: await import('/src/touch/whole-reading.ts'), FG: await import('/src/touch/fugue.ts'), v: chipM.voicing(+BL.voice, n0, true), notes: f.voices[+BL.voice].filter((n) => n[0] >= from && n[0] < until) } : null;
      const blTick = () => { if (!blState) return; const S = blState, now = ac.currentTime, ms = now * 1000, barPx = 220, free = S.BH.freeBowNow();
        while (S.i < S.notes.length && g.timeAt(S.notes[S.i][0]) <= now + dt) {
          const [on, du, midi] = S.notes[S.i++], t0 = g.timeAt(on), t1 = g.timeAt(on + du), prev = S.last && Math.abs(S.last.t1 - t0) < 0.01 ? S.last : null;
          const out = prev ? prev.hand.out(Math.max(ms, t0 * 1000)) : null;
          const startDb = free ? (prev ? (out?.db ?? 0) : (S.last?.hand.free?.resting && S.BOWM.AUDIBLE_BOW.on ? 0 : relaxDb(S.last?.hand.free?.db ?? 0, S.last ? (t0 - S.last.t1) * 1000 : 0))) : undefined;
          // D1479: BOWLINE_PASS=<right|left|conv|div> the two-thumb bow (bowing.ts BowHand.joined: the pass decided by the strokes, the
          // note given way to left to it): the thumbs alternate (the passage's first note the left thumb's), each landing on the move
          // (a brush) and stroking one way through its note: right every thumb → (down-bow), left every thumb ← (up-bow), conv the left
          // thumb → and the right ← (toward each other), div the left ← and the right → (away from each other). Its bar's + is toward
          // the screen's middle (→ on the left thumb, ← on the right). Unset: no sides, no passes (the free bow before D1478).
          const k = S.k = (S.k ?? -1) + 1, side = BL.pass ? (k % 2 ? 'right' : 'left') : undefined;
          const sdir = { right: 1, left: -1, conv: side === 'left' ? 1 : -1, div: side === 'left' ? -1 : 1 }[BL.pass] ?? 1, pdir = (side === 'right' ? -1 : 1) * sdir;
          const x0 = BL.pass ? (pdir > 0 ? 12 : 208) : 110;
          const hand = new S.BH.BowHand(t0 * 1000, x0, barPx, null, startDb, side, +BL.voice === n0 - 1); /* n0: the piece's own lines (standIn adds the player's) */
          // D1520: where the new note stands (a beat, after a longer note, a leap: the bow's natural turn, bow.ts bowSpotOf).
          const pn = S.notes[S.i - 2], spot = { beat: S.WR.metricPlace((t) => S.FG.inBar(f, t), on, beat) < 2, noteS: t1 - t0, midi, ...(pn ? { prevS: g.timeAt(pn[0] + pn[1]) - g.timeAt(pn[0]), prevMidi: pn[2] } : {}) };
          if (prev && free) hand.joined(out, t0 * 1000, prev.sds, t1 - t0, spot);
          else if (prev) for (const sd of prev.sds) sd.stop(t0, 'bow');
          const db0 = free ? hand.startDb : undefined;
          const play = { lead: true, ...(prev ? { legato: true } : {}), ...(prev && free ? { slur: true } : {}), bow: free ? S.BOWM.colourOfDb(startDb) : 0, ...(free ? { bowDb: db0 } : {}) };
          let sd = g.touchNote(midi, t0, (t1 - t0) + 2, S.v, play);
          if (BL.pass && sd.bow) { const b0 = sd.bow; sd = { ...sd, bow: (c) => { if (!['level', 'colour', 'vib'].includes(c.kind)) (window.__bowLog ??= []).push([+t0.toFixed(3), +(ac.currentTime - t0).toFixed(3), c.kind, c.gapS ?? c.aud ?? c.s]); return b0(c); } }; }
          const nt = { t0, t1, D: t1 - t0, hand, spot, sds: [sd], x: x0, dir: BL.pass ? pdir : 1, last: t0 * 1000, ended: false, side }; S.live.push(nt); S.last = nt; }
        for (const nt of S.live) { if (nt.ended) continue;
          const nextJoined = S.i < S.notes.length && Math.abs(g.timeAt(S.notes[S.i][0]) - nt.t1) < 0.01;
          if (now >= nt.t1 - 1e-6 && !nextJoined) { for (const sd of nt.sds) sd.stop(nt.t1); nt.ended = true; continue; }
          if (now >= nt.t1 + dt) { nt.ended = true; continue; }
          if (ms < nt.t0 * 1000) continue;
          const e = now - nt.t0, D = nt.D;
          if (BL.pass) { const vs = Math.min(0.9 * barPx, 185 / D), v = e < 0.04 ? Math.max(vs, 0.6 * barPx) : vs; /* a gentle brush at the landing */
            nt.x = Math.max(2, Math.min(218, nt.x + nt.dir * v * (ms - nt.last) / 1000)); nt.last = ms;
            const amp = D >= 1 ? 7 : 3, von = D >= 0.6 ? Math.min(1, Math.max(0, (e - 0.35 * D) / 0.3)) : 0;
            nt.hand.move(ms, nt.x, nt.sds, undefined, 200 + amp * von * Math.sin(2 * Math.PI * 5.5 * e));
            { const P = (window.__passes ??= {}), key = nt.t0.toFixed(3); if (nt.hand.passKind && !(window.__passAt ??= {})[key]) window.__passAt[key] = Math.round(e * 1000); P[key] = nt.hand.passKind; if (nt.hand.passKind === 'turn') ((window.__turnSpot ??= {})[key] = S.BOWM.bowSpotOf(nt.spot) ?? 'none'); }
          } else if (BL.gest && D >= 0.4) { const v = D >= 1 ? 0.08 + 2.6 * Math.sin(Math.PI * Math.min(1, e / D)) ** 4 : 1.0;
            nt.x += nt.dir * v * barPx * (ms - nt.last) / 1000; nt.last = ms;
            if (nt.x > 210) { nt.x = 420 - nt.x; nt.dir = -1; } else if (nt.x < 10) { nt.x = 20 - nt.x; nt.dir = 1; }
            const amp = D >= 1 ? 7 : 3, von = D >= 0.6 ? Math.min(1, Math.max(0, (e - 0.35 * D) / 0.3)) : 0;
            nt.hand.move(ms, nt.x, nt.sds, undefined, 200 + amp * von * Math.sin(2 * Math.PI * 5.5 * e));
          } else nt.hand.tick(ms, nt.sds); } };
      const relaxDb = blState ? blState.BOWM.relaxDb : null;
      // D1751: BREATHLINE=<voice> plays that line by script like BOWLINE (a wind's: every written note on time through the player's own
      // sound, a note joined to the one before passed thumb to thumb), each note held 0.8 s or more swelled by the held sway (its
      // shape: from soft (-0.5) to full (+1) and back, a messa di voce), shorter notes left at the line's level. BREATH_GEST=0: still thumbs.
      const BRL = process_breathline;
      const brState = BRL ? { i: 0, live: [], last: null, v: chipM.voicing(+BRL.voice, n0, true), notes: f.voices[+BRL.voice].filter((n) => n[0] >= from && n[0] < until) } : null;
      if (brState) (window.__brDbg = { n: 0, max: -9, init: brState.notes.length });
      const brTick = () => { if (!brState) return; const S = brState, now = ac.currentTime;
        while (S.i < S.notes.length && g.timeAt(S.notes[S.i][0]) <= now + dt) {
          const [on, du, midi] = S.notes[S.i++], t0 = g.timeAt(on), t1 = g.timeAt(on + du), prev = S.last && Math.abs(S.last.t1 - t0) < 0.01 ? S.last : null;
          if (prev) for (const sd of prev.sds) sd.stop(t0);
          let ex = { lead: true, touch: 0.5, ...(prev ? { legato: true } : {}) }, svp = null;
          if (BRL.play) { svp = g.subj.shape(+BRL.voice, on, S.v); if (svp) ex = { ...ex, ...svp.play, level: (ex.level ?? 1) * (svp.play.level ?? 1) }; ex = g.balanced(ex, +BRL.voice, on); }
          if (BRL.play) (window.__brDbg ??= { n: 0, max: -9 }).pl = [...(window.__brDbg.pl ?? []), [on, !!g.subj.cues.note(+BRL.voice, on), !!svp, ex.level ?? null]].slice(-400);
          const sd = g.touchNote(midi, t0, (t1 - t0) + 2, S.v, ex);
          if (svp) g.subj.layers(ch, svp.sn, midi, t0, t1 - t0, svp.v, ex.level ?? 1, true);
          const nt = { t0, t1, D: t1 - t0, sds: [sd], ended: false }; S.live.push(nt); S.last = nt; }
        for (const nt of S.live) { if (nt.ended) continue;
          const nextJoined = S.i < S.notes.length && Math.abs(g.timeAt(S.notes[S.i][0]) - nt.t1) < 0.01;
          if (now >= nt.t1 - 1e-6 && !nextJoined) { for (const sd of nt.sds) sd.stop(nt.t1); nt.ended = true; continue; }
          if (now >= nt.t1 + dt) { nt.ended = true; continue; }
          const e = now - nt.t0; if (e < 0 || !BRL.gest || nt.D < 0.8) continue;
          const sv = -0.5 + 1.5 * Math.sin(Math.PI * Math.min(1, e / nt.D)) ** 2;
          (window.__brDbg ??= { n: 0, max: -9 }).n++; window.__brDbg.max = Math.max(window.__brDbg.max, sv);
          for (const sd of nt.sds) sd.shape?.(sv); } };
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
      const tick = () => { if (!done) done = g.step(); bowTick(); blTick(); brTick(); if (BEND) bendTick(k * dt); k++; if (k * dt < dur - dt) ac.suspend(k * dt).then(tick); ac.resume(); };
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
      return { fam: window.__famlog ?? null, brDbg: window.__brDbg ?? null, room: window.__roomDbg ?? null, bowDbg: window.__bowDbg, passes: window.__passes ?? null, turnSpot: window.__turnSpot ?? null, bowLen: blState ? blState.BOWM.BOW_LENGTH.mode : null, passAt: window.__passAt ?? null, bowLog: window.__bowLog ?? null, ...(score ? { score, player: voice, fromS: g.timeAt(from) - g.timeAt(0) - pre } : {}), ...(notes ? { notes, first, t0: g.timeAt(0) } : {}), ...(window.__recInfo ? { rec: window.__recInfo } : {}), preroll: pre, sets, tempo: TEMPO, tmap: !!mwarp, reading: reading ? reading.work : null, artic: ARTIC, fromBar: FROM_BAR || 1, id, sound, name: f.name, voices: n0, drums, bpm, toBar, secs: z - first, check, stolen: ch.stolen, stolenOwn: ch.stolenOwn, stolenSounding: ch.stolenSounding, stolenAny: ch.stolenAnySounding, cap: ch.cap, failed: ch.failed, pcm: btoa(s) };
    }, [sound, id, SR, MAXS, force, UNSLIM, INJECT, NO_READING, FROM_BAR, TO_BAR, ARTIC, PAD, TEMPO, PRE, DRUMS, TUNING, MUTE, (process.env.SETS || '').split(',').filter(Boolean), UNSET, PLAYER, BEND, PREROLL, process.env.BOW || '', process.env.BOWLINE ? { voice: process.env.BOWLINE, gest: process.env.BOWLINE_GEST === '1', pass: process.env.BOWLINE_PASS || '' } : null, process.env.BREATHLINE ? { voice: process.env.BREATHLINE, gest: process.env.BREATH_GEST !== '0' } : process.env.PLAYLINE ? { voice: process.env.PLAYLINE, gest: false, play: true } : null]).catch((e) => ({ error: String(e) }));
    if (r.error) { console.log(id, 'ERROR', r.error); await ctx.close(); continue; }
    fs.writeFileSync(`${outDir}/${key}.f32`, Buffer.from(r.pcm, 'base64')); delete r.pcm;
    fs.writeFileSync(`${outDir}/${key}.json`, JSON.stringify({...r, forced: !!force, unslim: UNSLIM}));
    { const { notes, ...rest } = r; console.log(id, ((Date.now() - t0) / 1000).toFixed(0) + 's', notes ? notes.length + ' notes' : '', JSON.stringify(rest).slice(0, 800)); }
    await ctx.close();
  }
  await b.close();
})();
