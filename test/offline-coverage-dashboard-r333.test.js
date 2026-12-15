import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,rmSync,statSync,existsSync} from 'node:fs';
import {join} from 'node:path';
import {privateTestRoot} from './helpers/private-test-root.js';
import {buildReviewSnapshot} from '../scripts/catalogue-export.js';
import {createOfflineAdmin} from '../scripts/offline-admin.js';
import {renderPrivateCoverage} from '../scripts/offline-coverage-dashboard.js';
import worker from '../src/worker.js';
const report=JSON.parse(readFileSync(new URL('../docs/PHASE06-C1-ADMIN-R130.json',import.meta.url),'utf8'));
const inert=html=>assert.doesNotMatch(html,/<(?:script|iframe|form|img|a|link|object|embed|video|audio)\b|\b(?:href|src|action|onload)\s*=/i);
test('R333 private coverage report matches verified model, supports safe exclusive export and remains read-only',()=>{
 const dir=privateTestRoot('cine-r333-'),h=createOfflineAdmin(buildReviewSnapshot(report.verifiedR129.sourceCommit),[{id:'editor-a',role:'editor'},{id:'audit-a',role:'auditor'}]);const a=h.actors['audit-a'];
 try{
  const before=h.verifyBaseline(),opts={guideId:'star-wars',kind:'episode'},model=a.coverage(opts),html=a.coverageHTML(opts),path=join(dir,'coverage.html');
  assert.ok(model.totalFields>0);assert.equal(html,renderPrivateCoverage(model));assert.equal((html.match(/<tr>/g)||[]).length,model.coverage.length+1);assert.match(html,/No rights clearance/);assert.match(html,/noindex,nofollow/);assert.match(html,/separate partitions/);inert(html);
  const saved=a.saveCoverageReport(path,opts);assert.equal(readFileSync(path,'utf8'),html);assert.equal(statSync(path).mode&0o777,0o600);assert.equal(saved.bytes,Buffer.byteLength(html));assert.equal(saved.publicationAuthorized,false);
  assert.throws(()=>a.saveCoverageReport(path,opts),/EEXIST/);assert.equal(readFileSync(path,'utf8'),html);assert.throws(()=>a.saveCoverageReport('relative.html',opts),/Absolute normalized/);assert.throws(()=>a.saveCoverageReport(join(dir,'bad.html'),{field:'invalid'}),/Invalid coverage query/);assert.equal(existsSync(join(dir,'bad.html')),false);
  assert.match(a.coverageHTML({guideId:'missing-guide'}),/No matching editorial fields/);assert.deepEqual(h.verifyBaseline(),before);
 }finally{h.close();rmSync(dir,{recursive:true,force:true});}assert.throws(()=>a.coverageHTML(),/closed/);
});
test('R333 report sorts by nonpresent count, escapes recorded text and refuses inconsistent partitions',()=>{
 const row=(guideId,guideName,total,present)=>({guideId,guideName,kind:'title',field:'runtime',total,presence:{present,'explicit-null':0,unknown:0,conflicting:0,absent:total-present},evidence:{unreviewed:total,'record-reference-only':0,'explicit-evidence-review-required':0},workload:{none:total,active:0,terminalOnly:0}});
 const model={baseRevision:'revision:<script>',scope:'recorded editorial title and episode fields',totalFields:5,publicationAuthorized:false,authActivated:false,rightsClearance:false,coverage:[row('a','<img>',2,2),row('b','<script>',3,0)]},before=JSON.stringify(model),html=renderPrivateCoverage(model);inert(html);assert.ok(html.indexOf('&lt;script&gt; <small>b')<html.indexOf('&lt;img&gt; <small>a'));assert.equal(JSON.stringify(model),before);
 for(const bad of [{publicationAuthorized:true},{rightsClearance:true},{totalFields:4},{coverage:[model.coverage[0],model.coverage[0]]},{coverage:[{...model.coverage[0],presence:{...model.coverage[0].presence,present:1}},model.coverage[1]]}])assert.throws(()=>renderPrivateCoverage({...model,...bad}),/Invalid private coverage/);
});
test('R333 private coverage report remains unavailable over HTTP',async()=>{
 for(const path of ['/admin/coverage/report','/api/admin/coverage/report']){assert.equal((await worker.fetch(new Request('https://staging.invalid'+path))).status,404);assert.equal((await worker.fetch(new Request('https://staging.invalid'+path,{method:'POST',headers:{'X-Role':'auditor'}}))).status,405);}
});
