#!/usr/bin/env python3
# D1124: loudness of the Schübler renders (render.cjs's .f32, stereo 32 kHz), full range and through the phone model of
# tools/touch/bass-phone/measure.py (mono, two 2nd-order 600 Hz high-passes; ffmpeg ebur128 integrated, LUFS).
# For each clip with solo renders: each line alone and the bass gap (the loudest other line alone minus the bass alone, LU).
# usage: python3 -I measure.py <renders dir>
import sys, os, re, subprocess, json

D = sys.argv[1]

def lufs(path, phone):
    af = ('pan=mono|c0=0.5*c0+0.5*c1,highpass=f=600,highpass=f=600,' if phone else '') + 'ebur128'
    out = subprocess.run(['ffmpeg', '-nostats', '-f', 'f32le', '-ar', '32000', '-ac', '2', '-i', path, '-af', af, '-f', 'null', '-'], capture_output=True, text=True).stderr
    m = re.findall(r'I:\s+(-?[\d.]+|-inf) LUFS', out)
    return float(m[-1]) if m and m[-1] != '-inf' else -99.0

res = {}
for f in sorted(os.listdir(D)):
    if f.endswith('.f32'):
        p = os.path.join(D, f)
        res[f[:-4]] = {'full': lufs(p, False), 'phone': lufs(p, True)}
print(json.dumps(res, indent=0))
clips = sorted({re.sub(r'-solo\d$', '', k) for k in res if '-solo' in k})
for c in clips:
    solos = sorted((int(k[-1]), v) for k, v in res.items() if k.startswith(c + '-solo'))
    bass = solos[-1][1]
    others = [v for _, v in solos[:-1]]
    print(f"{c}: lines alone (phone LUFS) {[round(v['phone'], 1) for _, v in solos]}; full {[round(v['full'], 1) for _, v in solos]}; "
          f"bass gap phone {max(o['phone'] for o in others) - bass['phone']:.1f} LU, full {max(o['full'] for o in others) - bass['full']:.1f} LU")
