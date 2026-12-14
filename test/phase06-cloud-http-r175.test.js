import test from 'node:test';
import assert from 'node:assert/strict';
import {syntheticAdmin,origin} from '../scripts/cloud-admin-auth-prototype.js';
import {syntheticHttp} from '../scripts/cloud-admin-http-prototype.js';
const post={host:origin,origin,method:'POST'},get={host:origin,method:'GET'};
async function fixture(role='editor'){
 const credential='a'.repeat(43);const admin=syntheticAdmin({principals:[{id:1,role,active:true,credential}],exchangeMock:async()=>({id:1,scopes:[]}),assertionMock:async()=>({verified:true,userVerified:true,credential})});
 const a=admin.start(post),p=await admin.finish(get,{...a,code:'fixture'}),s=await admin.stepUp(post,{...a,...p,assertion:{}});
 const cookie='__Host-cineorder-prototype='+s.session;
 const http=syntheticHttp(admin);
 const request=(path,method='GET',headers={},body)=>http(new Request(origin+path,{method,headers:{cookie,...(method==='POST'?{origin,'x-csrf-token':s.csrf}:{}),...headers},body}));
 return {admin,http,request,cookie};
}
test('HTTP response is non-cacheable and permission only',async()=>{const f=await fixture(),r=await f.request('/prototype/read');assert.equal(r.status,200);assert.equal(r.headers.get('cache-control'),'no-store');assert.match(r.headers.get('content-security-policy'),/frame-ancestors 'none'/);assert.deepEqual(await r.json(),{role:'editor',action:'read',synthetic:true,publicationAuthorized:false});assert.equal((await f.request('/prototype/draft-permission','POST')).status,200);});
test('HTTP rejects missing or duplicate cookie, bearer, query, wrong origin and CSRF',async()=>{const f=await fixture();for(const h of [{cookie:''},{cookie:f.cookie+'; '+f.cookie},{authorization:'Bearer fixture'}])assert.equal((await f.request('/prototype/read','GET',h)).status,403);assert.equal((await f.request('/prototype/read?x=1')).status,403);for(const h of [{origin:'https://evil.invalid'},{'x-csrf-token':'x'.repeat(43)}])assert.equal((await f.request('/prototype/draft-permission','POST',h)).status,403);});
test('HTTP blocks unknown routes, methods, request body and wrong host',async()=>{const f=await fixture();assert.equal((await f.request('/publish','POST')).status,404);assert.equal((await f.request('/prototype/read','POST')).status,405);assert.equal((await f.request('/prototype/draft-permission','POST',{},'{}')).status,400);assert.equal((await f.http(new Request('https://evil.invalid/prototype/read',{headers:{cookie:f.cookie}}))).status,403);});
test('HTTP role denial and revocation; logout expires host-only cookie',async()=>{const f=await fixture('auditor');assert.equal((await f.request('/prototype/draft-permission','POST')).status,403);const r=await f.request('/prototype/logout','POST');assert.equal(r.status,200);assert.match(r.headers.get('set-cookie'),/Secure; HttpOnly; SameSite=Strict; Max-Age=0/);assert.equal((await f.request('/prototype/read')).status,403);const g=await fixture();g.admin.changePrincipal(1,'editor',false);assert.equal((await g.request('/prototype/read')).status,403);});
