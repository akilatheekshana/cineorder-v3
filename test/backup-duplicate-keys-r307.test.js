import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import source from '../src/progress-source.js';
import client from '../src/foundation-client.js';
import {reconcileProgressModel} from '../src/progress-reconciliation.js';
const P=vm.runInNewContext(source);
const base='{"version":1,"watched":[],"saved":[],"orders":{}}';
const withExtension=extra=>base.slice(0,-1)+',"extension":'+extra+'}';
test('R307 rejects duplicate object keys before last-wins interpretation, including escaped equivalents',()=>{
 for(const value of ['{"version":2,"version":1,"watched":[],"saved":[]}', '{"version":1,"watched":["star-wars-1"],"watched":[],"saved":[]}', String.raw`{"version":1,"watched":[],"saved":[],"orders":{"star-wars":"release","star-\u0077ars":"chronological"}}`,withExtension('{"x":{"k":1,"k":2}}'),withExtension('[{"x":1,"x":2}]'),withExtension(String.raw`{"😀":1,"\ud83d\ude00":2}`),withExtension('{"a":null,"a":null}')])assert.throws(()=>P.parseBackup(value),/Duplicate backup object key/);
});
test('R307 distinct object scopes and literal string contents are accepted, legacy round trips preserved',()=>{
 const fixture={version:1,watched:['a','a','unavailable'],saved:['g'],orders:{g:'release'},extension:{x:{same:1},y:{same:2},array:[{same:3},{same:4}],text:'"x":1, "x":2, {[]}, \\ "😀"'}};
 const out=P.parseBackup(JSON.stringify(fixture));assert.deepEqual(JSON.parse(JSON.stringify(out.extension)),fixture.extension);assert.equal(JSON.stringify(out.watched),'["a","unavailable"]');assert.equal(JSON.stringify(P.parseBackup(P.encodeBackup(out))),JSON.stringify(out));
 assert.throws(()=>P.parseBackup(withExtension('['.repeat(26)+'0'+']'.repeat(26))),/too deeply nested/);assert.throws(()=>P.parseBackup(' '.repeat(P.max+1)),/1 MB/);new vm.Script(client);
});
test('R307 reconciliation refuses ambiguous input; R337 also rejects ambiguous active storage but preserves exact recovery',()=>{
 const bad='{"version":1,"watched":["a"],"watched":[],"saved":[]}';
 for(const inputs of [[bad,base,base],[base,bad,base],[base,base,bad]])assert.throws(()=>reconcileProgressModel(P,...inputs),/Duplicate backup object key/);
 assert.equal(reconcileProgressModel(P,base,base,base).status,'draft-ready');
 const legacy='{"watched":["a"],"watched":[],"saved":[]}';assert.throws(()=>P.decode(legacy),/Duplicate backup object key/);
 assert.equal(P.readSnapshot(JSON.stringify({version:1,raw:legacy})),legacy);
});
