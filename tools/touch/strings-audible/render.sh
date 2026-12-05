#!/bin/bash
# D1522-D1528, THE AUDIBLE BOW's listening page clips (docs/design/STRINGS-BOW-LENGTH-HANDOFF.md, Pisendel 3/4). usage: render.sh <out dir> [clip...]
# (a dev server on PORT, default 5300). O = the free bow as before (AUDIBLE_BOW.on=false), N = the audible bow. Each also ALONE.
# change: Fugue I/4 bars 1-9, voice 4 (cello), thumbs toward each other (a bow change every note). violin: Invention 1 bars 1-7, voice 0,
# the same. lifted: the cello, thumbs away from each other (the bow off and set down: the bite). still: Fugue I/4 bars 14-22, voice 0,
# a still thumb (O, N) and a moving one (M = N with gestures). bass: the cello still: O, N (the floor), F (N without the floor: rings off).
O=$1; shift; cd "$(dirname "$0")/../listening-session"; mkdir -p $O
FREE='const M=await import("/src/bench/mechanics.ts"); M.lockMech({bow:true, freeBow:true}); (await import("/src/touch/sampled.ts")).setBowLayersWanted(true); const AB=(await import("/src/touch/bow.ts")).AUDIBLE_BOW;'
one() { # clip id voice from to mutes-alone variant pass gest pre
  local clip=$1 id=$2 P=$3 FB=$4 TB=$5 MA=$6 v=$7 PS=$8 GE=$9 X=${10}
  echo "[[\"stringConsort\",\"$id\",true]]" > $O/list-$clip.json
  for alone in "" "-alone"; do local M=$P DR=none; [ -n "$alone" ] && M=$MA
    DRUMS=$DR LIST=$O/list-$clip.json PORT=${PORT:-5300} BOWLINE=$P BOWLINE_GEST=$GE BOWLINE_PASS=$PS NOTES=1 SCORE=1 FROM_BAR=$FB TO_BAR=$TB MUTE=$M \
      PRE="$FREE $X" SUF=-$clip-$v$alone node render.cjs $O $id 2>&1 | grep -i error
  done
}
OFF='AB.on=false;'
for c in ${@:-change violin lifted still bass}; do case $c in
  change) for v in O N; do one change wtc1f04 4 1 9 0,1,2,3,4 $v conv 1 "$([ $v = O ] && echo $OFF)"; done;;
  violin) for v in O N; do one violin bwv772 0 1 7 0,1 $v conv 1 "$([ $v = O ] && echo $OFF)"; done;;
  lifted) for v in O N; do one lifted wtc1f04 4 1 9 0,1,2,3,4 $v div 1 "$([ $v = O ] && echo $OFF)"; done;;
  still) one still wtc1f04 0 14 22 0,1,2,3,4 O "" 0 "$OFF"; one still wtc1f04 0 14 22 0,1,2,3,4 N "" 0 ""; one still wtc1f04 0 14 22 0,1,2,3,4 M "" 1 "";;
  bass) one bass wtc1f04 4 1 9 0,1,2,3,4 O "" 0 "$OFF"; one bass wtc1f04 4 1 9 0,1,2,3,4 N "" 0 ""; one bass wtc1f04 4 1 9 0,1,2,3,4 F "" 0 "AB.floorDb=-AB.ringDb;";;
  # D1560-D1562 (the owner, 5 Dec): the top line, Fugue I/4 bars 14-22: S = still, ringing off (before); T = still on the floor
  # (D1562); C = moving, every sway's turn a full change (before); D = moving, seamless turns and the level held through them.
  smooth) one smooth wtc1f04 0 14 22 0,1,2,3,4 S "" 0 "AB.topFloor=false;"; one smooth wtc1f04 0 14 22 0,1,2,3,4 T "" 0 "";
    one smooth wtc1f04 0 14 22 0,1,2,3,4 C "" 1 "AB.turnSeamless=false; AB.levelHoldS=0; AB.joinLateMs=1e9;"; one smooth wtc1f04 0 14 22 0,1,2,3,4 D "" 1 "";;
esac; done
ls $O/*.f32 | wc -l
