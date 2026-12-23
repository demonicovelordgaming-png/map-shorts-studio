'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'..');
const story=require('../assets/timeline.js');
const audioRate=48000, samples=1600;
function validate(t) {
  if(t.fps!==30||!Number.isInteger(t.frames)||t.frames<30||t.frames>5400)
    throw Error('Use 30 fps and 30–5400 frames (1–180 s).');
  if(!Number.isInteger(t.iris)||t.iris<0||t.iris>t.frames/2) throw Error('Invalid iris length');
  let end=0;
  if(!t.cues.length) throw Error('Supply caption cues');
  for(const [a,b,role,text] of t.cues) {
    if(!Number.isInteger(a)||!Number.isInteger(b)||a<end||a>=b||b>t.frames-t.iris)
      throw Error('Overlapping or out-of-bounds cue at frame '+a);
    if(!role||typeof text!=='string'||!text.trim()||/[\r\n]/.test(text)) throw Error('Invalid cue at '+a);
    end=b;
  }
  for(const [f,type,volume] of t.sounds) {
    if(!Number.isInteger(f)||f<0||f>=t.frames||!['tap','pop','swipe','ding'].includes(type)
      ||!Number.isFinite(volume)||volume<=0||volume>1) throw Error('Invalid sound at '+f);
  }
}
function timestamp(f) {
  return new Date(Math.round(f*1000/30)).toISOString().slice(11,23).replace('.',',');
}
function srt(t) {
  return t.cues.map(([a,b,,text],i)=>[i+1,timestamp(a)+' --> '+timestamp(b),text,''].join('\n')).join('\n');
}
function run(program,args,options={}) {
  const r=spawnSync(program,args,{maxBuffer:256*1024*1024,windowsHide:true,...options});
  if(r.error) throw r.error;
  if(r.status!==0) throw Error(program+' failed: '+r.stderr?.toString().slice(-1100));
  return r.stdout;
}
function ff(...args) { return run('ffmpeg',['-v','error','-nostdin',...args]); }
function sha(file) { return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'); }
function sourceHash() {
  return crypto.createHash('sha256').update(['assets/borders.js','assets/stage.js','assets/timeline.js','assets/scene.js',
    'scripts/contract.cjs','scripts/render.cjs','scripts/sound.cjs'].map(n=>sha(path.join(root,n))).join('')).digest('hex');
}
module.exports={root,story,validate,srt,run,ff,sha,sourceHash,audioRate,samples};
