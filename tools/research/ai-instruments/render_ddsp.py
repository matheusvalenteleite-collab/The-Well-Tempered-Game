"""D1375 (research trial, the game does not use it): renders a piece's lines one by one with Google Magenta's MIDI-DDSP (Apache 2.0).
usage (the venv in README.md): python render_ddsp.py <piece.json (dump.cjs)> <out dir> [to_tick]
Each voice -> a monophonic MIDI at the game's tempo (exact notes, no added notes, durations clipped at to_tick) -> one wav per (ensemble, voice),
16 kHz mono (MIDI-DDSP's own rate), as the model sings it (expression generator on: its own vibrato, dynamics and articulation choices)."""
import sys, os, json, time
os.environ.setdefault('PROTOCOL_BUFFERS_PYTHON_IMPLEMENTATION', 'python'); os.environ.setdefault('TF_CPP_MIN_LOG_LEVEL', '3')
import numpy as np, pretty_midi, soundfile as sf
from midi_ddsp import load_pretrained_model, synthesize_midi
piece, out = sys.argv[1], sys.argv[2]; TO = int(sys.argv[3]) if len(sys.argv) > 3 else 10**9
d = json.load(open(piece)); os.makedirs(out, exist_ok=True)
sec = lambda t: t / d['tpq'] * 60 / d['bpm']
ENS = {'strings': [('violin', 40), ('viola', 41), ('cello', 42)], 'winds': [('flute', 73), ('oboe', 68), ('bassoon', 70)]}
t0 = time.time(); sg, eg = load_pretrained_model(); print('model loaded', round(time.time() - t0, 1), 's', flush=True)
for ens, insts in ENS.items():
    for v, (name, prog) in enumerate(insts):
        notes = [n for n in d['voices'][v] if n[0] < TO]
        pm = pretty_midi.PrettyMIDI(initial_tempo=d['bpm']); ins = pretty_midi.Instrument(program=prog)
        for on, du, pitch, *_ in notes:
            ins.notes.append(pretty_midi.Note(velocity=80, pitch=int(pitch), start=sec(on), end=sec(min(on + du, TO))))
        pm.instruments.append(ins); mid = f'{out}/{ens}-{name}.mid'; pm.write(mid)
        t1 = time.time(); r = synthesize_midi(sg, eg, mid, output_dir=None, display_progressbar=False)
        a = np.asarray(r['stem_audio'][0] if isinstance(r['stem_audio'], (list, tuple)) else list(r['stem_audio'].values())[0]).reshape(-1)
        sf.write(f'{out}/{ens}-{name}.wav', a, 16000); print(ens, name, len(notes), 'notes', round(len(a) / 16000, 1), 's audio', round(time.time() - t1, 1), 's CPU', flush=True)
