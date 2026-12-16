import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {verifyRelease} from '../scripts/verify-live-release.js';
import {createHash} from 'node:crypto';
const sample=JSON.parse(readFileSync(new URL('../docs/PUBLIC-WORKER-98c023e.json',import.meta.url)));
test('recorded deployment matches all pinned public sources',()=>{
 const run=spawnSync(process.execPath,['--experimental-vm-modules','scripts/verify-live-release.js'],{encoding:'utf8'});
 assert.equal(run.status,0,run.stderr);
 assert.equal(JSON.parse(run.stdout).modules,169);
});
test('deployment comparisons reject incomplete inventories, traffic changes and binding drift',()=>{
 const archive={version:sample.active[0].version_id,files:Object.fromEntries(sample.rows.map(([name])=>[name,'é']))};
 const fixture={...sample,rows:sample.rows.map(([name])=>[name,2,createHash('sha256').update('é').digest('hex')]).reverse()};
 assert.ok(verifyRelease(fixture,archive).recordedSnapshotMatches);
 for(const change of [
  s=>s.rows.pop(),s=>s.rows.push(s.rows[0]),s=>s.rows[0]=s.rows[1],s=>s.rows[0][2]='changed',
  s=>s.rows[0][1]--,s=>s.rows[0][0]='../file',s=>s.active[0].percentage--,
  s=>s.after[0].version_id='changed',s=>s.rollback=[],s=>s.routes[0][1]='other',
  s=>s.domains[0][2]=false,s=>s.bindings.push('DB')
 ]){
  const copy=structuredClone(fixture);
  change(copy);
  assert.throws(()=>verifyRelease(copy,archive),assert.AssertionError);
 }
});
