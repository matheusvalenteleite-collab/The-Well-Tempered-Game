#!/usr/bin/env python3
# D1223: the measure's renders (render.cjs): per case, the band alone, and the player alone and the mix with CLEAR VOICE off
# and each candidate. usage: python3 -I tools/touch/player-clear/jobs.py > <jobs.json>
import json, sys

# name, piece, the player's line, from bar, seconds
CASES = [
    ("k1alt", "bwv232-01", 9, 30, 32),    # Kyrie I (13 lines, SWITCHED-ON), the alto
    ("k1cont", "bwv232-01", 12, 30, 32),  # Kyrie I, the continuo (the lowest line: no low shelf)
    ("et5ten", "bwv232-05", 13, 1, 30),  # Et in terra pax (16 lines, CLASSIC CHIP), the tenor
    ("k2alt", "bwv232-03", 1, 1, 35),     # Kyrie II (5 lines, SOLO VOICES), the alto
    ("f22alt", "wtc1f22", 2, 1, 35),      # I/22 (5 voices, SOLO VOICES), the alto
    ("f04ten", "wtc1f04", 3, 1, 35),      # I/4 (5 voices, STRING CONSORT), the tenor
    ("f01alt", "wtc1f01", 1, 1, 30),      # I/1 (4 voices, the sampled piano), the alto
]
jobs = []
for name, piece, pv, fr, secs in CASES:
    base = dict(piece=piece, player=pv, secs=secs, **({"from": fr} if fr > 1 else {}))
    jobs.append(dict(name=f"{name}-band", part="band", clear="off", **base))
    for c in ["off", "A", "B", "C"]:
        jobs.append(dict(name=f"{name}-player-{c}", part="player", clear=c, **base))
        jobs.append(dict(name=f"{name}-mix-{c}", part="mix", clear=c, **base))
json.dump(jobs, sys.stdout, indent=0)
