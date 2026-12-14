// Offline draft only. Never connects to an account or writes browser progress.
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import vm from 'node:vm';
import progress from '../src/progress-source.js';
const P=vm.runInNewContext(progress),missing=Symbol('missing');
const own=(o,k)=>Object.hasOwn(o,k),value=(o,k)=>own(o,k)?o[k]:missing;
const object=v=>v!==missing&&v!==null&&typeof v==='object'&&!Array.isArray(v);
const same=(a,b)=>{if(a===b)return true;if(a===missing||b===missing||a===null||b===null||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return false;const keys=Object.keys(a);return keys.length===Object.keys(b).length&&keys.every(k=>own(b,k)&&same(a[k],b[k]));};
const keys=(...rows)=>[...new Set(rows.flatMap(r=>Object.keys(r)))].sort();
const setFields=new Set(['watched','saved','episodes']);
const sections=new Set(['cineorderV3','cineorderRoutesV1','cineorderCollectionsV1']);
const maps=new Set(['orders','statuses','activity','items']);
export function reconcileProgress(baseText,localText,remoteText,choices={}){
 const base=P.parseBackup(baseText),local=P.parseBackup(localText),remote=P.parseBackup(remoteText);
 if(!object(choices)||Object.entries(choices).some(([,v])=>!['local','remote','base'].includes(v)))throw Error('Invalid conflict choices');
 const conflicts=[],used=new Set();
 function pick(b,l,r,path){
  if(same(l,r))return l;if(same(b,l))return r;if(same(b,r))return l;
  const field=path.at(-1),top=path.length===1,sectionChild=path.length===2&&sections.has(path[0]);
  // Membership is a boolean per ID; removals relative to the base are preserved.
  if((top&&setFields.has(field)||sectionChild&&field==='episodes')&&[b,l,r].every(Array.isArray)){
   const bs=new Set(b),ls=new Set(l),rs=new Set(r);return [...new Set([...b,...l,...r])].filter(id=>ls.has(id)===bs.has(id)?rs.has(id):ls.has(id));
  }
  // Whole section deletions are not silently merged with concurrent edits.
  if((top&&(field==='orders'||sections.has(field))||sectionChild&&maps.has(field))&&[b,l,r].every(object))return mergeObject(b,l,r,path);
  const key=JSON.stringify(path),selected=own(choices,key)?choices[key]:null;
  conflicts.push({key,path,basePresent:b!==missing,localPresent:l!==missing,remotePresent:r!==missing,choice:selected});
  if(selected){used.add(key);return selected==='base'?b:selected==='local'?l:r;}
  return missing;
 }
 function mergeObject(b,l,r,path){const out={};for(const k of keys(b,l,r)){const v=pick(value(b,k),value(l,k),value(r,k),[...path,k]);if(v!==missing)Object.defineProperty(out,k,{value:v,enumerable:true,writable:true,configurable:true});}return out;}
 const merged=mergeObject(base,local,remote,[]);
 if(Object.keys(choices).some(k=>!used.has(k)))throw Error('Choice does not match a current conflict');
 const unresolved=conflicts.filter(c=>!c.choice).length;let candidate=null,validationError=null;
 if(!unresolved){try{candidate=P.encodeBackup(merged);P.parseBackup(candidate);}catch{candidate=null;validationError='Combined result exceeds existing limits or fails backup validation.';}}
 return {status:unresolved?'conflicts-pending':validationError?'invalid-combination':'draft-ready',conflicts,unresolved,validationError,candidate,accountAuthorized:false,syncAuthorized:false,storageMutation:false,productionAuthorized:false,note:'Local draft only. Inputs must share a genuine common base. Conflict paths and candidate contain private viewing data. No upload, account, storage update or automatic import. Review a full backup before any manual transfer.'};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const [base,local,remote,choices,...extra]=process.argv.slice(2);if(!base||!local||!remote||extra.length)throw Error('Usage: node scripts/progress-reconciliation.js BASE.json LOCAL.json REMOTE.json [CHOICES.json]');const read=path=>{const b=readFileSync(path);if(b.length>1000000)throw Error('Input exceeds 1 MB');return b.toString('utf8');};const result=reconcileProgress(read(base),read(local),read(remote),choices?JSON.parse(read(choices)):{});console.log(JSON.stringify(result,null,2));if(result.status!=='draft-ready')process.exitCode=1;}
