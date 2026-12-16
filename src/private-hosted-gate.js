// Unwired candidate for a separate HTTPS acceptance origin. This outer invitation
// gate is NOT Google authentication or administrator authorization. No credentials
// or actual deployment configuration are embedded. Independent review required.
const hex=v=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v);
const bytes=v=>Uint8Array.from(v.match(/../g),x=>parseInt(x,16));
const out=v=>Array.from(new Uint8Array(v),x=>x.toString(16).padStart(2,'0')).join('');
const encoder=new TextEncoder(),cookieName='__Host-cineorder-acceptance';
const headers={'cache-control':'no-store','x-robots-tag':'noindex, nofollow','x-content-type-options':'nosniff','referrer-policy':'no-referrer','x-frame-options':'DENY','content-security-policy':"default-src 'none'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'"};
const form='<!doctype html><html lang="en"><meta charset="utf-8"><title>Private acceptance</title><h1>Private acceptance</h1><form method="post" action="/__acceptance/enter"><label>Invitation code <input name="code" type="password" required maxlength="64" autocomplete="off"></label><button>Continue</button></form></html>';
async function readCode(req){if(req.headers.get('content-type')!=='application/x-www-form-urlencoded'||!req.body)throw Error();const r=req.body.getReader();let n=0,raw='';try{for(;;){const {value,done}=await r.read();if(done)break;n+=value.byteLength;if(n>80){await r.cancel();throw Error();}raw+=new TextDecoder('utf-8',{fatal:true}).decode(value);}}finally{r.releaseLock();}if(!/^code=[a-f0-9]{64}$/.test(raw))throw Error();return raw.slice(5);}
export function createPrivateHostedGate({origin,invitationDigest,signingKey,entryLimiter,app,clock=()=>Math.floor(Date.now()/1000),enableSyntheticAcceptance=false}){
 if(enableSyntheticAcceptance!==true||!hex(invitationDigest)||!hex(signingKey)||invitationDigest===signingKey||typeof entryLimiter?.limit!=='function'||typeof app!=='function')throw Error('Acceptance gate held');
 const u=new URL(origin);if(u.origin!==origin||u.protocol!=='https:'||u.username||u.password||u.port||!u.hostname.endsWith('.workers.dev')||!u.hostname.startsWith('cineorder-v3-auth-acceptance.'))throw Error('Dedicated acceptance origin required');
 const key=crypto.subtle.importKey('raw',bytes(signingKey),{name:'HMAC',hash:'SHA-256'},false,['sign','verify']);
 const message=(expiry,nonce)=>encoder.encode('cineorder-acceptance-v1\n'+origin+'\n'+invitationDigest+'\n'+expiry+'\n'+nonce);
 const reply=(status,body='Denied',extra={})=>new Response(body,{status,headers:{...headers,'content-type':'text/plain; charset=utf-8',...extra}});
 async function valid(req,now){const raw=req.headers.get('cookie')??'';if(raw.length>4096)return false;const values=raw.split(';').map(s=>s.trim()).filter(s=>s.startsWith(cookieName+'='));if(values.length!==1)return false;const v=values[0].slice(cookieName.length+1),m=/^(\d{1,12})\.([a-f0-9]{32})\.([a-f0-9]{64})$/.exec(v);if(!m)return false;const expiry=Number(m[1]);return expiry>now&&expiry<=now+900&&await crypto.subtle.verify('HMAC',await key,bytes(m[3]),message(m[1],m[2]));}
 return async req=>{try{const url=new URL(req.url),now=clock();if(url.origin!==origin||url.href.length>2048||req.headers.has('authorization')||req.headers.get('sec-fetch-site')==='cross-site'||!Number.isSafeInteger(now)||now<0||now>999999999099)return reply(403);
 if(url.pathname==='/__acceptance/enter'){if(req.method!=='POST'||url.search||req.headers.get('origin')!==origin)return reply(403);const size=req.headers.get('content-length');
 if(req.headers.get('content-type')!=='application/x-www-form-urlencoded'||!req.body||
    req.headers.has('content-encoding')||(size!==null&&size!=='69'))return reply(403);
 const result=await entryLimiter.limit({key:'cineorder-private-entry'});if(result?.success!==true)return reply(429,'Try later',{'retry-after':'60'});const code=await readCode(req),actual=new Uint8Array(await crypto.subtle.digest('SHA-256',encoder.encode(code))),expected=bytes(invitationDigest);let mismatch=0;for(let i=0;i<32;i++)mismatch|=actual[i]^expected[i];if(mismatch!==0)return reply(403);const expiry=String(now+900),nonce=out(crypto.getRandomValues(new Uint8Array(16))),tag=out(await crypto.subtle.sign('HMAC',await key,message(expiry,nonce)));return reply(303,'Continue',{location:'/', 'set-cookie':`${cookieName}=${expiry}.${nonce}.${tag}; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=900`});}
 if(url.pathname.startsWith('/__acceptance'))return reply(404);if(!await valid(req,now))return req.method==='GET'&&url.pathname==='/'&&!url.search?reply(401,form,{'content-type':'text/html; charset=utf-8'}):reply(403);
 const res=await app(req);const h=new Headers(res.headers);h.set('cache-control','no-store');h.set('x-robots-tag','noindex, nofollow');h.set('referrer-policy','no-referrer');return new Response(res.body,{status:res.status,headers:h});
 }catch{return reply(403);}};
}
