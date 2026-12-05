#!/bin/bash
# D1520: the bow's length, three ways (docs/reports/STRINGS-CONTINUOUS-BOW.md section 5). usage: render-bowlen.sh <out dir>
# (a dev server on PORT, default 5300). Every thumb stroking → (Both>: each thumb moving right as it takes its note) on the free bow:
# E endless (no bow length, as before D1520), A the bow turned when used up, B turned at the first natural spot once mostly used.
# "violin": Invention 1 (bwv772) bars 1-7, its upper voice on STRING CONSORT's violin; "cello": Fugue I/4 bars 1-9, voice 4.
# Each also ALONE (the other lines and the drum muted).
O=$1; cd "$(dirname "$0")/../listening-session"
rm -f $O/bwv772* $O/wtc1f04*; echo '[["stringConsort","wtc1f04"],["stringConsort","bwv772",true]]' > $O/list.json
FREE='const M=await import("/src/bench/mechanics.ts"); M.lockMech({bow:true, freeBow:true}); (await import("/src/touch/sampled.ts")).setBowLayersWanted(true);'
for clip in violin cello; do
  if [ $clip = cello ]; then ID=wtc1f04; P=4; FB=1; TB=9; MA=0,1,2,3,4; else ID=bwv772; P=0; FB=1; TB=7; MA=0,1; fi
  echo "[[\"stringConsort\",\"$ID\",true]]" > $O/list.json
  for v in E A B; do
    MODE=$(case $v in E) echo endless;; A) echo a;; B) echo b;; esac)
    for alone in "" "-alone"; do M=$P; DR=; [ -n "$alone" ] && M=$MA && DR=none
      DRUMS=$DR LIST=$O/list.json PORT=${PORT:-5300} BOWLINE=$P BOWLINE_PASS=right NOTES=1 SCORE=1 FROM_BAR=$FB TO_BAR=$TB MUTE=$M \
        PRE="$FREE (await import(\"/src/touch/bow.ts\")).BOW_LENGTH.mode=\"$MODE\";" SUF=-$clip-$v$alone node render.cjs $O $ID 2>&1 | grep -i error
    done
  done
done
ls $O/*.f32 | wc -l
