#!/bin/bash
# Dnew-abbey-road-psych-1: renders the ABBEY ROAD drummers' listening clips (serial; the dev server on PORT, default 5300;
# restart it after editing the drum code, or Vite's hot update loads a second copy of psych-drums.ts and the variant is lost).
# usage: abbey-psych-render.sh <outdir>   (PIECES=<ids> to change the pieces)
# Per piece (the first 40 s, ABBEY ROAD forced): -A today's drums, -rain -tnk -ticket -together -daylife the five Ringo
# drummers, -N no drums (the music alone). Then: node abbey-psych-check.cjs <outdir> <out.json>; node abbey-psych-encode.cjs.
OUT=$1; mkdir -p "$OUT"; cd "$(dirname "$0")"
set_v() { echo "const P=await import(\"/src/touch/psych-drums.ts\"); P.ABBEY_DRUMS.variant=\"$1\";"; }
OFF='const C=(await import("/src/touch/chip.ts")).Chip; C.prototype.scheduleKitHit=function(){};'
for P in ${PIECES:-bwv54-3 wtc1f16 wtc2f07}; do
  echo "[[\"abbeyRoad\",\"$P\",true]]" > "$OUT/$P.list.json"  # forced: ABBEY ROAD chosen in the picker where it is not the default
  for V in N A rain tnk ticket together daylife; do
    case $V in A) PRE="$(set_v today)";; N) PRE="$OFF $(set_v today)";; *) PRE="$(set_v $V)";; esac
    PRE="$PRE" LIST="$OUT/$P.list.json" PORT=${PORT:-5300} MAXS=40 SUF=-$V node render.cjs "$OUT" >/dev/null 2>&1 || echo "fail $P $V"
  done
done
ls "$OUT"/*.f32 | wc -l
