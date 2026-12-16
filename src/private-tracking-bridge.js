import {privateTransport} from './private-transport.js';
import {protectSessionView} from './private-session-view.js';
// Local acceptance only. The original controls use this in-memory storage adapter,
// never the browser's guest progress or recovery keys. Every mutation awaits CAS.
import {createProgress} from './progress-source.js';
import {searchBookmarksClient} from './search-bookmarks.js';
import {deviceDataReviewClient} from './device-data-review.js';
import foundation from './foundation-client.js';
import {accountBackup,accountSnapshot,accountWriteReceipt} from './private-sync-receipts.js';
export async function createTrackingBridge(P,fetcher,notify=()=>{}){
 const request=(context,revision,backup)=>fetcher('/account/progress',{credentials:'same-origin',cache:'no-store',...(backup===undefined?{headers:context?{'x-cine-session-context':context}:{}}:{method:'POST',headers:{'content-type':'application/json','if-match':String(revision),'x-cine-session-context':context},body:backup})});
 const initial=await request();const ctx=initial.headers.get('x-cine-session-context');
 if(!initial.ok||!/^[a-f0-9]{64}$/.test(ctx??''))throw Error('Sign in before opening account tracking.');
 const validate=async (r,expected,staged)=>{const received=r.headers.get('x-cine-session-context');if(received!==ctx){if(/^[a-f0-9]{64}$/.test(received??''))clear();throw Error('Session changed');}const d=await r.json();const snapshot=accountSnapshot(P,d);if(expected!==undefined)accountWriteReceipt(P,d,r.status,expected,staged);return snapshot;};
 let base=accountSnapshot(P,await initial.json()),raw=base.raw,recovery=null,theme=null,mode='ready',busy=false,review=null;
 const tell=()=>notify({mode,busy,revision:base?.revision??null,dirty:!!review});
 const clear=()=>{mode='denied';base=null;raw=null;recovery=null;theme=null;review=null;tell();};
 const storage={getItem(k){if(mode==='denied')throw Error('Account session unavailable');if(k===P.key)return raw;if(k===P.recoveryKey)return recovery;if(k==='cine-theme')return theme;throw Error('Unsupported storage key');},setItem(k,v){if(k==='cine-theme'&&mode!=='denied'){theme=String(v);return;}if(!busy||mode!=='ready')throw Error('Account synchronization paused');if(k===P.key){raw=JSON.stringify(P.decode(String(v)));return;}if(k===P.recoveryKey){P.readSnapshot(String(v));recovery=String(v);return;}throw Error('Unsupported storage key');},removeItem(k){if(k===P.recoveryKey&&busy&&mode==='ready'){recovery=null;return;}throw Error('Unsupported storage removal');}};
 async function run(fn){if(busy||mode!=='ready')throw Error('Account synchronization paused. Review or refresh first.');busy=true;const previous=base,oldRecovery=recovery;tell();let staged=null;try{await fn();if(mode!=='ready')throw Error('Page closed before account save');if(raw===previous.raw)return;staged=accountBackup(P,P.encodeBackup(P.decode(raw)));const r=await request(ctx,previous.revision,staged);if(mode==='denied')throw Error('Page closed');if(r.status===403){clear();throw Error('Session unavailable or changed.');}if(r.status===429){mode='paused';review={base:previous.backup,draft:staged,remote:null,recovery};throw Error('Rate limit reached. Review the unsaved draft.');}if(!r.ok&&r.status!==409)throw Error('Account save unavailable');const latest=await validate(r,previous.revision,staged);if(mode==='denied')throw Error('Page closed');if(r.status===409){base=latest;raw=latest.raw;recovery=null;mode='conflict';review={base:previous.backup,draft:staged,remote:latest.backup};throw Error('Another device saved first. Review the common-base draft; no retry.');}if(latest.revision!==previous.revision+1||latest.raw!==raw)throw Error('Unexpected save receipt');base=latest;raw=latest.raw;}
 catch(e){if(mode==='ready'){raw=previous.raw;if(staged){mode='paused';review={base:previous.backup,draft:staged,remote:null,recovery};}recovery=oldRecovery;}else if(mode==='paused'){raw=previous.raw;recovery=oldRecovery;}throw e;}finally{busy=false;tell();}}
 async function refresh(){if(busy||mode==='denied'||mode==='conflict')return false;busy=true;tell();try{const r=await request(ctx);if(r.status===403){clear();return false;}if(!r.ok)throw Error('Refresh unavailable');const latest=await validate(r);if(mode==='denied')return false;if(latest.revision<base.revision||latest.revision===base.revision&&latest.raw!==base.raw)throw Error('Unexpected revision');// A missing reply may conceal a committed write. Never replay the request.
 if(review&&(latest.revision!==base.revision+1||latest.raw!==JSON.stringify(P.parseBackup(review.draft))))return false;
 const changed=latest.raw!==raw;if(changed)recovery=review?.recovery??null;review=null;mode='ready';base=latest;raw=latest.raw;return changed;}catch{if(mode!=='denied')mode='paused';tell();return false;}finally{busy=false;tell();}}
 async function checkedRemote(){
  const r=await request(ctx);
  if(r.status===403){clear();throw Error('Session changed');}
  if(r.status!==200)throw Error('Session check unavailable');
  const latest=await validate(r);
  if(mode==='denied'||!review)throw Error('Page closed');
  if(latest.revision<base.revision||latest.revision===base.revision&&latest.raw!==base.raw)throw Error('Unexpected revision');
  return latest;
 }
 async function exportReview(){
  if(busy||!review||mode==='denied')throw Error('No review');
  busy=true;tell();
  try{
   const latest=await checkedRemote();
   if(!review)throw Error('Page closed');
   return {base:review.base,draft:review.draft,remote:latest.backup};
  }finally{busy=false;tell();}
 }
 // Explicit recovery only. Check the original session and revision before a retry.
 async function resolveDraft(action,confirmed){
  if(confirmed!==true||busy||!review||!['retry','discard'].includes(action)||
     action==='retry'&&mode!=='paused')throw Error('Recovery unavailable');
  let handedOff=false;busy=true;tell();
  try{
   const latest=await checkedRemote();
   if(!review||mode==='denied')throw Error('Page closed');
   if(action==='discard'){
    if(latest.revision!==base.revision)recovery=null;
    base=latest;raw=latest.raw;review=null;mode='ready';return;
   }
   const staged=JSON.stringify(P.parseBackup(review.draft));
   if(latest.revision===base.revision+1&&latest.raw===staged){
    recovery=review.recovery;base=latest;raw=latest.raw;review=null;mode='ready';return;
   }
   if(latest.revision!==base.revision){
    review.remote=latest.backup;base=latest;raw=latest.raw;recovery=null;mode='conflict';return;
   }
   const retained=review;
   review=null;mode='ready';handedOff=true;busy=false;
   // Enter the same conditional write synchronously, with no unlocked await.
   return run(()=>{raw=staged;recovery=retained.recovery;});
  }finally{if(!handedOff){busy=false;tell();}}
 }
 return Object.freeze({storage,run,refresh,exportReview,resolveDraft,sessionContext:()=>mode==='denied'?null:ctx,state:()=>({mode,busy,revision:base?.revision??null,dirty:!!review}),invalidate:clear});
}
// Static source transformation with exact, fail-closed anchor; public script unchanged.
const oldLock='const locked=fn=>navigator.locks?.request?navigator.locks.request("cineorder-progress-write",fn):Promise.resolve().then(fn);';
if(foundation.split(oldLock).length!==2)throw Error('Original tracking lock changed');
// The guest tab's searches and device inventory must never be mounted under
// an account. Fail closed if either embedded client changes its integration.
let accountFoundation=foundation;
for(const guestClient of [deviceDataReviewClient,searchBookmarksClient]){
 if(accountFoundation.split(guestClient).length!==2)throw Error('Guest storage adapter changed');
 accountFoundation=accountFoundation.replace(guestClient,'');
}
if(/sessionStorage|window\.localStorage|globalThis\.localStorage/.test(accountFoundation))throw Error('Unexpected guest storage access');
const adapted=accountFoundation.replace(oldLock,'const locked=fn=>bridge.run(fn);').replace('in this browser?','in your signed-in account?').replace('Merge this backup with existing progress?','Merge this backup into your signed-in account?').replace('Replace ALL watched titles','Replace ALL watched titles in your signed-in account').replace('Replace current progress with the previous recovery snapshot?','Replace your account progress with the previous in-page recovery snapshot?').replace('Reset only the selected categories?','Reset only the selected categories in your signed-in account?').replace('A recovery snapshot will be saved first.','An in-memory recovery snapshot will be retained on this page only. Download a backup first.').replace('A recovery snapshot will retain the previous progress.','An in-memory recovery snapshot will retain the previous progress on this page only. Download a backup first.');
export const privateTrackingClient=`(async()=>{const panel=document.getElementById('private-tracking-status'),retry=document.getElementById('private-tracking-retry'),discard=document.getElementById('private-tracking-discard'),save=document.getElementById('private-tracking-review'),refresh=document.getElementById('private-tracking-refresh'),content=document.getElementById('main');let bridge,departed=false;
const transport=(${privateTransport.toString()})(fetch,["GET /account/progress","HEAD /account/progress","POST /account/progress"],globalThis,{"/account/progress":2001024});
window.addEventListener('pagehide',()=>{departed=true;bridge?.invalidate();});
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload();});
const paint=s=>{panel.textContent=s.mode==='ready'?(s.busy?'Synchronizing account…':'Account tracking · revision '+s.revision+' · saves automatically to this account'):s.mode==='denied'?'Session ended. Sign in again before viewing progress.':s.mode==='conflict'?'Another device saved first. Download the review copies; no automatic overwrite.':'Synchronization paused. Refresh to check the save or download review copies before leaving.';retry.hidden=!s.dirty||s.mode!=='paused';discard.hidden=!s.dirty;retry.disabled=discard.disabled=s.busy;save.hidden=!s.dirty;save.disabled=s.busy;refresh.disabled=s.busy||s.mode==='denied'||s.mode==='conflict';if(s.mode==='denied'){content.hidden=true;content.inert=true;const controls=document.getElementById('private-tracking-controls');controls.hidden=false;controls.inert=false;retry.hidden=discard.hidden=save.hidden=refresh.hidden=true;}};try{const accountBackup=${accountBackup.toString()},accountSnapshot=${accountSnapshot.toString()},accountWriteReceipt=${accountWriteReceipt.toString()};bridge=await (${createTrackingBridge.toString()})((${createProgress.toString()})(),transport,paint);if(departed){bridge.invalidate();return;}const localStorage=bridge.storage;paint(bridge.state());${adapted}\nconst reload=async()=>{if(await bridge.refresh())window.dispatchEvent(new StorageEvent('storage',{key:'cine-progress-v1'}));};refresh.onclick=reload;
const resolveDraft=async action=>{
 if(!window.confirm(action==='retry'?'Check the account and save this draft only if the original revision is unchanged?':'Discard your unsaved draft and load the latest account progress? Download the review copies first if needed.'))return;
 try{await bridge.resolveDraft(action,true);}
 catch{paint(bridge.state());}
 finally{if(bridge.state().mode!=='denied')window.dispatchEvent(new StorageEvent('storage',{key:'cine-progress-v1'}));}
};
retry.onclick=()=>resolveDraft('retry');discard.onclick=()=>resolveDraft('discard');
save.onclick=async()=>{try{const copies=await bridge.exportReview();for(const [name,text] of Object.entries(copies)){const url=URL.createObjectURL(new Blob([text],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='cineorder-account-'+name+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}}catch{panel.textContent='Review unavailable; session must still match.';}};(${protectSessionView.toString()})(document,window,transport,bridge.sessionContext,bridge.invalidate,()=>{if(bridge.state().mode==='ready')reload();},'main');
window.addEventListener('beforeunload',e=>{const s=bridge.state();if(s.busy||s.dirty){e.preventDefault();e.returnValue='';}});const prefix='/private-tracking';const rewrite=()=>{for(const el of document.querySelectorAll('a[href],form[action]')){const attr=el.tagName==='A'?'href':'action',v=el.getAttribute(attr);if(v&&v.startsWith('/')&&!v.startsWith('//')&&!v.startsWith(prefix+'/')&&!v.startsWith('/assets/')&&!/\\.(?:ics|txt|svg|ico)(?:[?#]|$)/.test(v)&&!el.hasAttribute('data-private-exit'))el.setAttribute(attr,prefix+v);}};rewrite();new MutationObserver(rewrite).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['href','action']});}catch{panel.textContent='Account unavailable. Sign in or return to guest mode. No guest progress was read.';content.hidden=true;content.inert=true;}})();`;
