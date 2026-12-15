import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildReviewSnapshot} from '../scripts/catalogue-export.js';
import {createOfflineAdmin} from '../scripts/offline-admin.js';
import worker from '../src/worker.js';
const report=JSON.parse(readFileSync(new URL('../docs/PHASE06-C1-ADMIN-R130.json',import.meta.url),'utf8'));
function fixture(fn){
 const h=createOfflineAdmin(buildReviewSnapshot(report.verifiedR129.sourceCommit),[{id:'editor-a',role:'editor'},{id:'reviewer-a',role:'reviewer'},{id:'owner-a',role:'owner'},{id:'audit-a',role:'auditor'}]);
 const e=h.actors['editor-a'],r=h.actors['reviewer-a'],o=h.actors['owner-a'],a=h.actors['audit-a'];
 try{
  const drafts=e.createBatch(['star-wars-1','star-wars-2'].map((entityId,i)=>{const record=e.record(entityId);return {baseRevision:record.baseRevision,entityId,field:'summary',value:'Synthetic decision fixture '+i,sourceIds:[record.references[0].source_id],reason:'Offline fixture only'};})).proposals;
  fn(h,e,r,o,a,drafts.map(p=>({id:p.proposal_id,version:1,note:'Synthetic individual decision '+p.change.entityId})));
 }finally{h.close();}
 assert.throws(()=>r.decideBatch('review',[]),/closed/);
}
test('R308 reviews multiple drafts atomically, keeps individual owner approval and per-proposal notes',()=>fixture((h,e,r,o,a,entries)=>{
 const before=h.verifyBaseline();const result=r.decideBatch('review',entries);
 assert.equal(result.publicationAuthorized,false);assert.equal(result.authActivated,false);
 for(const [i,p] of result.proposals.entries()){assert.equal(p.version,2);assert.equal(p.state,'reviewed');assert.equal(p.evidence.reviewNote,entries[i].note);assert.equal(a.proposalHistory(p.proposal_id).total,2);}
 assert.throws(()=>o.decideBatch('approve',entries),/Unsupported batch decision/);
 o.approve(entries[0].id,2,'Independent single offline approval');
 const rejected=o.decideBatch('reject',[{...entries[1],version:2}]);assert.equal(rejected.proposals[0].state,'rejected');
 const after=h.verifyBaseline();assert.equal(after.parity,before.parity);assert.equal(after.audit.events,6);assert.equal(after.originalCatalogueUnchanged,true);
}));
test('R308 stale second entry, malformed input and unauthorized actors cannot partially change the queue',()=>fixture((h,e,r,o,a,entries)=>{
 const before=h.verifyBaseline();
 assert.throws(()=>e.decideBatch('review',entries),/Permission denied/);assert.throws(()=>o.decideBatch('review',entries),/Permission denied/);assert.throws(()=>a.decideBatch('reject',entries),/Permission denied/);
 for(const value of [null,[],Array(2),Array(21).fill(entries[0]),Object.assign([...entries],{extra:true})])assert.throws(()=>r.decideBatch('review',value),/Invalid decision batch/);
 assert.throws(()=>r.decideBatch('review',[entries[0],entries[0]]),/Duplicate proposal/);
 assert.throws(()=>r.decideBatch('review',[entries[0],{...entries[1],note:'<script>'}]),/Invalid batch decision entry/);
 assert.throws(()=>r.decideBatch('review',[entries[0],{...entries[1],version:2}]),/Revision conflict/);
 assert.deepEqual(h.verifyBaseline(),before);assert.equal(a.listProposals({state:'draft'}).total,2);
 const rejected=r.decideBatch('reject',entries);assert.equal(rejected.proposals.length,2);assert.equal(a.listProposals({state:'rejected'}).total,2);
}));
test('R308 decision batches remain unreachable via HTTP',async()=>{
 for(const path of ['/admin/proposals/decisions','/api/admin/proposals/decisions']){
  assert.equal((await worker.fetch(new Request('https://staging.invalid'+path))).status,404);
  assert.equal((await worker.fetch(new Request('https://staging.invalid'+path,{method:'POST',headers:{'X-Role':'owner'}}))).status,405);
 }
});
