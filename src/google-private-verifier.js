// Isolated review candidate. Uses Web Crypto's RSASSA-PKCS1-v1_5 primitive, not
// an unverified token decoder. Google recommends a maintained JWT library;
// independent review and real runtime verification are mandatory before use.
const url='https://www.googleapis.com/oauth2/v3/certs';
const fail=()=>{throw Error('Google identity denied');};
const alphabet=/^[A-Za-z0-9_-]+$/;
function bytes(s){if(typeof s!=='string'||!alphabet.test(s)||s.length%4===1)fail();const raw=atob(s.replace(/-/g,'+').replace(/_/g,'/'));const canonical=btoa(raw).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');if(canonical!==s)fail();return Uint8Array.from(raw,c=>c.charCodeAt(0));}
// Reject ambiguous JSON at every nesting level, including escaped duplicate names.
function strictObject(data){
 const text=new TextDecoder('utf-8',{fatal:true}).decode(data);
 const parsed=JSON.parse(text);
 if(!parsed||typeof parsed!=='object'||Array.isArray(parsed))fail();
 const stack=[];
 for(let i=0;i<text.length;i++){
  const ch=text[i];
  if(ch==='"'){
   const start=i;
   while(++i<text.length){if(text[i]==='\\')i++;else if(text[i]==='"')break;}
   const top=stack.at(-1);
   if(top?.key){
    const name=JSON.parse(text.slice(start,i+1));
    if(top.names.has(name))fail();
    top.names.add(name);top.key=false;
   }
  }else if(ch==='{'||ch==='['){
   stack.push(ch==='{'?{names:new Set(),key:true}:null);
   if(stack.length>20)fail();
  }else if(ch==='}'||ch===']')stack.pop();
  else if(ch===','&&stack.at(-1))stack.at(-1).key=true;
 }
 return parsed;
}
function json(s){return strictObject(bytes(s));}
async function boundedJSON(r){
 if(r.status!==200||!r.body||!/^application\/json(?:;|$)/i.test(r.headers.get('content-type')??''))fail();
 const reader=r.body.getReader(),buffer=new Uint8Array(65536);let n=0;
 try{
  for(;;){
   const {done,value}=await reader.read();if(done)break;
   if(value.byteLength>buffer.length-n){await reader.cancel();fail();}
   buffer.set(value,n);n+=value.byteLength;
  }
 }finally{reader.releaseLock();}
 return strictObject(buffer.subarray(0,n));
}
export function createPrivateGoogleClient({clientId,testEmails,fetchKeys=globalThis.fetch,clock=()=>Math.floor(Date.now()/1000)}){
 if(!/^\d+-[A-Za-z0-9_-]+\.apps\.googleusercontent\.com$/.test(clientId??'')||!Array.isArray(testEmails)||!testEmails.length||testEmails.length>10||testEmails.some(x=>typeof x!=='string'||!/^[-.a-z0-9]+@gmail\.com$/.test(x))||typeof fetchKeys!=='function')fail();
 let observed=-1;
 function timestamp(){
  const at=clock();
  if(!Number.isSafeInteger(at)||at<0||at<observed||at>Number.MAX_SAFE_INTEGER-3600)fail();
  observed=at;
  return at;
 }
 const allowed=new Set(testEmails);let cache=new Map(),expiry=0,inflight=null,lastAttempt=-Infinity;
 async function refresh(at){if(inflight)return inflight;if(at-lastAttempt<15)fail();lastAttempt=at;inflight=(async()=>{const r=await fetchKeys(url,{method:'GET',redirect:'error',credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(5000)});if(r.url&&r.url!==url)fail();const body=await boundedJSON(r);if(!Array.isArray(body.keys)||!body.keys.length||body.keys.length>20)fail();const next=new Map();for(const k of body.keys){if(k.kty!=='RSA'||k.alg!=='RS256'||k.use!=='sig'||typeof k.kid!=='string'||!alphabet.test(k.kid)||k.kid.length>128||next.has(k.kid)||['d','p','q','dp','dq','qi','oth'].some(field=>Object.hasOwn(k,field))||k.e!=='AQAB')fail();const n=bytes(k.n);if(n.length<256||n.length>512||n[0]<128)fail();const key=await crypto.subtle.importKey('jwk',{kty:'RSA',n:k.n,e:k.e,alg:'RS256',ext:true},{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);next.set(k.kid,key);}
 const directives=(r.headers.get('cache-control')??'').split(',').map(v=>v.trim().toLowerCase());
 const lifetimes=directives.filter(s=>/^max-age\b/.test(s));
 const ageText=r.headers.get('age')??'0';
 const reusable=lifetimes.length===1&&/^max-age=[0-9]{1,10}$/.test(lifetimes[0])&&
  /^[0-9]{1,10}$/.test(ageText)&&!directives.some(s=>/^no-(?:store|cache)\b/.test(s));
 const lifetime=reusable?Math.min(3600,Math.max(0,Number(lifetimes[0].slice(8))-Number(ageText))):0;
 const received=timestamp();
 // No reuse for missing, ambiguous or exhausted cache directives.
 expiry=received+lifetime;cache=lifetime?next:new Map();
 return next;
 })();try{return await inflight;}finally{inflight=null;}}
 return Object.freeze({async verifyIdToken({idToken,audience}){if(audience!==clientId||typeof idToken!=='string'||idToken.length>16384)fail();const parts=idToken.split('.');if(parts.length!==3)fail();const h=json(parts[0]);if(h.alg!=='RS256'||typeof h.kid!=='string'||!alphabet.test(h.kid)||h.kid.length>128||Object.keys(h).some(k=>!['alg','kid','typ'].includes(k))||(h.typ!==undefined&&h.typ!=='JWT'))fail();const started=timestamp();
 const keys=started>=expiry||!cache.has(h.kid)?await refresh(started):cache;
 const key=keys.get(h.kid);if(!key||!await crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,bytes(parts[2]),new TextEncoder().encode(parts[0]+'.'+parts[1])))fail();const at=timestamp();const p=json(parts[1]);if(!['accounts.google.com','https://accounts.google.com'].includes(p.iss)||p.aud!==clientId||('azp' in p&&p.azp!==clientId)||!Number.isSafeInteger(p.exp)||p.exp<=at||!Number.isSafeInteger(p.iat)||p.iat>at+60||p.iat<at-360||p.exp<=p.iat||typeof p.sub!=='string'||!/^[A-Za-z0-9_-]{1,255}$/.test(p.sub)||typeof p.nonce!=='string'||!/^([a-f0-9]{64})$/.test(p.nonce)||p.email_verified!==true||!allowed.has(p.email))fail();return Object.freeze({getPayload:()=>Object.freeze({...p})});}});
}
