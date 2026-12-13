import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdirSync,chmodSync,readdirSync,rmSync} from 'node:fs';
import {join,dirname} from 'node:path';
import {privateTestRoot} from './helpers/private-test-root.js';
import {privateStorageTarget} from '../scripts/private-storage-path.js';
test('R159 synthetic POSIX roots reject unsafe CI temp ancestors and use a validated alternative',{skip:process.platform==='win32'},()=>{
 const root=privateTestRoot('cine-r159-');
 try{
  const unsafe=join(root,'unsafe');mkdirSync(unsafe,{mode:0o700});chmodSync(unsafe,0o777);
  assert.throws(()=>privateTestRoot('cine-r159-',[unsafe]),/No trusted temporary root.*candidate 1: writable non-sticky ancestor/);
  assert.throws(()=>privateTestRoot('cine-r159-',[join(root,'absent')]),/No trusted temporary root.*candidate 1: ENOENT/);
  assert.deepEqual(readdirSync(unsafe),[]);
  const dir=privateTestRoot('cine-r159-',[unsafe,root]);assert.equal(dirname(dir),root);
  assert.equal(privateStorageTarget(join(dir,'probe')),join(dir,'probe'));
  assert.throws(()=>privateTestRoot('../bad-',[root]),/Invalid test root prefix/);
 }finally{rmSync(root,{recursive:true,force:true});}
});
