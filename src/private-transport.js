// Serialized into each private document with only that client's allowed routes.
// A timeout ends the wait, never implies that a submitted mutation was rolled back.
export function privateTransport(fetcher,allowed,view=globalThis,limits={},sessionChanges=[]){
 const pending=new Set();
 // A signal can only request a server-side recheck. Never broadcast credentials,
 // session contexts, user identifiers, revisions, or progress.
 function recheckPeers(){
  let channel;
  try{
   channel=new view.BroadcastChannel('cineorder-private-session-v1');
   channel.postMessage('recheck');
  }catch{}finally{try{channel?.close();}catch{}}
 }
 let closed=false;
 view.addEventListener('pagehide',()=>{
  closed=true;
  for(const stop of pending)stop();
 });
 return async(path,options={})=>{
  const method=options.method??'GET';
  if(closed||typeof path!=='string'||typeof method!=='string'||!allowed.includes(method+' '+path))throw Error('Private request unavailable');
  const controller=new AbortController();
  let timer,stop,reader;
  const deadline=new Promise((_,reject)=>{
   stop=()=>{
    reject(Error('Private request interrupted'));
    controller.abort();
    if(reader)reader.cancel().catch(()=>{});
   };
   timer=view.setTimeout(stop,20000);
   pending.add(stop);
  });
  async function receive(){
   const r=await fetcher(path,{...options,method,credentials:'same-origin',mode:'same-origin',
    cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:controller.signal});
   if(closed||controller.signal.aborted||r.redirected)throw Error('Untrusted response');
   // Preserve denials and rate limits even if their bodies are unavailable.
   if(method==='HEAD'||r.status!==200&&r.status!==409){
    r.body?.cancel().catch(()=>{});
    if(method!=='HEAD'&&r.ok)throw Error('Unexpected status');
    return {status:r.status,headers:r.headers,ok:r.ok};
   }
   const limit=limits[path]??4096;
   const length=r.headers.get('content-length');
   if(!r.body||!/^application\/json(?:\s*;|$)/i.test(r.headers.get('content-type')??'')||
      r.headers.get('cache-control')!=='no-store'||length!==null&&(!/^\d+$/.test(length)||Number(length)>limit))
    throw Error('Invalid private response');
   reader=r.body.getReader();
   const decoder=new TextDecoder('utf-8',{fatal:true});
   let size=0,text='';
   try{
    for(;;){
     const {value,done}=await reader.read();
     if(closed||controller.signal.aborted)throw Error('Private request interrupted');
     if(done)break;
     size+=value.byteLength;
     if(size>limit)throw Error('Oversized private response');
     text+=decoder.decode(value,{stream:true});
    }
    const data=JSON.parse(text+decoder.decode());
    return {status:r.status,headers:r.headers,ok:r.ok,json:async()=>data};
   }finally{reader.releaseLock();reader=null;}
  }
  try{return await Promise.race([deadline,receive()]);}
  catch(error){controller.abort();throw error;}
  finally{
   view.clearTimeout(timer);pending.delete(stop);
   if(sessionChanges.includes(path))recheckPeers();
  }
 };
}
