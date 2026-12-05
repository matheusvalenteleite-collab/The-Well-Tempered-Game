#!/bin/bash
# D1475: the clips as MP3 (96 kbps stereo) with ONE gain per passage (its A mix to -20 LUFS), so A, B and C keep their real level
# differences (the free bow's loudness is what is compared; a per-clip match would erase it). usage: encode.sh <render dir> <out dir>
I=$1; O=$2; mkdir -p $O
lufs() { ffmpeg -hide_banner -nostats -f f32le -ar 32000 -ac 2 -i "$1" -af ebur128 -f null - 2>&1 | grep -A1 "Integrated" | grep -oE "I: +-?[0-9.]+" | tail -1 | grep -oE "\-?[0-9.]+"; }
for clip in cello violin; do
  L=$(lufs $I/wtc1f04-$clip-A.f32); G=$(python3 -c "print(-20 - ($L))")
  for v in A B C; do for a in "" "-alone"; do
    ffmpeg -y -loglevel error -f f32le -ar 32000 -ac 2 -i $I/wtc1f04-$clip-$v$a.f32 -af "volume=${G}dB,alimiter=limit=0.89:level=false" -b:a 96k $O/$clip-$v$a.mp3
  done; done
  echo "$clip: A mix $L LUFS, gain $G dB"
done
