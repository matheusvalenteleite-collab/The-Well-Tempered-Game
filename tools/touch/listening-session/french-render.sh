#!/bin/bash
# version, PRE, MUTE(by piece)
R=/home/user/The-Well-Tempered-Game/tools/touch/listening-session/render.cjs
O=/tmp/claude-0/s/646382738055/scratchpad/fr/out
B='const F=await import("/src/touch/french-manner.ts"); F.FRENCH.ornaments=true;'
C='const F=await import("/src/touch/french-manner.ts"); F.FRENCH.ornaments=true; F.FRENCH.band=true;'
if false; then :; fi
for piece in bwv988-00 bwv791; do
  if [ $piece = bwv988-00 ]; then common="LIST=list.json PORT=5300 DRUMS=none NOTES=1 SCORE=1 FROM_BAR=1 TO_BAR=16"; else common="LIST=list.json PORT=5300 DRUMS=none NOTES=1 SCORE=1 FROM_BAR=9 TO_BAR=17"; fi
  if [ $piece = bwv988-00 ]; then ACC=1,2; else ACC=2; fi
  env $common SUF=-A node $R $O $piece &
  env $common SUF=-B PRE="$B" node $R $O $piece &
  env $common SUF=-C PRE="$C" node $R $O $piece &
  wait
  env $common SUF=-Amel MUTE=$ACC node $R $O $piece &
  env $common SUF=-Bmel MUTE=$ACC PRE="$B" node $R $O $piece &
  wait
  M=$( [ $piece = bwv988-00 ] && echo 0 || echo 0,1 )
  env $common SUF=-Bacc MUTE=$M PRE="$B" node $R $O $piece &
  env $common SUF=-Cacc MUTE=$M PRE="$C" node $R $O $piece &
  wait
done
