import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,rmSync,statSync,existsSync} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {privateTestRoot} from './helpers/private-test-root.js';
import {buildReviewSnapshot} from '../scripts/catalogue-export.js';
import {createOfflineAdmin} from '../scripts/offline-admin.js';
import {projectCandidate,candidateDigest} from '../scripts/catalogue-candidate-core.js';
import {offlineCandidateReviewHTML,saveOfflineCandidateReview} from '../scripts/offline-catalogue-candidate.js';
import {renderPrivateCandidateReview} from '../scripts/offline-candidate-review.js';
import worker from '../src/worker.js';
const report=JSON.parse(readFileSync(new URL('../docs/PHASE06-C1-ADMIN-R130.json',import.meta.url),'utf8'));
const principals=[{id:'editor-a',role:'editor'},{id:'reviewer-a',role:'reviewer'},{id:'owner-a',role:'owner'},{id:'audit-a',role:'auditor'}];
test('R338 sealed private report replays the selected candidate and exports exact escaped review content',()=>{
 const snapshot=buildReviewSnapshot(report.verifiedR129.sourceCommit),dir=privateTestRoot('cine-r338-'),path=join(dir,'workspace'),out=join(dir,'review.html');let h;
 try{
  h=createOfflineAdmin(snapshot,principals,{path,create:true});const e=h.actors['editor-a'],a=h.actors['audit-a'],rec=e.record('star-wars-1'),ref=e.fieldReferences(rec.entity.id,'summary').references[0];
  const p=e.create({baseRevision:rec.baseRevision,entityId:rec.entity.id,field:'summary',value:'Synthetic report value & "quoted"',sourceIds:[ref.source_id],reason:'Synthetic review fixture'});h.actors['reviewer-a'].review(p.proposal_id,1,'Synthetic review');h.actors['owner-a'].approve(p.proposal_id,2,'Offline approval');
  const before=h.verifyBaseline(),plan=a.prepareCandidateSelection({auditTip:before.audit.tip,selection:[{proposalId:p.proposal_id,version:3}]}),c=projectCandidate({...h.candidateInputs('audit-a',plan.checkpoint.audit),selection:plan.selection}),html=renderPrivateCandidateReview(c,c.seal);
  assert.match(html,/Synthetic report value &amp; /);assert.match(html,/Proposed values unverified/);assert.match(html,/Previous recorded value/);assert.match(html,/not verified evidence for the proposed value/);assert.match(html,/noindex,nofollow/);assert.ok(html.includes(c.seal));assert.ok(html.includes(p.proposal_id));assert.doesNotMatch(html,/<(?:script|iframe|form|img|a|link|object|embed|video|audio)\b|\b(?:href|src|action|onload)\s*=/i);
  const altered=structuredClone(c);altered.diffs[0].after[5]='"tampered"';assert.throws(()=>renderPrivateCandidateReview(altered,c.seal),/Invalid blocked candidate/);
  const untrusted=structuredClone(c);untrusted.diffs[0].proposedValueVerified=true;untrusted.manifest.diffSha256=candidateDigest(untrusted.diffs);untrusted.seal=candidateDigest(untrusted.manifest);assert.throws(()=>renderPrivateCandidateReview(untrusted,untrusted.seal),/Invalid blocked review scope/);
  h.close();h=null;const bytes=readFileSync(join(path,'catalogue.sqlite'));
  assert.equal(offlineCandidateReviewHTML(snapshot,principals,path,plan.checkpoint,plan.selection,c.seal),html);
  const saved=saveOfflineCandidateReview(snapshot,principals,path,plan.checkpoint,plan.selection,out,c.seal);assert.equal(readFileSync(out,'utf8'),html);assert.equal(statSync(out).mode&0o777,0o600);assert.equal(saved.sha256,createHash('sha256').update(html).digest('hex'));assert.equal(saved.publicationAuthorized,false);assert.equal(saved.bytes,Buffer.byteLength(html));
  assert.throws(()=>saveOfflineCandidateReview(snapshot,principals,path,plan.checkpoint,plan.selection,join(dir,'bad.html'),'0'.repeat(64)),/Invalid blocked candidate/);assert.equal(existsSync(join(dir,'bad.html')),false);
  assert.throws(()=>saveOfflineCandidateReview(snapshot,principals,path,plan.checkpoint,plan.selection,out,c.seal),/EEXIST/);assert.equal(readFileSync(out,'utf8'),html);assert.deepEqual(readFileSync(join(path,'catalogue.sqlite')),bytes);
 }finally{h?.close();rmSync(dir,{recursive:true,force:true});}
});
test('R338 private candidate review has no public HTTP route',async()=>{
 for(const path of ['/admin/candidates/review','/api/admin/candidates/review']){assert.equal((await worker.fetch(new Request('https://staging.invalid'+path))).status,404);assert.equal((await worker.fetch(new Request('https://staging.invalid'+path,{method:'POST',headers:{'X-Role':'auditor'}}))).status,405);}
});
