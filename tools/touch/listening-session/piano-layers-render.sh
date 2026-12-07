#!/bin/bash
# Dnew-piano-layers-release-1: the PIANO B1/B2 trial's listening clips: two passages, each on A (the live piano), B1 (four layers) and B2
# (four layers + key release), the whole band's lines and then each line alone (the others muted), for piano-layers-check.cjs.
# usage: PORT=5300 bash piano-layers-render.sh <out dir>     (a dev server on PORT that does not reload)
OUT=$1; PORT=${PORT:-5300}
cd "$(dirname "$0")"
LISTS=$(mktemp -d)
clip() { # <name> <piece> <voices> <maxs> <from bar> <to bar>
  local c=$1 id=$2 nv=$3 maxs=$4 fb=$5 tb=$6
  for pair in A:pianoSampled B1:pianoB1 B2:pianoB2; do
    local L=${pair%%:*} s=${pair##*:}
    echo "[[\"$s\",\"$id\",1]]" > $LISTS/$L.json
    DRUMS=none NOTES=1 SCORE=1 FROM_BAR=$fb TO_BAR=$tb MAXS=$maxs PORT=$PORT SUF=-$L LIST=$LISTS/$L.json node render.cjs $OUT/$c > /dev/null
    for ((v=0; v<nv; v++)); do
      local mute=""; for ((u=0; u<nv; u++)); do [ $u -ne $v ] && mute="$mute,$u"; done; mute=${mute#,}
      DRUMS=none NOTES=1 SCORE=1 MUTE=$mute FROM_BAR=$fb TO_BAR=$tb MAXS=$maxs PORT=$PORT SUF=-$L-s$v LIST=$LISTS/$L.json node render.cjs $OUT/$c > /dev/null
    done
  done
}
clip slow wtc2p08 2 30 1 5
clip fugue wtc1f08 3 40 1 9
