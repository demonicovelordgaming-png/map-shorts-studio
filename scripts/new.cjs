'use strict';
// Keep the installed skill read-only. Copy just a clean working project.
const fs=require('node:fs'),path=require('node:path');
if(process.argv.length!==3)throw Error('Usage: node scripts/new.cjs NEW_FOLDER');
const folder=path.resolve(process.argv[2]);
const root=path.resolve(__dirname,'..');
if(fs.existsSync(folder))throw Error('Choose a new folder');
for(const sub of ['assets','scripts','tests','references']) {
  const relative=path.relative(path.join(root,sub),folder);
  if(!relative||(!relative.startsWith('..'+path.sep)&&relative!=='..'&&!path.isAbsolute(relative)))
    throw Error('Choose a folder outside the source directories.');
}
fs.mkdirSync(path.dirname(folder),{recursive:true});fs.mkdirSync(folder);
for(const name of ['assets','scripts','tests','references','package.json','package-lock.json','LICENSE','NOTICE.md','.gitignore']) {
  fs.cpSync(path.join(root,name),path.join(folder,name),{recursive:true,force:false,errorOnExist:true});
}
console.log('Working copy:',folder);
