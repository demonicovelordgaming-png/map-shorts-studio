'use strict';
// Resume a version in place. Never overwrite a film or fill in editorial evidence.
const fs=require('node:fs'),path=require('node:path');
const {spawnSync}=require('node:child_process');
const {parseArgs}=require('node:util');
const {sha,sourceHash,srt,story}=require('./contract.cjs');
const {blocks}=require('./review.cjs');

function validateTake(receipt,expected){
  for(const key of ['source','voice','music','hook','width','height']) {
    if(receipt[key]!==expected[key])throw Error('Changed '+key+'. Choose a new version folder.');
  }
}
function run(name,args) {
  const child=spawnSync(process.execPath,[path.join(__dirname,name+'.cjs'),...args],{stdio:'inherit',windowsHide:true});
  if(child.error)throw child.error;
  if(child.status!==0)throw Error(name+' failed. Inspect this version before continuing.');
}
function main(){
  const {values:v}=parseArgs({options:{out:{type:'string'},hook:{type:'string'},voice:{type:'string'},music:{type:'string'}}});
  if(!v.out||!['A','B'].includes(v.hook))throw Error('Use --out VERSION_FOLDER --hook A|B [--voice FILE] [--music FILE]');
  const dir=path.resolve(v.out), load=file=>JSON.parse(fs.readFileSync(file,'utf8'));
  const media=[],expected={source:sourceHash(),voice:null,music:null};
  for(const key of ['voice','music'])if(v[key]){
    expected[key]=sha(v[key]);
    media.push('--'+key,v[key]);
  }
  function take(hook,draft){
    const location=path.join(dir,(draft?'draft-':'master-')+hook);
    const at=name=>path.join(location,name);
    if(!fs.existsSync(location)){
      run('render',[...(draft?['--draft']:[]),'--hook',hook,'--out',location,...media]);
    }
    const receipt=load(at('receipt.json')),scan=load(at('scan.json'));
    validateTake(receipt,{...expected,hook,width:draft?360:1080,height:draft?640:1920});
    if(receipt.mp4!==sha(at('film.mp4'))||receipt.mp4!==scan.sha256||
      fs.readFileSync(at('film.srt'),'utf8').replace(/\r\n/g,'\n')!==srt(story)||
      scan.technical!=='PASS'||scan.errors.length)
      throw Error('Invalid or failed take '+location);
    return {location,at,scan};
  }
  function reviewed({location,at,scan}){
    if(!fs.existsSync(at('review.json')))run('review',[location,'--init']);
    const open=blocks(scan,load(at('review.json')));
    if(!open.length)return true;
    console.error('HOLD',location,open.join(', '));
    process.exitCode=2;
    return false;
  }
  const a=take('A',true),b=take('B',true);
  if(!reviewed(v.hook==='A'?a:b))return;
  const master=take(v.hook,false);
  if(!reviewed(master))return;
  run('check',[master.location]);
  run('review',[master.location]);
  console.log('Both rounds recorded. Verified file:',master.at('film.mp4'),master.scan.sha256);
}
module.exports={validateTake};
if(require.main===module){
  try{main()}catch(e){console.error(e.message);process.exitCode=1}
}
