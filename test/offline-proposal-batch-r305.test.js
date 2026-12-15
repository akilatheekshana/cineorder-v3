import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildReviewSnapshot} from '../scripts/catalogue-export.js';
import {createOfflineAdmin} from '../scripts/offline-admin.js';
import worker from '../src/worker.js';
const report=JSON.parse(readFileSync(new URL('../docs/PHASE06-C1-ADMIN-R130.json',import.meta.url),'utf8'));
function withWorkspace(fn){
 const h=createOfflineAdmin(buildReviewSnapshot(report.verifiedR129.sourceCommit),[{id:'editor-a',role:'editor'},{id:'reviewer-a',role:'reviewer'},{id:'owner-a',role:'owner'},{id:'audit-a',role:'auditor'}]);
 const e=h.actors['editor-a'],r=h.actors['reviewer-a'],o=h.actors['owner-a'],a=h.actors['audit-a'];
 const make=(id,value)=>{const record=e.record(id);return {baseRevision:record.baseRevision,entityId:id,field:'summary',value,sourceIds:[record.references[0].source_id],reason:'Synthetic batch validation only'};};
 try{fn(h,e,r,o,a,make);}finally{h.close();}
 assert.throws(()=>e.createBatch([]),/closed/);
}
test('R305 batch creates independent drafts and audit events atomically, retaining existing review workflow',()=>withWorkspace((h,e,r,o,a,make)=>{
 const before=h.verifyBaseline(),input=[make('star-wars-1','Synthetic draft A'),make('star-wars-2','Synthetic draft B')];
 const result=e.createBatch(input);assert.equal(result.publicationAuthorized,false);assert.equal(result.authActivated,false);
 assert.equal(result.proposals.length,2);assert.equal(new Set(result.proposals.map(x=>x.proposal_id)).size,2);
 for(const [i,p] of result.proposals.entries()){assert.equal(p.state,'draft');assert.equal(p.version,1);assert.equal(p.change.entityId,input[i].entityId);assert.equal(p.evidence.rightsClearance,false);assert.equal(p.evidence.publicationAuthorized,false);assert.equal(a.proposalHistory(p.proposal_id).total,1);}
 const after=h.verifyBaseline();assert.equal(after.originalCatalogueUnchanged,true);assert.equal(after.parity,before.parity);assert.equal(after.audit.events,2);assert.equal(after.audit.proposals,2);
 const p=result.proposals[0];r.review(p.proposal_id,1,'Synthetic review');o.approve(p.proposal_id,2,'Offline approval only');assert.equal(a.proposalHistory(p.proposal_id).currentState,'approved');assert.equal(h.verifyBaseline().audit.events,4);
}));
test('R305 rejects unauthorized, malformed, stale, duplicate and invalid later entries without any partial writes',()=>withWorkspace((h,e,r,o,a,make)=>{
 const x=make('star-wars-1','Synthetic draft A'),y=make('star-wars-2','Synthetic draft B'),before=h.verifyBaseline();
 for(const actor of [r,o,a])assert.throws(()=>actor.createBatch([x,y]),/Permission denied/);
 for(const value of [null,{},[],Array(2),Array(21).fill(x),Object.assign([x],{extra:true})])assert.throws(()=>e.createBatch(value),/Invalid proposal batch/);
 assert.throws(()=>e.createBatch([x,{...y,baseRevision:'stale'}]),/Stale base/);
 assert.throws(()=>e.createBatch([x,{...y,sourceIds:['unrelated']}]),/Evidence references/);
 assert.throws(()=>e.createBatch([x,{...x,value:'Duplicate target'}]),/Duplicate proposal target/);
 assert.throws(()=>e.createBatch([x,{...y,value:'<script>'}]),/Invalid summary/);
 assert.deepEqual(h.verifyBaseline(),before);assert.equal(a.listProposals().total,0);
}));
test('R305 no public batch endpoint or role-header access',async()=>{
 for(const path of ['/admin/proposals/batch','/api/admin/proposals/batch']){
  assert.equal((await worker.fetch(new Request('https://staging.invalid'+path))).status,404);
  assert.equal((await worker.fetch(new Request('https://staging.invalid'+path,{method:'POST',headers:{'X-Role':'editor'}}))).status,405);
 }
});
