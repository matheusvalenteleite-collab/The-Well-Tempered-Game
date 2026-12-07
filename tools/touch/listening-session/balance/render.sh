#!/bin/bash
# Dnew-balance-candidates: renders the four candidates' clips (serial; a dev server on PORT, default 5300).
# usage: render.sh <outdir>. Per candidate c1..c4 and variant A|B: the mix (<id>-<V>) and every line alone (<id>-<V>-s<k>, the others muted),
# NOTES=1 SCORE=1 so the checks have the note log. Then: node check.cjs <outdir> > report.json; node encode.cjs <outdir> <mp3 dir>.
OUT=$1; mkdir -p "$OUT"; cd "$(dirname "$0")/.."
# clip:sound:piece:voices:variant:from bar:to bar
for row in c1:soloVoices:wtc1f01:4:voices:3:11 c2:bachBrass:wtc1f06:3:brass:5:14 c3:krautrock:wtc1f20:4:psych:9:17 c4:guitarQuartet:wtc1f20:4:guitar:9:17; do
  IFS=: read -r C S P N W FB TB <<< "$row"; mkdir -p "$OUT/$C"
  echo "[[\"$S\",\"$P\",true]]" > "$OUT/$C/list.json"
  for V in A B; do
    PRE="$(node balance/pre.cjs $W $V)"
    echo "$C $V mix"; PRE="$PRE" NOTES=1 SCORE=1 FROM_BAR=$FB TO_BAR=$TB LIST="$OUT/$C/list.json" PORT=${PORT:-5300} SUF=-$V node render.cjs "$OUT/$C" >/dev/null || echo "FAIL $C $V"
    for ((k=0;k<N;k++)); do
      M=""; for ((j=0;j<N;j++)); do [ $j -ne $k ] && M="$M,$j"; done; M=${M#,}
      PRE="$PRE" NOTES=1 SCORE=1 MUTE=$M FROM_BAR=$FB TO_BAR=$TB LIST="$OUT/$C/list.json" PORT=${PORT:-5300} SUF=-$V-s$k node render.cjs "$OUT/$C" >/dev/null || echo "FAIL $C $V s$k"
    done
  done
done
ls "$OUT"/*/*.f32 | wc -l
