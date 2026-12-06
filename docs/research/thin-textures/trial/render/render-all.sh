set -e
cd /home/user/The-Well-Tempered-Game/tools/touch/listening-session
SP=/tmp/claude-0/s/878903194437/scratchpad/trial; T=/home/user/The-Well-Tempered-Game/docs/research/thin-textures/trial
export PORT=5300 NOTES=1 SCORE=1
r() { # dir list from to suf reading pre mute
  echo "[[\"$2\",\"$3\",1]]" > $SP/l-$1.json
  LIST=$SP/l-$1.json FROM_BAR=$4 TO_BAR=$5 SUF=$6 READING=$7 PRE="$8" MUTE=$9 timeout 600 node render.cjs $SP/$1 2>&1 | cut -c1-90 | tail -1
}
PB="$(cat $SP/preB.js)"; PN="$(cat $SP/preNoDb.js)"; PH="$(cat $SP/preHarp.js)"
for m in "" 0 1; do s=${m:+-m$m}
 r c1 harpsichordSampled wtc1p20 1 9 -A$s "" "" "$m"
 r c1 harpsichordSampled wtc1p20 1 9 -B$s $T/wtc1p20-period.json "$PB" "$m"
 r c2 pianoSampled wtc1p20 1 9 -A$s "" "" "$m"
 r c2 pianoSampled wtc1p20 1 9 -B$s $T/wtc1p20-modern.json "$PB
$PN" "$m"
 r c3 harpsichordSampled wtc2p12 24 37 -A$s "" "" "$m"
 r c3 harpsichordSampled wtc2p12 24 37 -B$s $T/wtc2p12-period.json "$PB" "$m"
 r c4 fluteHarp wtc1p02 25 38 -A$s "" "$PH" "$m"
 r c4 fluteHarp wtc1p02 25 38 -B$s $T/wtc1p02-plucked.json "$PB
$PH" "$m"
done
r c4 fluteHarp wtc1p02 25 38 -C $T/wtc1p02-plucked.json "window.__keepRoom=true;
$PB
$PH" ""
# full-piece note logs for check 3 (II/12 breaths at 55 fall outside the clip)
r f3 harpsichordSampled wtc2p12 0 0 -A "" "" ""
r f3 harpsichordSampled wtc2p12 0 0 -B $T/wtc2p12-period.json "$PB" ""
