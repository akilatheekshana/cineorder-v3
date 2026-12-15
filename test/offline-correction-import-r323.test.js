import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildReviewSnapshot} from '../scripts/catalogue-export.js';
import {createOfflineAdmin} from '../scripts/offline-admin.js';
import {parseCorrectionDraft} from '../scripts/offline-correction-import.js';
import {buildFeedbackDraft} from '../src/feedback-draft.js';
import worker from '../src/worker.js';
const report=JSON.parse(readFileSync(new URL('../docs/PHASE06-C1-ADMIN-R130.json',import.meta.url),'utf8'));
const input={category:'catalogue',page:'/title/star-wars-1',issue:'Synthetic untrusted report',expected:'Unverified suggestion',evidence:'https://example.invalid/evidence'};
const raw=buildFeedbackDraft(input,'json');
test('R323 exact local report exports resolve record identity and reject ambiguous or altered structures',()=>{
 const p=parseCorrectionDraft(raw);assert.equal(p.kind,'title');assert.equal(p.entityId,'star-wars-1');assert.equal(p.report.issue,input.issue);
 const duplicate=raw.replace('"schema": 1','"schema": 2, "schema": 1'),escaped=raw.replace('"schema": 1','"schema": 2, "\\u0073chema": 1');
 for(const value of [duplicate,escaped])assert.throws(()=>parseCorrectionDraft(value),/Ambiguous correction report keys/);
 for(const value of [null,'','x'.repeat(20001),'[]','{}',raw.replace('"schema": 1','"schema": 2'),raw.replace('local-draft-not-submitted','submitted'),raw.replace('"category": "catalogue"','"category": "rights"'),raw.replace('"schema": 1','"schema": 1, "extra": 1')])assert.throws(()=>parseCorrectionDraft(value),/Invalid/);
 assert.throws(()=>parseCorrectionDraft(buildFeedbackDraft({...input,page:'/search'},'json')),/preferred record path/);
 assert.throws(()=>parseCorrectionDraft(raw.replace('Synthetic untrusted report','  Synthetic untrusted report  ')),/local export format/);
});
test('R323 editor explicitly adopts a correction into existing proposal workflow without trusting report evidence',()=>{
 const h=createOfflineAdmin(buildReviewSnapshot(report.verifiedR129.sourceCommit),[{id:'editor-a',role:'editor'},{id:'audit-a',role:'auditor'}]);const e=h.actors['editor-a'],a=h.actors['audit-a'];
 try{
  const before=h.verifyBaseline(),preview=a.reviewCorrection(raw),r=e.record('star-wars-1');assert.deepEqual(preview.record,r);assert.equal(preview.reportTrusted,false);assert.equal(preview.rightsClearance,false);assert.deepEqual(h.verifyBaseline(),before);
  const proposed={baseRevision:r.baseRevision,field:'summary',value:'Editor-authored synthetic correction',sourceIds:[r.references[0].source_id],reason:'Independent editor review'};
  assert.throws(()=>a.createCorrectionProposal(raw,proposed),/Permission denied/);
  assert.throws(()=>e.createCorrectionProposal(raw,{...proposed,sourceIds:['https://example.invalid/evidence']}),/Evidence references/);
  assert.throws(()=>e.createCorrectionProposal(raw,{...proposed,baseRevision:'stale'}),/Stale base/);
  assert.throws(()=>e.createCorrectionProposal(raw,{...proposed,entityId:'star-wars-2'}),/Invalid request shape/);
  assert.throws(()=>e.reviewCorrection(buildFeedbackDraft({...input,page:'/episode/star-wars-1'},'json')),/kind mismatch/);
  assert.throws(()=>e.reviewCorrection(buildFeedbackDraft({...input,page:'/title/missing-title'},'json')),/Unsupported entity/);
  assert.deepEqual(h.verifyBaseline(),before);const p=e.createCorrectionProposal(raw,proposed);assert.equal(p.state,'draft');assert.equal(p.change.entityId,'star-wars-1');assert.equal(p.change.proposed,proposed.value);assert.equal(p.evidence.rightsClearance,false);assert.doesNotMatch(JSON.stringify(p),/Unverified suggestion|Synthetic untrusted report|example\.invalid/);
  assert.equal(h.verifyBaseline().audit.events,1);assert.equal(h.verifyBaseline().parity,before.parity);
 }finally{h.close();}assert.throws(()=>a.reviewCorrection(raw),/closed/);
});
test('R323 correction review and adoption remain offline-only',async()=>{
 for(const path of ['/admin/corrections','/api/admin/corrections']){assert.equal((await worker.fetch(new Request('https://staging.invalid'+path))).status,404);assert.equal((await worker.fetch(new Request('https://staging.invalid'+path,{method:'POST',body:raw,headers:{'X-Role':'editor'}}))).status,405);}
});
