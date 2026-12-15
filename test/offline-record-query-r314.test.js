import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildReviewSnapshot} from '../scripts/catalogue-export.js';
import {createOfflineAdmin} from '../scripts/offline-admin.js';
import worker from '../src/worker.js';
const report=JSON.parse(readFileSync(new URL('../docs/PHASE06-C1-ADMIN-R130.json',import.meta.url),'utf8'));
test('R314 private record discovery uses stable pagination, literal searches and baseline field presence',()=>{
 const snapshot=buildReviewSnapshot(report.verifiedR129.sourceCommit),h=createOfflineAdmin(snapshot,[{id:'editor-a',role:'editor'},{id:'audit-a',role:'auditor'}]);
 const e=h.actors['editor-a'],a=h.actors['audit-a'];
 try{
  const before=h.verifyBaseline(),first=a.listRecords({pageSize:50}),all=[...first.records];
  for(let page=2;page<=first.pages;page++)all.push(...a.listRecords({page,pageSize:50}).records);
  assert.equal(first.total,snapshot.sections.identities.filter(x=>['title','episode'].includes(x.kind)).length);
  assert.equal(all.length,first.total);assert.deepEqual(all.map(x=>x.id),[...new Set(all.map(x=>x.id))].sort());
  assert.equal(first.publicationAuthorized,false);assert.equal(first.authActivated,false);assert.ok(all.every(x=>typeof x.hasSources==='boolean'&&x.label&&x.guideName));
  const search=e.listRecords({query:'STAR-WARS-1',kind:'title',guideId:'star-wars'});assert.ok(search.records.some(x=>x.id==='star-wars-1'));
  assert.equal(a.listRecords({query:"%' OR 1=1 --"}).total,0);assert.equal(a.listRecords({query:'%'}).records.some(x=>!x.id.includes('%')&&!x.label.includes('%')&&!x.parentTitle?.includes('%')),false);
  const missing=a.listRecords({kind:'episode',guideId:'star-wars',field:'runtime',presence:'present',evidenceState:'record-reference-only',hasSources:true,pageSize:50});
  for(const row of missing.records){const r=a.record(row.id);assert.equal(row.guideId,'star-wars');assert.equal(row.kind,'episode');const f=r.fields.find(x=>x.field_key==='runtime');assert.equal(row.presence,f.presence);assert.equal(row.evidenceState,f.evidence_state);assert.equal(row.hasSources,r.references.length>0);assert.ok(row.hasSources);}
  assert.ok(missing.total>0);assert.equal(a.listRecords({kind:'episode',guideId:'star-wars',field:'runtime',presence:'absent'}).total,0);assert.equal(a.listRecords({kind:'episode',field:'language'}).total,0);
  const r=e.record('star-wars-1'),p=e.create({baseRevision:r.baseRevision,entityId:r.entity.id,field:'summary',value:'Synthetic proposed summary only.',sourceIds:[r.references[0].source_id],reason:'Offline query fixture'});
  assert.equal(p.state,'draft');assert.deepEqual(a.listRecords({query:'STAR-WARS-1',kind:'title',guideId:'star-wars'}),search);assert.equal(h.verifyBaseline().parity,before.parity);
  for(const options of [null,[],{kind:'guide'},{guideId:"x'"},{presence:'absent'},{evidenceState:'unreviewed'},{field:'summary',evidenceState:'approved'},{field:'id'},{field:'runtime',presence:'missing'},{query:'x\n'},{query:'x'.repeat(121)},{hasSources:1},{page:0},{pageSize:51},{extra:true},{[Symbol('x')]:1}])assert.throws(()=>a.listRecords(options),/Invalid record query/);
  assert.throws(()=>a.listRecords({query:'no-such-record-xyz',page:2}),/out of range/);assert.equal(a.listRecords({query:'no-such-record-xyz'}).pages,1);
 }finally{h.close();}
 assert.throws(()=>a.listRecords(),/closed/);
});
test('R314 private catalogue discovery is not accessible through Worker requests',async()=>{
 for(const path of ['/admin/records','/api/admin/records']){assert.equal((await worker.fetch(new Request('https://staging.invalid'+path))).status,404);assert.equal((await worker.fetch(new Request('https://staging.invalid'+path,{method:'POST',headers:{'X-Role':'editor'}}))).status,405);}
});
