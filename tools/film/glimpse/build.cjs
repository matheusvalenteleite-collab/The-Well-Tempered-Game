// node build.cjs <dir> <startSec> <durSec> <gainDb> <out.mp4>
const fs=require('fs'),cp=require('child_process');
const [,,d,ss,dur,gain,out]=process.argv;
const {ta,frames}=JSON.parse(fs.readFileSync(d+'/frames.json'));
const t0=ta/1000; const fr=frames.filter(f=>f[1]>=t0-0.05);
let txt='';
for(let i=0;i<fr.length;i++){const du=i+1<fr.length?fr[i+1][1]-fr[i][1]:0.04; txt+=`file 'fr/${String(fr[i][0]).padStart(6,'0')}.jpg'\nduration ${du.toFixed(4)}\n`;}
txt+=`file 'fr/${String(fr[fr.length-1][0]).padStart(6,'0')}.jpg'\n`;
fs.writeFileSync(d+'/list.txt',txt);
const fo=Number(dur)-1.5;
cp.execFileSync('ffmpeg',['-y','-v','error','-f','concat','-safe','0','-i',d+'/list.txt','-i',d+'/audio.webm','-ss',ss,'-t',dur,
 '-filter_complex',`[0:v]fps=30,scale=932:430,fade=t=in:st=0:d=0.5,fade=t=out:st=${fo}:d=1.5,format=yuv420p[v];[1:a]volume=${gain}dB,afade=t=in:st=0:d=0.5,afade=t=out:st=${fo}:d=1.5[a]`,
 '-map','[v]','-map','[a]','-c:v','libx264','-crf','24','-c:a','aac','-b:a','128k','-movflags','+faststart',out],{stdio:'inherit'});
