// Synthetic in-memory history fixture. No account identity, persistence or network service.
import {initialSyncCheckpoint,replaceSyncCheckpoint,resetSyncCheckpoint,reviewSyncConflict} from './sync-checkpoint-model.js';
const gates={accountAuthorized:false,syncAuthorized:false,productionAuthorized:false};
const result=(status,extra={})=>({status,...gates,...extra});
const token=s=>Object.freeze({scope:s.scope,generation:s.generation,revision:s.revision,digest:s.digest});
const exactToken=(a,b)=>a&&typeof a==='object'&&!Array.isArray(a)&&Object.keys(a).length===4&&['scope','generation','revision','digest'].every(k=>Object.hasOwn(a,k)&&a[k]===b[k]);
export function createSyntheticHistory(scope,backup,limit=8){
 if(!Number.isSafeInteger(limit)||limit<2||limit>32)throw Error('History limit must be 2–32');
 let current=initialSyncCheckpoint(scope,backup),history=[current];
 const find=ref=>history.find(s=>exactToken(ref,token(s)));
 const rejected=ref=>result(ref?.scope!==scope?'scope-mismatch':ref?.generation!==current.generation?'generation-retired':'unknown-or-evicted-checkpoint');
 const keep=next=>{current=next;history=[...history,next].slice(-limit);};
 return Object.freeze({
  read:()=>result('synthetic-snapshot',{reference:token(current),backup:current.backup}),
  replace(ref,backup){const expected=find(ref);if(!expected)return rejected(ref);const r=replaceSyncCheckpoint(current,expected,backup);if(r.status==='draft-replaced')keep(r.checkpoint);return result(r.status,r.checkpoint?{reference:token(current)}:{});},
  review(ref,backup,choices={}){const base=find(ref);if(!base)return rejected(ref);const r=reviewSyncConflict(base,current,backup,choices);return result(r.status,r.review?{reference:token(current),review:r.review}:{});},
  reset(ref){const expected=find(ref);if(!expected)return rejected(ref);const r=resetSyncCheckpoint(current,expected);if(r.status==='draft-reset'){current=r.checkpoint;history=[current];}return result(r.status,r.checkpoint?{reference:token(current)}:{});},
  inventory:()=>result('synthetic-history-inventory',{count:history.length,limit,references:history.map(token),note:'Only this process-local fixture retains history. A reset drops its own old snapshot references; copies held elsewhere are not erased. References are not authentication tokens or signed proof.'})
 });
}
