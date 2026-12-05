#!/bin/bash
# D1497: renders the drums-tempo A/B clips (serial; the dev server must run on PORT, default 5300).
# usage: drums-ab-render.sh <outdir> <V: A|B|N> ; A = today's code, B = the fix (run with the matching src), N = no drums (music alone)
# Bars 9-12 of three pieces at 60% and 150% of the piece's tempo, PLAYED=1 (the slider's way). Files: <outdir>/<piece>-<V><t>.{f32,json}
OUT=$1; V=$2; mkdir -p "$OUT"; cd "$(dirname "$0")"
for pair in berlinSchool:wtc1f02:scoreSynth krautrock:wtc2f22:motorik; do
  S=${pair%%:*}; R=${pair#*:}; P=${R%%:*}; H=${R##*:}; echo "[[\"$S\",\"$P\"]]" > "$OUT/$S.list.json"
  for t in 0.6 1.5; do
    # N: the same style, the kit's strokes switched off (DRUMS=none leaves the sound's own drummer playing, so it is no baseline)
    PRE=""; [ "$V" = N ] && PRE='const C=(await import("/src/touch/chip.ts")).Chip; C.prototype.scheduleKitHit=function(){};'
    D=$H
    PRE="$PRE" PLAYED=1 LIST="$OUT/$S.list.json" PORT=${PORT:-5300} TEMPO=$t FROM_BAR=9 TO_BAR=12 DRUMS=$D SUF=-$V$t node render.cjs "$OUT" >/dev/null 2>&1
  done
done
ls "$OUT"/*.f32 | wc -l
