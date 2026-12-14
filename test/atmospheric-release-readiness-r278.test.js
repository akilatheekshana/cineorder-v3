import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {releaseReadiness} from '../scripts/release-readiness-review.js';
function withEmptyEvidence(fn){const dir=mkdtempSync(join(tmpdir(),'cineorder-readiness-'));try{return fn(dir);}finally{rmSync(dir,{recursive:true,force:true});}}
test('R278 missing public evidence is explicitly incomplete and all release and revenue gates remain held',()=>withEmptyEvidence(dir=>{const r=releaseReadiness(dir);assert.equal(r.status,'public-evidence-incomplete-release-held');assert.equal(r.regression.status,'incomplete');for(const k of ['productionAuthorized','monetizationAuthorized','independentApproval','accountActivationAuthorized'])assert.equal(r[k],false);assert.equal(r.phase04.complete,false);assert.equal(r.phase05.complete,false);assert.equal(r.phase04.blocking.length,5);assert.equal(r.phase05.blocking.length,6);}));
test('R278 owner handoff identifies distinct pending tasks and hashes actual gate source documents',()=>withEmptyEvidence(dir=>{const r=releaseReadiness(dir);assert.equal(r.checks.length,14);assert.equal(new Set(r.checks.map(x=>x.id)).size,14);assert.ok(r.checks.every(x=>x.status==='pending-acceptance'&&x.requirementIds.length&&x.action&&x.evidence.every(e=>/^[a-f0-9]{64}$/.test(e.sha256))));for(const id of ['commercial','runtime','private-admin','accounts','browser','staging','monetization'])assert.ok(r.checks.some(x=>x.id===id));assert.equal(r.counts.pendingAcceptance,14);assert.deepEqual(r.checks,releaseReadiness(dir).checks);}));
