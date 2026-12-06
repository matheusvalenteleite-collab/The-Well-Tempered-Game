// node build.cjs <dir> <startSec> <durSec> <gainDb> <out.mp4>
// R5 rewrite: audio and picture are cut with INPUT seeking / the trim filter, so fades
// start at the cut. (Old version used output -ss: the fades saw the uncut timestamps and
// the clip went black and silent a few seconds in whenever startSec > ~0.)
const fs=require('fs'),cp=require('child_process');
const [,,d,ss,dur,gain,out]=process.argv;
const {ta,frames}=JSON.parse(fs.readFileSync(d+'/frames.json'));
const t0=ta/1000; const fr=frames.filter(f=>f[1]>=t0-0.05);
let txt='';
for(let i=0;i<fr.length;i++){const du=i+1<fr.length?fr[i+1][1]-fr[i][1]:0.04; txt+=`file 'fr/${String(fr[i][0]).padStart(6,'0')}.jpg'\nduration ${du.toFixed(4)}\n`;}
txt+=`file 'fr/${String(fr[fr.length-1][0]).padStart(6,'0')}.jpg'\n`;
fs.writeFileSync(d+'/list.txt',txt);
const fo=Number(dur)-1.5, run=a=>cp.execFileSync('ffmpeg',['-y','-v','error',...a],{stdio:'inherit'});
run(['-i',d+'/audio.webm',d+'/a_full.wav']);
run(['-ss',ss,'-t',dur,'-i',d+'/a_full.wav','-af',`volume=${gain}dB,afade=t=in:st=0:d=0.5,afade=t=out:st=${fo}:d=1.5`,d+'/a_cut.wav']);
run(['-f','concat','-safe','0','-i',d+'/list.txt','-vf',`fps=30,trim=start=${ss}:duration=${dur},setpts=PTS-STARTPTS,scale=932:430,fade=t=in:st=0:d=0.5,fade=t=out:st=${fo}:d=1.5,format=yuv420p`,'-c:v','libx264','-crf','24',d+'/v_cut.mp4']);
run(['-i',d+'/v_cut.mp4','-i',d+'/a_cut.wav','-c:v','copy','-c:a','aac','-b:a','128k','-movflags','+faststart',out]);
