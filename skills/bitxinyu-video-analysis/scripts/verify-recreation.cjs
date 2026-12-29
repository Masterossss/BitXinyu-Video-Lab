// Usage: node verify-recreation.cjs SOURCE.mp4 REPLICA.mp4 SOURCE_START DURATION FPS WIDTH HEIGHT
// Validates temporal/technical format and reports three uniformly sampled frame comparisons.
// Pixel scores are diagnostic, not visual acceptance; source watermarks/fonts affect them.
const cp=require('node:child_process'), fs=require('node:fs');
const [source,out,startArg,durationArg,fpsArg,wArg,hArg,...frameArgs]=process.argv.slice(2);
const [start,duration,fps,w,h]=[startArg,durationArg,fpsArg,wArg,hArg].map(Number);
if(!source||!out||!fs.existsSync(source)||!fs.existsSync(out)||![start,duration,fps,w,h].every(Number.isFinite)||start<0||duration<=0||fps<=0||!Number.isInteger(w)||!Number.isInteger(h)||w<=0||h<=0)throw Error('Invalid source/output or parameters');
function probe(file){return JSON.parse(cp.execFileSync('ffprobe',['-v','error','-count_frames','-select_streams','v:0','-show_entries','stream=width,height,avg_frame_rate,nb_read_frames,duration','-of','json',file],{encoding:'utf8'})).streams[0]}
const meta=probe(out), [a,b]=meta.avg_frame_rate.split('/').map(Number),expected=Math.round(duration*fps);
const checks={width:meta.width===w,height:meta.height===h,fps:Math.abs(a/b-fps)<.0001,frameCount:Number(meta.nb_read_frames)===expected,duration:Math.abs(Number(meta.duration)-duration)<1/fps};
function frame(file,t){const result=cp.execFileSync('ffmpeg',['-v','error','-ss',String(t),'-i',file,'-frames:v','1','-vf','scale=480:270:flags=lanczos','-pix_fmt','rgb24','-f','rawvideo','pipe:1'],{maxBuffer:2*1024*1024});if(result.length!==480*270*3)throw Error('No exact image returned at '+t);return result}
function metrics(ref,rep){let sum=0,sq=0;for(let i=0;i<ref.length;i++){const d=ref[i]-rep[i];sum+=Math.abs(d);sq+=d*d}return {maeRGB:+(sum/ref.length).toFixed(3),psnr:+(10*Math.log10(255*255/(sq/ref.length))).toFixed(3)}}
const indices=frameArgs.length?frameArgs.map(Number):[0,Math.floor(expected/2),expected-1];
if(!indices.every(i=>Number.isInteger(i)&&i>=0&&i<expected))throw Error('Optional frame indices must be integers in [0,frameCount)');
const points=indices.map(i=>{const t=i/fps;return {frame:i,sourceSeconds:start+t,replicaSeconds:t,...metrics(frame(source,start+t),frame(out,t))}});
console.log(JSON.stringify({meta,checks,points,technicalPass:Object.values(checks).every(Boolean),note:'Frame seeks are nominal; use PTS evidence for exact boundary work. Pixel scores alone do not prove fidelity.'},null,2));
if(!Object.values(checks).every(Boolean))process.exitCode=2;
