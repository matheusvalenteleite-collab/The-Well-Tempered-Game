# D1587: round 2's listening clips (A = the game now, B = FIGURE RULES, lengths only). usage: bash render-r2.sh <out dir> [clip ...]
# Needs a dev server: npx vite --port 5300 --strictPort. For each clip: the mix, then each voice alone (every other voice muted).
set -e
ROOT=/home/user/The-Well-Tempered-Game; OUT=$1; shift; ONLY="$*"
cd $ROOT/tools/touch/listening-session
T=$ROOT/docs/research/thin-textures/trial/render; RD=$ROOT/docs/wtc/readings/figures
export PORT=5300 NOTES=1 SCORE=1
PB="$(cat $T/preB.js)
$(cat $T/preNoDb.js)"
r() { # clip sound piece from to suf reading pre mute
  mkdir -p $OUT; echo "[[\"$2\",\"$3\",1]]" > $OUT/l-$1.json
  LIST=$OUT/l-$1.json FROM_BAR=$4 TO_BAR=$5 SUF=$6 READING=$7 PRE="$8" MUTE=$9 timeout 900 node render.cjs $OUT/$1 2>&1 | cut -c1-100 | tail -1
}
clip() { # clip sound piece from to reading nvoices
  case " $ONLY " in *" $1 "*|"  ") ;; *) return ;; esac
  r $1 $2 $3 $4 $5 -A "" "" ""
  r $1 $2 $3 $4 $5 -B $RD/$6.json "$PB" ""
  for v in $(seq 0 $(($7 - 1))); do m=$(seq 0 $(($7 - 1)) | grep -vx $v | paste -sd,)
    r $1 $2 $3 $4 $5 -A-s$v "" "" "$m"
    r $1 $2 $3 $4 $5 -B-s$v $RD/$6.json "$PB" "$m"
  done
}
clip c1 harpsichordSampled bwv772 1 7 bwv772-figures 2
clip c2 harpsichordSampled bwv788 1 5 bwv788-figures 3
# c3/c4: traverso (D1589). baroqueBand and oboeTrio masked their top voice in A as well (the sound, not the reading);
# trialWinds still masked some notes. The page's c3/c4 were rendered as c3t/c4t.
clip c3t traverso bwv802 1 24 bwv802-figures 2
clip c4t traverso wtc2p02 1 8 wtc2p02-figures 2
clip c5 pianoSampled bwv772 1 7 bwv772-figuresModern 2
