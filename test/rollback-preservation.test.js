import test from 'node:test';
import assert from 'node:assert/strict';
import {rollbackStore,patchV2} from '../scripts/v2-rollback.js';
import {createProgress} from '../src/progress-source.js';
const P=createProgress();
function fixture(raw=null,locks={request:async(k,fn)=>fn()}){
 let failed=0,writes=0;
 const storage={getItem:()=>raw,setItem(k,v){assert.equal(k,P.key);writes++;raw=v;}};
 const vault=rollbackStore(P,storage,locks,()=>failed++);
 return {vault,storage,failed:()=>failed,writes:()=>writes,raw:()=>raw,remote:v=>raw=v};
}
test('rollback source is pinned and malformed storage is never reset',async()=>{
 assert.throws(()=>patchV2('unknown'));
 for(const raw of ['{','{"watched":[],"saved":[],"saved":[]}','{"watched":[],"saved":[],"cineorderV3":{}}']){
  const f=fixture(raw);assert.equal(await f.vault.save(f.vault.load()),false);
  assert.equal(f.raw(),raw);assert.equal(f.failed(),1);assert.equal(f.writes(),0);
  assert.throws(()=>f.vault.backup());
 }
});
test('stale tab and quota failures block subsequent writes and misleading exports',async()=>{
 for(const type of ['stale','quota','no-lock']){
  const f=fixture(null,type==='no-lock'?null:undefined),v=f.vault.load();
  v.watched.push('local');
  if(type==='quota')f.storage.setItem=()=>{throw Error('quota');};
  if(type==='stale')f.remote(JSON.stringify({...P.empty(),watched:['remote']}));
  const prior=f.raw();
  assert.equal(await f.vault.save(v),false);assert.equal(await f.vault.save(v),false);
  assert.throws(()=>f.vault.backup());assert.equal(f.raw(),prior);assert.equal(f.failed(),1);
 }
});
test('queued edits retain independent snapshots and export all V3 fields after completion',async()=>{
 const queue=[],f=fixture(null,{request:(k,fn)=>new Promise(resolve=>queue.push(()=>resolve(fn())))});
 const v=P.track(f.vault.load(),'episode','episode-1',true);
 const a=f.vault.save(v);v.saved.push('guide');const b=f.vault.save(v);
 assert.equal(f.vault.busy(),true);assert.throws(()=>f.vault.backup());
 queue.shift()();assert.equal(await a,true);assert.deepEqual(P.decode(f.raw()).saved,[]);
 queue.shift()();assert.equal(await b,true);assert.deepEqual(P.parseBackup(f.vault.backup()),v);
 assert.equal(f.vault.busy(),false);
});
