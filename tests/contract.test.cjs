'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {story,validate,srt}=require('../scripts/contract.cjs');
const {mix,synth}=require('../scripts/sound.cjs');
const {template,blocks}=require('../scripts/review.cjs');
test('shared timeline has exact 30 fps rounding and exclusive ends',()=>{
  validate(story);
  const txt=srt({...story,cues:[[1,30,'actor','Hello'],[30,32,'actor','Again']]});
  assert.match(txt,/00:00:00,033 --> 00:00:01,000/);
  assert.match(txt,/00:00:01,000 --> 00:00:01,067/);
});
test('overlaps, fractional frames and captions in the iris fail',()=>{
  const base={...story,frames:90,iris:8,sounds:[]};
  for(const bad of [[29,42],[30,82.1],[31,84],[44,42]]) {
    assert.throws(()=>validate({...base,cues:[[0,30,'a','hi'],[...bad,'b','oh']]}));
  }
});
test('cue sample is repeatable and stays at its intended frame',()=>{
  const t={frames:8,sounds:[[4,'pop',.4]]},a=synth(t);
  assert.deepEqual(a,synth(t));
  assert.ok(a.slice(0,6400).every(x=>x===0));
  assert.ok(a.slice(6400,6880).some(x=>x>.05));
  assert.equal(mix(t).data.length,8*1600*2);
});
test('empty reviews, duplicate notes and a changed master cannot clear',()=>{
  const scan={technical:'PASS',errors:[],frames:story.frames,sha256:'test',warnings:['inspect seam']};
  const r=template(scan);
  assert.ok(blocks(scan,r).includes('warning1'));
  for(const [key,row] of Object.entries(r.checks)){row.status='PASS';row.evidence='Synthetic unit fixture '+key;}
  assert.deepEqual(blocks(scan,r),[]);
  r.checks.cue1.evidence=r.checks.cue2.evidence;
  assert.ok(blocks(scan,r).includes('cue2'));
  r.sha256='stale';
  assert.ok(blocks(scan,r).includes('different video'));
});
test('production resumes only with matching sources, media, hook and resolution',()=>{
  const {validateTake}=require('../scripts/produce.cjs');
  const receipt={source:'r1',voice:'v1',music:null,hook:'A',width:360,height:640};
  assert.doesNotThrow(()=>validateTake(receipt,{...receipt}));
  for(const key of Object.keys(receipt))
    assert.throws(()=>validateTake(receipt,{...receipt,[key]:'changed'}),/Changed/);
});
