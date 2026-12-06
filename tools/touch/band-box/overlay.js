// D1897 (lead designer): BAND IN THE BOX mock-up overlay. Injected by shoot.cjs into the built game; draws the band on a
// fixed canvas over the play box, left of the hit line (the past side, so no arriving note is ever covered). Read-only:
// it reads window.__bench every frame and changes nothing in the game. window.__bbx = 'A' | 'B' | 'C' | 'none'.
//   A  singers riding the line: each head glides to its voice's current (or next) pitch; the mouth touches the hit line.
//   B  players in fixed seats (voice order, top = highest voice); a coloured string joins each instrument to its note.
//   C  the line made of players: each body sits at its voice's register for the last/next bars; the arm reaches the pitch.
// Motion comes only from the notes: an onset moves the mouth / bow / hand once, the note's length holds it, rests are
// a slow breath (<= 0.12 Hz, D1798). No words, no flashes.
(() => {
  if (window.__bbxOn) return; window.__bbxOn = true;
  const INK = { 1: ['#5cb2ff'], 2: ['#5cb2ff', '#5fe08a'], 3: ['#5cb2ff', '#ff8c4a', '#5fe08a'], 4: ['#5cb2ff', '#ff8c4a', '#c78bff', '#5fe08a'] };
  const cv = document.createElement('canvas');
  cv.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:8';
  document.body.appendChild(cv);
  const cx = cv.getContext('2d');
  const st = {}; // per-voice smoothed y and note index
  const hex = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
  const mix = (h, k) => { const n = parseInt(h.slice(1), 16); const f = c => Math.round(c * k); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };

  function noteAt(notes, now) { // last note with on <= now
    let lo = 0, hi = notes.length - 1, k = -1;
    while (lo <= hi) { const m = (lo + hi) >> 1; if (notes[m][0] <= now) { k = m; lo = m + 1; } else hi = m - 1; }
    return k;
  }

  function frame() {
    requestAnimationFrame(frame);
    const g = window.__bench, mode = window.__bbx || 'none';
    const W = innerWidth, H = innerHeight, dpr = devicePixelRatio || 1;
    if (cv.width !== W * dpr) { cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px'; }
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H);
    if (mode === 'none' || !g || !g.f || !g.rows) return;
    const playEl = document.querySelector('.tg-play'); if (!playEl) return;
    const pa = playEl.getBoundingClientRect();
    const box = (document.querySelector('.tg-roll') || playEl).getBoundingClientRect();
    const r = g.rows, f = g.f, now = g.viewNow, tps = g.tpsNow || 2000, nv = f.voices.length;
    const ink = INK[nv] || INK[4];
    const px = r.xOf(now) + pa.left;
    const u = Math.max(1.5, Math.round((r.rowH || 10) * 0.3 * 2) / 2); // pixel unit: 2.5 at 932, ~2 at 667
    const yOf = s => r.yOf(s) + pa.top;
    const t = performance.now() / 1000;
    const breath = Math.sin(2 * Math.PI * 0.12 * t);
    const sx = v => Math.round(v / u) * u;
    const R = (x, y, w, h, c) => { cx.fillStyle = c; cx.fillRect(sx(x), sx(y), Math.max(u, sx(w)), Math.max(u, sx(h))); };
    cx.save(); cx.beginPath(); cx.rect(box.left, box.top, px - box.left, box.height); cx.clip();

    // per voice: sounding note, progress, target y
    const V = [];
    for (let v = 0; v < nv; v++) {
      const ns = f.voices[v]; const k = noteAt(ns, now);
      const cur = k >= 0 ? ns[k] : null, nxt = ns[k + 1] || null;
      const sounding = cur && now < cur[0] + cur[1];
      const gap = nxt ? (nxt[0] - now) / tps : 9;
      const tgtStep = sounding ? cur[3] : (nxt && gap < 0.6) ? nxt[3] : cur ? cur[3] : nxt ? nxt[3] : 30;
      const s = st[v] || (st[v] = { y: yOf(tgtStep) });
      const ty = yOf(tgtStep); s.y += (ty - s.y) * 0.35; if (Math.abs(ty - s.y) < 0.5) s.y = ty;
      const prog = sounding ? (now - cur[0]) / cur[1] : 0;
      const onsetAge = cur ? (now - cur[0]) / tps : 9; // seconds since this note began
      // register band: mean pitch over the last 2 s and next 2 s of this voice
      let sum = 0, n = 0;
      for (let i = Math.max(0, k - 24); i < Math.min(ns.length, k + 24); i++) { const d = (ns[i][0] - now) / tps; if (d > -2 && d < 2) { sum += yOf(ns[i][3]); n++; } }
      V.push({ v, k, cur, sounding, prog, onsetAge, y: s.y, ty, band: n ? sum / n : ty, me: v === g.voice, col: ink[v % ink.length] });
    }
    const alpha = o => (o.me ? 0.92 : 0.62) * (o.sounding ? 1 : 0.7);

    if (mode === 'A') { // singers: head rides the pitch; spread so heads do not overlap; a thin breath-line marks the exact pitch
      const order = V.slice().sort((a, b) => a.y - b.y); const gap = 10 * u;
      const pos = order.map(o => o.y);
      for (let it = 0; it < 6; it++) for (let i = 1; i < pos.length; i++) if (pos[i] - pos[i - 1] < gap) { const d = (gap - (pos[i] - pos[i - 1])) / 2; pos[i - 1] -= d; pos[i] += d; }
      order.forEach((o, i) => { o.hy = pos[i]; });
      V.slice().sort((a, b) => a.me - b.me).forEach(o => {
        cx.globalAlpha = alpha(o);
        const mx = px - 2 * u, my = o.hy; // mouth point
        const hx = mx - 6 * u, hy = my - 4 * u; // head box 6u x 7u
        const skin = mix(o.col, 0.95), dark = mix(o.col, 0.35), robe = mix(o.col, 0.6);
        const bb = 1 + 0.04 * breath;
        R(hx - 2 * u, my + 3 * u, 9 * u, 3 * u * bb, robe); // shoulders only: busts stack without hiding each other
        R(hx, hy, 6 * u, 7 * u, skin); // head
        R(hx - u, hy - u, 6 * u, 2 * u, dark); R(hx - u, hy, 2 * u, 4 * u, dark); // hair
        R(hx + 4 * u, hy + 2 * u, u, u, dark); // eye
        const open = o.sounding ? Math.max(1, Math.round(3 * (1 - 0.6 * o.prog))) : 0; // opens at onset, closes over the note
        if (open) R(mx - u, my - (open * u) / 2, 2 * u, open * u, dark); else R(mx - 2 * u, my, 2 * u, u, dark);
        if (Math.abs(o.hy - o.ty) > u) { cx.globalAlpha = alpha(o) * 0.8; cx.fillStyle = o.col; cx.fillRect(mx, Math.min(o.hy, o.ty), u * 0.6, Math.abs(o.hy - o.ty)); }
        if (o.sounding) { cx.globalAlpha = alpha(o) * (1 - o.prog) * 0.9; R(mx + 0.5 * u, o.ty - u / 2, 1.5 * u, u, o.col); }
      });
    }

    if (mode === 'B') { // fixed seats in voice order; instrument neck points at the line; a string joins it to the note
      const all = f.voices.flat(); let lo = 1e9, hi = -1e9; for (const n of all) { const y = yOf(n[3]); lo = Math.min(lo, y); hi = Math.max(hi, y); }
      V.forEach(o => {
        const seat = nv === 1 ? (lo + hi) / 2 : lo + (hi - lo) * (o.v / (nv - 1));
        cx.globalAlpha = alpha(o);
        const bx = px - 22 * u, by = seat; // body origin (chest)
        const robe = mix(o.col, 0.6), skin = mix(o.col, 0.95), dark = mix(o.col, 0.35), wood = mix(o.col, 0.8);
        const bb = 1 + 0.03 * breath;
        R(bx, by - 6 * u, 5 * u, 5 * u, skin); R(bx - u, by - 7 * u, 5 * u, 2 * u, dark); R(bx + 3 * u, by - 5 * u, u, u, dark);
        R(bx - u, by - u, 7 * u, 10 * u * bb, robe);
        // instrument: body under the chin, neck to the right toward the line
        R(bx + 5 * u, by - u, 6 * u, 4 * u, wood); R(bx + 11 * u, by, 9 * u, u, wood); R(bx + 19 * u, by - u, u, 3 * u, dark);
        // bow: crosses the instrument; slides with the note's progress, direction alternating per note
        const dir = (o.k & 1) ? 1 : -1; const off = o.sounding ? dir * (o.prog - 0.5) * 8 * u : 0;
        cx.fillStyle = dark; cx.save(); cx.translate(bx + 8 * u + off, by + u); cx.rotate(-0.5); cx.fillRect(-7 * u, 0, 14 * u, u * 0.6); cx.restore();
        R(bx + 6 * u + off, by + 3 * u, 2 * u, 2 * u, skin); // bow hand
        // string to the note at the line
        cx.globalAlpha = alpha(o) * (o.sounding ? 0.9 : 0.35); cx.strokeStyle = o.col; cx.lineWidth = o.me ? u * 0.8 : u * 0.5;
        cx.beginPath(); cx.moveTo(bx + 20 * u, by); cx.quadraticCurveTo(px - 4 * u, by, px - u, o.ty); cx.stroke();
        if (o.sounding) { cx.globalAlpha = alpha(o) * (1 - o.prog); R(px - 2 * u, o.ty - u / 2, 2 * u, u, o.col); }
      });
    }

    if (mode === 'C') { // body at the register band; arm (and mallet) reaches the exact pitch at the line
      V.slice().sort((a, b) => a.me - b.me).forEach(o => {
        cx.globalAlpha = alpha(o);
        const robe = mix(o.col, 0.6), skin = mix(o.col, 0.95), dark = mix(o.col, 0.35);
        const bx = px - 16 * u - o.v * 6 * u, by = o.band; // stagger depth so stacked bodies do not merge
        const bb = 1 + 0.03 * breath;
        R(bx, by - 7 * u, 5 * u, 5 * u, skin); R(bx - u, by - 8 * u, 5 * u, 2 * u, dark); R(bx + 3 * u, by - 6 * u, u, u, dark);
        R(bx - u, by - 2 * u, 7 * u, 6 * u * bb, robe);
        // arm from shoulder to the pitch; a struck note lifts the hand one unit, then it settles over the note
        const sh = { x: bx + 5 * u, y: by - u };
        const lift = o.sounding && o.onsetAge < 0.12 ? -u : 0;
        const hand = { x: px - 3 * u, y: o.y + lift };
        cx.strokeStyle = robe; cx.lineWidth = 2 * u; cx.lineCap = 'butt';
        const el = { x: (sh.x + hand.x) / 2 - 2 * u, y: (sh.y + hand.y) / 2 + 2 * u };
        cx.beginPath(); cx.moveTo(sh.x, sh.y); cx.lineTo(el.x, el.y); cx.lineTo(hand.x, hand.y); cx.stroke();
        R(hand.x - u, hand.y - u, 3 * u, 2 * u, skin);
        if (o.sounding) { cx.globalAlpha = alpha(o) * (1 - o.prog) * 0.9; R(px - u, o.ty - u / 2, u, u, o.col); }
      });
    }
    cx.restore(); cx.globalAlpha = 1;
  }
  requestAnimationFrame(frame);
  window.__bbxInfo = { ok: true };
})();
