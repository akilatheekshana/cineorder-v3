import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildReviewSnapshot} from '../scripts/catalogue-export.js';
import {createOfflineAdmin} from '../scripts/offline-admin.js';
import {projectCandidate} from '../scripts/catalogue-candidate-core.js';
import {candidateSelection} from '../scripts/offline-candidate-readiness.js';
import {DatabaseSync} from 'node:sqlite';
const report=JSON.parse(readFileSync(new URL('../docs/PHASE06-C1-ADMIN-R130.json',import.meta.url),'utf8'));
test('R336 explicit auditor selection is bound to the verified checkpoint and feeds the existing blocked projection',()=>{
 const h=createOfflineAdmin(buildReviewSnapshot(report.verifiedR129.sourceCommit),[{id:'editor-a',role:'editor'},{id:'reviewer-a',role:'reviewer'},{id:'owner-a',role:'owner'},{id:'audit-a',role:'auditor'}]);
 const e=h.actors['editor-a'],r=h.actors['reviewer-a'],o=h.actors['owner-a'],a=h.actors['audit-a'];
 try{
  const rec=e.record('star-wars-1'),ref=e.fieldReferences(rec.entity.id,'summary').references[0],input={baseRevision:rec.baseRevision,entityId:rec.entity.id,field:'summary',value:'Synthetic selection fixture',sourceIds:[ref.source_id],reason:'Synthetic fixture only'};
  const p=e.create(input),q=e.create({...input,value:'Alternative synthetic fixture'});r.review(p.proposal_id,1,'Synthetic review');o.approve(p.proposal_id,2,'Offline approval');
  const view=a.candidateReadiness({pageSize:1}),pick={proposalId:p.proposal_id,version:3},request={auditTip:view.auditTip,selection:[pick]},before=h.verifyBaseline();
  assert.throws(()=>e.prepareCandidateSelection(request),/Separate offline auditor/);
  const plan=a.prepareCandidateSelection(request);assert.deepEqual(plan.selection,[pick]);assert.deepEqual(plan.checkpoint.audit,before.audit);assert.equal(plan.publicationAuthorized,false);assert.equal(plan.proposedValueVerified,false);assert.equal(plan.rightsClearance,false);
  const projected=projectCandidate({...h.candidateInputs('audit-a',plan.checkpoint.audit),selection:plan.selection});assert.equal(projected.manifest.validation.status,'blocked');assert.deepEqual(projected.manifest.selection,[pick]);assert.equal(projected.manifest.publicationAuthorized,false);
  for(const selection of [[],[pick,pick],Array(51).fill(pick),[null],Array(1),[{...pick,extra:true}]])assert.throws(()=>a.prepareCandidateSelection({...request,selection}),/Invalid or duplicate candidate selection|Invalid candidate selection/);
  for(const selection of [[{...pick,version:2}],[{proposalId:q.proposal_id,version:1}]])assert.throws(()=>a.prepareCandidateSelection({...request,selection}),/Stale or unapproved/);
  assert.deepEqual(h.verifyBaseline(),before);r.reject(q.proposal_id,1,'Resolve alternative');assert.throws(()=>a.prepareCandidateSelection(request),/Stale candidate selection checkpoint/);
  assert.deepEqual(a.prepareCandidateSelection({...request,auditTip:a.candidateReadiness().auditTip}).selection,[pick]);
 }finally{h.close();}assert.throws(()=>a.prepareCandidateSelection({}),/closed/);
});
test('R336 exact selection fails closed for blocked evidence and conflicting targets, even outside a result page',()=>{
 const db=new DatabaseSync(':memory:');try{
  db.exec("CREATE TABLE review_queue(proposal_id,version,state,proposed_diff_json,evidence_rights_json,base_revision);CREATE TABLE field_sources(entity_id,field_key,qualifier_key,field_ordinal,source_id,relation_kind);CREATE TABLE rights_records(subject_kind,subject_ref,commercial_clearance);INSERT INTO field_sources VALUES('t','summary','editorial',0,'s','record-reference-only');");
  const insert=db.prepare('INSERT INTO review_queue VALUES(?,?,?,?,?,?)'),id=n=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0'),tip='a'.repeat(64);
  for(let n=1;n<=52;n++)insert.run(id(n),3,'approved',JSON.stringify({entityId:'t',field:'summary'}),JSON.stringify({sourceIds:[n===52?'missing':'s']}),'base');
  const select=ns=>candidateSelection(db,'base',{tip},{auditTip:tip,selection:ns.map(n=>({proposalId:id(n),version:3}))});
  assert.deepEqual(select([51]),[{proposalId:id(51),version:3}]);assert.throws(()=>select([52]),/Blocked candidate selection/);assert.throws(()=>select([1,51]),/Conflicting candidate selection/);
 }finally{db.close();}
});
