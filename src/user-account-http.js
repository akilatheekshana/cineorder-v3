import {AccountStorageUnavailable} from './user-account-store.js';
// Isolated API factory, not connected to the public Worker. Google GIS JavaScript
// callback must POST JSON from the configured origin; form redirect is not supported.
const bindingName='__Host-cineorder-user-binding',sessionName='__Host-cineorder-user-session';
const validSecret=v=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v);
const denied=()=>{throw Error('Denied');};
const headers={'content-type':'application/json; charset=utf-8','cache-control':'no-store','referrer-policy':'no-referrer','content-security-policy':"default-src 'none'; frame-ancestors 'none'; base-uri 'none'",'x-content-type-options':'nosniff','x-frame-options':'DENY','x-robots-tag':'noindex, nofollow'};
function response(status,body,cookies=[],context=null){const h=new Headers(headers);if(context)h.set('x-cine-session-context',context);for(const c of cookies)h.append('set-cookie',c);return new Response(JSON.stringify(body),{status,headers:h});}
function cookie(name,value,age){return `${name}=${value}; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=${age}`;}
function getCookie(req,name){const raw=req.headers.get('cookie')??'';if(raw.length>4096)denied();const values=raw.split(';').map(s=>s.trim()).filter(s=>s.startsWith(name+'=')).map(s=>s.slice(name.length+1));if(!values.length)return null;if(values.length!==1||!validSecret(values[0]))denied();return values[0];}
async function bounded(req,limit){
 if(req.headers.get('content-type')!=='application/json'||!req.body)denied();
 const length=req.headers.get('content-length');if(length!==null&&(!/^\d{1,16}$/.test(length)||Number(length)>limit))denied();
 const reader=req.body.getReader();let out=new Uint8Array(Math.min(limit,4096)),n=0;
 try{for(;;){const {done,value}=await reader.read();if(done)break;if(!(value instanceof Uint8Array)||value.byteLength>limit-n){await reader.cancel();denied();}const needed=n+value.byteLength;if(needed>out.length){const next=new Uint8Array(Math.min(limit,Math.max(needed,out.length*2)));next.set(out.subarray(0,n));out=next;}out.set(value,n);n=needed;}}finally{reader.releaseLock();}
 if(length!==null&&Number(length)!==n)denied();
 return new TextDecoder('utf-8',{fatal:true}).decode(out.subarray(0,n));
}
function exactJSON(raw,keys){const obj=JSON.parse(raw);if(!obj||Array.isArray(obj)||typeof obj!=='object'||Object.keys(obj).length!==keys.length||keys.some(k=>!Object.hasOwn(obj,k)))denied(); // all small request bodies are flat string maps
 let members=0,quoted=false;for(let i=0;i<raw.length;i++){const c=raw[i];if(quoted){if(c==='\\')i++;else if(c==='"')quoted=false;}else if(c==='"')quoted=true;else if(c===':')members++;}if(members!==keys.length||keys.some(k=>typeof obj[k]!=='string'))denied();return obj;
}
async function sessionContext(token){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('cine-account-context-v1:'+token))),b=>b.toString(16).padStart(2,'0')).join('');}
export function isolatedUserAccountHttp(store,origin,{localAcceptance=false}={}){
 const u=new URL(origin);if((u.protocol!=='https:'&&!(localAcceptance===true&&origin==='http://localhost:8787'))||u.origin!==origin||u.username||u.password)denied();
 const paths=new Set(['/account/login/start','/account/login/finish','/account/progress','/account/logout','/account/export','/account/revoke-sessions','/account/delete']);
 return async req=>{try{
  const url=new URL(req.url);if(url.origin!==origin||url.search||url.hash||url.href.length>512||req.headers.has('authorization'))denied();if(!paths.has(url.pathname))return response(404,{error:'Not found'});
  const session=getCookie(req,sessionName),context=session?await sessionContext(session):null,expectedContext=req.headers.get('x-cine-session-context');
  if(req.method==='HEAD'&&url.pathname==='/account/progress'){
   const h=new Headers(headers);
   if(!session||!expectedContext||expectedContext!==context||req.body)return new Response(null,{status:403,headers:h});
   try{
    if(await store.sessionActive(session)!==true)return new Response(null,{status:403,headers:h});
    h.set('x-cine-session-context',context);return new Response(null,{status:204,headers:h});
   }catch{return new Response(null,{status:503,headers:h});}
  }
  if(req.method==='GET'&&url.pathname==='/account/progress'){if(req.body||!session||expectedContext&&expectedContext!==context)denied();try{return response(200,await store.readProgress(session),[],context);}catch(error){if(error instanceof AccountStorageUnavailable)throw error;return response(403,{error:'Account operation denied'},[],context);}}
  if(req.method!=='POST'||req.headers.get('origin')!==origin)denied();
  if(url.pathname==='/account/login/start'){
   if(session)denied();exactJSON(await bounded(req,128),[]);const r=await store.startLogin();if(!validSecret(r.binding)||!validSecret(r.nonce))denied();return response(200,{nonce:r.nonce,expiresAt:r.expiresAt},[cookie(bindingName,r.binding,300)]);
  }
  if(url.pathname==='/account/login/finish'){
   if(session)denied();const binding=getCookie(req,bindingName);if(!binding)denied();const {credential}=exactJSON(await bounded(req,17000),['credential']);const r=await store.finishLogin(credential,binding);if(!validSecret(r.token))denied();return response(200,{signedIn:true},[cookie(bindingName,'',0),cookie(sessionName,r.token,604800)],await sessionContext(r.token));
  }
  if(!session||expectedContext!==context)denied();
  if(url.pathname==='/account/progress'){
   const expected=req.headers.get('if-match');if(!/^(0|[1-9][0-9]{0,9})$/.test(expected??''))denied();
   // Do not read or parse an upload from a nonexistent or expired session.
   // The mutation independently rechecks the principal and revision atomically.
   if(typeof store.sessionActive!=='function'||await store.sessionActive(session)!==true)denied();const result=await store.replaceProgress(session,Number(expected),await bounded(req,1000000));return response(result.status==='conflict'?409:200,result,[],context);
  }
  if(url.pathname==='/account/export'){
   exactJSON(await bounded(req,128),[]);
   return response(200,await store.exportAccount(session),[],context);
  }
  if(url.pathname==='/account/revoke-sessions'){
   const {confirmation}=exactJSON(await bounded(req,128),['confirmation']);
   if(confirmation!=='SIGN OUT EVERYWHERE')denied();
   const receipt=await store.revokeSessions(session);if(receipt.revoked!==true)denied();
   return response(200,{revoked:true},[cookie(sessionName,'',0),cookie(bindingName,'',0)],context);
  }
  if(url.pathname==='/account/logout'){exactJSON(await bounded(req,128),[]);await store.logout(session);return response(200,{signedIn:false},[cookie(sessionName,'',0),cookie(bindingName,'',0)],context);}
  const {confirmation}=exactJSON(await bounded(req,256),['confirmation']);const receipt=await store.deleteAccount(session,confirmation);if(receipt?.deleted!==true)denied();return response(200,{deleted:true},[cookie(sessionName,'',0),cookie(bindingName,'',0)],context);
 }catch(error){
  if(error instanceof AccountStorageUnavailable)return response(503,{error:'Account temporarily unavailable'});
  return response(403,{error:'Account operation denied'});
 }};
}
