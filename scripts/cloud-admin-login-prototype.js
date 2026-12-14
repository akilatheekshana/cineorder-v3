// Local synthetic request model. No actual provider transport or cryptographic assertion verification.
import {origin} from './cloud-admin-auth-prototype.js';
import {syntheticHttp} from './cloud-admin-http-prototype.js';
const bindingName='__Host-cineorder-binding',pendingName='__Host-cineorder-pending',sessionName='__Host-cineorder-prototype';
const token=v=>typeof v==='string'&&/^[A-Za-z0-9_-]{43}$/.test(v);
const callback=origin+'/callback';
const headers={'content-type':'application/json; charset=utf-8','cache-control':'no-store','referrer-policy':'no-referrer','content-security-policy':"default-src 'none'; frame-ancestors 'none'; base-uri 'none'",'x-content-type-options':'nosniff','x-frame-options':'DENY','x-robots-tag':'noindex, nofollow'};
function cookie(name,value,age,sameSite='Strict'){return `${name}=${value}; Path=/; Secure; HttpOnly; SameSite=${sameSite}; Max-Age=${age}`;}
function readCookie(request,name,required=true){
 const raw=request.headers.get('cookie')??'';if(raw.length>2048)throw Error('Denied');
 const values=raw.split(';').map(s=>s.trim()).filter(s=>s.startsWith(name+'=')).map(s=>s.slice(name.length+1));
 if(!values.length&&!required)return null;
 if(values.length!==1||!token(values[0]))throw Error('Denied');return values[0];
}
function response(status,body,cookies=[],location){const h=new Headers(headers);for(const c of cookies)h.append('set-cookie',c);if(location)h.set('location',location);return new Response(JSON.stringify(body),{status,headers:h});}
async function boundedJSON(request){
 if(request.headers.get('content-type')!=='application/json'||!request.body)throw Error('Denied');
 const reader=request.body.getReader();const chunks=[];let n=0;
 try{for(;;){const {done,value}=await reader.read();if(done)break;n+=value.byteLength;if(n>16384){await reader.cancel();throw Error('Denied');}chunks.push(value);}}finally{reader.releaseLock();}
 const buffer=new Uint8Array(n);let offset=0;for(const c of chunks){buffer.set(c,offset);offset+=c.byteLength;}
 const parsed=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(buffer));
 if(!parsed||Object.getPrototypeOf(parsed)!==Object.prototype||Object.keys(parsed).join('')!=='assertion'||!parsed.assertion||Object.getPrototypeOf(parsed.assertion)!==Object.prototype)throw Error('Denied');return parsed.assertion;
}
export function syntheticLoginHttp(admin){
 const protectedRoutes=syntheticHttp(admin);
 return async request=>{
  try{
   const url=new URL(request.url);if(url.origin!==origin||url.hash||url.href.length>2048||request.headers.has('authorization'))throw Error('Denied');
   const ctx={host:url.origin,method:request.method,origin:request.headers.get('origin')};
   if(!['/login','/callback','/step-up'].includes(url.pathname))return protectedRoutes(request);
   if(request.method!==(url.pathname==='/callback'?'GET':'POST')||(request.method==='POST'&&ctx.origin!==origin))throw Error('Denied');
   if(readCookie(request,sessionName,false))throw Error('Log out before login');
   if(url.pathname==='/login'){
    if(url.search||request.body!==null)throw Error('Denied');
    const a=admin.start(ctx);
    // Fixed provider URL and synthetic client identifier; never follow the redirect in tests.
    const provider=new URL('https://github.com/login/oauth/authorize');
    provider.search=new URLSearchParams({client_id:'synthetic-not-registered',redirect_uri:callback,state:a.state,code_challenge:a.pkce,code_challenge_method:'S256'}).toString();
    return response(303,{synthetic:true},[cookie(bindingName,a.binding,120,'Lax'),cookie(pendingName,'',0)],provider.href);
   }
   if(url.pathname==='/callback'){
    if(request.body!==null||[...url.searchParams.keys()].sort().join(',')!=='code,state')throw Error('Denied');
    const p=await admin.finish(ctx,{state:url.searchParams.get('state'),code:url.searchParams.get('code'),binding:readCookie(request,bindingName),redirect:callback});
    return response(200,{synthetic:true,challenge:p.challenge},[cookie(pendingName,p.ticket,120)]);
   }
   if(url.search)throw Error('Denied');
   const ticket=readCookie(request,pendingName),binding=readCookie(request,bindingName),assertion=await boundedJSON(request);
   const s=await admin.stepUp(ctx,{ticket,binding,assertion});
   return response(200,{synthetic:true,csrf:s.csrf},[cookie(bindingName,'',0,'Lax'),cookie(pendingName,'',0),cookie(sessionName,s.session,300)]);
  }catch{return response(403,{error:'Denied'});}
 };
}
