#!/bin/bash
R=/home/user/The-Well-Tempered-Game/tools/touch/listening-session/render.cjs
O=/tmp/claude-0/s/646382738055/scratchpad/fr/out
B='const F=await import("/src/touch/french-manner.ts"); F.FRENCH.ornaments=true;'
B2='const F=await import("/src/touch/french-manner.ts"); F.FRENCH.ornaments=true; F.FRENCH.performed=true;'
C='const F=await import("/src/touch/french-manner.ts"); F.FRENCH.ornaments=true; F.FRENCH.performed=true; F.FRENCH.band=true;'
for piece in bwv988-00 bwv791; do
  if [ $piece = bwv988-00 ]; then common="LIST=list.json PORT=5300 DRUMS=none NOTES=1 SCORE=1 FROM_BAR=1 TO_BAR=16"; ACC=1,2; M=0; else common="LIST=list.json PORT=5300 DRUMS=none NOTES=1 SCORE=1 FROM_BAR=9 TO_BAR=17"; ACC=2; M=0,1; fi
  [ -f $O/$piece-A.json ] || env $common SUF=-A node $R $O $piece &
  [ -f $O/$piece-B.json ] || env $common SUF=-B PRE="$B" node $R $O $piece &
  env $common SUF=-B2 PRE="$B2" node $R $O $piece &
  env $common SUF=-C PRE="$C" node $R $O $piece &
  wait
  [ -f $O/$piece-Amel.json ] || env $common SUF=-Amel MUTE=$ACC node $R $O $piece &
  [ -f $O/$piece-Bmel.json ] || env $common SUF=-Bmel MUTE=$ACC PRE="$B" node $R $O $piece &
  env $common SUF=-B2mel MUTE=$ACC PRE="$B2" node $R $O $piece &
  wait
  env $common SUF=-B2acc MUTE=$M PRE="$B2" node $R $O $piece &
  env $common SUF=-Cacc MUTE=$M PRE="$C" node $R $O $piece &
  wait
done
