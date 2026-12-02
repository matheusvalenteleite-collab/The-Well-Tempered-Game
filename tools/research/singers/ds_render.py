# Render one sung line of the game's score through a DiffSinger ONNX voicebank (Chiaki), offline.
# D1321 (research prototype; the game does not use it). The voicebank is downloaded, never committed:
#   curl -L -o Chiaki.zip https://huggingface.co/chiakic/chiaki-diffsinger/resolve/main/Chiaki.zip && unzip Chiaki.zip -d vb
#   (terms: vb/Chiaki/terms.txt; credit "Vocal: Chiaki"). pip install onnxruntime numpy.
# The score: node dump.cjs kyrie.json (a vite dev server on port 5300). Then e.g. Soprano I, bars 28-40:
#   python3 -I ds_render.py kyrie.json vb/Chiaki 7 28 40 out.wav [expr=0.35] [tuning=440]
# usage: python3 -I ds_render.py <kyrie.json> <voicebank dir> <voice idx> <fromBar> <toBar> <out.wav> [options as k=v]
import sys, json, numpy as np, onnxruntime as ort, wave
kj, VB, V, B0, B1, OUT = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5]), sys.argv[6]
OPT = dict(a.split('=') for a in sys.argv[7:])
SR, HOP = 44100, 512; FR = SR / HOP
d = json.load(open(kj)); tpq, bpm = d['tpq'], d['bpm']
bars = {x['n']: x['on'] for x in d['bars']}
a, z = bars[B0], bars[B1 + 1]
sec = lambda t: (t - a) / tpq * 60 / bpm
vo = d['voices'][V]
notes = [n for n in vo['notes'] if a <= n[0] < z]
syls = [s for s in vo['lyrics'] if a <= s['on'] < z]
# tuning: A = 415 Vallotti (the game's CAPELLA default), cents from equal temperament by pitch class from C
VALL = [5.9, 0, 2.0, 3.9, -2.0, 7.8, -2.0, 3.9, 2.0, 0, 5.9, -3.9]
A_SHIFT = 12 * np.log2(d['tuning']['a'] / 440) if OPT.get('tuning', '415') == '415' else 0
tune = lambda m: m + A_SHIFT + (VALL[m % 12] - VALL[9]) / 100
MAP = {'k': ['k'], 't': ['t'], 'p': ['p'], 'g': ['g'], 'd': ['d'], 'b': ['b'], 's': ['s'], 'ts': ['ts'], 'f': ['f'], 'v': ['v'], 'h': ['h'], 'm': ['m'], 'n': ['n'], 'l': ['l'], 'r': ['r'], 'j': ['j']}
E = OPT.get('e', 'e'); O = OPT.get('o', 'o')
VOW = {'a': 'a', 'e': E, 'i': 'i', 'o': O, 'u': 'u'}
P = json.load(open(f'{VB}/files/phonemes.json')); L = json.load(open(f'{VB}/files/languages.json'))
LA = L['la']
def tok(ph): return P[ph] if ph in P else P['la/' + ph]
# Build "words" DiffSinger-style: each syllable's vowel starts on its note; its onset consonants close the previous word.
# groups: list of (start_sec, end_sec, [notes], vowel, onset, coda)
words = []  # each: dict(ph=[...], dur_frames, midi for ph)
groups = []
for s in syls:
    ns = [n for n in notes if s['on'] <= n[0] < s['end']]
    groups.append(dict(t0=sec(s['on']), t1=sec(s['end']), notes=ns, sung=s['sung'], text=s['text'], joined=s['joined']))
syl_joined = lambda g: g['joined']
# phrase breaks: a gap between syllables => SP (or AP breath if gap >= 0.25 s)
seq = []  # list of words: (phonemes, frames, ph_midi)
t_cursor = 0.0
lead = 0.6  # silence before the first sound
items = []  # (kind, t0, t1, data)
prev_end = None
for g in groups:
    if prev_end is None or g['t0'] - prev_end > 1e-6:
        items.append(('rest', prev_end if prev_end is not None else -lead, g['t0']))
    items.append(('syl', g['t0'], g['t1'], g))
    prev_end = g['t1']
