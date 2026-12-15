import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildReviewSnapshot} from '../scripts/catalogue-export.js';
import {createOfflineAdmin} from '../scripts/offline-admin.js';
const report=JSON.parse(readFileSync(new URL('../docs/PHASE06-C1-ADMIN-R130.json',import.meta.url),'utf8'));
test('R353 private workload counts cover the entire filtered inventory independent of paging',()=>{
 const h=createOfflineAdmin(buildReviewSnapshot(report.verifiedR129.sourceCommit),[{id:'editor-a',role:'editor'},{id:'reviewer-a',role:'reviewer'},{id:'audit-a',role:'auditor'}]);const e=h.actors['editor-a'],r=h.actors['reviewer-a'],a=h.actors['audit-a'];
 try{
  const opts={guideId:'star-wars',kind:'title',field:'summary'},before=h.verifyBaseline(),first=a.evidenceReviewQueue({...opts,pageSize:2}),second=a.evidenceReviewQueue({...opts,pageSize:2,page:2});
  const s=first.summary;assert.deepEqual(second.summary,s);assert.equal(s.fields,first.total);assert.equal(s.none,first.total);assert.equal(s.active,0);assert.equal(s.terminalOnly,0);assert.equal(s.withoutSources,s.unassignedWithoutSources);
  const records=[];const wide=a.evidenceReviewQueue({...opts,pageSize:50});for(let i=1;i<=wide.pages;i++)records.push(...(i===1?wide:a.evidenceReviewQueue({...opts,pageSize:50,page:i})).records);assert.equal(s.withoutSources,records.filter(x=>x.sourceCount===0).length);assert.equal(s.notPresent,records.filter(x=>x.presence!=='present').length);
  const all=a.evidenceReviewQueue({kind:'title',pageSize:1});for(const key of ['byGuide','byField','byKind','byEvidenceState']){assert.equal(all.summary[key].reduce((n,x)=>n+x.fields,0),all.total);assert.equal(all.summary[key].reduce((n,x)=>n+x.withoutSources,0),all.summary.withoutSources);}assert.ok(all.summary.byGuide.length>1);assert.ok(all.summary.byField.length>1);
  const rec=e.record('star-wars-1'),p=e.create({baseRevision:rec.baseRevision,entityId:rec.entity.id,field:'summary',value:'Synthetic R353 fixture',sourceIds:[rec.references[0].source_id],reason:'Synthetic fixture only'});
  const active=a.evidenceReviewQueue(opts);assert.equal(active.summary.active,1);assert.equal(active.summary.none,first.total-1);assert.equal(a.evidenceReviewQueue({...opts,workload:'active'}).summary.fields,1);assert.notEqual(active.auditTip,before.audit.tip);
  r.reject(p.proposal_id,1,'Reject fixture');const terminal=a.evidenceReviewQueue(opts);assert.equal(terminal.summary.active,0);assert.equal(terminal.summary.terminalOnly,1);assert.equal(terminal.summary.none,first.total-1);
  const empty=a.evidenceReviewQueue({guideId:'missing-guide'}).summary;assert.equal(empty.fields,0);assert.deepEqual(empty.byGuide,[]);assert.equal(terminal.publicationAuthorized,false);assert.equal(terminal.rightsClearance,false);assert.equal(terminal.proposedValueVerified,false);assert.doesNotMatch(JSON.stringify(terminal.summary),/Synthetic/);assert.equal(h.verifyBaseline().parity,before.parity);
 }finally{h.close();}
});
