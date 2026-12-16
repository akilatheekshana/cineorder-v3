import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';
import {mkdtempSync,rmSync,readFileSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {sealAccounts,recoverCandidate} from '../scripts/account-recovery.js';
import {createProgress} from '../src/progress-source.js';
function fixture(t){
 const dir=mkdtempSync(join(tmpdir(),'cine-loss-')),source=join(dir,'source'),archive=join(dir,'sealed'),key=randomBytes(32);
 const db=new DatabaseSync(source);
 t.after(()=>{if(db.isOpen)db.close();rmSync(dir,{recursive:true,force:true});});
 db.exec('PRAGMA foreign_keys=ON');
 for(const file of ['001-user-accounts','002-hosted-acceptance-budget'])
  db.exec(readFileSync(new URL('../database/account-migrations/'+file+'.sql',import.meta.url),'utf8'));
 const codec=createProgress(),text=codec.encodeBackup(codec.collectionChange(codec.empty(),'list','create','映画'));
 for(const id of ['a','b']){
  db.prepare('INSERT INTO user_account VALUES(?,?,1)').run(id.repeat(64),'subject-'+id);
  db.prepare('INSERT INTO user_progress VALUES(?,7,?,2)').run(id.repeat(64),text);
 }
 db.prepare('INSERT INTO user_session VALUES(?,?,1,99)').run('1'.repeat(64),'a'.repeat(64));
 db.prepare('INSERT INTO user_login_challenge VALUES(?,?,99,NULL)').run('2'.repeat(64),'3'.repeat(64));
 db.exec("INSERT INTO acceptance_budget VALUES('write',0,0,2,5)");
 return {source,archive,key,db,text};
}
test('source lost entirely: trusted latest checkpoint excludes deleted identities and credentials',t=>{
 const {source,archive,key,db,text}=fixture(t);
 const old=sealAccounts(source,archive,key);
 db.prepare('DELETE FROM user_account WHERE id=?').run('b'.repeat(64));
 const pin=sealAccounts(source,archive+'2',key);
 db.close();rmSync(source);
 assert.notEqual(old,pin);assert.throws(()=>recoverCandidate(archive,key,pin));
 const candidate=recoverCandidate(archive+'2',key,pin);t.after(()=>candidate.close());
 for(const table of ['user_session','user_login_challenge'])assert.equal(candidate.prepare('SELECT count(*) n FROM '+table).get().n,0);
 assert.equal(candidate.prepare('SELECT count(*) n FROM user_account').get().n,1);
 assert.equal(candidate.prepare('SELECT day_count FROM acceptance_budget').get().day_count,5);
 assert.deepEqual({...candidate.prepare('SELECT revision,backup FROM user_progress').get()},{revision:7,backup:text});
 assert.throws(()=>candidate.exec('DELETE FROM user_account'));
});
test('wrong key, missing pin, truncation, substitution and overwrite fail closed',t=>{
 const {source,archive,key}=fixture(t),pin=sealAccounts(source,archive,key),bytes=readFileSync(archive);
 assert.ok(!bytes.includes('subject-a'));assert.throws(()=>sealAccounts(source,archive,key));
 assert.throws(()=>recoverCandidate(archive,randomBytes(32),pin));assert.throws(()=>recoverCandidate(archive,key));
 for(const altered of [bytes.subarray(0,-1),Buffer.concat([bytes,Buffer.of(1)]),Buffer.from(bytes)]){
  altered[altered.length-1]^=1;writeFileSync(archive+'bad',altered);assert.throws(()=>recoverCandidate(archive+'bad',key,pin));
 }
});
test('invalid stored progress cannot receive a recovery digest',t=>{
 const {source,archive,key,db}=fixture(t);db.exec("UPDATE user_progress SET backup='{}'");
 assert.throws(()=>sealAccounts(source,archive,key));
});
