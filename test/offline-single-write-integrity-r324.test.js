import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {privateTestRoot} from './helpers/private-test-root.js';
import {buildReviewSnapshot} from '../scripts/catalogue-export.js';
import {createOfflineAdmin} from '../scripts/offline-admin.js';
const report=JSON.parse(readFileSync(new URL('../docs/PHASE06-C1-ADMIN-R130.json',import.meta.url),'utf8'));
test('R324 single editorial writes refuse a corrupted existing queue before writing anything',()=>{
 const dir=privateTestRoot('cine-r324-'),path=join(dir,'workspace');let h,db;
 try{
  h=createOfflineAdmin(buildReviewSnapshot(report.verifiedR129.sourceCommit),[{id:'editor-a',role:'editor'},{id:'reviewer-a',role:'reviewer'},{id:'owner-a',role:'owner'}],{path,create:true});
  const e=h.actors['editor-a'],r=h.actors['reviewer-a'],o=h.actors['owner-a'];
  const record=e.record('star-wars-1'),input={baseRevision:record.baseRevision,entityId:record.entity.id,field:'summary',value:'Synthetic draft for audit integrity',sourceIds:[record.references[0].source_id],reason:'Synthetic fixture only'};
  const draft=e.create(input),reviewed=e.create({...input,value:'Another synthetic draft'});r.review(reviewed.proposal_id,1,'Independent synthetic review');
  const unrelated=e.create({...input,value:'Unrelated synthetic draft'}),before=h.verifyHistory();
  // Deliberate corruption of a disposable test workspace while its session is open.
  db=new DatabaseSync(join(path,'catalogue.sqlite'));
  db.prepare('UPDATE review_queue SET version=99 WHERE proposal_id=?').run(unrelated.proposal_id);
  const state=()=>JSON.stringify([db.prepare('SELECT * FROM review_queue ORDER BY proposal_id').all(),db.prepare('SELECT * FROM audit_events ORDER BY rowid').all()]);
  const corrupt=state();
  for(const op of [()=>e.create(input),()=>e.amend(draft.proposal_id,1,{...input,value:'Synthetic amendment'}),()=>r.review(draft.proposal_id,1,'Review'),()=>r.reject(draft.proposal_id,1,'Reject'),()=>o.approve(reviewed.proposal_id,2,'Approve')]){
   assert.throws(op,/Audit queue mismatch/);assert.equal(state(),corrupt);
  }
  db.prepare('UPDATE review_queue SET version=1 WHERE proposal_id=?').run(unrelated.proposal_id);
  assert.deepEqual(h.verifyHistory(),before);
  const revised=e.amend(draft.proposal_id,1,{...input,value:'Synthetic amendment'});assert.equal(revised.version,2);
  const review=r.review(draft.proposal_id,2,'Independent synthetic review');assert.equal(review.state,'reviewed');
  assert.equal(o.approve(reviewed.proposal_id,2,'Offline approval only').state,'approved');
  assert.equal(r.reject(draft.proposal_id,3,'Synthetic rejection').state,'rejected');
  const verified=h.verifyBaseline();assert.equal(verified.audit.events,before.events+4);assert.equal(verified.originalCatalogueUnchanged,true);assert.equal(verified.publicationAuthorized,false);
 }finally{db?.close();h?.close();rmSync(dir,{recursive:true,force:true});}
});
