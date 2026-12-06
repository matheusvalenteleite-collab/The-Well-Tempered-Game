#!/bin/bash
# D1881: renders the PIANO touch A/B/C clips (the dev server on PORT, default 5300), the kit's strokes off (the touch heard alone).
# usage: render.sh <outdir>  ->  <outdir>/<V>/<piece>.{f32,json} (full mix, SCORE=1) and <piece>-solo<v>.{f32,json} (line v alone)
# V: A = today (D309's table), B = MECH.pianoArtic "modern", C = "pedal". render.cjs skips files already there: use a fresh outdir.
OUT=$1; cd "$(dirname "$0")/../listening-session"
K='const C=(await import("/src/touch/chip.ts")).Chip; C.prototype.scheduleKitHit=function(){};'
M='const {MECH}=await import("/src/bench/mechanics.ts"); MECH.pianoArtic='
declare -A NV=([wtc1f01]=4 [wtc2f14]=3 [bwv795]=3)
for V in A B C; do
  case $V in A) PR="$K";; B) PR="$K $M\"modern\";";; C) PR="$K $M\"pedal\";";; esac
  mkdir -p "$OUT/$V"
  for P in wtc1f01 wtc2f14 bwv795; do
    echo "[[\"pianoSampled\",\"$P\"]]" > "$OUT/$P.list.json"
    LIST="$OUT/$P.list.json" PORT=${PORT:-5300} MAXS=40 SCORE=1 PRE="$PR" node render.cjs "$OUT/$V" >/dev/null 2>&1
    for ((v = 0; v < NV[$P]; v++)); do
      MU=$(seq -s, 0 $((NV[$P] - 1)) | tr ',' '\n' | grep -vx $v | paste -sd,)
      LIST="$OUT/$P.list.json" PORT=${PORT:-5300} MAXS=40 SCORE=1 MUTE=$MU SUF=-solo$v PRE="$PR" node render.cjs "$OUT/$V" >/dev/null 2>&1
    done
  done
done
