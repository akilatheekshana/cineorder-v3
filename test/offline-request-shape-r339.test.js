import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildReviewSnapshot} from '../scripts/catalogue-export.js';
import {createOfflineAdmin} from '../scripts/offline-admin.js';
const report=JSON.parse(readFileSync(new URL('../docs/PHASE06-C1-ADMIN-R130.json',import.meta.url),'utf8'));
test('R339 malformed proposal values and evidence cannot poison the editorial audit history',()=>{
 const h=createOfflineAdmin(buildReviewSnapshot(report.verifiedR129.sourceCommit),[{id:'editor-a',role:'editor'},{id:'audit-a',role:'auditor'}]);const e=h.actors['editor-a'];
 try{
  const rec=e.record('star-wars-1'),sourceId=rec.references[0].source_id,input={baseRevision:rec.baseRevision,entityId:rec.entity.id,field:'genres',value:['Synthetic genre'],sourceIds:[sourceId],reason:'Synthetic fixture only'};
  const before=h.verifyBaseline(),malformed=[Array(1),Object.assign(Array(1),{extra:'Synthetic genre'}),Object.assign(['Synthetic genre'],{extra:true}),Object.assign(['Synthetic genre'],{[Symbol('extra')]:true})];
  let reads=0;const getter=Object.defineProperty([],0,{get(){reads++;return 'Synthetic genre';},enumerable:true});malformed.push(getter);
  for(const value of malformed)assert.throws(()=>e.create({...input,value}),/Invalid genres/);
  const evidenceGetter=Object.defineProperty([],0,{get(){reads++;return sourceId;},enumerable:true});
  for(const sourceIds of [Array(1),Object.assign([sourceId],{extra:true}),Object.assign(Array(1),{extra:sourceId}),evidenceGetter])assert.throws(()=>e.create({...input,sourceIds}),/Evidence references/);
  const hidden=Object.defineProperty({...input},'extra',{value:true});const reasonGetter=Object.defineProperty({...input},'reason',{get(){reads++;return input.reason;},enumerable:true});
  for(const value of [hidden,reasonGetter])assert.throws(()=>e.create(value),/Invalid request shape/);
  assert.throws(()=>e.createBatch([input,{...input,field:'summary',value:'Synthetic text',sourceIds:Array(1)}]),/Evidence references/);
  const batch=Object.defineProperty([],0,{get(){reads++;return input;},enumerable:true});assert.throws(()=>e.createBatch(batch),/Invalid proposal batch/);assert.equal(reads,0);
  assert.deepEqual(h.verifyBaseline(),before);
  const p=e.create(input),created=h.verifyBaseline();assert.equal(created.audit.events,1);
  assert.throws(()=>e.amend(p.proposal_id,1,{...input,value:Object.assign(Array(1),{extra:'Synthetic genre'})}),/Invalid genres/);
  assert.throws(()=>e.amendBatch([{id:p.proposal_id,version:1,input:{...input,sourceIds:Array(1)}}]),/Evidence references/);
  assert.deepEqual(h.verifyBaseline(),created);const amended=e.amend(p.proposal_id,1,{...input,value:['Another synthetic genre']});assert.equal(amended.version,2);assert.equal(h.verifyBaseline().audit.events,2);assert.equal(h.verifyBaseline().parity,before.parity);
 }finally{h.close();}
});