items.append(('rest', prev_end, prev_end + 0.8, 'end'))
# words: rest word = [SP or AP] + onset of next syllable; syl word = [vowel] + coda + onset of next syllable (if adjacent)
ph_seq, ph_lang, word_div, word_dur, ph_midi_of_word = [], [], [], [], []
note_midi, note_dur = [], []
fr = lambda t: int(round((t + lead) * FR))
for i, it in enumerate(items):
    nxt = items[i + 1] if i + 1 < len(items) else None
    on_next = [x for x in (nxt[3]['sung']['onset'] if nxt and nxt[0] == 'syl' else [])]
    if it[0] == 'rest':
        brk = 'AP' if (len(it) == 3 and it[2] - it[1] >= 0.25 and i > 0 and OPT.get('breath', '1') == '1') else 'SP'
        phs = [brk] + [MAP[c][0] for c in on_next]
        if i > 0 and brk == 'AP': phs = ['SP'] + phs
        m = (nxt[3]['notes'][0][2] if nxt and nxt[0] == 'syl' else 60)
        word_div.append(len(phs)); word_dur.append(fr(it[2]) - fr(it[1])); ph_seq += phs
        ph_midi_of_word.append([m] * len(phs))
        note_midi.append(0.0); note_dur.append(fr(it[2]) - fr(it[1]))
    else:
        g = it[3]; sg = g['sung']
        phs = [VOW[sg['vowel']]] + ([VOW[sg['glide']]] if sg.get('glide') else []) + [MAP[c][0] for c in sg['coda']] + [MAP[c][0] for c in on_next]
        if nxt and nxt[0] == 'syl' and not on_next and not g['text'].endswith('-') and not syl_joined(g) and OPT.get('glottal', '1') == '1': phs.append('cl')
        # a vowel-initial syllable after a word end gets the clean onset Chiaki's phonemizer adds (vf) only at phrase start
        word_div.append(len(phs)); word_dur.append(fr(it[2]) - fr(it[1])); ph_seq += phs
        ph_midi_of_word.append([g['notes'][0][2]] * len(phs))
        for n in g['notes']:
            note_midi.append(tune(n[2])); note_dur.append(fr(sec(n[0] + n[1])) - fr(sec(n[0])))
        # if the syllable's span is longer than its notes (shouldn't be), pad the last
        tot = sum(fr(sec(n[0] + n[1])) - fr(sec(n[0])) for n in g['notes']); diff = word_dur[-1] - tot
        note_dur[-1] += diff
tokens = np.array([[tok(p) for p in ph_seq]], np.int64)
langs = np.array([[0 if p in ('SP', 'AP') else LA for p in ph_seq]], np.int64)
print('phonemes', ' '.join(ph_seq))
sess = lambda f: ort.InferenceSession(f'{VB}/{f}', providers=['CPUExecutionProvider'])
emb = np.fromfile(f'{VB}/embeds/chiaki.emb', np.float32).reshape(1, 384)
# 1) durations
lin = sess('files/linguistic-dur.onnx')
enc, mask = lin.run(None, {'tokens': tokens, 'languages': langs, 'word_div': np.array([word_div], np.int64), 'word_dur': np.array([word_dur], np.int64)})
ph_midi = np.array([[m for w in ph_midi_of_word for m in w]], np.int64)
dur = sess('files/dur.onnx').run(None, {'encoder_out': enc, 'x_masks': mask, 'ph_midi': ph_midi, 'spk_embed': np.repeat(emb[None], tokens.shape[1], 1)})[0][0]
# fit each word: the first phoneme (vowel / rest) takes what the following consonants leave, consonants at most 45% of the word
ph_dur = []; k = 0
for wd, wf in zip(word_div, word_dur):
    pr = dur[k:k + wd].astype(float); k += wd
    cons = pr[1:]
    cap = 0.45 * wf
    if cons.sum() > cap and cons.sum() > 0: cons = cons * cap / cons.sum()
    cons = np.minimum(cons, float(OPT.get("cmax", 11)))
    cons = np.maximum(np.round(cons), 1)
    first = wf - cons.sum()
    ph_dur += [int(first)] + [int(c) for c in cons]
