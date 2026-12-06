#!/bin/bash
# D1479: the two-thumb bow's listening page clips (docs/design/STRINGS-FREE-EXPRESSION.md, "Two-thumb passes"). usage: render-passes.sh <out dir>
# (a dev server on PORT, default 5300). Fugue I/4 on STRING CONSORT, the same passages as D1475's page: "cello" bars 1-9 (voice 4),
# "violin" bars 14-22 (voice 0). T the free bow before the passes (D1475's B: its gestures, every handover a slur); R every thumb
# stroking → (down-bow), L every thumb ← (up-bow), C the thumbs toward each other, D away from each other (render.cjs BOWLINE_PASS:
# the thumbs alternate, each landing on the move). Each also ALONE (the other lines and the drum muted).
O=$1; cd "$(dirname "$0")/../listening-session"
rm -f $O/wtc1f04*; echo '[["stringConsort","wtc1f04"]]' > $O/list.json
FREE='const M=await import("/src/bench/mechanics.ts"); M.lockMech({bow:true, freeBow:true}); (await import("/src/touch/sampled.ts")).setBowLayersWanted(true);'
for clip in cello violin; do
  if [ $clip = cello ]; then P=4; FB=1; TB=9; else P=0; FB=14; TB=22; fi
  for v in T R L C D; do
    PS=$(case $v in T) echo "";; R) echo right;; L) echo left;; C) echo conv;; D) echo div;; esac); GE=0; [ $v = T ] && GE=1
    for alone in "" "-alone"; do M=$P; DR=; [ -n "$alone" ] && M=0,1,2,3,4 && DR=none
      DRUMS=$DR LIST=$O/list.json PORT=${PORT:-5300} BOWLINE=$P BOWLINE_GEST=$GE BOWLINE_PASS=$PS NOTES=1 SCORE=1 FROM_BAR=$FB TO_BAR=$TB MUTE=$M PRE="$FREE" SUF=-$clip-$v$alone node render.cjs $O wtc1f04 2>&1 | grep -i error
    done
  done
done
ls $O/*.f32 | wc -l
