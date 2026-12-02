"""D1376: one line of a whole piece, at one tempo step, through MIDI-DDSP (strings: violin, viola, cello), on the game's own clock.
usage (the venv in README.md): python render_piece.py <score dir (tools/playback/popchoir/score.cjs)> <out dir> <piece id> <step> <voice>
The notes are the game's (ornaments realised as the game realises them, a chord reduced to its top note: score.cjs); the chord's other notes
(<id>-<step>-div<v>.json) are rendered as a second monophonic track by the same instrument and added (a divisi). Times from the game's clock
(secAt, the final ritard included), plus LEAD_IN: the file starts 0.6 s before tick 0 (as POP CHOIR's). Writes <out>/<voice>-<step>.wav, 16 kHz mono."""
import sys, os, json, time
os.environ.setdefault('PROTOCOL_BUFFERS_PYTHON_IMPLEMENTATION', 'python'); os.environ.setdefault('TF_CPP_MIN_LOG_LEVEL', '3')
import numpy as np, pretty_midi, soundfile as sf
from midi_ddsp import load_pretrained_model, synthesize_midi
sd, out, pid, step, voice = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4], int(sys.argv[5])
PROG = [40, 41, 42]; LEAD_IN = 0.6; SR = 16000
os.makedirs(out, exist_ok=True)
def clock(d):
    s = d['secAt']; q = d['tpq'] / 4
    return lambda t: float(np.interp(t / q, np.arange(len(s)), s)) + LEAD_IN
def track(d, v, name):
    sec = clock(d); notes = d['voices'][v]['notes']
    pm = pretty_midi.PrettyMIDI(initial_tempo=60); ins = pretty_midi.Instrument(program=PROG[v])
    for on, du, p, *_ in notes: ins.notes.append(pretty_midi.Note(velocity=80, pitch=int(p), start=sec(on), end=sec(on + du)))
    pm.instruments.append(ins); path = f'{out}/{name}.mid'; pm.write(path); return path, len(notes)
sg, eg = load_pretrained_model()
def render(path):
    r = synthesize_midi(sg, eg, path, output_dir=None, display_progressbar=False)
    s = r['stem_audio']; return np.asarray(s[0] if isinstance(s, (list, tuple)) else list(s.values())[0]).reshape(-1)
d = json.load(open(f'{sd}/{pid}-{step}.json')); t0 = time.time()
path, n = track(d, voice, f'v{voice}-{step}'); lw = f'{out}/v{voice}-{step}.line.wav'; y = sf.read(lw)[0].astype(np.float32) if os.path.exists(lw) else render(path);  # (a kept line is reused) print('line', n, 'notes', round(time.time() - t0), 's', flush=True); sf.write(f'{out}/v{voice}-{step}.line.wav', y, SR)  # (kept: a divisi's failure loses nothing)
dv = f'{sd}/{pid}-{step}-div{voice}.json'
if os.path.exists(dv):
    dd = json.load(open(dv)); notes = dd['voices'][voice]['notes']; sec = clock(dd)
    for k, grp in enumerate(sorted({n[0] for n in notes})):
        pass
    # the divisi's notes, one monophonic track per extra voice of the chord (notes sharing an onset go to different tracks)
    by = {}
    for n in notes: by.setdefault(n[0], []).append(n)
    layers = []
    for on in sorted(by):
        for i, n in enumerate(by[on]):
            while len(layers) <= i: layers.append([])
            layers[i].append(n)
    for i, L in enumerate(layers):
        t_start = sec(L[0][0]) - 0.4
        pm = pretty_midi.PrettyMIDI(initial_tempo=60); ins = pretty_midi.Instrument(program=PROG[voice])
        for on, du, p, *_ in L: ins.notes.append(pretty_midi.Note(velocity=80, pitch=int(p), start=sec(on) - t_start, end=sec(on + du) - t_start))
        pm.instruments.append(ins); p2 = f'{out}/v{voice}-{step}-div{i}.mid'; pm.write(p2); z = render(p2)
        a = int(t_start * SR); y = np.pad(y, (0, max(0, a + len(z) - len(y)))); y[a:a + len(z)] += z[:len(y) - a]
        print('divisi layer', i, len(L), 'notes', flush=True)
sf.write(f'{out}/v{voice}-{step}.wav', y, SR); print('done', len(y) / SR, 's audio', round(time.time() - t0), 's CPU', flush=True)
