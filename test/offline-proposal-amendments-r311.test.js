import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildReviewSnapshot} from '../scripts/catalogue-export.js';
import {createOfflineAdmin} from '../scripts/offline-admin.js';
import worker from '../src/worker.js';
const report=JSON.parse(readFileSync(new URL('../docs/PHASE06-C1-ADMIN-R130.json',import.meta.url),'utf8'));
function fixture(fn){
 const h=createOfflineAdmin(buildReviewSnapshot(report.verifiedR129.sourceCommit),[{id:'editor-a',role:'editor'},{id:'editor-b',role:'editor'},{id:'reviewer-a',role:'reviewer'},{id:'owner-a',role:'owner'},{id:'audit-a',role:'auditor'}]);
 const e=h.actors['editor-a'],other=h.actors['editor-b'],r=h.actors['reviewer-a'],o=h.actors['owner-a'],a=h.actors['audit-a'];
 try{
  const inputs=['star-wars-1','star-wars-2'].map((entityId,i)=>{const record=e.record(entityId);return {baseRevision:record.baseRevision,entityId,field:'summary',value:'Synthetic draft '+i,sourceIds:[record.references[0].source_id],reason:'Offline amendment fixture only'};});
  const drafts=e.createBatch(inputs).proposals;
  const entries=drafts.map((p,i)=>({id:p.proposal_id,version:1,input:{...inputs[i],value:'Synthetic revised draft '+i}}));
  fn(h,e,other,r,o,a,entries);
 }finally{h.close();}
 assert.throws(()=>e.amendBatch([]),/closed/);
}
test('R311 batch amendments retain target identity and generate verified independent revision histories',()=>fixture((h,e,other,r,o,a,entries)=>{
 const before=h.verifyBaseline();const result=e.amendBatch(entries);
 assert.equal(result.publicationAuthorized,false);assert.equal(result.authActivated,false);
 for(const [i,p] of result.proposals.entries()){
  assert.equal(p.proposal_id,entries[i].id);assert.equal(p.version,2);assert.equal(p.state,'draft');assert.equal(p.change.proposed,entries[i].input.value);assert.equal(p.evidence.rightsClearance,false);
  assert.deepEqual(a.proposalHistory(p.proposal_id).events.map(x=>[x.action,x.version]),[['create',1],['amend',2]]);
 }
 assert.throws(()=>r.review(entries[0].id,1,'Stale review'),/Revision conflict/);
 r.review(entries[0].id,2,'Independent review');o.approve(entries[0].id,3,'Offline approval only');
 const after=h.verifyBaseline();assert.equal(after.parity,before.parity);assert.equal(after.audit.events,6);assert.equal(after.originalCatalogueUnchanged,true);
}));
test('R311 invalid later amendments roll back prior writes and preserve ownership and review gates',()=>fixture((h,e,other,r,o,a,entries)=>{
 const before=h.verifyBaseline();
 for(const actor of [r,o,a])assert.throws(()=>actor.amendBatch(entries),/Permission denied/);
 assert.throws(()=>other.amendBatch(entries),/Only draft creator/);
 for(const value of [null,[],Array(2),Array(21).fill(entries[0]),Object.assign([...entries],{extra:true})])assert.throws(()=>e.amendBatch(value),/Invalid amendment batch/);
 assert.throws(()=>e.amendBatch([entries[0],entries[0]]),/Duplicate proposal/);
 assert.throws(()=>e.amendBatch([entries[0],{...entries[1],version:2}]),/Revision conflict/);
 assert.throws(()=>e.amendBatch([entries[0],{...entries[1],input:{...entries[1].input,value:'<script>'}}]),/Invalid summary/);
 assert.throws(()=>e.amendBatch([entries[0],{...entries[1],input:entries[0].input}]),/Proposal target immutable/);
 assert.deepEqual(h.verifyBaseline(),before);
 r.review(entries[1].id,1,'Independent review');const reviewed=h.verifyBaseline();
 assert.throws(()=>e.amendBatch([entries[0],{...entries[1],version:2}]),/Only draft creator/);
 assert.deepEqual(h.verifyBaseline(),reviewed);assert.equal(a.proposalHistory(entries[0].id).currentVersion,1);
}));
test('R311 batch amendment has no public HTTP entry point',async()=>{
 for(const path of ['/admin/proposals/amendments','/api/admin/proposals/amendments']){
  assert.equal((await worker.fetch(new Request('https://staging.invalid'+path))).status,404);
  assert.equal((await worker.fetch(new Request('https://staging.invalid'+path,{method:'POST',headers:{'X-Role':'editor'}}))).status,405);
 }
});
