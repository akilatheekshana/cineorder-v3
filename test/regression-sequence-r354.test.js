import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,readFileSync,existsSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {initialize,runGroup,finalize} from '../scripts/resumable-public-regression.js';
const media='phase04-publication-r107.test.js';
function fixture(fn){const dir=mkdtempSync(join(tmpdir(),'cine-r354-')),root=join(dir,'src'),state=join(dir,'state'),out=join(dir,'out');mkdirSync(root);mkdirSync(join(root,'test'));for(const n of ['a.test.js',media])writeFileSync(join(root,'test',n),"require('node:test')('fixture',()=>{});\n");try{return fn({root,state,out});}finally{rmSync(dir,{recursive:true,force:true});}}
test('R354 later groups require all earlier validated receipts before creating attempt logs',()=>fixture(({root,state,out})=>{
 assert.deepEqual(initialize(root,state),['group-1','media']);
 assert.throws(()=>runGroup(root,state,'media'),/Earlier regression group incomplete: group-1/);
 assert.equal(existsSync(join(state,'media-1.log')),false);
 writeFileSync(join(state,'group-1-1.log'),'interrupted');
 assert.throws(()=>runGroup(root,state,'media'),/Earlier regression group incomplete/);
 const first=runGroup(root,state,'group-1');assert.equal(first.summary.pass,1);assert.equal(readFileSync(join(state,'group-1-1.log'),'utf8'),'interrupted');
 const later=runGroup(root,state,'media');assert.equal(later.summary.pass,1);assert.deepEqual(runGroup(root,state,'media'),later);
 assert.equal(finalize(root,state,out).totals.pass,2);
}));
test('R354 earlier corruption blocks cached later receipts and gaps preserve existing evidence',()=>fixture(({root,state})=>{
 initialize(root,state);runGroup(root,state,'group-1');runGroup(root,state,'media');
 const log=join(state,'group-1-1.log'),original=readFileSync(log);writeFileSync(log,'corrupt');assert.throws(()=>runGroup(root,state,'media'));
 writeFileSync(log,original);rmSync(join(state,'group-1.json'));
 assert.throws(()=>runGroup(root,state,'media'),/Earlier regression group incomplete/);
 assert.throws(()=>runGroup(root,state,'group-1'),/Out-of-sequence regression receipt: media/);
 assert.equal(existsSync(join(state,'group-1-2.log')),false);assert.equal(existsSync(join(state,'media.json')),true);
}));
