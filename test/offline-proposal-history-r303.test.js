import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildReviewSnapshot} from '../scripts/catalogue-export.js';
import {createOfflineAdmin} from '../scripts/offline-admin.js';
import worker from '../src/worker.js';
const report=JSON.parse(readFileSync(new URL('../docs/PHASE06-C1-ADMIN-R130.json',import.meta.url),'utf8'));
test('R303 private proposal history shows verified chronological states without returning proposal or evidence payloads',()=>{
 const snapshot=buildReviewSnapshot(report.verifiedR129.sourceCommit),h=createOfflineAdmin(snapshot,[{id:'editor-a',role:'editor'},{id:'reviewer-a',role:'reviewer'},{id:'owner-a',role:'owner'},{id:'auditor-a',role:'auditor'}]);
 const e=h.actors['editor-a'],r=h.actors['reviewer-a'],o=h.actors['owner-a'],a=h.actors['auditor-a'];
 let id;
 try{
  const record=e.record('star-wars-1'),input={baseRevision:record.baseRevision,entityId:'star-wars-1',field:'summary',value:'Synthetic proposal only.',sourceIds:[record.references[0].source_id],reason:'Synthetic history test'};
  id=e.create(input).proposal_id;e.amend(id,1,{...input,value:'Amended synthetic proposal only.'});r.review(id,2,'Synthetic review');o.approve(id,3,'Synthetic approval');
  const other=e.create({...input,value:'Another synthetic draft.'});
  const before=h.verifyBaseline(),first=a.proposalHistory(id,{pageSize:2}),last=e.proposalHistory(id,{page:2,pageSize:2});
  assert.equal(first.total,4);assert.equal(first.pages,2);assert.equal(first.currentVersion,4);assert.equal(first.currentState,'approved');
  assert.deepEqual([...first.events,...last.events].map(x=>[x.version,x.action,x.state,x.role]),[[1,'create','draft','editor'],[2,'amend','draft','editor'],[3,'review','reviewed','reviewer'],[4,'approve','approved','owner']]);
  assert.equal(a.proposalHistory(other.proposal_id).total,1);assert.equal(first.publicationAuthorized,false);assert.equal(first.authActivated,false);
  assert.deepEqual(Object.keys(first.events[0]).sort(),['action','actor','occurredAt','role','state','version']);assert.doesNotMatch(JSON.stringify(first),/Synthetic proposal|sourceIds|proposed_diff_json/);
  for(const options of [null,[],{page:0},{pageSize:51},{pageSize:1.1},{field:'summary'},{[Symbol('x')]:1}])assert.throws(()=>a.proposalHistory(id,options),/Invalid proposal history query/);
  assert.throws(()=>a.proposalHistory(id,{page:3,pageSize:2}),/out of range/);assert.throws(()=>a.proposalHistory('bad'),/Invalid proposal history query/);assert.throws(()=>a.proposalHistory('11111111-1111-4111-8111-111111111111'),/Proposal not found/);
  assert.deepEqual(h.verifyBaseline(),before);
 }finally{h.close();}
 assert.throws(()=>a.proposalHistory(id),/closed/);
});
test('R303 private audit history has no HTTP route',async()=>{
 for(const path of ['/admin/proposals/history','/api/admin/proposals/history']){assert.equal((await worker.fetch(new Request('https://staging.invalid'+path))).status,404);assert.equal((await worker.fetch(new Request('https://staging.invalid'+path,{method:'POST',headers:{'X-Role':'owner'}}))).status,405);}
});
