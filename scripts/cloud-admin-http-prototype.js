// Synthetic HTTP boundary only: no login, data routes, D1 binding or deployment entrypoint.
import {origin} from './cloud-admin-auth-prototype.js';
const headers={'content-type':'application/json; charset=utf-8','cache-control':'no-store','content-security-policy':"default-src 'none'; frame-ancestors 'none'; base-uri 'none'",'x-content-type-options':'nosniff','x-frame-options':'DENY','referrer-policy':'no-referrer','x-robots-tag':'noindex, nofollow'};
const token=v=>typeof v==='string'&&/^[A-Za-z0-9_-]{43}$/.test(v);
const cookieName='__Host-cineorder-prototype';
const respond=(status,body,extra={})=>new Response(JSON.stringify(body),{status,headers:{...headers,...extra}});
function cookie(request){
 const raw=request.headers.get('cookie')??'';if(raw.length>1024)throw Error('Denied');
 const pairs=raw.split(';').map(s=>s.trim()).filter(s=>s.startsWith(cookieName+'='));
 if(pairs.length!==1)throw Error('Denied');const value=pairs[0].slice(cookieName.length+1);if(!token(value))throw Error('Denied');return value;
}
export function syntheticHttp(admin){
 return async request=>{
  try{
   const url=new URL(request.url);
   if(url.origin!==origin||url.search||url.hash||request.headers.has('authorization'))return respond(403,{error:'Denied'});
   const routes={'/prototype/read':['GET','read'],'/prototype/draft-permission':['POST','draft'],'/prototype/logout':['POST','logout']};
   if(!Object.hasOwn(routes,url.pathname))return respond(404,{error:'Not found'});
   const [method,action]=routes[url.pathname];
   if(request.method!==method)return respond(405,{error:'Method denied'},{allow:method});
   if(request.body!==null)return respond(400,{error:'Body not accepted'});
   const csrf=request.headers.get('x-csrf-token');
   if(method==='POST'&&(request.headers.get('origin')!==origin||!token(csrf)))return respond(403,{error:'Denied'});
   const result=admin.authenticate({host:url.origin,method,origin:request.headers.get('origin')},{session:cookie(request),csrf},action);
   if(action==='logout')return respond(200,{ok:true},{'set-cookie':cookieName+'=; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=0'});
   // Return only a permission result. No actual catalogue or draft mutation.
   return respond(200,{role:result.role,action,synthetic:true,publicationAuthorized:false});
  }catch{return respond(403,{error:'Denied'});}
 };
}
