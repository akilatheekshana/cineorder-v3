import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {runOfflineAuditBundle,verifyOfflineAuditBundle,offlineAuditNames,auditReportPassed} from '../scripts/offline-audit-bundle.js';
import {fixture,gates,meta} from './helpers/offline-audit-fixture.js';
test('R349 report gate rejects failed, incomplete and unauthorized audit results',()=>{
 for(const name of offlineAuditNames)assert.equal(auditReportPassed(name,fixture[name]),true,name);
 assert.equal(auditReportPassed('preview-current-audit',{...fixture['preview-current-audit'],metadata:{...meta,duplicateTitles:[{}]}}),false);assert.equal(auditReportPassed('seo-release-review',{...fixture['seo-release-review'],indexingAuthorized:true}),false);assert.equal(auditReportPassed('seo-query-review',{...fixture['seo-query-review'],rows:[]}),false);assert.equal(auditReportPassed('preview-security-audit',{...fixture['preview-security-audit'],requests:6}),false);assert.equal(auditReportPassed('unknown',{failures:[]}),false);
});
test('R349 runner and verifier bind all nine offline report bytes to exact source and reject tampering',()=>{
 const dir=mkdtempSync(join(tmpdir(),'cine-r349-')),root=join(dir,'source'),out=join(dir,'audits');mkdirSync(root);mkdirSync(join(root,'scripts'));
 try{
  for(const name of offlineAuditNames)writeFileSync(join(root,'scripts',name+'.js'),'console.log('+JSON.stringify(JSON.stringify(fixture[name]))+');\n');
  const result=runOfflineAuditBundle(out,root),verified=verifyOfflineAuditBundle(out,result.manifestSha256,root);assert.equal(verified.reports,9);assert.equal(verified.status,'offline-audit-bytes-matched');for(const key of Object.keys(gates))assert.equal(verified[key],false);
  assert.throws(()=>runOfflineAuditBundle(out,root),/EEXIST/);assert.throws(()=>runOfflineAuditBundle(join(root,'inside'),root),/outside checkout/);assert.throws(()=>verifyOfflineAuditBundle(out,'0'.repeat(64),root),/mismatch/);
  const file=join(out,'preview-security-audit.json'),old=readFileSync(file);writeFileSync(file,old.toString()+'\n');assert.throws(()=>verifyOfflineAuditBundle(out,result.manifestSha256,root),/evidence differs/);writeFileSync(file,old);
  writeFileSync(join(out,'unexpected.json'),'{}');assert.throws(()=>verifyOfflineAuditBundle(out,result.manifestSha256,root),/inventory differs/);rmSync(join(out,'unexpected.json'));
  writeFileSync(join(root,'changed.js'),'// different source');assert.throws(()=>verifyOfflineAuditBundle(out,result.manifestSha256,root),/source mismatch/);
 }finally{rmSync(dir,{recursive:true,force:true});}
});
