// Shared by the private manual and automatic account clients. Keep this function
// self-contained: it is serialized into the isolated browser scripts.
export function accountSnapshot(P,data){
 if(!data||!Number.isSafeInteger(data.revision)||data.revision<0||data.revision>2147483647||typeof data.backup!=='string')throw Error('Invalid account snapshot');
 return {revision:data.revision,backup:data.backup,raw:JSON.stringify(accountBackup(P,data.backup,true))};
}
export function accountWriteReceipt(P,data,httpStatus,expected,staged){
 if(!data||httpStatus!==200&&httpStatus!==409)throw Error('Invalid account receipt');
 if(httpStatus===200&&(data.status!=='saved'||data.revision!==expected+1)||httpStatus===409&&(data.status!=='conflict'||data.revision<=expected))throw Error('Invalid account receipt');
 // Validate the actual server copy, not just its reported revision.
 if(httpStatus===200&&JSON.stringify(P.parseBackup(data.backup))!==JSON.stringify(P.parseBackup(staged)))throw Error('Unexpected saved contents');
}

// Shared by the store and both private browser bundles. Reject unsupported
// fields before transport, even if a guest backup is otherwise valid.
export function accountBackup(codec,text,parsed=false){
 const deny=()=>{throw Error('Account operation denied');};
 const own=(o,k)=>Object.hasOwn(o,k);
 const allowed=(v,keys)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).every(k=>keys.includes(k));
 const bytes=v=>new TextEncoder().encode(v).length;
 if(typeof text!=='string'||text.length>1000000||bytes(text)>1000000)deny();
 const v=codec.parseBackup(text);
 if(!allowed(v,['watched','saved','orders','cineorderV3','cineorderRoutesV1','cineorderCollectionsV1']))deny();
 if(own(v,'cineorderV3')&&!allowed(v.cineorderV3,['version','episodes','statuses','activity']))deny();
 if(own(v,'cineorderRoutesV1')&&!allowed(v.cineorderRoutesV1,['version','items']))deny();
 if(own(v,'cineorderCollectionsV1')&&(!allowed(v.cineorderCollectionsV1,['version','items'])||Object.values(v.cineorderCollectionsV1.items).some(x=>!allowed(x,['name','ids']))))deny();
 const output=codec.encodeBackup(v);if(bytes(output)>1000000)deny();return parsed?v:output;
}
export function validatePrivateExport(P,data,current){
 const exact=(v,keys)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
 const time=t=>Number.isSafeInteger(t)&&t>=0;
 if(!exact(data,['format','exportedAt','account','progress'])||data.format!=='cineorder-account-v1'||
    !exact(data.account,['id','googleSubject','createdAt'])||!exact(data.progress,['revision','changedAt','backup']))
  throw Error('Unexpected private export fields');
 const {account,progress,exportedAt}=data;
 if(typeof account.id!=='string'||!/^[a-f0-9]{64}$/.test(account.id)||
    typeof account.googleSubject!=='string'||!/^[A-Za-z0-9_-]{1,255}$/.test(account.googleSubject)||
    !time(exportedAt)||!time(account.createdAt)||account.createdAt>exportedAt||
    (progress.revision===0?progress.changedAt!==null:
     !time(progress.changedAt)||progress.changedAt<account.createdAt||progress.changedAt>exportedAt))
  throw Error('Invalid private export metadata');
 const next=accountSnapshot(P,{revision:progress.revision,backup:JSON.stringify(progress.backup)});
 if(next.revision<current.revision||next.revision===current.revision&&next.raw!==accountSnapshot(P,current).raw)
  throw Error('Stale or inconsistent account export');
}
