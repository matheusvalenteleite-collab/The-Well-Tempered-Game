#!/bin/bash
# FREE BREATH 2 (trial): the listening page's clips. usage: render.sh <out dir> (a dev server on PORT, default 5300).
# oboe: fugue I/13 ZELENKA TRIO, the oboe (bars 5-12); flute: fugue I/17 FLUTE & HARP, the flute (bars 6-12). A: today's free breath
# (with THE BAND MAKES ROOM, as players have it); B: FREE BREATH 2. The line played by script (render.cjs BREATHLINE: every note on
# time, each note held 0.8 s or more swelled soft-loud-soft). Each also -alone (the player only).
O=$1; cd "$(dirname "$0")/../listening-session"
r() { # clip variant sound piece FB TB MUTE PRE
  echo "[[\"$3\",\"$4\",true]]" > $O/list-$1.json
  env LIST=$O/list-$1.json PORT=${PORT:-5300} BREATHLINE=0 NOTES=1 SCORE=1 FROM_BAR=$5 TO_BAR=$6 MUTE=$7 PRE="$8" SUF=-$1-$2 node render.cjs $O $4 2>&1 | grep -i error
}
A='const M=await import("/src/bench/mechanics.ts"); M.lockMech({freeBreath:true, bandRoom:true, freeBreath2:false});'
B='const M=await import("/src/bench/mechanics.ts"); M.lockMech({freeBreath:true, bandRoom:true, freeBreath2:true});'
for clip in oboe flute; do
  if [ $clip = oboe ]; then S=oboeTrio; PC=wtc1f13; FB=5; TB=12; ALL=0,1,2; else S=fluteHarp; PC=wtc1f17; FB=6; TB=12; ALL=0,1,2,3; fi
  for v in ${VARS:-A B}; do PRE=${!v}
    r $clip $v $S $PC $FB $TB 0 "$PRE"
    r $clip $v-alone $S $PC $FB $TB $ALL "$PRE"
  done
done
ls $O/*.f32 | wc -l
