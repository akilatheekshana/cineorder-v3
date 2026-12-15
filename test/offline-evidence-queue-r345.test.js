import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildReviewSnapshot} from '../scripts/catalogue-export.js';
import {createOfflineAdmin} from '../scripts/offline-admin.js';
import worker from '../src/worker.js';
const report=JSON.parse(readFileSync(new URL('../docs/PHASE06-C1-ADMIN-R130.json',import.meta.url),'utf8'));
test('R345 evidence queue is field-specific, audit-bound and separates existing editorial work',()=>{
 const h=createOfflineAdmin(buildReviewSnapshot(report.verifiedR129.sourceCommit),[{id:'editor-a',role:'editor'},{id:'reviewer-a',role:'reviewer'},{id:'audit-a',role:'auditor'}]);const e=h.actors['editor-a'],r=h.actors['reviewer-a'],a=h.actors['audit-a'];
 try{
  const opts={guideId:'star-wars',kind:'title',field:'summary'},before=h.verifyBaseline(),first=a.evidenceReviewQueue({...opts,pageSize:2}),second=a.evidenceReviewQueue({...opts,pageSize:2,page:2});
  assert.equal(first.total,a.listRecords(opts).total);assert.equal(first.auditTip,before.audit.tip);assert.ok(first.total>4);assert.equal(new Set([...first.records,...second.records].map(x=>x.entityId)).size,4);
  for(const row of first.records){const refs=a.fieldReferences(row.entityId,row.field);assert.equal(row.sourceCount,new Set(refs.references.map(x=>x.source_id)).size);assert.equal(row.evidenceState,refs.field.evidence_state);assert.equal(row.workload,'none');}
  for(const state of ['unreviewed','record-reference-only','explicit-evidence-review-required'])assert.equal(a.evidenceReviewQueue({...opts,evidenceState:state}).total,a.listRecords({...opts,evidenceState:state}).total);
  const rec=e.record('star-wars-1'),input={baseRevision:rec.baseRevision,entityId:rec.entity.id,field:'summary',value:'Synthetic evidence queue fixture',sourceIds:[rec.references[0].source_id],reason:'Synthetic fixture only'};
  const p=e.create(input),q=e.create({...input,value:'Alternative synthetic fixture'});const active=a.evidenceReviewQueue({...opts,workload:'active'});assert.equal(active.total,1);assert.equal(active.records[0].entityId,rec.entity.id);assert.notEqual(active.auditTip,before.audit.tip);assert.equal(a.evidenceReviewQueue({...opts,workload:'none'}).total,first.total-1);assert.equal(a.evidenceReviewQueue({guideId:'star-wars',field:'runtime',workload:'active'}).total,0);
  r.reject(p.proposal_id,1,'Reject fixture');assert.equal(a.evidenceReviewQueue({...opts,workload:'active'}).total,1);r.reject(q.proposal_id,1,'Reject alternative');const terminal=a.evidenceReviewQueue({...opts,workload:'terminalOnly'});assert.equal(terminal.total,1);assert.equal(terminal.records[0].entityId,rec.entity.id);assert.equal(terminal.publicationAuthorized,false);assert.equal(terminal.rightsClearance,false);assert.equal(terminal.proposedValueVerified,false);assert.doesNotMatch(JSON.stringify(terminal),/Synthetic/);assert.equal(h.verifyBaseline().parity,before.parity);
  let reads=0;const accessor=Object.defineProperty({},'field',{enumerable:true,get(){reads++;return 'summary';}});for(const bad of [null,[],{extra:true},{workload:'approved'},{field:'id'},{pageSize:51},accessor])assert.throws(()=>a.evidenceReviewQueue(bad),/Invalid evidence queue query/);assert.equal(reads,0);assert.throws(()=>a.evidenceReviewQueue({...opts,page:2000}),/out of range/);assert.equal(a.evidenceReviewQueue({guideId:'missing-guide'}).total,0);
 }finally{h.close();}assert.throws(()=>a.evidenceReviewQueue(),/closed/);
});
test('R345 evidence review queue is not exposed through HTTP',async()=>{
 for(const path of ['/admin/evidence/queue','/api/admin/evidence/queue']){assert.equal((await worker.fetch(new Request('https://staging.invalid'+path))).status,404);assert.equal((await worker.fetch(new Request('https://staging.invalid'+path,{method:'POST',headers:{'X-Role':'auditor'}}))).status,405);}
});
