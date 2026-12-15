import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildReviewSnapshot} from '../scripts/catalogue-export.js';
import {createOfflineAdmin} from '../scripts/offline-admin.js';
import {renderPrivateSourceInventory} from '../scripts/offline-source-dashboard.js';
import worker from '../src/worker.js';
const report=JSON.parse(readFileSync(new URL('../docs/PHASE06-C1-ADMIN-R130.json',import.meta.url),'utf8'));
const inert=html=>assert.doesNotMatch(html,/<(?:script|iframe|form|img|a|link|object|embed|video|audio)\b|\b(?:href|src|action|onload)\s*=/i);
test('R322 private role-gated source inventory renders only the requested page',()=>{
 const h=createOfflineAdmin(buildReviewSnapshot(report.verifiedR129.sourceCommit),[{id:'editor-a',role:'editor'},{id:'audit-a',role:'auditor'}]);
 const a=h.actors['audit-a'],e=h.actors['editor-a'];
 try{
  const before=h.verifyBaseline(),opts={kind:'episode',guideId:'star-wars',field:'runtime',sort:'impact',pageSize:1},model=a.listSources(opts),html=a.sourceInventoryHTML(opts);
  assert.ok(model.total>1);assert.equal(html,e.sourceInventoryHTML(opts));assert.match(html,/Cineorder.Top/);assert.match(html,/Page 1 of /);assert.match(html,/No rights clearance/);assert.match(html,/noindex,nofollow/);assert.match(html,/default-src 'none'/);assert.ok(html.includes(model.sources[0].source_id));inert(html);
  const other=a.listSources({...opts,page:2}),next=a.sourceInventoryHTML({...opts,page:2});assert.match(next,/Page 2 of /);assert.ok(next.includes(other.sources[0].source_id));assert.ok(!next.includes(model.sources[0].source_id));
  assert.match(a.sourceInventoryHTML({query:'no-such-source-987654321'}),/No matching sources/);assert.throws(()=>a.sourceInventoryHTML({pageSize:51}),/Invalid source query/);assert.deepEqual(h.verifyBaseline(),before);
 }finally{h.close();}assert.throws(()=>a.sourceInventoryHTML(),/closed/);
});
test('R322 static report escapes untrusted values and rejects unsafe state',()=>{
 const model={baseRevision:'review:<script>',page:1,pageSize:25,pages:1,total:1,scope:'editorial title and episode field links',publicationAuthorized:false,authActivated:false,rightsClearance:false,sources:[{source_id:'source:x',original_url:'https://example.invalid/?x=<img>&y="',publisher:'<script>alert(1)</script>',retrieval_state:'not reviewed',checked_on:null,rights_state:'unknown',records:2,fieldLinks:3}]};
 const before=JSON.stringify(model),html=renderPrivateSourceInventory(model);inert(html);assert.match(html,/&lt;script&gt;alert\(1\)&lt;\/script&gt;/);assert.match(html,/&lt;img&gt;&amp;y=&quot;/);assert.match(html,/Not recorded/);assert.match(html,/Affected records/);assert.equal(JSON.stringify(model),before);
 for(const bad of [{publicationAuthorized:true},{authActivated:true},{rightsClearance:true},{scope:'all'},{page:2},{total:2},{sources:[]},{pageSize:51},{sources:[{...model.sources[0],records:4}]}])assert.throws(()=>renderPrivateSourceInventory({...model,...bad}),/Invalid/);
});
test('R322 private source report remains absent from the public Worker',async()=>{
 for(const path of ['/admin/sources/report','/api/admin/sources/report']){assert.equal((await worker.fetch(new Request('https://staging.invalid'+path))).status,404);assert.equal((await worker.fetch(new Request('https://staging.invalid'+path,{method:'POST',headers:{'X-Role':'editor'}}))).status,405);}
});
