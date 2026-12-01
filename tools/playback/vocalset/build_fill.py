"""Borrowed notes: the notes of the vowel sets that build_vowels.py had to shift by more than 3 semitones from the
main singer's takes, rebuilt from another VocalSet singer of the same voice type who sang near the pitch.
python -I build_fill.py SEGS.json OUT_DIR      (SEGS.json: segs2.py's notes of the main four and of the borrowed singers' files)

For every (set, note, singer) of `FILL`, `build_vowels.py` is run in its fill mode (FROM=singer NOTES=note): the takes of
that singer on that vowel, the same chain, K-weighted loudness of the main singer's set, then a mild EQ
(`fill_eq`: half of the gap in the harmonics' envelope, on a 24-point log grid 250 Hz-6 kHz, within +-2.5 dB, smooth,
zero-phase; never a formant shift) toward the mean envelope of the main singer's three nearest published notes of the
same vowel. The file is written to OUT_DIR/<singer>/<set>/<note>.mp3; copy it over public/samples/<set>/ and run
transcode.mjs and sample-manifest.mjs (the bytes and so the manifest's lengths change; the note lists do not).

A borrowed note replaced the main singer's only where (measured, `judge`): its median |shift| was at least 1 semitone less,
and its envelope distance to the neighbours (after the EQ, RMS dB over the grid) at most 1.5 dB over the main singer's note.
Several singers were tried per note (f1, f2, f9 for the soprano's top; m7, m9 for the tenor's A4/G4; m4, m5, m6 for the
bass's E4/F#4); the best by distance + 0.6 x shift won. Not helped by anyone: the alto's F3, G3 (no VocalSet woman sings
below C4) and the bass's D2, G#2 (none lower than m8's F2); kept as they were, with the soprano's E5 on e and the bass's E4 on a
(no singer with less shift and as near a colour).
Record (set, note, singer; was -> now):
"""
import os, subprocess, sys

FILL = [
    ("voxBas_a", "Fs4", "m4"),  # shift 6 (median 6) -> median 1 of 3 takes; level +1.3 dB; EQ max 2.5 / rms 1.89 dB toward D4+C4+As3; envelope distance to neighbours 6.7 -> 4.95 dB
    ("voxSop_a", "A5", "f2"),  # shift 4 (median 4) -> median 3 of 7 takes; level +0.8 dB; EQ max 2.5 / rms 1.81 dB toward Gs5+Fs5+E5; envelope distance to neighbours 3.6 -> 3.59 dB
    ("voxSop_e", "A5", "f1"),  # shift 5 (median 6) -> median 4 of 10 takes; level +1.6 dB; EQ max 2.5 / rms 1.64 dB toward Fs5+D5+C5; envelope distance to neighbours 4.9 -> 2.92 dB
    ("voxSop_e", "Gs5", "f1"),  # shift 4 (median 6) -> median 3 of 10 takes; level +1.8 dB; EQ max 2.5 / rms 1.56 dB toward Fs5+D5+C5; envelope distance to neighbours 3.8 -> 3.15 dB
    ("voxSop_i", "A5", "f2"),  # shift 6 (median 6.5) -> median 3 of 10 takes; level +2.2 dB; EQ max 2.5 / rms 1.55 dB toward Fs5+E5+D5; envelope distance to neighbours 4.1 -> 2.78 dB
    ("voxSop_i", "Gs5", "f2"),  # shift 5 (median 7) -> median 2 of 10 takes; level +2.3 dB; EQ max 2.5 / rms 1.58 dB toward Fs5+E5+D5; envelope distance to neighbours 3.6 -> 3.28 dB
    ("voxSop_o", "A5", "f9"),  # shift 5 (median 7) -> median 4 of 5 takes; level +0.8 dB; EQ max 2.5 / rms 1.44 dB toward Fs5+E5+D5; envelope distance to neighbours 4.7 -> 3.42 dB
    ("voxSop_o", "Gs5", "f9"),  # shift 4 (median 7) -> median 3 of 5 takes; level +1.3 dB; EQ max 2.5 / rms 1.81 dB toward Fs5+E5+D5; envelope distance to neighbours 5.7 -> 3.66 dB
    ("voxSop_u", "A5", "f9"),  # shift 8 (median 9) -> median 3 of 9 takes; level -0.2 dB; EQ max 2.5 / rms 1.43 dB toward E5+D5+C5; envelope distance to neighbours 8.2 -> 3.41 dB
    ("voxSop_u", "Fs5", "f9"),  # shift 5 (median 6) -> median 1 of 10 takes; level +0.9 dB; EQ max 2.5 / rms 1.66 dB toward E5+D5+C5; envelope distance to neighbours 5.3 -> 4.51 dB
    ("voxSop_u", "Gs5", "f9"),  # shift 6 (median 7) -> median 2 of 9 takes; level +0.1 dB; EQ max 2.5 / rms 1.44 dB toward E5+D5+C5; envelope distance to neighbours 7.4 -> 3.57 dB
    ("voxTen_a", "A4", "m7"),  # shift 6 (median 9) -> median 4 of 3 takes; level +1.0 dB; EQ max 2.5 / rms 2.0 dB toward F4+Ds4+Cs4; envelope distance to neighbours 3.4 -> 3.34 dB
    ("voxTen_a", "G4", "m7"),  # shift 4 (median 7) -> median 2 of 6 takes; level +1.4 dB; EQ max 2.5 / rms 1.84 dB toward F4+Ds4+Cs4; envelope distance to neighbours 2.7 -> 2.97 dB
    ("voxTen_e", "A4", "m9"),  # shift 7 (median 8) -> median 3 of 10 takes; level +0.3 dB; EQ max 2.5 / rms 1.87 dB toward F4+Ds4+Cs4; envelope distance to neighbours 4.2 -> 4.13 dB
    ("voxTen_e", "G4", "m9"),  # shift 5 (median 6) -> median 2 of 10 takes; level +0.2 dB; EQ max 2.5 / rms 1.62 dB toward F4+Ds4+Cs4; envelope distance to neighbours 3.4 -> 3.16 dB
    ("voxTen_i", "A4", "m9"),  # shift 4 (median 4.5) -> median 2 of 10 takes; level +0.2 dB; EQ max 2.5 / rms 1.79 dB toward G4+F4+Ds4; envelope distance to neighbours 6.3 -> 3.78 dB
]

# the notes tried per set (the main singer's neighbours are taken from the others)
TRIED = {"voxSop_a": "A5", "voxSop_e": "E5,Gs5,A5", "voxSop_i": "Gs5,A5", "voxSop_o": "Gs5,A5", "voxSop_u": "Fs5,Gs5,A5",
         "voxTen_a": "G4,A4", "voxTen_e": "G4,A4", "voxTen_i": "A4", "voxBas_a": "E4,Fs4"}

if __name__ == "__main__":
    segs, out = sys.argv[1], sys.argv[2]
    here = os.path.dirname(os.path.abspath(__file__))
    part = {"voxSop": "Sop", "voxAlt": "Alt", "voxTen": "Ten", "voxBas": "Bas"}
    for folder, note, singer in FILL:
        env = dict(os.environ, FROM=singer, NOTES=note, NEIGH_EXCLUDE=TRIED[folder], SAMPLES_DIR=os.environ.get("SAMPLES_DIR", ""))
        if not env["SAMPLES_DIR"]:
            del env["SAMPLES_DIR"]
        subprocess.run([sys.executable, "-I", f"{here}/build_vowels.py", segs, f"{out}/{singer}", folder[-1], part[folder[:6]]], env=env, check=True)
