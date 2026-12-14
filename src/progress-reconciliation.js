// Pure three-way backup comparison; requires the existing progress validator.
export function reconcileProgressModel(P,baseText,localText,remoteText,choices={},includeValues=false){
 const missing=Symbol('missing');
const own=(o,k)=>Object.hasOwn(o,k),value=(o,k)=>own(o,k)?o[k]:missing;
const object=v=>v!==missing&&v!==null&&typeof v==='object'&&!Array.isArray(v);
const same=(a,b)=>{if(a===b)return true;if(a===missing||b===missing||a===null||b===null||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return false;const keys=Object.keys(a);return keys.length===Object.keys(b).length&&keys.every(k=>own(b,k)&&same(a[k],b[k]));};
const keys=(...rows)=>[...new Set(rows.flatMap(r=>Object.keys(r)))].sort();
const setFields=new Set(['watched','saved','episodes']);
const sections=new Set(['cineorderV3','cineorderRoutesV1','cineorderCollectionsV1']);
const maps=new Set(['orders','statuses','activity','items']);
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
  conflicts.push({key,path,basePresent:b!==missing,localPresent:l!==missing,remotePresent:r!==missing,choice:selected,...(includeValues?{alternatives:[b,l,r].map(v=>v===missing?{present:false}:{present:true,value:v})}:{})});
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
