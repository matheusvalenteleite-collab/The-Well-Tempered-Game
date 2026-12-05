#!/bin/bash
# D1522-D1529: THE AUDIBLE BOW's clips as MP3 (96 kbps) with ONE gain per clip (its O mix to -20 LUFS), so the variants keep
# their real level differences (smooth: its S mix, D1560-D1563). usage: encode.sh <render dir> <page dir> [clip...]
I=$1; O=$2; shift 2; mkdir -p $O/clips; : > $O/gains.txt
lufs() { ffmpeg -hide_banner -nostats -f f32le -ar 32000 -ac 2 -i "$1" -af ebur128 -f null - 2>&1 | grep -A1 "Integrated" | grep -oE "I: +-?[0-9.]+" | tail -1 | grep -oE "\-?[0-9.]+"; }
for clip in ${@:-change violin still bass}; do
  id=wtc1f04; [ $clip = violin ] && id=bwv772
  B=O; [ $clip = smooth ] && B=S; L=$(lufs $I/$id-$clip-$B.f32); G=$(python3 -c "print(round(-20 - ($L), 2))")
  for f in $I/$id-$clip-*.f32; do b=$(basename $f .f32); b=${b#$id-}
    ffmpeg -y -loglevel error -f f32le -ar 32000 -ac 2 -i $f -af "volume=${G}dB,alimiter=limit=0.89:level=false" -b:a 96k $O/clips/$b.mp3
  done
  echo "$clip $G" >> $O/gains.txt; echo "$clip: O mix $L LUFS, gain $G dB"
done
