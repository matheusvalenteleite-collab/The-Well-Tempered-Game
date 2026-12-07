#!/bin/bash
# Dnew-orchestra-organ-steal-2: renders the ORCHESTRA & ORGAN A/B clips (A = the old cap count, B = the fix) of fugue 24 on the phone profile.
# usage: PORT=5391 ./render.sh <out dir>   (a vite dev server of this checkout on that port; e1 = bars 41-48, e2 = bars 49-56; -solo = one line alone)
D="$(cd "$(dirname "$0")" && pwd)"; OUT=${1:?out dir}; PORT=${PORT:-5391}
echo '[["orchestraOrgan","wtc1f24",1]]' > "$OUT.list.json"
mkdir -p "$OUT"
cd "$D/.." || exit 1
for L in A B; do
  for W in "41 48 e1" "49 56 e2"; do set -- $W
    for SOLO in "" "solo-"; do
      T=$(mktemp -d); M=""; [ -n "$SOLO" ] && M="1,2,3"
      PLAYER=0 MUTE=$M TEMPO=1.4 NOTES=1 PRE="$(cat "$D/pre$L.js")" LIST="$OUT.list.json" PORT=$PORT FROM_BAR=$1 TO_BAR=$2 MAXS=200 node render.cjs "$T" >/dev/null 2>&1
      cp "$T/wtc1f24.f32" "$OUT/$3-$SOLO$L.f32"; cp "$T/wtc1f24.json" "$OUT/$3-$SOLO$L.json"
    done
  done
done
