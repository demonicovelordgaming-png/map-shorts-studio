'use strict';
const fs=require('node:fs'),path=require('node:path');
const {spawn}=require('node:child_process');
const {once}=require('node:events');
const {parseArgs}=require('node:util');
const {root,story,validate,srt,ff,sha,sourceHash}=require('./contract.cjs');
const {mix}=require('./sound.cjs');
const {check}=require('./check.cjs');

async function main() {
  const {values:opt}=parseArgs({options:{draft:{type:'boolean'},hook:{type:'string',default:'A'},
    out:{type:'string'},voice:{type:'string'},music:{type:'string'},help:{type:'boolean'}}});
  if(opt.help) return console.log('node scripts/render.cjs [--draft] [--hook A|B] [--out NEW_FOLDER] [--voice PATH] [--music PATH]');
  if(!['A','B'].includes(opt.hook))throw Error('Use --hook A or B');
  validate(story);
  const dest=path.resolve(opt.out||path.join('out',(opt.draft?'draft-':'master-')+opt.hook));
  if(fs.existsSync(dest))throw Error('Keep prior evidence. Choose a new --out directory.');
  const hash=sourceHash(), width=opt.draft?360:1080, height=width*16/9;
  ff('-version');
  const sound=mix(story,opt.voice,opt.music);
  const {chromium}=require('playwright-core');
  const browser=await chromium.launch({executablePath:process.env.MAP_BROWSER||undefined,headless:true});
  try {
    const page=await browser.newPage();
    // Build a local stage without a server or external requests.
    await page.route(/^(https?|wss?):/,route=>route.abort());
    for(const name of ['borders','stage','timeline','scene'])
      await page.addScriptTag({path:path.join(root,'assets',name+'.js')});
    await page.evaluate(({width,height,env,hook})=>{
      const canvas=document.createElement('canvas');
      canvas.width=width; canvas.height=height;
      const draw=makeFilm(canvas,story,env);
      window.renderFrame=f=>{draw(f,hook,true);return canvas.toDataURL('image/jpeg',.97).split(',')[1];};
      // Fail on long captions before committing the full encode.
      for(const [a,b] of story.cues) draw(Math.min(a+2,b-1),hook,true);
    },{width,height,env:sound.envelope,hook:opt.hook});
    fs.mkdirSync(path.dirname(dest),{recursive:true});
    fs.mkdirSync(dest);
    const file=name=>path.join(dest,name);
    const raw=file('mix.pcm');
    fs.writeFileSync(raw,sound.data);
    const proc=spawn('ffmpeg',['-v','error','-n','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','pipe:0',
      '-f','s16le','-ar','48000','-ac','1','-i',raw,'-map','0:v:0','-map','1:a:0',
      '-c:v','libx264','-preset','veryfast','-vf','scale=in_range=full:out_range=limited,format=yuv420p','-color_range','tv','-crf',opt.draft?'21':'17','-pix_fmt','yuv420p',
      '-c:a','aac','-b:a','160k','-ar','48000','-movflags','+faststart',file('film.mp4')],
      {windowsHide:true,stdio:['pipe','ignore','inherit']});
    const closed=once(proc,'close');
    let failure;
    proc.stdin.on('error',err=>{failure=err;});
    try {
      for(let i=0;i<story.frames;i++) {
        const jpg=await page.evaluate(f=>window.renderFrame(f),i);
        if(failure||proc.stdin.destroyed)throw failure||Error('Encoder stopped');
        await new Promise((ok,fail)=>proc.stdin.write(Buffer.from(jpg,'base64'),err=>err?fail(err):ok()));
        if(i%150===0)console.log('Rendering',i,'/',story.frames);
      }
      proc.stdin.end();
      const [code]=await closed;
      if(code!==0)throw Error('FFmpeg exited '+code);
    } finally { if(proc.exitCode===null)proc.kill(); fs.unlinkSync(raw); }
    if(sourceHash()!==hash)throw Error('Sources changed during the render. Rebuild.');
    fs.writeFileSync(file('film.srt'),srt(story));
    const receipt={source:hash,mp4:sha(file('film.mp4')),width,height,hook:opt.hook,
      voice:opt.voice?sha(opt.voice):null,music:opt.music?sha(opt.music):null,
      preEncodePeak:sound.peak,voiceRms:opt.voice?sound.rms:[]};
    fs.writeFileSync(file('receipt.json'),JSON.stringify(receipt,null,2));
  } finally { await browser.close(); }
  check(dest);
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});
