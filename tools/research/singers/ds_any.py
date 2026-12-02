# D1325 (research prototype; the game does not use it): sing one line of the game's score through ANY OpenUtau-style DiffSinger
# voicebank (Chiaki, the UFR pack's singers, NEODIVA, Kouon, ...), reading the bank's own dsconfig.yaml files and feeding each ONNX
# model the inputs it declares.
# usage: python3 -I ds_any.py <score.json> <bank dir> <voice idx> <fromBar> <toBar> <out.wav> [k=v ...]
#   spk=<speaker name or emb path suffix>  lang=it|la|es|ja|...  (first available of la, it, es, ja, en by default)
#   syl=words|pop|swingle (words: the edition's underlay; pop/swingle: made-up syllables for wordless pieces)
#   expr, gender, tension, breath, velocity, shift (semitones), temper=vallotti|equal, a=415|440, voc=<vocoder onnx>
#   steps: psteps asteps vsteps; anchor=0 leaves the model's pitch unanchored
import sys, os, json, glob, wave, numpy as np, onnxruntime as ort, yaml
kj, VB, V, B0, B1, OUT = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5]), sys.argv[6]
OPT = dict(a.split('=', 1) for a in sys.argv[7:])
FALLBACK_VOC = OPT.get('fallback_voc', '')
SR, HOP = 44100, 512; FR = SR / HOP
d = json.load(open(kj)); tpq = d['tpq']
SA = d['secAt']; Q = tpq // 4
def absec(t):
    i = min(int(t // Q), len(SA) - 2); return SA[i] + (SA[i + 1] - SA[i]) * (t - i * Q) / Q
bar_on = {x['n']: x['on'] for x in d['bars']}
a = bar_on[B0]; z = bar_on.get(B1 + 1, d.get('length', 10 ** 9))
sec = lambda t: absec(t) - absec(a)
vo = d['voices'][V]
notes = [n for n in vo['notes'] if a <= n[0] < z]
# ---------- tuning ----------
VALL = [5.9, 0, 2.0, 3.9, -2.0, 7.8, -2.0, 3.9, 2.0, 0, 5.9, -3.9]
AHZ = float(OPT.get('a', d.get('tuning', {}).get('a', 440)))
EQ = OPT.get('temper', 'vallotti') == 'equal'
SHIFT = int(OPT.get('shift', 0))
tune = lambda m: m + SHIFT + 12 * np.log2(AHZ / 440) + (0 if EQ else (VALL[m % 12] - VALL[9]) / 100)
# ---------- syllables ----------
def made_up(style):
    """Wordless lines: one syllable a note. pop: 'da' on a fresh start, 'la' within a stepwise run, the line's vowel by its register;
    swingle: 'da'/'ba' alternating in quick notes, 'dm' in the bass. A rest of an eighth or more ends a phrase (closed with 'm' in the bass)."""
    out = []; lowest = V == max(i for i, x in enumerate(d['voices']) if x['notes'])
    vow = OPT.get('vowel') or ('u' if lowest else 'a')
    k = 0
    for i, n in enumerate(notes):
        prev = notes[i - 1] if i else None
        nxt = notes[i + 1] if i + 1 < len(notes) else None
        fresh = prev is None or n[0] - (prev[0] + prev[1]) >= tpq // 4
        quick = n[1] <= tpq // 2
        if len(n) > 4 and n[4] == 'm':
            on = []  # D1347: a realised ornament's later notes, one vowel (a melisma: no new syllable)
        elif style == 'plain':
            on = []
        elif style == 'pop':
            on = ['d'] if fresh or not quick or abs(n[2] - prev[2]) > 2 else ['l']
        else:
            k = 0 if fresh else k + 1
            on = ['d'] if fresh or not quick else (['b'] if k % 2 else ['d'])
        end = nxt is None or nxt[0] - (n[0] + n[1]) >= tpq // 2
        coda = ['m'] if (lowest and end and style != 'plain') else []
        out.append({'on': n[0], 'end': n[0] + n[1], 'text': '', 'joined': not end, 'sung': {'vowel': vow, 'onset': on, 'coda': coda}})
    return out
SYL = OPT.get('syl', 'words')
syls = [s for s in (vo.get('lyrics') or []) if a <= s['on'] < z] if SYL == 'words' else made_up(SYL)
# ---------- the bank ----------
def ycfg(p): return yaml.safe_load(open(p, encoding='utf-8')) if os.path.exists(p) else None
root = ycfg(f'{VB}/dsconfig.yaml')
sub = {k: ycfg(f'{VB}/{k}/dsconfig.yaml') for k in ('dsdur', 'dspitch', 'dsvariance')}
def rel(base, p): return os.path.normpath(os.path.join(base, p)) if p else None
def model(base, cfg, key): return rel(base, cfg.get(key)) if cfg and cfg.get(key) else None
def load_json(p): return json.load(open(p, encoding='utf-8'))
spk_pick = OPT.get('spk', '')
def emb_for(base, cfg, H):
    sp = (cfg or {}).get('speakers') or root.get('speakers') or []
    sp = [s for s in sp if s]
    choice = next((s for s in sp if spk_pick and spk_pick in s), sp[0] if sp else None)
    cands = [rel(base, choice + '.emb')] if choice else []
    cands += [rel(VB, choice + '.emb')] if choice else []
    cands += glob.glob(f'{base}/**/*{spk_pick}*.emb', recursive=True) + glob.glob(f'{VB}/**/*{spk_pick}*.emb', recursive=True)
    for c in cands:
        if c and os.path.exists(c): return np.fromfile(c, np.float32).reshape(1, H), c
    return None, None
BANK = {}
BANK['ac'] = dict(onnx=rel(VB, root['acoustic']), P=load_json(rel(VB, root['phonemes'])), L=load_json(rel(VB, root['languages'])) if root.get('languages') else {}, H=root.get('hidden_size', 256), cfg=root, base=VB)
for k, mk in (('dsdur', 'dur'), ('dspitch', 'pitch'), ('dsvariance', 'variance')):
    c = sub[k]
    if not c: continue
    base = f'{VB}/{k}'
    BANK[k] = dict(onnx=model(base, c, mk), lin=model(base, c, 'linguistic'), P=load_json(rel(base, c['phonemes'])), L=load_json(rel(base, c['languages'])) if c.get('languages') else {}, H=c.get('hidden_size', 256), cfg=c, base=base)
# language
langs_all = BANK['ac']['L']
pref = [OPT['lang']] if 'lang' in OPT else ['la', 'it', 'es', 'ja', 'en']
def has(P, lg): return any(k.startswith(lg + '/') for k in P)
LG = next((lg for lg in pref if has(BANK['ac']['P'], lg)), '')
# our phoneme names -> the bank's, with fallbacks (Japanese has no l or v)
FB = {'l': ['l', 'r'], 'r': ['r', 'rr', 'dx', 'l'], 'v': ['v', 'b', 'w'], 'ts': ['ts', 'z'], 'j': ['j', 'y', 'i'], 'cl': ['cl', 'Q'], 'h': ['h', 'hh'], 'e': ['e', 'eh'], 'o': ['o', 'ao', 'ow'], 'a': ['a', 'aa'], 'i': ['i', 'iy'], 'u': ['u', 'uw']}
def resolve(P, ph):
    if ph in ('SP', 'AP'): return ph if ph in P else None
    for c in FB.get(ph, [ph]):
        for n in ([f'{LG}/{c}'] if LG else []) + [c]:
            if n in P: return n
    return None
# ---------- words ----------
lead = 0.6
items = []; prev_end = None
for s in syls:
    ns = [n for n in notes if s['on'] <= n[0] < s['end']]
    if not ns: continue
    g = dict(t0=sec(s['on']), t1=sec(s['end']), notes=ns, sung=s['sung'], joined=s['joined'])
    if prev_end is None or g['t0'] - prev_end > 1e-6: items.append(('rest', prev_end if prev_end is not None else -lead, g['t0'], 'mid' if prev_end is not None else 'start'))
    items.append(('syl', g['t0'], g['t1'], g)); prev_end = g['t1']
items.append(('rest', prev_end, prev_end + 0.8, 'end'))
fr = lambda t: int(round((t + lead) * FR))
P0 = BANK['ac']['P']
words = []  # (phonemes, frames, midi)
note_midi, note_dur = [], []
for i, it in enumerate(items):
    nxt = items[i + 1] if i + 1 < len(items) else None
    on_next = nxt[3]['sung']['onset'] if nxt and nxt[0] == 'syl' else []
    if it[0] == 'rest':
        brk = ['SP', 'AP'] if (it[3] == 'mid' and it[2] - it[1] >= 0.25 and OPT.get('breath_ap', '1') == '1') else ['SP']
        phs = brk + list(on_next); m = nxt[3]['notes'][0][2] if nxt and nxt[0] == 'syl' else 60
        note_midi.append(0.0); note_dur.append(fr(it[2]) - fr(it[1]))
    else:
        g = it[3]; sg = g['sung']
        phs = [sg['vowel']] + ([sg['glide']] if sg.get('glide') else []) + list(sg['coda']) + list(on_next)
        if nxt and nxt[0] == 'syl' and not on_next and not g['joined'] and SYL == 'words': phs.append('cl')
        m = g['notes'][0][2]
        for n in g['notes']: note_midi.append(tune(n[2])); note_dur.append(fr(sec(n[0] + n[1])) - fr(sec(n[0])))
        note_dur[-1] += (fr(it[2]) - fr(it[1])) - sum(fr(sec(n[0] + n[1])) - fr(sec(n[0])) for n in g['notes'])
    phs = [p for p in phs if resolve(P0, p)]
    words.append((phs, fr(it[2]) - fr(it[1]), m))
ph_seq = [p for w in words for p in w[0]]
print('phonemes', LG or '(none)', ' '.join(ph_seq))
def toks(B):
    t = np.array([[B['P'][resolve(B['P'], p)] for p in ph_seq]], np.int64)
    lid = B['L'].get(LG, 0) if LG else 0
    l = np.array([[0 if p in ('SP', 'AP') else lid for p in ph_seq]], np.int64)
    return t, l
sess = lambda f: ort.InferenceSession(f, providers=['CPUExecutionProvider'])
def run(f, feed):
    s = sess(f); names = {i.name for i in s.get_inputs()}
    return s.run(None, {k: v for k, v in feed.items() if k in names})
word_div = np.array([[len(w[0]) for w in words]], np.int64); word_dur = np.array([[w[1] for w in words]], np.int64)
# 1) durations
ph_dur = []
B = BANK.get('dsdur')
if B:
    t, l = toks(B); e, _ = emb_for(B['base'], B['cfg'], B['H'])
    enc, mask = run(B['lin'], {'tokens': t, 'languages': l, 'word_div': word_div, 'word_dur': word_dur})
    ph_midi = np.array([[w[2] for w in words for _ in w[0]]], np.int64)
    feed = {'encoder_out': enc, 'x_masks': mask, 'ph_midi': ph_midi}
    if e is not None: feed['spk_embed'] = np.repeat(e[None], t.shape[1], 1)
    dur = run(B['onnx'], feed)[0][0]
else:
    dur = np.array([0 if p in ('SP', 'AP') or p in 'aeiou' else 6 for p in ph_seq], float)
k = 0
for (phs, wf, _) in words:
    pr = np.array(dur[k:k + len(phs)], float); k += len(phs)
    cons = np.minimum(pr[1:], float(OPT.get('cmax', 11)))
    if cons.sum() > 0.45 * wf: cons = cons * 0.45 * wf / cons.sum()
    cons = np.maximum(np.round(cons), 1)
    ph_dur += [int(wf - cons.sum())] + [int(c) for c in cons]
ph_dur = np.array([ph_dur], np.int64); NF = int(ph_dur.sum())
assert NF == sum(note_dur), (NF, sum(note_dur))
nm = np.array(note_midi, np.float32)
for i in range(len(nm)):
    if nm[i] == 0: nm[i] = next((x for x in nm[i:] if x), next((x for x in nm[::-1] if x), 60))
base_curve = np.repeat(nm, note_dur).astype(np.float32)[None]
# 2) pitch
pitch = base_curve
B = BANK.get('dspitch')
if B and OPT.get('flat') != '1':
    t, l = toks(B); e, _ = emb_for(B['base'], B['cfg'], B['H'])
    enc2, _ = run(B['lin'], {'tokens': t, 'languages': l, 'ph_dur': ph_dur, 'word_div': word_div, 'word_dur': word_dur})
    feed = {'encoder_out': enc2, 'ph_dur': ph_dur, 'note_midi': nm[None], 'note_dur': np.array([note_dur], np.int64), 'note_rest': np.array([[m == 0 for m in note_midi]], bool),
            'pitch': base_curve, 'expr': np.full((1, NF), float(OPT.get('expr', 1.0)), np.float32), 'retake': np.ones((1, NF), bool), 'steps': np.array(int(OPT.get('psteps', 10)), np.int64), 'speedup': np.array(10, np.int64)}
    if e is not None: feed['spk_embed'] = np.repeat(e[None], NF, 1)
    pitch = run(B['onnx'], feed)[0]
cum = np.cumsum([0] + note_dur)
if OPT.get('anchor', '1') == '1':
    off = np.zeros(NF, np.float32)
    for i, m in enumerate(note_midi):
        seg = pitch[0][cum[i] + (cum[i+1]-cum[i])//4: cum[i+1] - (cum[i+1]-cum[i])//4]
        if m and len(seg): off[cum[i]:cum[i+1]] = m - np.median(seg)
    kk = 5; off = np.convolve(np.pad(off, kk, mode='edge'), np.ones(2*kk+1)/(2*kk+1), 'same')[kk:-kk]
    pitch = (pitch + off[None]).astype(np.float32)
# 3) variance (breathiness, tension, voicing, energy) where the bank has it
curves = {}
B = BANK.get('dsvariance')
if B:
    t, l = toks(B); e, _ = emb_for(B['base'], B['cfg'], B['H'])
    enc3, _ = run(B['lin'], {'tokens': t, 'languages': l, 'ph_dur': ph_dur, 'word_div': word_div, 'word_dur': word_dur})
    s = sess(B['onnx']); ins = [i.name for i in s.get_inputs()]; outs = [o.name for o in s.get_outputs()]
    feed = {'encoder_out': enc3, 'ph_dur': ph_dur, 'pitch': pitch.astype(np.float32), 'steps': np.array(int(OPT.get('vsteps', 40)), np.int64), 'speedup': np.array(10, np.int64)}
    vnames = [n[:-5] for n in outs]
    for n in vnames: feed[n] = np.zeros((1, NF), np.float32)
    rt = [i for i in s.get_inputs() if i.name == 'retake']
    if rt: feed['retake'] = np.ones((1, NF, len(vnames)), bool) if len(rt[0].shape) == 3 else np.ones((1, NF), bool)
    if e is not None: feed['spk_embed'] = np.repeat(e[None], NF, 1)
    res = s.run(None, {k2: v for k2, v in feed.items() if k2 in ins})
    curves = dict(zip(vnames, res))
for n, key in (('tension', 'tension'), ('breathiness', 'breath')):
    if n in curves: curves[n] = curves[n] + float(OPT.get(key, 0))
    elif key in OPT: curves[n] = np.full((1, NF), float(OPT[key]), np.float32)
# 4) acoustic
B = BANK['ac']; t, l = toks(B); e, epath = emb_for(VB, root, B['H'])
f0 = (440 * 2 ** ((pitch - 69) / 12)).astype(np.float32)
s = sess(B['onnx']); ins = {i.name: i for i in s.get_inputs()}
md = float(root.get('max_depth', 1.0))
feed = {'tokens': t, 'languages': l, 'durations': ph_dur, 'f0': f0, 'gender': np.full((1, NF), float(OPT.get('gender', 0)), np.float32),
        'velocity': np.full((1, NF), float(OPT.get('velocity', 1)), np.float32), 'depth': np.array(min(md, float(OPT.get('depth', md))), np.float32),
        'steps': np.array(int(OPT.get('asteps', 20)), np.int64), 'speedup': np.array(10, np.int64)}
for n in ('tension', 'breathiness', 'voicing', 'energy'):
    if n in ins: feed[n] = curves.get(n, np.zeros((1, NF), np.float32)).astype(np.float32)
if e is not None: feed['spk_embed'] = np.repeat(e[None], NF, 1)
mel = s.run(None, {k2: v for k2, v in feed.items() if k2 in ins})[0]
# 5) vocoder: the bank's own, else the given fallback (a compatible 44.1 kHz, hop 512, 128-bin NSF-HiFiGAN)
voc = OPT.get('voc')
if not voc:
    vn = root.get('vocoder', '')
    c = [f'{VB}/{vn}.onnx', f'{VB}/dsvocoder/{vn}.onnx'] + glob.glob(f'{VB}/dsvocoder/**/*.onnx', recursive=True) + glob.glob(f'{VB}/{vn}/*.onnx')
    for yv in glob.glob(f'{VB}/dsvocoder/**/vocoder.yaml', recursive=True) + glob.glob(f'{VB}/{vn}/vocoder.yaml') + glob.glob(f'{VB}/dsvocoder/{vn}/vocoder.yaml'):
        c.insert(0, rel(os.path.dirname(yv), ycfg(yv)['model']))
    voc = next((x for x in c if x and os.path.exists(x)), FALLBACK_VOC)
# D1347: in chunks of CH frames (about 23 s) overlapping by OV, crossfaded: a whole fugue at once took about 7 GB (the vocoder is local)
vs, CH, OV = sess(voc), 2000, 64
NFm = mel.shape[1]
if NFm <= CH:
    wav = vs.run(None, {'mel': mel, 'f0': f0})[0][0]
else:
    wav = np.zeros(NFm * HOP, np.float32); a0 = 0
    while a0 < NFm:
        b0 = min(NFm, a0 + CH)
        lo = max(0, a0 - OV)
        part = vs.run(None, {'mel': np.ascontiguousarray(mel[:, lo:b0]), 'f0': np.ascontiguousarray(f0[:, lo:b0])})[0][0]
        s0 = lo * HOP; part = part[: (b0 - lo) * HOP]
        if lo < a0:
            k = (a0 - lo) * HOP; ramp = np.linspace(0, 1, k, dtype=np.float32)
            wav[s0:s0 + k] = wav[s0:s0 + k] * (1 - ramp) + part[:k] * ramp
            wav[s0 + k:s0 + len(part)] = part[k:]
        else:
            wav[s0:s0 + len(part)] = part
        a0 = b0
wav = wav / max(1e-6, np.abs(wav).max()) * 0.89
with wave.open(OUT, 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((wav * 32767).astype(np.int16).tobytes())
print('ok', OUT, round(len(wav) / SR, 1), 's', 'speaker', epath, 'vocoder', os.path.basename(voc))
