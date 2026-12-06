set -e
raw="-f f32le -ar 32000 -ac 2"
for p in wtc2f18 bwv772 wtc1p08; do
  I=$(ffmpeg -hide_banner -nostats $raw -i out/$p-A.f32 -af ebur128 -f null - 2>&1 | awk '/Summary/{s=1} s&&/ I:/{print $2}')
  g=$(python3 -c "print(round(-20-($I),2))")
  for v in A B C; do
    secs=$(python3 -c "import os;print(os.path.getsize('out/$p-$v.f32')/8/32000-1.5)")
    ffmpeg -y -loglevel error $raw -i out/$p-$v.f32 -af "volume=${g}dB,alimiter=limit=0.891:attack=1:release=40:level=false,afade=t=out:st=$secs:d=1.5" -c:a libmp3lame -b:a 96k -map_metadata -1 mp3/$p-$v.mp3
  done
  echo $p gain $g
done
ls -la mp3
