#!/bin/bash
# Free breath 2: the clips as MP3 (96 kbps stereo), ONE gain per passage (its A mix to -20 LUFS), so the variants keep their real
# level differences (the swell, colour and pitch of the breath are what is compared). usage: encode.sh <render dir> <out dir>
I=$1; O=$2; mkdir -p $O; : > $O/gains.txt
lufs() { ffmpeg -hide_banner -nostats -f f32le -ar 32000 -ac 2 -i "$1" -af ebur128 -f null - 2>&1 | grep -A1 "Integrated" | grep -oE "I: +-?[0-9.]+" | tail -1 | grep -oE "\-?[0-9.]+"; }
for pc in wtc1f13:oboe wtc1f17:flute; do p=${pc%:*}; clip=${pc#*:}
  L=$(lufs $I/$p-$clip-A.f32); G=$(python3 -c "print(round(-20 - ($L), 2))"); echo "$clip $G" >> $O/gains.txt
  for f in $I/$p-$clip-*.f32; do b=$(basename $f .f32); b=${b#$p-}
    ffmpeg -y -loglevel error -f f32le -ar 32000 -ac 2 -i $f -af "volume=${G}dB,alimiter=limit=0.89:level=false" -b:a 96k $O/$b.mp3
  done
done
cat $O/gains.txt
