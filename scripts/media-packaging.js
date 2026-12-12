// Offline packaging only. This module never imports external files over the network or deploys.
import {createHash} from "node:crypto";
import {validatePreparedImage,attributionRecord} from "../src/visual-preparation.js";
import {verifiedMedia} from "../src/approved-media.js";
const hash=b=>createHash("sha256").update(b).digest("hex");
const required=v=>typeof v==="string"&&v.trim().length>0;
export async function packageApprovedVariant({prepared,approval,original,variant,decode}={}){
 if(!validatePreparedImage(prepared)||!approval||!Buffer.isBuffer(original)||!Buffer.isBuffer(variant)||typeof decode!=="function")throw Error("invalid packaging input");
 if(original.length===0||original.length>80000000||variant.length!==prepared.bytes||hash(original)!==prepared.originalSha256||hash(variant)!==prepared.sha256)throw Error("file hash or size mismatch");
 if(approval.ownerApproval!==true||!required(approval.approvalRef)||approval.originalSha256!==prepared.originalSha256||approval.sha256!==prepared.sha256||approval.profile!==prepared.profile)throw Error("approval is not bound to these bytes");
 if(!attributionRecord(approval,approval.changes)||approval.changes!==prepared.changes)throw Error("missing or mismatched attribution");
 if(approval.localPath!=="assets/approved/"+prepared.path.slice("media-review/".length))throw Error("publication path mismatch");
 const decoded=await decode(variant);
 if(!decoded||decoded.format!=="WEBP"||decoded.width!==prepared.width||decoded.height!==prepared.height||decoded.frames!==1)throw Error("offline image decode mismatch");
 const entry={...approval,bytes:prepared.bytes,width:prepared.width,height:prepared.height,format:"webp",offlineDecodeVerified:true,base64:variant.toString("base64"),originalSha256:prepared.originalSha256};
 if(!await verifiedMedia(entry))throw Error("runtime verification rejected package");
 return entry;
}
export async function validatePublicationRegistry(entries){
 if(!Array.isArray(entries)||entries.length>60)throw Error("invalid registry size");
 const ids=new Set(),paths=new Set();let total=0;
 for(const e of entries){
  if(!e||e.ownerApproval!==true||!required(e.approvalRef)||typeof e.originalSha256!=="string"||!/^[a-f0-9]{64}$/.test(e.originalSha256)||ids.has(e.id)||paths.has(e.localPath)||!attributionRecord(e,e.changes))throw Error("missing approval, attribution or duplicate registry entry");
  if(!await verifiedMedia(e))throw Error("invalid registry asset");
  ids.add(e.id);paths.add(e.localPath);total+=e.bytes;if(total>2000000)throw Error("registry byte budget exceeded");
 }
 return {count:entries.length,bytes:total};
}
