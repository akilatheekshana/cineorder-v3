import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import source from '../src/progress-source.js';
import client from '../src/foundation-client.js';
const P=vm.runInNewContext(source);
const ambiguous='{"watched":["a"],"watched":[],"saved":[],"orders":{}}';
test('R337 ambiguous active storage cannot silently discard progress on an ordinary mutation',()=>{
 const valid={watched:['old'],saved:[],orders:{},extension:{x:{same:1},y:{same:2}}};
 for(const raw of [ambiguous,String.raw`{"watched":[],"saved":[],"orders":{"star-wars":"release","star-\u0077ars":"chronological"}}`,'{"watched":[],"saved":[],"extension":[{"k":1,"k":2}]}'])assert.throws(()=>P.decode(raw),/Duplicate backup object key/);
 const map=new Map([[P.key,ambiguous]]),writes=[],storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>{writes.push(k);map.set(k,v);},removeItem:k=>map.delete(k)};
 assert.throws(()=>P.commit(storage,ambiguous,P.mutate(P.decode(storage.getItem(P.key)),'watched','b',true)),/Duplicate backup object key/);assert.deepEqual(writes,[]);assert.equal(storage.getItem(P.key),ambiguous);
 // Only explicit replacement is allowed; the damaged bytes remain exportable, not silently normalized.
 P.commit(storage,ambiguous,valid,{bulk:true});assert.equal(P.readSnapshot(storage.getItem(P.recoveryKey)),ambiguous);assert.throws(()=>P.decode(P.readSnapshot(storage.getItem(P.recoveryKey))),/Duplicate backup object key/);assert.deepEqual(JSON.parse(JSON.stringify(P.decode(storage.getItem(P.key)))),valid);
 assert.deepEqual(JSON.parse(JSON.stringify(P.decode(JSON.stringify(valid)))),valid);assert.equal(P.decode(null).watched.length,0);
});
test('R337 ambiguous recovery envelopes cannot choose an arbitrary raw payload; valid damaged snapshots stay exact',()=>{
 for(const raw of ['{"version":1,"raw":null,"raw":"different"}',String.raw`{"version":1,"\u0072aw":"first","raw":"second"}`,'{"version":2,"version":1,"raw":null}'])assert.throws(()=>P.readSnapshot(raw),/Duplicate backup object key/);
 for(const raw of [null,ambiguous,'{broken','x'.repeat(P.max+1)])assert.equal(P.readSnapshot(JSON.stringify({version:1,raw})),raw);
 new vm.Script(client);
});
