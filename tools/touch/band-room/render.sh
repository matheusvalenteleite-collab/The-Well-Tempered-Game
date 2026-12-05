#!/bin/bash
# D1750-D1751: the listening page's clips. usage: render.sh <out dir> (a dev server on PORT, default 5300).
# bow: fugue I/4 STRING CONSORT, the first violin's free bow (bars 14-22): A THE FREE BOW, C the same with THE BAND MAKES ROOM.
# oboe: fugue I/13 ZELENKA TRIO, the oboe (bars 5-12); flute: fugue I/17 FLUTE & HARP, the flute (bars 6-12):
#   A today's held swell, B THE FREE BREATH, C the free breath with THE BAND MAKES ROOM. The line played by script, every note
#   on time, each held note swelled soft-loud-soft (render.cjs BREATHLINE). Each also -alone (the player only) and -band (the band
#   only: the player's line silenced, for C still reporting its level, so the room it makes is heard and measured).
O=$1; cd "$(dirname "$0")/../listening-session"
SIL='const R=await import("/src/touch/room-make.ts"); R.BandRoom.prototype.lead=function(d){const g=this.ctx.createGain(); g.gain.value=0; g.connect(d); return g;};'
r() { # clip variant sound piece P FB TB MUTE PRE LINEVAR
  echo "[[\"$3\",\"$4\",true]]" > $O/list-$1.json
  env LIST=$O/list-$1.json PORT=${PORT:-5300} ${10}=$5 BOWLINE_GEST=1 NOTES=1 SCORE=1 FROM_BAR=$6 TO_BAR=$7 MUTE=$8 PRE="$9" SUF=-$1-$2 node render.cjs $O $4 2>&1 | grep -i error
}
BOW='const M=await import("/src/bench/mechanics.ts"); M.lockMech({bow:true, freeBow:true}); (await import("/src/touch/sampled.ts")).setBowLayersWanted(true);'
BOWR='const M=await import("/src/bench/mechanics.ts"); M.lockMech({bow:true, freeBow:true, bandRoom:true}); (await import("/src/touch/sampled.ts")).setBowLayersWanted(true);'
r bow A stringConsort wtc1f04 0 14 22 0 "$BOW" BOWLINE
r bow C stringConsort wtc1f04 0 14 22 0 "$BOWR" BOWLINE
r bow A-alone stringConsort wtc1f04 0 14 22 0,1,2,3,4 "$BOW" BOWLINE
r bow C-alone stringConsort wtc1f04 0 14 22 0,1,2,3,4 "$BOWR" BOWLINE
r bow A-band stringConsort wtc1f04 0 14 22 0 "$BOW" NOLINE
r bow C-band stringConsort wtc1f04 0 14 22 0 "$BOWR $SIL" BOWLINE
for clip in oboe flute; do
  if [ $clip = oboe ]; then S=oboeTrio; PC=wtc1f13; FB=5; TB=12; ALL=0,1,2; else S=fluteHarp; PC=wtc1f17; FB=6; TB=12; ALL=0,1,2,3; fi
  A='const M=await import("/src/bench/mechanics.ts"); M.lockMech({});'
  B='const M=await import("/src/bench/mechanics.ts"); M.lockMech({freeBreath:true});'
  C='const M=await import("/src/bench/mechanics.ts"); M.lockMech({freeBreath:true, bandRoom:true});'
  for v in A B C; do PRE=${!v}
    r $clip $v $S $PC 0 $FB $TB 0 "$PRE" BREATHLINE
    r $clip $v-alone $S $PC 0 $FB $TB $ALL "$PRE" BREATHLINE
  done
  r $clip A-band $S $PC 0 $FB $TB 0 "$A" NOLINE
  r $clip C-band $S $PC 0 $FB $TB 0 "$C $SIL" BREATHLINE
done
ls $O/*.f32 | wc -l
