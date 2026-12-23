'use strict';
const fs=require('node:fs'),path=require('node:path');
const {story,validate,srt,run,ff,sha,sourceHash}=require('./contract.cjs');
function check(folder) {
  validate(story);
  const file=name=>path.resolve(folder,name);
  const mp4=file('film.mp4'), receipt=JSON.parse(fs.readFileSync(file('receipt.json'),'utf8'));
  if(receipt.source!==sourceHash())throw Error('Stale build. The current source differs from this render.');
  if(receipt.mp4!==sha(mp4))throw Error('Video differs from render receipt');
  if(fs.readFileSync(file('film.srt'),'utf8').replace(/\r\n/g,'\n')!==srt(story))throw Error('Caption mismatch');
  const info=JSON.parse(run('ffprobe',['-v','error','-show_streams','-of','json',mp4]));
  const video=info.streams.find(s=>s.codec_type==='video'),audio=info.streams.find(s=>s.codec_type==='audio');
  const n=story.frames, duration=n/30;
  if(!video||!audio||video.codec_name!=='h264'||video.pix_fmt!=='yuv420p'||audio.codec_name!=='aac'||
    ![360,1080].includes(video.width)||video.width!==receipt.width||video.height!==video.width*16/9||
    video.avg_frame_rate!=='30/1'||+audio.sample_rate!==48000||
    ![audio,video].every(s=>Math.abs(Number(s.duration)-duration)<=1/30))throw Error('Unexpected streams, timing or dimensions');
  const pixels=ff('-xerror','-i',mp4,'-an','-vf','scale=90:160,format=gray','-fps_mode','passthrough','-f','rawvideo','pipe:1');
  const pcm=ff('-xerror','-i',mp4,'-vn','-ac','1','-ar','48000','-f','f32le','pipe:1');
  const samples=new Float32Array(pcm.buffer,pcm.byteOffset,pcm.length/4);
  const count=90*160;
  if(pixels.length!==n*count||Math.abs(samples.length-1600*n)>1600)throw Error('Decoded length mismatch');
  function delta(a,b) {
    let sum=0;
    for(let j=0;j<count;j++)sum+=Math.abs(pixels[a*count+j]-pixels[b*count+j]);
    return +(sum/count).toFixed(4);
  }
  const warnings=[],errors=[];
  const frames=['frame,seconds,mean_gray_change,cue_number'];
  let hold=0;
  for(let f=0;f<n;f++) {
    const change=f?delta(f-1,f):0;
    const cue=story.cues.findIndex(c=>f>=c[0]&&f<c[1])+1;
    frames.push([f,(f/30).toFixed(6),change,cue].join(','));
    hold=change<.09?hold+1:0;
    if(hold===12)warnings.push('Check possible still at frame '+(f-11));
  }
  const db=x=>Math.round(200*Math.log10(Math.max(1e-8,x)))/10;
  const levels=['start_seconds,rms_dBFS,peak_dBFS'];
  let peak=0, first=0;
  for(let i=0;i<Math.min(samples.length,n*1600);i+=480) {
    const end=Math.min(i+480,samples.length,n*1600);
    let sq=0,p=0;
    for(let j=i;j<end;j++){const v=samples[j];sq+=v*v;p=Math.max(p,Math.abs(v));}
    const rms=Math.sqrt(sq/(end-i));
    if(!i)first=db(rms);
    peak=Math.max(peak,p);
    levels.push([(i/48000).toFixed(2),db(rms),db(p)].join(','));
  }
  const opening=delta(0,1), seam=delta(n-1,0);
  if(opening<.01)errors.push('No visible change between the first two reduced frames');
  if(opening<1)warnings.push('Check the opening action on mute');
  if(first< -65)errors.push('No audible onset in first 10 ms');
  if(peak>=1||!Number.isFinite(peak))errors.push('Decoded peak reaches full scale or is invalid');
  if(db(peak)>-1)warnings.push('Check encoded headroom');
  if(seam>Math.max(2,opening))warnings.push('Inspect large last-to-first jump');
  if(!receipt.voice)warnings.push('No voice track. Effects-only render.');
  if(receipt.voice)story.cues.forEach(([a,b],i)=>{
    if(Math.max(...receipt.voiceRms.slice(a,b))<.002)warnings.push('Check silent speech cue '+(i+1));
  });
  const result={technical:errors.length?'HOLD':'PASS',editorial:'UNREVIEWED',sha256:receipt.mp4,
    resolution:[video.width,video.height],frames:n,seconds:duration,cues:story.cues.length,
    audioWindows:levels.length-1,opening,seam,first10msDBFS:first,samplePeakDBFS:db(peak),warnings,errors};
  fs.writeFileSync(file('frames.csv'),frames.join('\n'));
  fs.writeFileSync(file('levels.csv'),levels.join('\n'));
  // Rebuild review artifacts only. Keep the master, source tracks and manual notes intact.
  ff('-y','-i',mp4,'-vf','scale=135:240,tile=10x6','-fps_mode','passthrough','-q:v','3',file('sheet-%03d.jpg'));
  const span=Math.min(2,Math.floor(n/2)/30),cut=duration-span;
  ff('-y','-i',mp4,'-filter_complex',
    '[0:v]split=2[a][b];[0:a]asplit=2[c][d];'+
    '[a]trim=start='+cut+',setpts=PTS-STARTPTS[v1];[b]trim=end='+span+',setpts=PTS-STARTPTS[v2];'+
    '[c]atrim=start='+cut+':end='+duration+',asetpts=PTS-STARTPTS[a1];[d]atrim=end='+span+',asetpts=PTS-STARTPTS[a2];'+
    '[v1][a1][v2][a2]concat=n=2:v=1:a=1[v][a]','-map','[v]','-map','[a]',
    '-c:v','libx264','-preset','veryfast','-pix_fmt','yuv420p','-c:a','aac',file('join.mp4'));
  fs.writeFileSync(file('scan.json'),JSON.stringify(result,null,2));
  console.log(JSON.stringify(result,null,2));
  if(errors.length)throw Error('Technical check failed');
  return result;
}
module.exports={check};
if(require.main===module) {
  try {
    if(!process.argv[2])throw Error('Usage: node scripts/check.cjs OUTPUT_FOLDER');
    check(process.argv[2]);
  } catch(e){console.error(e.message);process.exitCode=1;}
}
