// A fixed total deadline also bounds uploads which never finish. Cancellation
// is best effort and must not block the error response or permit a partial save.
export class PrivateUploadUnavailable extends Error{}
export async function readPrivateBody(req,type,limit){
 const invalid=()=>{throw Error('Invalid private body');};
 if(req.headers.get('content-type')!==type||req.headers.has('content-encoding')||!req.body)invalid();
 const length=req.headers.get('content-length');
 if(length!==null&&(!/^\d{1,16}$/.test(length)||Number(length)>limit))invalid();
 const reader=req.body.getReader();
 let buffer=new Uint8Array(Math.min(limit,4096)),used=0,expired=false;
 const timeout=setTimeout(()=>{
  expired=true;
  reader.cancel().catch(()=>{});
 },15000);
 try{
  for(;;){
   let chunk;
   try{chunk=await reader.read();}catch{throw new PrivateUploadUnavailable();}
   if(expired)throw new PrivateUploadUnavailable();
   if(chunk.done)break;
   const bytes=chunk.value;
   if(!(bytes instanceof Uint8Array)||!bytes.byteLength||bytes.byteLength>limit-used)invalid();
   const needed=used+bytes.byteLength;
   if(needed>buffer.length){
    const next=new Uint8Array(Math.min(limit,Math.max(needed,buffer.length*2)));
    next.set(buffer.subarray(0,used));buffer=next;
   }
   buffer.set(bytes,used);used=needed;
  }
  if(length!==null&&Number(length)!==used)invalid();
  return new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(buffer.subarray(0,used));
 }catch(error){
  if(!expired)reader.cancel().catch(()=>{});
  throw error;
 }finally{
  clearTimeout(timeout);reader.releaseLock();
 }
}
