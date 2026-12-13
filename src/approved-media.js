// Approved media is packaged locally in an explicit, reviewed allowlist. No remote fetch.
// Empty until a real asset has owner approval and complete file-level evidence.
import {isCommercialAssetApproved} from "./asset-rights.js";
import {imageProfiles} from "./visual-preparation.js";
import {approvedMedia} from "./approved-media-registry.js";
export {approvedMedia};
const escape=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const nonempty=v=>typeof v==="string"&&v.trim().length>0;
const ascii=(b,i,n)=>String.fromCharCode(...b.subarray(i,i+n));
function dimensions(b){
 // Strict single lossy VP8 WebP subset emitted by the RGB preparation pipeline.
 // Full decoding is separately required during offline review.
 if(b.length<30||ascii(b,0,4)!=="RIFF"||ascii(b,8,4)!=="WEBP"||ascii(b,12,4)!=="VP8 ")return null;
 const dv=new DataView(b.buffer,b.byteOffset,b.byteLength);
 const size=dv.getUint32(16,true);
 if(dv.getUint32(4,true)!==b.length-8||size<10||20+size+(size%2)!==b.length)return null;
 if((b[20]&1)!==0||b[23]!==0x9d||b[24]!==0x01||b[25]!==0x2a)return null;
 const width=dv.getUint16(26,true)&0x3fff,height=dv.getUint16(28,true)&0x3fff;
 return width&&height?{width,height}:null;
}
export async function verifiedMedia(entry){
 try{
  if(!entry||!isCommercialAssetApproved(entry)||entry.kind!=="photo"||!nonempty(entry.title)||entry.format!=="webp"||!entry.localPath.endsWith(".webp")||!Object.hasOwn(imageProfiles,entry.profile)||entry.offlineDecodeVerified!==true)return null;
  // Runtime must enforce the same declared approval and source-hash requirements as packaging.
  if(entry.ownerApproval!==true||!nonempty(entry.approvalRef)||typeof entry.originalSha256!=="string"||!/^[a-f0-9]{64}$/.test(entry.originalSha256)||!entry.localPath.endsWith("-"+entry.profile+".webp"))return null;
  // Initial allowlist intentionally excludes NC, ND, unresolved SA and unreviewed public-domain claims.
  const licencePairs={"CC0":"https://creativecommons.org/publicdomain/zero/1.0/","CC0-1.0":"https://creativecommons.org/publicdomain/zero/1.0/","CC-BY-4.0":"https://creativecommons.org/licenses/by/4.0/"};
  if(!Object.hasOwn(licencePairs,entry.license)||licencePairs[entry.license]!==entry.licenseUrl)return null;
  const p=imageProfiles[entry.profile];
  if(!Number.isInteger(entry.bytes)||entry.bytes<=0||entry.bytes>p.maxBytes||typeof entry.base64!=="string"||entry.base64.length>Math.ceil(p.maxBytes/3)*4||!/^[A-Za-z0-9+/]+={0,2}$/.test(entry.base64)||entry.base64.length%4!==0)return null;
  const bytes=Uint8Array.from(atob(entry.base64),c=>c.charCodeAt(0));
  if(bytes.length!==entry.bytes||btoa(Array.from(bytes,c=>String.fromCharCode(c)).join(""))!==entry.base64)return null;
  const dim=dimensions(bytes);
  if(!dim||dim.width!==entry.width||dim.height!==entry.height||dim.width>p.width||dim.height>p.maxHeight)return null;
  const digest=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes)),x=>x.toString(16).padStart(2,"0")).join("");
  if(digest!==entry.sha256)return null;
  return {entry,bytes};
 }catch{return null;}
}
export async function approvedMediaResponse(request,send,entries=approvedMedia){
 const path=new URL(request.url).pathname;
 const missing=()=>send("Not found","text/plain; charset=utf-8",404);
 if(!["GET","HEAD"].includes(request.method))return send("Method not allowed","text/plain; charset=utf-8",405,{"Allow":"GET, HEAD"});
 if(!Array.isArray(entries)||entries.length>60||entries.some(e=>!e||!Number.isInteger(e.bytes)||e.bytes<=0)||entries.reduce((n,e)=>n+e.bytes,0)>2000000)return missing();
 // A duplicate anywhere in the registry invalidates the entire registry, not just the requested asset.
 if(new Set(entries.map(e=>e.id)).size!==entries.length||new Set(entries.map(e=>e.localPath)).size!==entries.length)return missing();
 if(path==="/media-credits"){
  const records=[];
  for(const item of entries){if(!item||entries.filter(e=>e?.localPath===item.localPath||e?.id===item.id).length!==1)continue;const v=await verifiedMedia(item);if(v)records.push(v.entry);}
  const body=records.length?'<ul>'+records.map(e=>'<li><a href="/'+escape(e.localPath)+'">'+escape(e.title)+'</a> — '+escape(e.creator)+' · '+escape(e.attribution)+' · <a href="'+escape(e.source)+'">Original source</a> · <a href="'+escape(e.licenseUrl)+'">'+escape(e.license)+'</a> · Changes: '+escape(e.changes)+'</li>').join("")+'</ul>':'<p>No third-party photo is currently approved for serving.</p>';
  return send('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Media credits | Cineorder.Top</title><link rel="stylesheet" href="/assets/foundation.css"></head><body><a class="skip" href="#main">Skip to content</a><main id="main" class="wrap" tabindex="-1"><p><a href="/">Cineorder.Top</a> · <a href="/about.html">About</a></p><h1>Media credits</h1>'+body+'</main></body></html>',"text/html; charset=utf-8");
 }
 if(!/^\/assets\/approved\/[A-Za-z0-9_-]+\.webp$/.test(path))return missing();
 const matching=entries.filter(e=>e&&"/"+e.localPath===path);
 if(matching.length!==1||entries.filter(e=>e?.id===matching[0].id).length!==1)return missing();
 const result=await verifiedMedia(matching[0]);
 if(!result)return missing();
 return send(result.bytes,"image/webp",200,{"Link":'</media-credits>; rel="describedby"',"Content-Length":String(result.bytes.length)});
}
