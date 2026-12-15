import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildReviewSnapshot} from '../scripts/catalogue-export.js';
import {createOfflineAdmin} from '../scripts/offline-admin.js';
import worker from '../src/worker.js';
const report=JSON.parse(readFileSync(new URL('../docs/PHASE06-C1-ADMIN-R130.json',import.meta.url),'utf8'));
test('R317 exact field references match source provenance, never unrelated entity references',()=>{
 const snapshot=buildReviewSnapshot(report.verifiedR129.sourceCommit),h=createOfflineAdmin(snapshot,[{id:'editor-a',role:'editor'},{id:'audit-a',role:'auditor'}]);
 const a=h.actors['audit-a'],e=h.actors['editor-a'];
 try{
  const before=h.verifyBaseline(),provenance=snapshot.sections.provenance.rows;
  let checked=0;
  for(const id of ['star-wars-1','star-wars-cw1-ep1']){
   const record=a.record(id);
   for(const field of record.fields){
    if(record.entity.entity_kind==='episode'&&['language','genres'].includes(field.field_key))continue;
    const result=a.fieldReferences(id,field.field_key),p=provenance.find(x=>x.record===id&&x.field===field.field_key);
    const expected=[...(p?.evidenceUrls??[]).map(x=>['explicit-evidence-review-required',x]),...(p?.recordReferences??[]).map(x=>['record-reference-only',x])];
    assert.deepEqual(result.references.map(x=>[x.relation_kind,x.original_url]),expected);assert.deepEqual(result.field,field);assert.deepEqual(result.entity,record.entity);
    assert.equal(result.publicationAuthorized,false);assert.equal(result.authActivated,false);assert.equal(result.rightsClearance,false);assert.equal(result.baseRevision,record.baseRevision);assert.deepEqual(e.fieldReferences(id,field.field_key),result);checked++;
   }
  }
  assert.ok(checked>=5);
  for(const [id,field] of [['star-wars-1','id'],["x' OR 1=1",'summary'],[null,'summary']])assert.throws(()=>a.fieldReferences(id,field),/Invalid field reference query/);
  assert.throws(()=>a.fieldReferences('missing','summary'),/Unsupported entity/);assert.throws(()=>a.fieldReferences('star-wars-cw1-ep1','language'),/Field not applicable/);
  assert.deepEqual(h.verifyBaseline(),before);
 }finally{h.close();}
 assert.throws(()=>a.fieldReferences('star-wars-1','summary'),/closed/);
});
test('R317 field reference inspector remains unavailable over HTTP',async()=>{
 for(const path of ['/admin/records/field-references','/api/admin/records/field-references']){
  assert.equal((await worker.fetch(new Request('https://staging.invalid'+path))).status,404);
  assert.equal((await worker.fetch(new Request('https://staging.invalid'+path,{method:'POST',headers:{'X-Role':'editor'}}))).status,405);
 }
});
