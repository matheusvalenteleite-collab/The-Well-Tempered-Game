#!/bin/sh
# D1382: POP CHOIR + YOU's listening page, the clips. For each case (piece, the player's line, bars): through the game's own engine
# (tools/touch/listening-session/render.cjs, POP CHOIR's sound at its NORMAL step, A = 440 equal):
#   all   : POP CHOIR as it is (every line from its files, the player's too: its prepared line played perfectly)
#   band  : the files without the player's line, nothing live (for the level tool: all - band = the replaced singer in the chain)
#   live  : the player's line live on CAPELLA's singer (pre.cjs), alone, lifted as the game lifts it (PLAYER_LIFT_DB)
#   you   : the band without the line + the line live (LIFT_DB from level.json)            -- B
#   push  : the same, each note held past 0.3 s pushed (darker, brighter in turn)         -- B pushed
# MIX=computer (headphones) or phone (default). usage: render.sh <out dir> [stage: level|clips]
# needs `npx vite --port 5300` running.
set -e
OUT=$1; STAGE=${2:-level}; HERE=$(dirname "$0"); R=tools/touch/listening-session/render.cjs
CASES=${CASES:-"wtc1f01:1:1:7 wtc1f01:3:5:11 wtc1f11:0:1:24 bwv772:0:1:8"}
mkdir -p "$OUT"
for c in $CASES; do
  id=$(echo $c | cut -d: -f1); v=$(echo $c | cut -d: -f2); b0=$(echo $c | cut -d: -f3); b1=$(echo $c | cut -d: -f4)
  echo "[[\"popChoir\",\"$id\",true]]" > "$OUT/list.json"
  n=$(node -e "const fs=require('fs');const d=JSON.parse(fs.readFileSync('public/recorded/popchoir/$id/index.json'));console.log(d.default.lines)")
  m=$(seq 0 $((n-1)) | grep -v "^$v$" | paste -sd, -)
  PREJS="$(node $HERE/pre.cjs $id $v)"
  common="LIST=$OUT/list.json STEP=default PLAYER=$v MUTE=$m DRUMS=none TUNING=1 FROM_BAR=$b0 TO_BAR=$b1 BY_SOUND=1 SCORE=1 MAXS=200"
  for mix in ${MIXES:-computer phone}; do
    if [ "$STAGE" = level ]; then
      env $common MIX=$mix REC=all LIFT_DB=-300 SUF=-v$v-$mix-all node $R "$OUT" | cut -c1-120
      env $common MIX=$mix REC=skip LIFT_DB=-301.2 SUF=-v$v-$mix-band node $R "$OUT" | cut -c1-120
      env $common MIX=$mix PRE="$PREJS" LIFT_DB=1.2 SUF=-v$v-$mix-live node $R "$OUT" | cut -c1-120
    else
      L=$(node -e "const d=require('$OUT/level.json');console.log(d['$id-v$v']?.lift_db ?? 0)")
      env $common MIX=$mix PRE="$PREJS" REC=skip LIFT_DB=$L SUF=-v$v-$mix-you node $R "$OUT" | cut -c1-120
      env $common MIX=$mix PRE="$PREJS" REC=skip LIFT_DB=$L BEND=1 SUF=-v$v-$mix-push node $R "$OUT" | cut -c1-120
    fi
  done
done
