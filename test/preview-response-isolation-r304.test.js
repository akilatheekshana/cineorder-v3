import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/worker.js';
import {auditPreviewSecurity} from '../scripts/preview-security-audit.js';
import {REQUEST_TARGET_LIMITS} from '../src/request-budget.js';
const origin='https://staging.invalid';
const expected={'x-frame-options':'DENY','cross-origin-resource-policy':'same-origin','x-permitted-cross-domain-policies':'none'};
test('R304 preview isolation is uniform across document, assets, downloads, redirects, errors and oversized requests',async()=>{
 const cases=[['/',200],['/data-vault',200],['/health',200],['/assets/foundation.js',200],['/favicon.ico',302],['/series-checklist/star-wars-cw1.txt',200],['/admin',404],['/assets/approved/missing.webp',404],['/search?q='+'x'.repeat(REQUEST_TARGET_LIMITS.query),414]];
 for(const [path,status] of cases){
  for(const method of ['GET','HEAD','POST']){
   const r=await worker.fetch(new Request(origin+path,{method,headers:{Origin:'https://other.invalid'}}));
   assert.equal(r.status,method==='POST'?405:status,path);
   for(const [key,value] of Object.entries(expected))assert.equal(r.headers.get(key),value,path+' '+method+' '+key);
   assert.equal(r.headers.get('x-robots-tag'),'noindex, nofollow');assert.equal(r.headers.get('cache-control'),'no-store');assert.match(r.headers.get('content-security-policy'),/frame-ancestors 'none'/);assert.equal(r.headers.has('access-control-allow-origin'),false);
   if(method==='HEAD')assert.equal((await r.arrayBuffer()).byteLength,0);
  }
 }
});
test('R304 offline security audit detects any missing or weakened isolation header',async()=>{
 const r=await auditPreviewSecurity([{path:'/',statuses:[200],type:'text/html'}],async request=>{const base=await worker.fetch(request),headers=new Headers(base.headers);headers.delete('x-frame-options');headers.set('cross-origin-resource-policy','cross-origin');headers.delete('x-permitted-cross-domain-policies');return new Response(await base.arrayBuffer(),{status:base.status,headers});});
 assert.equal(r.status,'incomplete');for(const key of Object.keys(expected))assert.equal(r.failures.filter(f=>f.reason==='Required header differs: '+key).length,7,key);
});
