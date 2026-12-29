// node review-overview.cjs source.mp4 replica.mp4|- start duration step new-output
// Nominal time samples, contact sheets, luminance/MAE grid; no auto cut claims.
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process');
const [source,replica,s,d,stepArg,dest]=process.argv.slice(2),start=Number(s),duration=Number(d),step=Number(stepArg),compare=replica!=='-';
if(!source||!replica||!dest||!fs.statSync(source,{throwIfNoEntry:false})?.isFile()||(compare&&!fs.statSync(replica,{throwIfNoEntry:false})?.isFile())||fs.existsSync(dest)||![start,duration,step].every(Number.isFinite)||start<0||duration<=0||step<=0)throw Error('Existing source, optional replica, valid start/duration/step and new output required');
const count=Math.ceil(duration/step);if(count>100)throw Error('Coarsen overview sampling or split the range (max 100)');
const W=480,H=270,frameBytes=W*H*3;
function frame(file,t){const a=cp.execFileSync('ffmpeg',['-v','error','-ss',String(t),'-i',file,'-frames:v','1','-vf','scale=480:270:flags=lanczos','-pix_fmt','rgb24','-f','rawvideo','pipe:1'],{maxBuffer:frameBytes+1048576});if(a.length!==frameBytes)throw Error('Missing frame: '+file+' @ '+t);return a}
const luma=(a,i)=>.2126*a[i]+.7152*a[i+1]+.0722*a[i+2];
const round=v=>+v.toFixed(3);
function grid(a,b){let totalA=0,totalB=0,totalDiff=0,tiles=[];for(let row=0;row<3;row++)for(let col=0;col<4;col++){let aSum=0,bSum=0,mae=0,n=0;for(let y=row*90;y<(row+1)*90;y++)for(let x=col*120;x<(col+1)*120;x++){const i=3*(y*W+x);aSum+=luma(a,i);if(b){bSum+=luma(b,i);mae+=Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])}n++}totalA+=aSum;totalB+=bSum;totalDiff+=mae;tiles.push({row,col,sourceY:round(aSum/n),...(b?{replicaY:round(bSum/n),maeRGB:round(mae/(3*n))}:{})})}
return {sourceY:round(totalA/(W*H)),...(b?{replicaY:round(totalB/(W*H)),maeRGB:round(totalDiff/(3*W*H))}:{}),tiles}}
function board(frames,filename){const cols=compare?2:2,rows=compare?frames.length:Math.ceil(frames.length/cols),width=W*cols,height=H*rows,raw=Buffer.alloc(width*height*3);
  frames.forEach((item,index)=>{const images=compare?[item.a,item.b]:[item.a],row=compare?index:Math.floor(index/cols),col=compare?0:index%cols;images.forEach((im,j)=>{for(let y=0;y<H;y++)im.copy(raw,((row*H+y)*width+(col+j)*W)*3,y*W*3,(y+1)*W*3)})});
  const ppm=filename.replace(/\.jpg$/,'.ppm');fs.writeFileSync(ppm,Buffer.concat([Buffer.from('P6\n'+width+' '+height+'\n255\n'),raw]));cp.execFileSync('ffmpeg',['-v','error','-n','-i',ppm,'-frames:v','1','-q:v','2',filename]);}
fs.mkdirSync(dest,{recursive:false});const report=[],pageSize=compare?8:12;let page=[];
for(let i=0;i<count;i++){const t=i*step,a=frame(source,start+t),b=compare?frame(replica,t):null;const index=report.length;report.push({sourceSeconds:start+t,relativeSeconds:t,page:Math.floor(index/pageSize)+1,position:index%pageSize,...grid(a,b)});page.push({a,b});if(page.length===pageSize||i===count-1){board(page,path.join(dest,'overview-'+String(Math.floor(index/pageSize)+1).padStart(2,'0')+'.jpg'));page=[]}}
fs.writeFileSync(path.join(dest,'overview.json'),JSON.stringify({source:path.basename(source),replica:compare?path.basename(replica):null,start,duration,step,samples:report,note:'Nominal seek timestamps; compare browser/decoder PTS for exact boundaries. MAE is diagnostic only. Board order: paired source left/replica right, or source-only row-major.'},null,2));console.log(JSON.stringify({samples:report.length,pages:Math.ceil(report.length/pageSize),report:path.join(dest,'overview.json')}));
