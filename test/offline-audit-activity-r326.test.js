import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildReviewSnapshot} from '../scripts/catalogue-export.js';
import {createOfflineAdmin} from '../scripts/offline-admin.js';
import worker from '../src/worker.js';
const report=JSON.parse(readFileSync(new URL('../docs/PHASE06-C1-ADMIN-R130.json',import.meta.url),'utf8'));
test('R326 verified audit activity is paginated, filterable and excludes proposal payloads',()=>{
 const h=createOfflineAdmin(buildReviewSnapshot(report.verifiedR129.sourceCommit),[{id:'editor-a',role:'editor'},{id:'reviewer-a',role:'reviewer'},{id:'owner-a',role:'owner'},{id:'audit-a',role:'auditor'}]);
 const e=h.actors['editor-a'],r=h.actors['reviewer-a'],o=h.actors['owner-a'],a=h.actors['audit-a'];
 try{
  const record=e.record('star-wars-1'),input={baseRevision:record.baseRevision,entityId:record.entity.id,field:'summary',value:'Synthetic private draft content',sourceIds:[record.references[0].source_id],reason:'Synthetic private reason'};
  assert.equal(a.auditActivity().total,0);const p=e.create(input),q=e.create({...input,value:'Other synthetic content'});r.review(p.proposal_id,1,'Synthetic review note');o.approve(p.proposal_id,2,'Synthetic approval note');r.reject(q.proposal_id,1,'Synthetic rejection note');
  const before=h.verifyBaseline(),first=a.auditActivity({pageSize:2}),second=a.auditActivity({page:2,pageSize:2}),third=a.auditActivity({page:3,pageSize:2}),events=[...first.events,...second.events,...third.events];
  assert.equal(first.total,5);assert.equal(first.pages,3);assert.equal(first.auditTip,before.audit.tip);assert.deepEqual(events.map(x=>x.action),['reject','approve','review','create','create']);
  assert.deepEqual(a.auditActivity({actor:'reviewer-a'}).events.map(x=>x.action),['reject','review']);assert.equal(a.auditActivity({actor:'reviewer-a',action:'approve'}).total,0);
  assert.deepEqual(a.auditActivity({proposalId:p.proposal_id}).events.map(x=>x.version),[3,2,1]);assert.equal(a.auditActivity({action:'approve'}).events[0].role,'owner');
  assert.equal(first.publicationAuthorized,false);assert.equal(first.authActivated,false);assert.doesNotMatch(JSON.stringify(events),/Synthetic|sourceIds|proposed_diff_json/);assert.deepEqual(e.auditActivity({pageSize:2}),first);
  for(const options of [null,[],{actor:'unknown'},{action:'publish'},{proposalId:'bad'},{page:0},{pageSize:51},{extra:true},{[Symbol('x')]:1}])assert.throws(()=>a.auditActivity(options),/Invalid audit activity query/);
  assert.throws(()=>a.auditActivity({page:4,pageSize:2}),/out of range/);assert.deepEqual(h.verifyBaseline(),before);
 }finally{h.close();}assert.throws(()=>a.auditActivity(),/closed/);
});
test('R326 audit activity is not exposed through HTTP',async()=>{
 for(const path of ['/admin/audit/activity','/api/admin/audit/activity']){assert.equal((await worker.fetch(new Request('https://staging.invalid'+path))).status,404);assert.equal((await worker.fetch(new Request('https://staging.invalid'+path,{method:'POST',headers:{'X-Role':'auditor'}}))).status,405);}
});
