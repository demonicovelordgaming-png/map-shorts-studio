'use strict';
const {ff,audioRate,samples}=require('./contract.cjs');
const fs=require('node:fs'), path=require('node:path');
// A single mono dialogue channel drives the active character only.
// Decode locally. The voice file must already be aligned to timeline zero.
function pcm(file,limit) {
  if(!file)return new Int16Array();
  if(!fs.statSync(file).isFile())throw Error('Expected a local media file');
  const bytes=ff('-protocol_whitelist','file,pipe','-i',path.resolve(file),'-vn','-t',String(limit),
    '-ar','48000','-ac','1','-f','s16le','pipe:1');
  if(!bytes.length)throw Error('Empty audio');
  return new Int16Array(bytes.buffer,bytes.byteOffset,bytes.length/2);
}
function synth(t) {
  let seed=98123;
  const fx=new Float32Array(t.frames*samples);
  for(const [frame,kind,volume] of t.sounds) {
    const start=frame*samples;
    const count=Math.round(audioRate*({ding:.42,pop:.14,tap:.09,swipe:.23})[kind]);
    let low=0;
    for(let j=0;j<count&&j+start<fx.length;j++) {
      const x=j/count,seconds=j/audioRate;
      const noise=(seed=Math.imul(seed,1664525)+1013904223>>>0)/2147483648-1;
      low+=.28*(noise-low);
      const sine=hz=>Math.sin(2*Math.PI*hz*seconds);
      let wave;
      if(kind==='pop')wave=sine(630-245*x)*Math.exp(-6*x);
      if(kind==='ding')wave=(.7*sine(880)+.3*sine(1320))*Math.exp(-5*x);
      if(kind==='tap')wave=(.65*sine(280-112*x)+noise*.35)*Math.exp(-8*x);
      if(kind==='swipe')wave=(low+.31*sine(200-100*x))*Math.exp(-3*x);
      fx[j+start]+=volume*Math.min(1,j/56,(count-j)/420)*wave;
    }
  }
  return fx;
}
function mix(t,voiceFile,musicFile) {
  const n=t.frames*samples;
  const v=pcm(voiceFile,t.frames/30+1), music=pcm(musicFile,t.frames/30);
  if(v.length>n+samples)throw Error('Voice exceeds cut. Retime the story instead of truncating a line.');
  if(musicFile&&music.length<n-samples)throw Error('Supply a score that spans the edit.');
  const envelope=[], rms=[];
  for(let f=0;f<t.frames;f++) {
    let energy=0;
    for(let j=f*samples;j<(f+1)*samples;j++)energy+=((v[j]||0)/32768)**2;
    rms.push(Math.sqrt(energy/samples));
  }
  for(let f=0;f<rms.length;f++)
    envelope.push(Math.min(.99,Math.sqrt(((rms[f-1]||0)+2*rms[f]+(rms[f+1]||0))*1.6)));
  if(voiceFile&&Math.max(...rms)<.0005)throw Error('No usable voice energy');
  const fx=synth(t), data=Buffer.alloc(n*2);
  let peak=0,duck=1;
  for(let i=0;i<n;i++) {
    const f=Math.floor(i/samples);
    const target=envelope[f]>.16?.12:.24;
    duck+=(target-duck)*(target<duck?.002:.00012);
    const fade=Math.min(1,(n-1-i)/720,i/48);
    const value=((v[i]||0)/32768*.86+fx[i]+(music[i]||0)/32768*duck)*fade;
    peak=Math.max(peak,Math.abs(value));
    data.writeInt16LE(Math.round(Math.max(-1,Math.min(value,1))*32767),i*2);
  }
  if(peak>.98)throw Error('Mix needs headroom. Lower the input or cue levels.');
  return {data,peak,envelope:voiceFile?envelope:[],rms};
}
module.exports={mix,synth};
