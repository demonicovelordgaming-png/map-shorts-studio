'use strict';
// Records reviewer decisions. It cannot infer that anyone watched the video.
const fs=require('node:fs'),path=require('node:path');
const {sha,story,sourceHash,srt}=require('./contract.cjs');
const prompts={
  rule:'Which fact, invented rule and physical event explain the first loss?',
  alternatives:'At 0, 1, 3, 5 and 10 s compare both openings on mute. Where did one become clearer?',
  choice:'What does the opponent do before the first joke ends?',
  geography:'Which fixed landmark proves position, area and possession through a cut?',
  prediction:'What is still uncertain at the first apparent victory?',
  middle:'Which detour or line did you try removing? What changed?',
  ending:'Give the first clue, earliest certainty, physical payoff and last meaningful frame.',
  audio:'Describe the isolated stems, quietest reply, loudest hit and phone or mono check.',
  playback:'Record real-time sound-on, mute and audio-only checks, including the opening and two wraps.',
  history:'What failed in earlier cuts or comparison footage? Where did you retest it?',
  rights:'Record map, flag, performance, music, type and effect provenance and usage limits.'
};
function template(scan) {
  const rows=Object.entries(prompts);
  for(let a=0;a<scan.frames;a+=60)
    rows.push(['sheet'+(1+a/60),'Frames '+a+'–'+Math.min(scan.frames-1,a+59)+' and adjoining transitions']);
  story.cues.forEach(([a,b,role,text],i)=>rows.push(['cue'+(i+1),a+'–'+(b-1)+' '+role+' / '+text]));
  scan.warnings.forEach((s,i)=>rows.push(['warning'+(i+1),s]));
  return {sha256:scan.sha256,checks:Object.fromEntries(rows.map(([id,question])=>
    [id,{question,status:'OPEN',evidence:''}])),defects:[]};
}
function blocks(scan,review) {
  const out=[];
  if(scan.technical!=='PASS'||scan.errors.length)out.push('technical');
  if(review.sha256!==scan.sha256)out.push('different video');
  const notes=new Set();
  for(const [key,{question}] of Object.entries(template(scan).checks)) {
    const row=review.checks?.[key],note=row?.evidence?.trim();
    if(row?.status!=='PASS'||row.question!==question||!note||notes.has(note))out.push(key);
    notes.add(note);
  }
  if(!Array.isArray(review.defects)||review.defects.some(d=>!d.problem||d.status!=='FIXED'||!d.retest||
    !d.from||d.from===scan.sha256))out.push('unresolved defects');
  return out;
}
module.exports={template,blocks};
if(require.main===module) {
  try {
    const dir=process.argv[2];
    if(!dir)throw Error('Usage: node scripts/review.cjs OUTPUT_FOLDER [--init]');
    const file=n=>path.resolve(dir,n);
    const read=n=>JSON.parse(fs.readFileSync(file(n),'utf8'));
    const scan=read('scan.json'),receipt=read('receipt.json');
    if(scan.sha256!==sha(file('film.mp4'))||receipt.mp4!==scan.sha256||receipt.source!==sourceHash()||
      fs.readFileSync(file('film.srt'),'utf8').replace(/\r\n/g,'\n')!==srt(story))
      throw Error('Master, captions or recipe changed since scan');
    if(process.argv[3]==='--init') {
      fs.writeFileSync(file('review.json'),JSON.stringify(template(scan),null,2)+'\n',{flag:'wx'});
      console.log('OPEN • inspect the evidence and fill review.json');
    } else {
      const open=blocks(scan,read('review.json'));
      if(open.length){console.error('HOLD',open);process.exitCode=2;}
      else console.log('Recorded review complete for',receipt.width===360?'draft':'master',scan.sha256);
    }
  } catch(e){console.error(e.message);process.exitCode=1;}
}
