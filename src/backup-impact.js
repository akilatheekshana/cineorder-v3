// Count-only dry run of the existing validated merge/replace operations. No storage access.
export function backupImpact(P,current,incoming){
 const known=new Set(['watched','saved','orders','cineorderV3','cineorderRoutesV1','cineorderCollectionsV1']);
 const setMap=ids=>Object.fromEntries(ids.map(id=>[id,true]));
 const fields=v=>{const t=P.tracking(v);return {'Watched titles':setMap(v.watched),'Saved guides':setMap(v.saved),'Order preferences':v.orders,'Watched episodes':setMap(t.episodes),'Viewing statuses':t.statuses,'Recent activity records':t.activity,'Custom routes':P.routes(v).items,'Personal collections':P.collections(v).items,'Extra top-level fields':Object.fromEntries(Object.entries(v).filter(([k])=>!known.has(k)))};};
 const equal=(a,b)=>{if(a===b)return true;if(a===null||b===null||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return false;const keys=Object.keys(a);return keys.length===Object.keys(b).length&&keys.every(k=>Object.hasOwn(b,k)&&equal(a[k],b[k]));};
 const before=current===null?null:fields(current);
 const compare=v=>Object.entries(fields(v)).map(([label,after])=>{const keys=Object.keys(after),old=before?.[label];return {label,total:keys.length,added:old?keys.filter(k=>!Object.hasOwn(old,k)).length:null,removed:old?Object.keys(old).filter(k=>!Object.hasOwn(after,k)).length:null,changed:old?keys.filter(k=>Object.hasOwn(old,k)&&!equal(old[k],after[k])).length:null};});
 let merge=null,mergeReason='Current progress is unavailable; merge is not possible.';
 if(current!==null){try{merge=compare(P.merge(current,incoming));mergeReason='';}catch{mergeReason='Combined backup exceeds an existing progress limit or fails validation. Merge is unavailable.';}}
 return {merge,mergeReason,replace:compare(incoming),currentValid:current!==null};
}
export function backupImpactText(rows){return rows.map(r=>r.label+': '+r.total+' after'+(r.added===null?' (current count unavailable)':' (+'+r.added+' added, '+r.removed+' removed, '+r.changed+' changed)')).join(' · ');}
export const backupImpactClient=backupImpact.toString()+'\n'+backupImpactText.toString();
