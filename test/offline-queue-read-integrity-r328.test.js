import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {privateTestRoot} from './helpers/private-test-root.js';
import {buildReviewSnapshot} from '../scripts/catalogue-export.js';
import {createOfflineAdmin} from '../scripts/offline-admin.js';
const report=JSON.parse(readFileSync(new URL('../docs/PHASE06-C1-ADMIN-R130.json',import.meta.url),'utf8'));
test('R328 queue-dependent private read models refuse corrupted editorial history',()=>{
 const dir=privateTestRoot('cine-r328-'),path=join(dir,'workspace');let h,db;
 try{
  h=createOfflineAdmin(buildReviewSnapshot(report.verifiedR129.sourceCommit),[{id:'editor-a',role:'editor'},{id:'audit-a',role:'auditor'}],{path,create:true});
  const e=h.actors['editor-a'],a=h.actors['audit-a'],r=e.record('star-wars-1');
  const p=e.create({baseRevision:r.baseRevision,entityId:r.entity.id,field:'summary',value:'Synthetic queue read fixture',sourceIds:[r.references[0].source_id],reason:'Synthetic fixture only'});
  const reads=[()=>a.dashboard(),()=>a.listProposals({state:'draft'}),()=>a.listRecords({field:'summary',proposalState:'draft'}),()=>a.listRecords({query:'star-wars-1'})];
  const expected=reads.map(fn=>fn()),before=h.verifyBaseline();
  db=new DatabaseSync(join(path,'catalogue.sqlite'));
  db.prepare('UPDATE review_queue SET version=99 WHERE proposal_id=?').run(p.proposal_id);
  const state=()=>JSON.stringify([db.prepare('SELECT * FROM review_queue ORDER BY proposal_id').all(),db.prepare('SELECT * FROM audit_events ORDER BY rowid').all()]);
  const corrupt=state();for(const read of reads){assert.throws(read,/Audit queue mismatch/);assert.equal(state(),corrupt);}
  db.prepare('UPDATE review_queue SET version=1 WHERE proposal_id=?').run(p.proposal_id);
  assert.deepEqual(reads.map(fn=>fn()),expected);assert.deepEqual(h.verifyBaseline(),before);
  assert.equal(a.listProposals({state:'draft'}).total,1);assert.equal(a.listRecords({field:'summary',proposalState:'draft'}).total,1);
 }finally{db?.close();h?.close();rmSync(dir,{recursive:true,force:true});}
});
