import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync,backup} from 'node:sqlite';
import {mkdtempSync,rmSync,readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createProgress} from '../src/progress-source.js';

// Synthetic, isolated physical restore. The current identity inventory is authoritative.
// Without it this drill cannot establish which accounts were subsequently deleted.
const codec=createProgress(),at=1800000000;
function schema(db){
 db.exec('PRAGMA foreign_keys=ON');
 for(const file of ['001-user-accounts','002-hosted-acceptance-budget'])
  db.exec(readFileSync(new URL('../database/account-migrations/'+file+'.sql',import.meta.url),'utf8'));
}
function rebuild(current,archive,target){
 const check=db=>{
  assert.equal(db.prepare('PRAGMA integrity_check').get().integrity_check,'ok');
  assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(),[]);
 };
 check(current);check(archive);
 target.exec('BEGIN IMMEDIATE');
 try{
  for(const table of ['user_account','user_progress','user_session','user_login_challenge','acceptance_budget'])
   assert.equal(target.prepare('SELECT count(*) n FROM '+table).get().n,0);
  const prior=archive.prepare('SELECT p.* FROM user_account a JOIN user_progress p ON a.id=p.account_id WHERE a.id=? AND a.google_subject=? AND a.created_at=?');
  const live=current.prepare('SELECT * FROM user_progress WHERE account_id=?');
  const insert=target.prepare('INSERT INTO user_progress VALUES(?,?,?,?)');
  for(const a of current.prepare('SELECT * FROM user_account').iterate()){
   target.prepare('INSERT INTO user_account VALUES(?,?,?)').run(a.id,a.google_subject,a.created_at);
   const row=live.get(a.id),old=prior.get(a.id,a.google_subject,a.created_at);
   if(!row){assert.equal(old,undefined,'Missing current progress requires an independent recovery decision');continue;}
   if(old){
    assert.ok(row.revision>=old.revision,'Revision regression');
    if(row.revision===old.revision)assert.equal(row.backup,old.backup,'Divergent same-revision progress');
   }
   // Reuse the actual archived bytes only when the current revision agrees.
   const text=old?.revision===row.revision?old.backup:row.backup;
   assert.equal(codec.encodeBackup(codec.parseBackup(text)),text);
   insert.run(a.id,row.revision,text,row.changed_at);
  }
  for(const r of current.prepare('SELECT * FROM acceptance_budget').iterate())
   target.prepare('INSERT INTO acceptance_budget VALUES(?,?,?,?,?)').run(r.bucket,r.minute,r.day,r.minute_count,r.day_count);
  check(target);target.exec('COMMIT');
 }catch(error){target.exec('ROLLBACK');throw error;}
}
test('physical recovery preserves current edits, deletion, re-registration and budgets without reviving credentials',async t=>{
 const dir=mkdtempSync(join(tmpdir(),'cine-restore-'));const handles=[];
 const open=(file,readOnly=false)=>{const db=new DatabaseSync(join(dir,file),{readOnly});handles.push(db);return db;};
 t.after(()=>{for(const db of handles.reverse())if(db.isOpen)db.close();rmSync(dir,{recursive:true,force:true});});
 const current=open('current.sqlite');schema(current);
 const add=(key,subject)=>current.prepare('INSERT INTO user_account VALUES(?,?,?)').run(key.repeat(64),subject,at);
 const progress=(key,revision,title)=>current.prepare('INSERT OR REPLACE INTO user_progress VALUES(?,?,?,?)').run(key.repeat(64),revision,codec.encodeBackup({...codec.empty(),watched:[title]}),at);
 for(const key of ['a','b','c']){add(key,key);progress(key,1,'original');}
 current.prepare('INSERT INTO user_session VALUES(?,?,?,?)').run('1'.repeat(64),'a'.repeat(64),at,at+300);
 current.prepare('INSERT INTO user_login_challenge VALUES(?,?,?,NULL)').run('2'.repeat(64),'3'.repeat(64),at+300);
 current.exec("INSERT INTO acceptance_budget VALUES('write',0,0,1,1)");
 await backup(current,join(dir,'archive.sqlite'));
 const archive=open('archive.sqlite',true);
 current.prepare('DELETE FROM user_account WHERE id=?').run('c'.repeat(64));add('d','c');
 progress('b',2,'newer');current.exec('UPDATE acceptance_budget SET minute_count=2,day_count=2');
 const target=open('candidate.sqlite');schema(target);rebuild(current,archive,target);target.close();
 const restored=open('candidate.sqlite',true);
 for(const table of ['user_progress','user_account','acceptance_budget']){
  const sql='SELECT * FROM '+table+' ORDER BY 1';
  assert.deepEqual(restored.prepare(sql).all(),current.prepare(sql).all());
 }
 for(const table of ['user_session','user_login_challenge']){
  assert.equal(restored.prepare('SELECT count(*) AS n FROM '+table).get().n,0);
  assert.equal(archive.prepare('SELECT count(*) AS n FROM '+table).get().n,1);
 }
 assert.equal(archive.prepare('SELECT revision FROM user_progress WHERE account_id=?').get('b'.repeat(64)).revision,1);
 const failed=open('failed.sqlite');schema(failed);
 for(const sql of ["UPDATE user_progress SET backup='{}' WHERE account_id LIKE 'b%'","UPDATE user_progress SET revision=1 WHERE account_id LIKE 'b%'","DELETE FROM user_progress WHERE account_id LIKE 'b%'"]){
  current.exec('SAVEPOINT simulate');current.exec(sql);
  assert.throws(()=>rebuild(current,archive,failed));current.exec('ROLLBACK TO simulate; RELEASE simulate');
  assert.equal(failed.prepare('SELECT count(*) n FROM user_account').get().n,0);
  assert.equal(failed.prepare('SELECT count(*) n FROM user_progress').get().n,0);
 }
});
