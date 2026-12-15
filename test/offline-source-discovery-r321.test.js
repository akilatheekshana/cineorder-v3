import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildReviewSnapshot} from '../scripts/catalogue-export.js';
import {createOfflineAdmin} from '../scripts/offline-admin.js';
import worker from '../src/worker.js';
const report=JSON.parse(readFileSync(new URL('../docs/PHASE06-C1-ADMIN-R130.json',import.meta.url),'utf8'));
test('R321 source discovery counts match reverse impact, stable pagination and filters',()=>{
 const h=createOfflineAdmin(buildReviewSnapshot(report.verifiedR129.sourceCommit),[{id:'editor-a',role:'editor'},{id:'audit-a',role:'auditor'}]);
 const a=h.actors['audit-a'],e=h.actors['editor-a'];
 try{
  const before=h.verifyBaseline(),opts={kind:'episode',guideId:'star-wars',field:'runtime',sort:'impact',pageSize:3},first=a.listSources(opts),rows=[...first.sources];
  for(let page=2;page<=first.pages;page++)rows.push(...a.listSources({...opts,page}).sources);
  assert.ok(rows.length>0);assert.equal(rows.length,first.total);assert.equal(new Set(rows.map(x=>x.source_id)).size,rows.length);
  for(let i=0;i<rows.length;i++){
   const row=rows[i],filters={kind:opts.kind,guideId:opts.guideId,field:opts.field,pageSize:50},impact=a.sourceImpact(row.source_id,filters),links=[...impact.links];
   for(let page=2;page<=impact.pages;page++)links.push(...a.sourceImpact(row.source_id,{...filters,page}).links);
   assert.equal(row.fieldLinks,impact.total);assert.equal(row.records,new Set(links.map(x=>x.entityId)).size);
   if(i)assert.ok(rows[i-1].records>=row.records);
  }
  const sample=rows[0];assert.ok(e.listSources({query:sample.source_id}).sources.some(x=>x.source_id===sample.source_id));
  assert.equal(a.listSources({query:"%' OR 1=1 --"}).total,0);assert.equal(first.publicationAuthorized,false);assert.equal(first.rightsClearance,false);assert.equal(first.authActivated,false);
  for(const options of [null,[],{sort:'sql'},{query:'\n'},{query:'x'.repeat(241)},{kind:'guide'},{guideId:"x'"},{relation:'approved'},{field:'id'},{page:0},{pageSize:51},{extra:true},{[Symbol('x')]:1}])assert.throws(()=>a.listSources(options),/Invalid source query/);
  assert.throws(()=>a.listSources({query:'nonexistent-123456789',page:2}),/out of range/);assert.deepEqual(h.verifyBaseline(),before);
 }finally{h.close();}
 assert.throws(()=>a.listSources(),/closed/);
});
test('R321 source discovery is not exposed through HTTP',async()=>{
 for(const path of ['/admin/sources','/api/admin/sources']){assert.equal((await worker.fetch(new Request('https://staging.invalid'+path))).status,404);assert.equal((await worker.fetch(new Request('https://staging.invalid'+path,{method:'POST',headers:{'X-Role':'editor'}}))).status,405);}
});
