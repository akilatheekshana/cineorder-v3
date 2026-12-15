import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,rmSync,existsSync} from 'node:fs';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {privateTestRoot} from './helpers/private-test-root.js';
import {buildReviewSnapshot} from '../scripts/catalogue-export.js';
import {normalizeSnapshot} from '../scripts/catalogue-import.js';
import {createOfflineAdmin,restoreOfflineAdmin} from '../scripts/offline-admin.js';
import {workspaceDescriptor,writeWorkspaceBackup} from '../scripts/offline-workspace-files.js';
const report=JSON.parse(readFileSync(new URL('../docs/PHASE06-C1-ADMIN-R130.json',import.meta.url),'utf8'));
test('R332 backup seal is issued only for the exact verified snapshot and stale candidate anchors are rejected',()=>{
 const snapshot=buildReviewSnapshot(report.verifiedR129.sourceCommit),principals=[{id:'editor-a',role:'editor'},{id:'audit-a',role:'auditor'}],dir=privateTestRoot('cine-r332-'),path=join(dir,'workspace');let h,db,restored;
 try{
  h=createOfflineAdmin(snapshot,principals,{path,create:true});const e=h.actors['editor-a'],r=e.record('star-wars-1'),prior=h.verifyBaseline();
  const draft=e.create({baseRevision:r.baseRevision,entityId:r.entity.id,field:'summary',value:'Synthetic backup snapshot fixture',sourceIds:[r.references[0].source_id],reason:'Synthetic fixture only'});
  const anchor=h.verifyBaseline();assert.throws(()=>h.candidateInputs('audit-a',prior.audit),/External audit checkpoint mismatch/);
  assert.equal(h.candidateInputs('audit-a',anchor.audit).proposals[0].proposal_id,draft.proposal_id);
  db=new DatabaseSync(join(path,'catalogue.sqlite'));
  const descriptor=workspaceDescriptor(snapshot,principals),stale=normalizeSnapshot(snapshot),bad=join(dir,'stale-backup');
  // Copy a valid but newer database using the old, empty verified row inventory.
  assert.throws(()=>writeWorkspaceBackup(db,bad,descriptor,prior.audit,stale),/Parity discrepancy: review_queue|Parity discrepancy: audit_events/);
  assert.equal(existsSync(join(bad,'backup.json')),false);assert.equal(existsSync(join(bad,'workspace.json')),false);
  assert.throws(()=>writeWorkspaceBackup(db,join(dir,'unverified'),descriptor,anchor.audit),/Verified backup rows required/);
  assert.equal(existsSync(join(dir,'unverified')),false);db.close();db=null;
  const backup=join(dir,'verified-backup'),sealed=h.backup(backup);assert.deepEqual(sealed.manifest.audit,anchor.audit);assert.deepEqual(h.verifyBaseline(),anchor);
  restored=restoreOfflineAdmin(snapshot,principals,backup,join(dir,'restored'),sealed.seal);assert.deepEqual(restored.verifyBaseline(),anchor);
 }finally{restored?.close();db?.close();h?.close();rmSync(dir,{recursive:true,force:true});}
});
