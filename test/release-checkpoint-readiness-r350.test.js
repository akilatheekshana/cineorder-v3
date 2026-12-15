import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,dirname} from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {releaseCheckpointReadiness} from '../scripts/release-checkpoint-readiness.js';
import {releaseReadiness} from '../scripts/release-readiness-review.js';
import {initialize,runGroup,finalize} from '../scripts/resumable-public-regression.js';
import {runOfflineAuditBundle,offlineAuditNames} from '../scripts/offline-audit-bundle.js';
import {fixture} from './helpers/offline-audit-fixture.js';
const actual=fileURLToPath(new URL('..',import.meta.url)),hash=b=>createHash('sha256').update(b).digest('hex');
test('R350 exact local regression and audit pins produce only a held release handoff',()=>{
 const dir=mkdtempSync(join(tmpdir(),'cine-r350-')),root=join(dir,'source'),reg=join(dir,'regression'),audits=join(dir,'audits'),empty=join(dir,'empty');mkdirSync(root);mkdirSync(empty);mkdirSync(join(root,'scripts'));mkdirSync(join(root,'test'));
 try{
  const historical=releaseReadiness(empty,actual);for(const {path} of historical.checks.flatMap(c=>c.evidence)){const to=join(root,path);mkdirSync(dirname(to),{recursive:true});writeFileSync(to,readFileSync(join(actual,path)));}
  for(const name of offlineAuditNames)writeFileSync(join(root,'scripts',name+'.js'),'console.log('+JSON.stringify(JSON.stringify(fixture[name]))+');\n');
  writeFileSync(join(root,'test','phase04-publication-r107.test.js'),"const test=require('node:test');test('synthetic media fixture',()=>{});\n");writeFileSync(join(root,'test','other.test.js'),"const test=require('node:test');test('synthetic ordinary fixture',()=>{});\n");
  const state=join(dir,'state');for(const group of initialize(root,state))runGroup(root,state,group);assert.equal(finalize(root,state,reg).status,'byte-integrity-matched');const rp=hash(readFileSync(join(reg,'report.json'))),ap=runOfflineAuditBundle(audits,root).manifestSha256,r=releaseCheckpointReadiness(reg,audits,rp,ap,root);
  assert.equal(r.status,'checkpoint-evidence-matched-release-held');assert.deepEqual(r.failures,[]);assert.equal(r.regression.totals.pass,2);assert.equal(r.audits.reports,9);assert.equal(r.regression.sourceDigest,r.audits.sourceDigest);assert.equal(r.counts.pendingAcceptance,14);assert.ok(r.checks.every(c=>c.status==='pending-acceptance'));for(const gate of ['productionAuthorized','indexingAuthorized','monetizationAuthorized','accountActivationAuthorized','independentApproval','browserPerformanceVerified'])assert.equal(r[gate],false);
  const wrong=releaseCheckpointReadiness(reg,audits,'0'.repeat(64),ap,root);assert.equal(wrong.status,'checkpoint-evidence-incomplete-release-held');assert.equal(wrong.failures[0].stage,'regression');assert.equal(wrong.productionAuthorized,false);
  const missing=releaseCheckpointReadiness(reg,empty,rp,ap,root);assert.equal(missing.status,'checkpoint-evidence-incomplete-release-held');assert.equal(missing.failures[0].stage,'audits');
  writeFileSync(join(root,'changed.js'),'// changed source');const stale=releaseCheckpointReadiness(reg,audits,rp,ap,root);assert.equal(stale.failures.length,2);assert.equal(stale.productionAuthorized,false);
 }finally{rmSync(dir,{recursive:true,force:true});}
});
test('R350 invalid pins cannot be substituted by a claimed approval',()=>assert.throws(()=>releaseCheckpointReadiness('missing','missing',true,'0'.repeat(64)),/manifest SHA-256 pins/));
