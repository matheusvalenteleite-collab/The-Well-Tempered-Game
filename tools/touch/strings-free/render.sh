#!/bin/bash
# D1475: the free bow's listening page clips (docs/design/STRINGS-FREE-EXPRESSION.md). usage: render.sh <out dir> (a dev server on PORT, default 5300).
# Fugue I/4 on STRING CONSORT: "cello" the bass's subject (bars 1-9, voice 4), "violin" the first violin's entry (bars 14-22, voice 0).
# A today's bow (the same scripted gestures: colour only), B THE FREE BOW (the same gestures), C THE FREE BOW with still thumbs (taps only).
# Each also ALONE (the other lines muted). The line played by script, every note on time: render.cjs BOWLINE (its gestures BOWLINE_GEST=1).
O=$1; cd "$(dirname "$0")/../listening-session"
echo '[["stringConsort","wtc1f04"]]' > $O/list.json
BASE='const M=await import("/src/bench/mechanics.ts"); M.lockMech({bow:true}); (await import("/src/touch/sampled.ts")).setBowLayersWanted(true);'
FREE='const M=await import("/src/bench/mechanics.ts"); M.lockMech({bow:true, freeBow:true}); (await import("/src/touch/sampled.ts")).setBowLayersWanted(true);'
for clip in cello violin; do
  if [ $clip = cello ]; then P=4; FB=1; TB=9; MU=0,1,2,3,4; else P=0; FB=14; TB=22; MU=0,1,2,3,4; fi
  for v in A B C; do
    PRE=$BASE; [ $v != A ] && PRE=$FREE; BW=1; [ $v = C ] && BW=0
    for alone in "" "-alone"; do M=$P; [ -n "$alone" ] && M=$MU
      LIST=$O/list.json PORT=${PORT:-5300} BOWLINE=$P BOWLINE_GEST=$BW NOTES=1 SCORE=1 FROM_BAR=$FB TO_BAR=$TB MUTE=$M PRE="$PRE" SUF=-$clip-$v$alone node render.cjs $O wtc1f04 2>&1 | grep -i error
    done
  done
done
ls $O | wc -l
