import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildReviewSnapshot} from '../scripts/catalogue-export.js';
import {createOfflineAdmin} from '../scripts/offline-admin.js';
import worker from '../src/worker.js';
const report=JSON.parse(readFileSync(new URL('../docs/PHASE06-C1-ADMIN-R130.json',import.meta.url),'utf8'));
const sum=o=>Object.values(o).reduce((a,b)=>a+b,0);
test('R330 coverage partitions recorded fields and agrees with existing record filters',()=>{
 const h=createOfflineAdmin(buildReviewSnapshot(report.verifiedR129.sourceCommit),[{id:'editor-a',role:'editor'},{id:'reviewer-a',role:'reviewer'},{id:'owner-a',role:'owner'},{id:'audit-a',role:'auditor'}]);const e=h.actors['editor-a'],r=h.actors['reviewer-a'],o=h.actors['owner-a'],a=h.actors['audit-a'];
 try{
  const baseline=h.verifyBaseline(),all=a.coverage();assert.ok(all.coverage.length>20);assert.equal(all.totalFields,all.coverage.reduce((n,g)=>n+g.total,0));
  for(const g of all.coverage){assert.equal(sum(g.presence),g.total);assert.equal(sum(g.evidence),g.total);assert.equal(sum(g.workload),g.total);assert.equal(g.workload.none,g.total);assert.ok(g.kind==='title'||!['language','genres'].includes(g.field));}
  const options={guideId:'star-wars',kind:'title',field:'summary'},view=()=>a.coverage(options).coverage[0],before=view();assert.equal(before.total,a.listRecords(options).total);
  for(const [presence,n] of Object.entries(before.presence))assert.equal(n,a.listRecords({...options,presence}).total);
  for(const [evidenceState,n] of Object.entries(before.evidence))assert.equal(n,a.listRecords({...options,evidenceState}).total);
  const rec=e.record('star-wars-1'),input={baseRevision:rec.baseRevision,entityId:rec.entity.id,field:'summary',value:'Synthetic coverage fixture',sourceIds:[rec.references[0].source_id],reason:'Synthetic fixture only'};
  const p=e.create(input),q=e.create({...input,value:'Another synthetic coverage fixture'});assert.equal(view().workload.active,1);assert.equal(view().workload.none,before.total-1);
  r.review(p.proposal_id,1,'Review');o.approve(p.proposal_id,2,'Offline approval');assert.equal(view().workload.active,1);r.reject(q.proposal_id,1,'Reject');assert.equal(view().workload.active,0);assert.equal(view().workload.terminalOnly,1);assert.deepEqual(view().presence,before.presence);assert.deepEqual(view().evidence,before.evidence);
  assert.equal(a.coverage({guideId:'missing-guide'}).totalFields,0);assert.equal(a.coverage({kind:'episode',field:'language'}).totalFields,0);assert.equal(all.publicationAuthorized,false);assert.equal(all.authActivated,false);assert.equal(all.rightsClearance,false);
  for(const opts of [null,[],{field:'id'},{kind:'guide'},{guideId:"x'"},{extra:true},{[Symbol('x')]:1}])assert.throws(()=>a.coverage(opts),/Invalid coverage query/);
  assert.equal(h.verifyBaseline().parity,baseline.parity);
 }finally{h.close();}assert.throws(()=>a.coverage(),/closed/);
});
test('R330 coverage is private and unavailable over HTTP',async()=>{
 for(const path of ['/admin/coverage','/api/admin/coverage']){assert.equal((await worker.fetch(new Request('https://staging.invalid'+path))).status,404);assert.equal((await worker.fetch(new Request('https://staging.invalid'+path,{method:'POST',headers:{'X-Role':'editor'}}))).status,405);}
});
