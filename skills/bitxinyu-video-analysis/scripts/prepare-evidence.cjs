// Node.js + ffmpeg/ffprobe. Extract existing source frames only; no network.
// node prepare-evidence.cjs source.mp4 new-output --interval 4 --window 14 20 .25
const fs=require('node:fs'), path=require('node:path'), cp=require('node:child_process'), crypto=require('node:crypto');
const [src,dest,...args]=process.argv.slice(2);
if(!src||!dest||!fs.statSync(src,{throwIfNoEntry:false})?.isFile()||fs.existsSync(dest))throw Error('Provide an existing source file and a new output directory');
const windows=[];let interval=4;
for(let i=0;i<args.length;){const flag=args[i++];if(flag==='--interval')interval=Number(args[i++]);else if(flag==='--window'){windows.push(args.slice(i,i+3).map(Number));i+=3}else throw Error('Unknown flag '+flag)}
if(!Number.isFinite(interval)||interval<=0||windows.some(x=>x.length!==3||!x.every(Number.isFinite)||x[0]<0||x[1]<x[0]||x[2]<=0))throw Error('Invalid interval/window');
const run=(cmd,args)=>cp.execFileSync(cmd,args,{encoding:'utf8',maxBuffer:64*1024*1024});
const absolute=path.resolve(src),out=path.resolve(dest);
const p=JSON.parse(run('ffprobe',['-v','error','-select_streams','v:0','-show_frames','-show_entries','frame=best_effort_timestamp_time','-of','json',absolute]));
const times=p.frames.map(f=>Number(f.best_effort_timestamp_time));
if(!times.length||times.some((t,i)=>!Number.isFinite(t)||i&&t<times[i-1]))throw Error('Missing/nonmonotonic frame PTS; stopping without inferred timestamps');
const meta=JSON.parse(run('ffprobe',['-v','error','-select_streams','v:0','-show_entries','stream=width,height,avg_frame_rate,duration','-of','json',absolute])).streams[0];
const start=times[0],end=times[times.length-1]-start,selected=new Map();
function select(t,label){let lo=0,hi=times.length;while(lo<hi){const mid=(lo+hi)>>1;if(times[mid]-start<t)lo=mid+1;else hi=mid}if(lo<times.length){if(!selected.has(lo))selected.set(lo,new Set());selected.get(lo).add(label)}}
function range(a,b,step,label){const n=Math.floor((b-a)/step+1e-8);if(n>100000)throw Error('Excessive extraction request');for(let i=0;i<=n;i++)select(a+i*step,label)}
range(0,end,interval,'full');selected.set(times.length-1,new Set([...(selected.get(times.length-1)||[]),'full-end']));
windows.forEach(([a,b,s],i)=>range(a,Math.min(b,end),s,'window-'+(i+1)));
const indices=[...selected.keys()].sort((a,b)=>a-b);
if(indices.length>20000)throw Error('Too many frames for one batch; split the request');
const hash=crypto.createHash('sha256'),fd=fs.openSync(absolute,'r'),buffer=Buffer.alloc(4*1024*1024);try{for(let n;(n=fs.readSync(fd,buffer,0,buffer.length,null))>0;)hash.update(buffer.subarray(0,n))}finally{fs.closeSync(fd)}
fs.mkdirSync(out,{recursive:false});
const filter=path.join(out,'select.ffscript');
fs.writeFileSync(filter,"select='"+indices.map(i=>'eq(n,'+i+')').join('+')+"',scale=480:270:flags=lanczos");
// FFmpeg 9 removed -filter_script; modern option reads the filter value from a file.
const version=run('ffmpeg',['-version']).match(/ffmpeg version (\d+)/),major=version?Number(version[1]):0;
const filterFlag=major>=8?' -/filter:v'.trim():'-filter_script:v';
run('ffmpeg',['-v','error','-nostdin','-n','-i',absolute,'-map','0:v:0',filterFlag,filter,'-fps_mode','passthrough','-start_number','1',path.join(out,'frame-%05d.png')]);
const files=fs.readdirSync(out).filter(x=>/^frame-\d+\.png$/.test(x)).sort();
if(files.length!==indices.length)throw Error('Decoded image count differs; do not treat partial batch as verified');
const frames=indices.map((i,j)=>({file:files[j],decoderIndex:i,pts:times[i],relativePTS:times[i]-start,scope:[...selected.get(i)]}));
fs.writeFileSync(path.join(out,'manifest.json'),JSON.stringify({source:path.basename(absolute),sha256:hash.digest('hex'),metadata:meta,frameCount:times.length,interval,windows,frames},null,2));
console.log(JSON.stringify({frames:frames.length,manifest:path.join(out,'manifest.json')}));
