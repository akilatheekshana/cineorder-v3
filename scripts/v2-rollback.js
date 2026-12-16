// Build only from the owner's verified V2 app. No browser data leaves the device.
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {Script} from 'node:vm';
import progress from '../src/progress-source.js';

export function rollbackStore(P,storage,locks,fail){
 let expected,blocked=false,pending=0;
 function stop(){
  if(!blocked){blocked=true;fail();}
 }
 function load(){
  try{
   expected=storage.getItem(P.key);
   const state=P.decode(expected);
   P.encodeBackup(state);
   return state;
  }catch{stop();return P.empty();}
 }
 async function save(state){
  if(blocked)return false;
  pending++;
  try{
   const next=P.parseBackup(P.encodeBackup(state));
   if(!locks?.request)throw Error('No exclusive progress lock');
   return await locks.request('cineorder-progress-write',()=>{
    if(blocked)return false;
    try{
     P.commit(storage,expected,next);
     expected=JSON.stringify(next);
     if(storage.getItem(P.key)!==expected)throw Error('Storage changed');
     return true;
    }catch{stop();return false;}
   });
  }catch{stop();return false;}finally{pending--;}
 }
 function backup(){
  if(blocked||pending||storage.getItem(P.key)!==expected)throw Error('Reload before export');
  return P.encodeBackup(P.decode(expected));
 }
 return {load,save,backup,busy:()=>pending>0};
}
export function patchV2(text){
 if(createHash('sha256').update(text).digest('hex')!=='90d671979d7bc34a187a032dc011e195c3c8ff2b223d0e5f8c57d8729c280cf5')throw Error('Unexpected V2 source');
 const start=text.indexOf('function clean('),end=text.indexOf('const norm=');
 const adapter=`const vault=(${rollbackStore.toString()})(${progress},{
 getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v)
 },navigator.locks,()=>{
 storageOK=false;
 const warning=document.createElement('p');warning.setAttribute('role','alert');
 warning.textContent='Progress could not be saved. Reload before making changes. Export your saved progress from V3 before retrying.';
 document.body.prepend(warning);
 document.querySelectorAll('input,button[data-order],#reset-guide,#save-guide,#export-progress').forEach(el=>el.disabled=true);
 });
 const state=vault.load(),persist=()=>vault.save(state);
 window.addEventListener('beforeunload',e=>{if(vault.busy()){e.preventDefault();e.returnValue='';}});
 `;
 text=text.slice(0,start)+adapter+text.slice(end);
 const a=text.indexOf("const input=$('#import-file')"),b=text.indexOf("window.addEventListener('storage'",a);
 if(start<0||end<=start||a<0||b<=a)throw Error('Missing V2 anchor');
 // A legacy replace cannot express the scope of a V3 restore.
 text=text.slice(0,a)+`const button=$('#import-progress');button.disabled=true;button.textContent='Import unavailable during rollback';}`+text.slice(b);
 text=text.replace('const blob=new Blob([JSON.stringify({version:1,...state},null,2)]',`let copy;try{copy=vault.backup();}catch{document.querySelector('#watch-notice').textContent='Export unavailable. Wait for saves to finish and reload.';return;}const blob=new Blob([copy]`)
  .replace('textContent=state.saved.length','textContent=state.saved.filter(id=>ids.has(id)).length')
  .replace('textContent=state.watched.length','textContent=state.watched.filter(id=>valid.has(id)).length');
 if(!text.includes('vault.backup()')||text.split('persist()').length!==5)throw Error('Unexpected legacy writer');
 new Script(text);
 return text;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)process.stdout.write(patchV2(readFileSync(0,'utf8')));
