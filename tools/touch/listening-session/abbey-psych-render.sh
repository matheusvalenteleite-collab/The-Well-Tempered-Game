#!/bin/bash
# Dnew-abbey-road-psych-1/2: renders the ABBEY ROAD drums-and-bass listening clips (serial; the dev server on PORT, default 5300).
# usage: abbey-psych-render.sh <outdir> [pick drummer, default together]
# Per piece (the first 40 s): -A today's drums and bass, -B TOMORROW NEVER KNOWS, -C COME TOGETHER, -D A DAY IN THE LIFE (today's bass),
# -N no drums (the music alone); on the picked drummer: -Pt today's bass, -Pd the drive, -Pp the presence; the bass ALONE
# (the other voices muted, no drums): -Lt, -Ld, -Lp.
OUT=$1; PICK=${2:-together}; mkdir -p "$OUT"; cd "$(dirname "$0")"
set_v() { echo "const P=await import(\"/src/touch/psych-drums.ts\"); P.ABBEY_DRUMS.variant=\"$1\"; const F=await import(\"/src/touch/band-fx.ts\"); F.ABBEY_BASS.variant=\"$2\";"; }
OFF='const C=(await import("/src/touch/chip.ts")).Chip; C.prototype.scheduleKitHit=function(){};'
for P in ${PIECES:-wtc1f16 wtc2f07 bwv790 bwv794}; do
  echo "[[\"abbeyRoad\",\"$P\",true]]" > "$OUT/$P.list.json"  # forced: ABBEY ROAD chosen in the picker where it is not the default
  r() { PRE="$1" LIST="$OUT/$P.list.json" PORT=${PORT:-5300} MAXS=40 SUF=-$2 MUTE="$3" node render.cjs "$OUT" >/dev/null 2>&1; }
  r "$(set_v today today)" A
  r "$(set_v tnk today)" B
  r "$(set_v together today)" C
  r "$(set_v daylife today)" D
  r "$OFF $(set_v today today)" N
  r "$(set_v $PICK today)" Pt
  r "$(set_v $PICK drive)" Pd
  r "$(set_v $PICK presence)" Pp
  NV=$(node -e "console.log(require('$OUT/$P-A.json').voices)")
  M=$(node -e "console.log(Array.from({length:$NV-1},(_,i)=>i).join(','))")
  r "$OFF $(set_v today today)" Lt "$M"
  r "$OFF $(set_v today drive)" Ld "$M"
  r "$OFF $(set_v today presence)" Lp "$M"
done
ls "$OUT"/*.f32 | wc -l
