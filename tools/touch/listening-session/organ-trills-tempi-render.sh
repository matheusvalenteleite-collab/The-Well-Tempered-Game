#!/bin/bash
# Dnew-organ-trills-tempi-3: renders the A/B clips of the organ-trills and new-import-tempi listening page.
# A = dev before this branch (a vite dev server on PORT_A serving the old checkout), B = this branch (PORT_B).
# usage: PORT_A=5392 PORT_B=5393 tools/touch/listening-session/organ-trills-tempi-render.sh <out dir>
OUT=${1:?out dir}
HERE=$(dirname "$0")
export PLAYED=1 SCORE=1 UNSLIM=
unset UNSLIM
mkdir -p "$OUT/A" "$OUT/B"
LIST=$(mktemp)
for v in ${VARIANTS:-A B}; do
  if [ $v = A ]; then export PORT=${PORT_A:-5392}; else export PORT=${PORT_B:-5393}; fi
  # trill clips: three bars around each printed trill (the trill's bar in the middle)
  for spec in "bwv540-1:271:273:t272" "bwv540-1:335:337:t336" "bwv572:35:37:t36" "bwv572:69:71:t70" "bwv572:76:78:t77" "bwv572:121:123:t122"; do
    IFS=: read id from to key <<< "$spec"
    echo "[[\"chamberOrgan\",\"$id\",true]]" > "$LIST"
    LIST=$LIST FROM_BAR=$from TO_BAR=$to SUF=-$key node "$HERE/render.cjs" "$OUT/$v" "$id"
  done
  # tempo clips: the first bars of each new import's changed movement (about 14 s at the played tempo)
  for id in bwv999 bwv1042-1 bwv1047-1 bwv1014-2 bwv1015-1; do
    echo "[[\"super16\",\"$id\",true]]" > "$LIST"
    LIST=$LIST MAXS=14 SUF=-tempo node "$HERE/render.cjs" "$OUT/$v" "$id"
  done
done
rm -f "$LIST"
