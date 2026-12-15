import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {privateTestRoot} from './helpers/private-test-root.js';
import {buildReviewSnapshot} from '../scripts/catalogue-export.js';
import {createOfflineAdmin} from '../scripts/offline-admin.js';
const report=JSON.parse(readFileSync(new URL('../docs/PHASE06-C1-ADMIN-R130.json',import.meta.url),'utf8'));
test('R335 independent verification checkpoints fail closed while a competing SQLite write transaction is active',()=>{
 const dir=privateTestRoot('cine-r335-'),path=join(dir,'workspace');let h,db;
 try{
  h=createOfflineAdmin(buildReviewSnapshot(report.verifiedR129.sourceCommit),[{id:'editor-a',role:'editor'},{id:'audit-a',role:'auditor'}],{path,create:true});
  const e=h.actors['editor-a'],a=h.actors['audit-a'],r=e.record('star-wars-1');
  const p=e.create({baseRevision:r.baseRevision,entityId:r.entity.id,field:'summary',value:'Synthetic checkpoint fixture',sourceIds:[r.references[0].source_id],reason:'Synthetic fixture only'});
  const baseline=h.verifyBaseline(),history=h.verifyHistory();assert.deepEqual(history,baseline.audit);
  db=new DatabaseSync(join(path,'catalogue.sqlite'));db.exec('BEGIN IMMEDIATE');
  try{
   db.prepare('UPDATE review_queue SET version=99 WHERE proposal_id=?').run(p.proposal_id);
   for(const read of [()=>h.verifyBaseline(),()=>h.verifyHistory(),()=>h.candidateInputs('audit-a',history),()=>a.candidateReadiness()])assert.throws(read,/database is locked/i);
  }finally{db.exec('ROLLBACK');}
  assert.deepEqual(h.verifyBaseline(),baseline);assert.deepEqual(h.verifyHistory(),history);assert.equal(h.candidateInputs('audit-a',history).proposals[0].version,1);assert.equal(a.candidateReadiness().total,0);
  db.close();db=null;h.close();assert.throws(()=>h.verifyBaseline(),/closed/);assert.throws(()=>h.verifyHistory(),/closed/);
 }finally{db?.close();h?.close();rmSync(dir,{recursive:true,force:true});}
});
