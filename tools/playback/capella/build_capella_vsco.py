"""build_capella_vsco.py <VSCO-2-CE dir> <out dir>: D1275, CAPELLA's orchestra: two straight-toned (non-vibrato) sets.

Source: VSCO 2: Community Edition (Versilian Studios / Sam Gossner; CC0 1.0, credit asked: github.com/sgossner/VSCO-2-CE):
- capViolone/: Strings/Solo Contrabass/SusNV, BKCtbss_SusNV_<name>_v3_rr1.wav (sustain, NON-VIBRATO, the loud layer for the
  16' line's body): the violone of a Baroque band, an octave under the continuo cello.
- capFluteNV/: Woodwinds/Flute/susNV, LDFlute_susNV_<name>_v1_1.wav (sustain, NON-VIBRATO, the soft layer: darker, breathier,
  the nearest straight flute to a traverso the free libraries hold).
Why these: their vibrato measured (a 10 ms pitch track, the residual about a 0.5 s running mean, 0.3-2.5 s into each note):
the contrabass ±1.4 cents and the flute ±0.5, against ±6.5 for the vibrato flute the trial used (VSO2) and ±3-12 for every
bowed string set the game has (D1275). VSCO's names are an octave off: every file is renamed by the pitch it sounds (the flute's
measured; the contrabass's by its name an octave up, as its upper notes measure). Each note as build_brass.py makes its notes: mono, its onset 1 ms before the attack, held to 4.3 s, its steady
K-weighted RMS to build_brass.py's TARGET × 3.5 (+11 dB: the level of the consort's and the trio's sets, about -15 LUFS a note), peaks under -1 dBFS, tuning printed as cents for sampled.ts. Then transcode.mjs.

Run: python3 -I tools/playback/capella/build_capella_vsco.py <VSCO-2-CE dir> public/samples
"""
import sys, os, re, json, glob, subprocess
import numpy as np

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "brass"))
import build_brass as B  # noqa: E402

SETS = {
    "capViolone": ("Strings/Solo Contrabass/SusNV", r"BKCtbss_SusNV_(.+)_v3_rr1\.wav$", 3.5, 12),
    "capFluteNV": ("Woodwinds/Flute/susNV", r"LDFlute_susNV_(.+)_v1_1\.wav$", 3.5, None),
}


def pitch(y):
    """The MIDI note a recording sounds: the autocorrelation's period over 0.4-1.6 s, searched 25 Hz-2.5 kHz."""
    seg = y[int(0.4 * B.SR) : int(1.6 * B.SR)]
    seg = seg - seg.mean()
    n = len(seg)
    X = np.fft.rfft(seg, 2 * n)
    ac = np.fft.irfft(X * np.conj(X))
    lo, hi = int(B.SR / 2500), int(B.SR / 25)
    a = ac[lo:hi]
    # the first peak within 90% of the largest (not a sub-octave)
    k = lo + int(np.argmax(a > 0.9 * a.max()))
    while k + 1 < hi and ac[k + 1] > ac[k]:
        k += 1
    return int(round(69 + 12 * np.log2(B.SR / k / 440)))


def name_midi(n):
    k = re.match(r"([A-G])(#?)(-?\d)$", n)
    return "C D EF G A B".index(k.group(1)) + (1 if k.group(2) else 0) + 12 * (int(k.group(3)) + 1)


def main():
    src, out = sys.argv[1], sys.argv[2]
    result = {}
    for name, (sub, pat, gain, by_name) in SETS.items():
        folder = os.path.join(out, name)
        os.makedirs(folder, exist_ok=True)
        cents, peaks, seen = {}, [], {}
        for path in sorted(glob.glob(os.path.join(src, sub, "*.wav"))):
            hit = re.search(pat, os.path.basename(path))
            if not hit:
                continue
            x = B.decode(path)
            y = x[B.onset(x) :]
            # The contrabass's lowest fundamentals are too weak for the autocorrelation: its names are read, an octave up
            # (measured on its upper seven: every one sounds an octave over its name; the cents below confirm each).
            m = name_midi(hit.group(1)) + by_name if by_name is not None else pitch(y)
            if m in seen:
                print(f"  {name}: {os.path.basename(path)} sounds {B.fname(m)}, already from {seen[m]}: skipped", file=sys.stderr)
                continue
            seen[m] = os.path.basename(path)
            z = B.extend(y)
            z = z / B.kw_rms(z[int(0.25 * B.SR) : int(1.0 * B.SR)]) * B.TARGET * gain
            if np.abs(z).max() > 10 ** (-1 / 20):
                z *= 10 ** (-1 / 20) / np.abs(z).max() * 0.99
            peaks.append(float(np.abs(z).max()))
            tmp = os.path.join(folder, "_t.f32")
            z.astype(np.float32).tofile(tmp)
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(B.SR), "-ac", "1", "-i", tmp, "-codec:a", "libmp3lame", "-b:a", "80k", os.path.join(folder, B.fname(m) + ".mp3")], check=True)
            os.remove(tmp)
            seg = z[int(0.4 * B.SR) : int(1.6 * B.SR)]
            cents[B.fname(m)] = round(float(1200 * np.log2(B.f0(seg, B.hz(m)) / B.hz(m))), 1)
            print(f"  {name}: {os.path.basename(path)} -> {B.fname(m)} ({cents[B.fname(m)]:+.1f} c)", file=sys.stderr)
        result[name] = cents
        print(f"{name}: loudest peak {20 * np.log10(max(peaks)):.1f} dBFS, {len(cents)} notes", file=sys.stderr)
    print(json.dumps(result))


if __name__ == "__main__":
    main()
