import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';
import {mkdtempSync,rmSync,readFileSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {sealAccounts,recoverCandidate,sealInventory,reconcileCandidate,sealCheckpoint,openCheckpoint} from '../scripts/account-recovery.js';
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
test('newer inventory suppresses deleted accounts after source loss without reviving credentials or resetting budgets',t=>{
 const {source,archive,key,db,text}=fixture(t),proof=archive+'.inventory';
 const pin=sealAccounts(source,archive,key);
 db.prepare('DELETE FROM user_account WHERE id=?').run('b'.repeat(64));
 db.exec("UPDATE acceptance_budget SET day_count=9");
 const latest=sealInventory(source,proof,key);
 assert.throws(()=>sealInventory(source,proof,key));
 const data=readFileSync(proof);
 for(const value of ['subject-a','a'.repeat(64),text])assert.equal(data.includes(value),false);
 db.close();rmSync(source);
 const restored=reconcileCandidate(archive,key,pin,proof,latest);t.after(()=>restored.close());
 assert.deepEqual(restored.prepare('SELECT google_subject FROM user_account').all().map(x=>x.google_subject),['subject-a']);
 assert.equal(restored.prepare('SELECT backup FROM user_progress').get().backup,text);
 assert.equal(restored.prepare('SELECT day_count FROM acceptance_budget').get().day_count,9);
 for(const table of ['user_session','user_login_challenge'])assert.equal(restored.prepare('SELECT count(*) AS n FROM '+table).get().n,0);
 assert.throws(()=>restored.exec('DELETE FROM user_account'));
});
test('reconciliation blocks lost edits, re-registration, missing progress and quota rollback',t=>{
 const {source,archive,key,db}=fixture(t),pin=sealAccounts(source,archive,key);
 for(const [i,sql] of [
  'UPDATE user_progress SET revision=8',
  "DELETE FROM user_account; INSERT INTO user_account VALUES('"+'c'.repeat(64)+"','subject-a',3)",
  'DELETE FROM user_progress',
  'UPDATE acceptance_budget SET minute_count=1',
  'DELETE FROM acceptance_budget'
 ].entries()){
  db.exec('BEGIN;'+sql+';COMMIT');
  const path=archive+'.'+i,latest=sealInventory(source,path,key);
  assert.throws(()=>reconcileCandidate(archive,key,pin,path,latest));
  const original=recoverCandidate(archive,key,pin);
  db.exec('DELETE FROM user_account;DELETE FROM acceptance_budget');
  for(const table of ['user_account','user_progress','acceptance_budget']){
   for(const row of original.prepare('SELECT * FROM '+table).all())
    db.prepare('INSERT INTO '+table+' VALUES('+Object.keys(row).map(()=>'?').join(',')+')').run(...Object.values(row));
  }
  original.close();
 }
});
test('inventory pin prevents substitutions and tampered deletion lists',t=>{
 const {source,archive,key,db}=fixture(t),pin=sealAccounts(source,archive,key);
 const path=archive+'.inventory',prior=sealInventory(source,path,key);
 db.exec('DELETE FROM user_account');
 const latest=sealInventory(source,path+'2',key);
 assert.throws(()=>reconcileCandidate(archive,key,pin,path,latest));
 const tampered=new DatabaseSync(path);tampered.exec('DELETE FROM survivors');tampered.close();
 assert.throws(()=>reconcileCandidate(archive,key,pin,path,prior));
 const empty=reconcileCandidate(archive,key,pin,path+'2',latest);t.after(()=>empty.close());
 assert.equal(empty.prepare('SELECT count(*) AS n FROM user_account').get().n,0);
});
test('an empty inventory from another key cannot authorize removing every account',t=>{
 const {source,archive,key,db}=fixture(t),pin=sealAccounts(source,archive,key);
 db.exec('DELETE FROM user_account');
 const path=archive+'.inventory',latest=sealInventory(source,path,randomBytes(32));
 assert.throws(()=>reconcileCandidate(archive,key,pin,path,latest));
});
test('verified checkpoint rotation keeps current edits and new accounts without carrying deleted progress into a re-registration',t=>{
 const {source,archive,key,db,text}=fixture(t);
 const first=sealCheckpoint(source,archive,key,null);
 const prior={directory:archive,pins:first.pins};
 const saved=readFileSync(join(archive,'accounts.enc'));
 const next=archive+'-new',id='c'.repeat(64),codec=createProgress();
 const changed=codec.encodeBackup(codec.track(codec.empty(),'title','movie',true));
 db.prepare('DELETE FROM user_account WHERE id=?').run('b'.repeat(64));
 db.prepare('INSERT INTO user_account VALUES(?,?,?)').run(id,'subject-b',4);
 db.prepare('UPDATE user_progress SET revision=8,changed_at=5,backup=?').run(changed);
 db.exec('UPDATE acceptance_budget SET minute_count=3,day_count=6');
 const rotated=sealCheckpoint(source,next,key,prior);
 assert.equal(rotated.activationAuthorized,false);assert.equal(rotated.removed,1);
 assert.deepEqual(readFileSync(join(archive,'accounts.enc')),saved);
 assert.equal(db.prepare('SELECT count(*) n FROM user_session').get().n,1);
 assert.equal(db.prepare('SELECT count(*) n FROM user_login_challenge').get().n,1);
 db.close();rmSync(source);
 const candidate=openCheckpoint(next,key,rotated.pins);t.after(()=>candidate.close());
 assert.equal(candidate.prepare('SELECT id FROM user_account WHERE google_subject=?').get('subject-b').id,id);
 assert.equal(candidate.prepare('SELECT * FROM user_progress WHERE account_id=?').get(id),undefined);
 assert.equal(candidate.prepare('SELECT backup FROM user_progress').get().backup,changed);
 assert.equal(candidate.prepare('SELECT day_count FROM acceptance_budget').get().day_count,6);
 for(const table of ['user_session','user_login_challenge'])assert.equal(candidate.prepare('SELECT count(*) n FROM '+table).get().n,0);
 assert.throws(()=>candidate.exec('DELETE FROM user_account'));
 for(const name of ['accounts.enc','inventory.db']){
  const bytes=readFileSync(join(next,name));
  for(const v of ['subject-a',text,changed])assert.equal(bytes.includes(v),false);
 }
 assert.throws(()=>openCheckpoint(next,key,first.pins));
 assert.throws(()=>openCheckpoint(next,key,{...rotated.pins,inventory:first.pins.inventory}));
});
test('rotation refuses identity changes, stale edits, broken counters and missing prior pins',t=>{
 const {source,archive,key,db}=fixture(t);
 const {pins}=sealCheckpoint(source,archive,key,null),prior={directory:archive,pins};
 const next=archive+'-next';
 assert.throws(()=>sealCheckpoint(source,next,key));
 assert.throws(()=>sealCheckpoint(source,next,key,{directory:archive,pins:{...pins,archive:'0'.repeat(64)}}));
 assert.throws(()=>sealCheckpoint(source,archive,key,prior));
 for(const sql of [
  "UPDATE user_account SET google_subject='changed' WHERE google_subject='subject-a'",
  'UPDATE user_account SET created_at=0','DELETE FROM user_progress',
  'UPDATE user_progress SET revision=6','UPDATE user_progress SET changed_at=3',
  "UPDATE user_progress SET backup='"+createProgress().encodeBackup(createProgress().empty())+"'",
  'UPDATE user_progress SET revision=9,changed_at=0',
  'DELETE FROM acceptance_budget','UPDATE acceptance_budget SET minute_count=1',
  'UPDATE acceptance_budget SET minute_count=21,day_count=30',
  'UPDATE acceptance_budget SET minute=1,day_count=6',
  'UPDATE acceptance_budget SET minute=1,day_count=601'
 ]){
  db.exec('BEGIN;'+sql+';COMMIT');
  assert.throws(()=>sealCheckpoint(source,next,key,prior),/Invalid recovery checkpoint/,sql);
  const recovery=openCheckpoint(archive,key,pins);
  db.exec('DELETE FROM user_account;DELETE FROM acceptance_budget;');
  for(const table of ['user_account','user_progress','acceptance_budget']){
   for(const row of recovery.prepare('SELECT * FROM '+table).iterate())
    db.prepare('INSERT INTO '+table+' VALUES('+Object.keys(row).map(()=>'?').join(',')+')').run(...Object.values(row));
  }
  recovery.close();
 }
 db.exec('UPDATE acceptance_budget SET minute=1440,day=1,minute_count=1,day_count=1');
 assert.equal(sealCheckpoint(source,next,key,prior).removed,0);
});
