#!/bin/bash
cd /tmp/claude-0/s/233240367994/scratchpad/fh
declare -A LV=([A]=0 [B]=0.237 [C]=0.361)
# id from to othersMute bassMute
P=("wtc2f18 12 26 0,1 2" "bwv772 1 8 0 1" "wtc1p08 1 4 0,1 2")
for p in "${P[@]}"; do set -- $p
 for v in A B C; do
  ./run.sh $v ${LV[$v]} $1 $2 $3 "" -$v &
  ./run.sh $v ${LV[$v]} $1 $2 $3 "$4" -$v-bass &
  ./run.sh $v ${LV[$v]} $1 $2 $3 "$5" -$v-rest &
  wait
 done
done
echo done
