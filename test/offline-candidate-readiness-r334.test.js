import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {buildReviewSnapshot} from '../scripts/catalogue-export.js';
import {createOfflineAdmin} from '../scripts/offline-admin.js';
import {candidateReadiness} from '../scripts/offline-candidate-readiness.js';
import worker from '../src/worker.js';
const report=JSON.parse(readFileSync(new URL('../docs/PHASE06-C1-ADMIN-R130.json',import.meta.url),'utf8'));
test('R334 verified candidate preflight reports approved selections and active alternatives without authorizing publication',()=>{
 const h=createOfflineAdmin(buildReviewSnapshot(report.verifiedR129.sourceCommit),[{id:'editor-a',role:'editor'},{id:'reviewer-a',role:'reviewer'},{id:'owner-a',role:'owner'},{id:'audit-a',role:'auditor'}]);
 const e=h.actors['editor-a'],r=h.actors['reviewer-a'],o=h.actors['owner-a'],a=h.actors['audit-a'];
 try{
  assert.equal(a.candidateReadiness().total,0);
  const rec=e.record('star-wars-1'),ref=e.fieldReferences('star-wars-1','summary').references[0],input={baseRevision:rec.baseRevision,entityId:rec.entity.id,field:'summary',value:'Synthetic candidate preflight',sourceIds:[ref.source_id],reason:'Synthetic fixture only'};
  const p=e.create(input),q=e.create({...input,value:'Competing synthetic proposal'});r.review(p.proposal_id,1,'Synthetic review');o.approve(p.proposal_id,2,'Offline approval');
  const before=h.verifyBaseline(),view=a.candidateReadiness({field:'summary',pageSize:1});assert.equal(view.auditTip,before.audit.tip);assert.equal(view.total,1);assert.equal(view.selectable,1);assert.deepEqual(view.results,[{entityId:rec.entity.id,field:'summary',proposalId:p.proposal_id,version:3,activeAlternatives:1,missingSourceIds:[],blockers:[],status:'selectable'}]);assert.equal(view.selectionLimit,50);assert.equal(view.publicationAuthorized,false);assert.equal(view.proposedValueVerified,false);assert.equal(view.rightsClearance,false);assert.equal(a.candidateReadiness({status:'blocked'}).total,0);assert.equal(a.candidateReadiness({entityId:'missing-title'}).total,0);assert.doesNotMatch(JSON.stringify(view),/Synthetic/);assert.deepEqual(h.verifyBaseline(),before);
  r.reject(q.proposal_id,1,'Resolve alternative');assert.equal(a.candidateReadiness().results[0].activeAlternatives,0);assert.notEqual(a.candidateReadiness().auditTip,view.auditTip);
  for(const opts of [null,[],{status:'approved'},{field:'id'},{entityId:"x'"},{page:0},{pageSize:51},{extra:true}])assert.throws(()=>a.candidateReadiness(opts),/Invalid candidate readiness query/);
  assert.throws(()=>a.candidateReadiness({page:2}),/out of range/);
 }finally{h.close();}assert.throws(()=>a.candidateReadiness(),/closed/);
});
test('R334 exact-field source and unexpected rights blockers are distinguished in private preflight',()=>{
 const db=new DatabaseSync(':memory:');try{
  db.exec("CREATE TABLE review_queue(proposal_id,version,state,proposed_diff_json,evidence_rights_json,base_revision);CREATE TABLE field_sources(entity_id,field_key,qualifier_key,field_ordinal,source_id,relation_kind);CREATE TABLE rights_records(subject_kind,subject_ref,commercial_clearance);INSERT INTO field_sources VALUES('t','summary','editorial',0,'s','record-reference-only'),('t','runtime','editorial',0,'other','record-reference-only');INSERT INTO rights_records VALUES('source','s',1);");
  const add=db.prepare('INSERT INTO review_queue VALUES(?,?,?,?,?,?)');add.run('p',3,'approved',JSON.stringify({entityId:'t',field:'summary'}),JSON.stringify({sourceIds:['other','s']}),'base');add.run('q',3,'approved',JSON.stringify({entityId:'t',field:'runtime'}),JSON.stringify({sourceIds:['other']}),'base');add.run('old',3,'approved',JSON.stringify({entityId:'t',field:'summary'}),JSON.stringify({sourceIds:['s']}),'old');
  const result=candidateReadiness(db,'base',{tip:'tip'},{status:'blocked'});assert.equal(result.approved,2);assert.equal(result.selectable,1);assert.equal(result.total,1);assert.deepEqual(result.results[0].missingSourceIds,['other']);assert.deepEqual(result.results[0].blockers,['source-not-linked-to-exact-field','unexpected-rights-clearance']);assert.equal(candidateReadiness(db,'base',{tip:'tip'},{status:'selectable'}).results[0].proposalId,'q');
 }finally{db.close();}
});
test('R334 private preflight is absent from public HTTP',async()=>{
 for(const path of ['/admin/candidates/readiness','/api/admin/candidates/readiness']){assert.equal((await worker.fetch(new Request('https://staging.invalid'+path))).status,404);assert.equal((await worker.fetch(new Request('https://staging.invalid'+path,{method:'POST',headers:{'X-Role':'auditor'}}))).status,405);}
});