ph_dur = np.array([ph_dur], np.int64); NF = int(ph_dur.sum())
assert NF == sum(note_dur), (NF, sum(note_dur))
# 2) pitch
lp = sess('files/linguistic-pitch.onnx')
enc2, _ = lp.run(None, {'tokens': tokens, 'languages': langs, 'ph_dur': ph_dur})
nm = np.array(note_midi, np.float32)
# rests: carry the neighbour's pitch for the initial curve
for i in range(len(nm)):
    if nm[i] == 0: nm[i] = next((x for x in nm[i:] if x), next((x for x in nm[::-1] if x), 60))
base = np.repeat(nm, note_dur).astype(np.float32)[None]
steps_p = int(OPT.get('psteps', 10))
pitch = sess('files/pitch.onnx').run(None, {'encoder_out': enc2, 'ph_dur': ph_dur, 'note_midi': nm[None], 'note_dur': np.array([note_dur], np.int64),
    'pitch': base, 'expr': np.full((1, NF), float(OPT.get('expr', 1.0)), np.float32), 'retake': np.ones((1, NF), bool), 'spk_embed': np.repeat(emb[None], NF, 1), 'steps': np.array(steps_p, np.int64)})[0]
if OPT.get('flat') == '1': pitch = base
cum = np.cumsum([0] + note_dur)
for i, m in enumerate(note_midi):
    if m:
        seg = pitch[0][cum[i] + (cum[i+1]-cum[i])//4: cum[i+1] - (cum[i+1]-cum[i])//4]
        if len(seg) and abs(np.median(seg) - m) > 0.25: print('pitch off', i, m, float(np.median(seg)))
# anchor: every note's middle exactly on its written (tuned) pitch; the model's scoops, vibrato and transitions kept
if OPT.get('anchor', '1') == '1':
    off = np.zeros(NF, np.float32)
    for i, m in enumerate(note_midi):
        seg = pitch[0][cum[i] + (cum[i+1]-cum[i])//4: cum[i+1] - (cum[i+1]-cum[i])//4]
        if m and len(seg): off[cum[i]:cum[i+1]] = m - np.median(seg)
    k = 5; off = np.convolve(np.pad(off, k, mode='edge'), np.ones(2*k+1)/(2*k+1), 'same')[k:-k]
    pitch = (pitch + off[None]).astype(np.float32)
# 3) variance
lv = sess('files/linguistic-variance.onnx')
enc3, _ = lv.run(None, {'tokens': tokens, 'languages': langs, 'ph_dur': ph_dur})
br, te = sess('files/variance.onnx').run(None, {'encoder_out': enc3, 'ph_dur': ph_dur, 'pitch': pitch.astype(np.float32), 'breathiness': np.zeros((1, NF), np.float32), 'tension': np.zeros((1, NF), np.float32),
    'retake': np.ones((1, NF, 2), bool), 'spk_embed': np.repeat(emb[None], NF, 1), 'steps': np.array(int(OPT.get('vsteps', 40)), np.int64)})
br = br + float(OPT.get('breath_add', 0)); te = te + float(OPT.get('tension_add', 0))
# 4) acoustic
f0 = (440 * 2 ** ((pitch - 69) / 12)).astype(np.float32)
mel = sess('files/acoustic.onnx').run(None, {'tokens': tokens, 'languages': langs, 'durations': ph_dur, 'f0': f0, 'tension': te.astype(np.float32), 'breathiness': br.astype(np.float32),
    'gender': np.full((1, NF), float(OPT.get('gender', 0)), np.float32), 'velocity': np.ones((1, NF), np.float32), 'spk_embed': np.repeat(emb[None], NF, 1),
    'depth': np.array(float(OPT.get('depth', 0.3)), np.float32), 'steps': np.array(int(OPT.get('asteps', 20)), np.int64)})[0]
wav = sess('dsvocoder/chiaki_vocoder_2026.11.1.onnx').run(None, {'mel': mel, 'f0': f0})[0][0]
wav = wav / max(1e-6, np.abs(wav).max()) * 0.89
with wave.open(OUT, 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((wav * 32767).astype(np.int16).tobytes())
json.dump({'phonemes': ph_seq, 'ph_dur': ph_dur[0].tolist(), 'lead': lead, 'pitch': pitch[0][::4].round(2).tolist()}, open(OUT + '.json', 'w'))
print('ok', OUT, len(wav) / SR, 's')
