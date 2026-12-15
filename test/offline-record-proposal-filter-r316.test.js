import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildReviewSnapshot} from '../scripts/catalogue-export.js';
import {createOfflineAdmin} from '../scripts/offline-admin.js';
import {listOfflineRecords} from '../scripts/offline-record-query.js';
import {DatabaseSync} from 'node:sqlite';
const report=JSON.parse(readFileSync(new URL('../docs/PHASE06-C1-ADMIN-R130.json',import.meta.url),'utf8'));
test('R316 record work queue distinguishes unproposed fields, active drafts and terminal decisions',()=>{
 const h=createOfflineAdmin(buildReviewSnapshot(report.verifiedR129.sourceCommit),[{id:'editor-a',role:'editor'},{id:'reviewer-a',role:'reviewer'},{id:'owner-a',role:'owner'},{id:'audit-a',role:'auditor'}]);
 const e=h.actors['editor-a'],r=h.actors['reviewer-a'],o=h.actors['owner-a'],a=h.actors['audit-a'];
 try{
  const base=h.verifyBaseline(),search={kind:'title',guideId:'star-wars',field:'summary'},before=a.listRecords(search).total;
  const list=proposalState=>a.listRecords({...search,proposalState});
  assert.equal(list('none').total,before);assert.equal(list('active').total,0);
  const make=(id,field,value)=>{const rec=e.record(id);return {baseRevision:rec.baseRevision,entityId:id,field,value,sourceIds:[rec.references[0].source_id],reason:'Synthetic queue fixture'};};
  const draft=e.create(make('star-wars-1','summary','Synthetic queue summary'));
  const other=e.create(make('star-wars-2','runtime',999));
  assert.equal(list('none').total,before-1);assert.deepEqual(list('draft').records.map(x=>x.id),['star-wars-1']);assert.equal(list('active').total,1);
  assert.ok(a.listRecords({kind:'title',guideId:'star-wars',proposalState:'draft'}).records.some(x=>x.id==='star-wars-2'));
  r.review(draft.proposal_id,1,'Synthetic review');assert.equal(list('draft').total,0);assert.equal(list('reviewed').total,1);assert.equal(list('active').total,1);
  o.approve(draft.proposal_id,2,'Offline approval only');assert.equal(list('active').total,0);assert.equal(list('approved').total,1);assert.equal(list('none').total,before-1);
  r.reject(other.proposal_id,1,'Synthetic rejection');assert.equal(a.listRecords({field:'runtime',proposalState:'rejected'}).total,1);assert.equal(list('rejected').total,0);
  const stable=h.verifyBaseline();for(const value of ['all','pending',"' OR 1=1",null,1,{}])assert.throws(()=>a.listRecords({proposalState:value}),/Invalid record query/);
  assert.throws(()=>a.listRecords({...search,proposalState:'approved',page:2}),/out of range/);
  assert.deepEqual(h.verifyBaseline(),stable);assert.equal(stable.parity,base.parity);assert.equal(list('approved').publicationAuthorized,false);
 }finally{h.close();}
 assert.throws(()=>a.listRecords({proposalState:'none'}),/closed/);
});
test('R316 current-baseline isolation and distinct records with multiple proposals',()=>{
 const db=new DatabaseSync(':memory:');try{
 db.exec(`CREATE TABLE catalogue_entities(id,entity_kind,guide_id,parent_id);CREATE TABLE titles(id,title);CREATE TABLE episodes(id,episode_label,parent_title_id);CREATE TABLE guides(id,name);CREATE TABLE field_sources(entity_id);CREATE TABLE metadata_fields(entity_id,qualifier_key,ordinal,field_key,presence,evidence_state);CREATE TABLE review_queue(base_revision,proposed_diff_json,state);INSERT INTO guides VALUES('g','Guide');INSERT INTO catalogue_entities VALUES('a','title','g',NULL),('b','title','g',NULL);INSERT INTO titles VALUES('a','A'),('b','B');`);
 const insert=db.prepare('INSERT INTO review_queue VALUES(?,?,?)');for(const [base,id,state] of [['old','b','draft'],['current','a','draft'],['current','a','reviewed']])insert.run(base,JSON.stringify({entityId:id,field:'summary'}),state);
 assert.deepEqual(listOfflineRecords(db,'current',{proposalState:'none'}).records.map(x=>x.id),['b']);assert.equal(listOfflineRecords(db,'current',{proposalState:'active'}).total,1);
 assert.deepEqual(listOfflineRecords(db,'old',{proposalState:'active'}).records.map(x=>x.id),['b']);
 }finally{db.close();}
});
