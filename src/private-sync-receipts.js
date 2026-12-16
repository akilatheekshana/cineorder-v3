// Shared by the private manual and automatic account clients. Keep this function
// self-contained: it is serialized into the isolated browser scripts.
export function accountSnapshot(P,data){
 if(!data||!Number.isSafeInteger(data.revision)||data.revision<0||data.revision>2147483647||typeof data.backup!=='string')throw Error('Invalid account snapshot');
 return {revision:data.revision,backup:data.backup,raw:JSON.stringify(P.parseBackup(data.backup))};
}
export function accountWriteReceipt(P,data,httpStatus,expected,staged){
 if(!data||httpStatus!==200&&httpStatus!==409)throw Error('Invalid account receipt');
 if(httpStatus===200&&(data.status!=='saved'||data.revision!==expected+1)||httpStatus===409&&(data.status!=='conflict'||data.revision<=expected))throw Error('Invalid account receipt');
 // Validate the actual server copy, not just its reported revision.
 if(httpStatus===200&&JSON.stringify(P.parseBackup(data.backup))!==JSON.stringify(P.parseBackup(staged)))throw Error('Unexpected saved contents');
}
