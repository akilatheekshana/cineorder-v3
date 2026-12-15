import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildReviewSnapshot} from '../scripts/catalogue-export.js';
import {createOfflineAdmin} from '../scripts/offline-admin.js';
import worker from '../src/worker.js';
const report=JSON.parse(readFileSync(new URL('../docs/PHASE06-C1-ADMIN-R130.json',import.meta.url),'utf8'));
test('R320 reverse source impact matches recorded provenance and exact field relationships with stable pagination',()=>{
 const snapshot=buildReviewSnapshot(report.verifiedR129.sourceCommit),h=createOfflineAdmin(snapshot,[{id:'editor-a',role:'editor'},{id:'audit-a',role:'auditor'}]);
 const a=h.actors['audit-a'],e=h.actors['editor-a'];let id;
 try{
  const before=h.verifyBaseline(),ref=a.fieldReferences('star-wars-1','summary').references[0];id=ref.source_id;
  const first=a.sourceImpact(id,{pageSize:3}),links=[...first.links];for(let page=2;page<=first.pages;page++)links.push(...a.sourceImpact(id,{page,pageSize:3}).links);
  const identities=new Map(snapshot.sections.identities.map(x=>[x.id,x]));
  const expected=snapshot.sections.provenance.rows.flatMap(p=>{
   const record=identities.get(p.record);if(!record||!['title','episode'].includes(record.kind)||!['summary','runtime','date','language','genres'].includes(p.field)||(record.kind==='episode'&&['language','genres'].includes(p.field)))return [];
   return [['explicit-evidence-review-required',p.evidenceUrls??[]],['record-reference-only',p.recordReferences??[]]].flatMap(([relation,urls])=>urls.flatMap((url,ordinal)=>url===ref.original_url?[[p.record,p.field,relation,ordinal]]:[]));
  });
  const key=x=>JSON.stringify(x);assert.deepEqual(links.map(x=>[x.entityId,x.field,x.relation,x.ordinal]).map(key).sort(),expected.map(key).sort());assert.equal(links.length,first.total);assert.ok(links.length>0);assert.equal(first.source.original_url,ref.original_url);
  for(const row of links)assert.ok(a.fieldReferences(row.entityId,row.field).references.some(x=>x.source_id===id&&x.relation_kind===row.relation));
  const sample=links[0],filtered=e.sourceImpact(id,{kind:sample.kind,guideId:sample.guideId,field:sample.field,relation:sample.relation,pageSize:50});assert.equal(filtered.total,links.filter(x=>x.kind===sample.kind&&x.guideId===sample.guideId&&x.field===sample.field&&x.relation===sample.relation).length);
  assert.deepEqual(e.sourceImpact(id,{pageSize:3}),first);assert.equal(first.publicationAuthorized,false);assert.equal(first.rightsClearance,false);assert.equal(first.authActivated,false);
  for(const options of [null,[],{kind:'guide'},{guideId:"x'"},{field:'id'},{relation:'approved'},{page:0},{pageSize:51},{unknown:true},{[Symbol('x')]:1}])assert.throws(()=>a.sourceImpact(id,options),/Invalid source impact query/);
  assert.throws(()=>a.sourceImpact(id,{page:first.total+1,pageSize:1}),/out of range/);assert.throws(()=>a.sourceImpact('source:'+'0'.repeat(64)),/Source not found/);assert.throws(()=>a.sourceImpact("x' OR 1=1"),/Invalid source impact query/);
  assert.deepEqual(h.verifyBaseline(),before);
 }finally{h.close();}
 assert.throws(()=>a.sourceImpact(id),/closed/);
});
test('R320 source impact is offline-only and not accessible through Worker requests',async()=>{
 for(const path of ['/admin/sources/impact','/api/admin/sources/impact']){assert.equal((await worker.fetch(new Request('https://staging.invalid'+path))).status,404);assert.equal((await worker.fetch(new Request('https://staging.invalid'+path,{method:'POST',headers:{'X-Role':'editor'}}))).status,405);}
});
