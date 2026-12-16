import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {createUserAccountStore} from '../src/user-account-store.js';
import {createProgress} from '../src/progress-source.js';
import {isolatedUserAccountHttp} from '../src/user-account-http.js';
import {hostedBudgetLimits} from '../src/private-hosted-budget.js';
const at=1800000000,id='123-fixture.apps.googleusercontent.com',origin='https://fixture.invalid';
function fixture(t){const db=new DatabaseSync(':memory:');t.after(()=>db.close());db.exec('PRAGMA foreign_keys=ON;');db.exec(readFileSync(new URL('../database/account-migrations/001-user-accounts.sql',import.meta.url),'utf8'));
 const batch=()=>({prepare(sql){return {bind(...params){return {sql,params}}}},async batch(ss){db.exec('BEGIN IMMEDIATE');try{const rows=ss.map(s=>({success:true,results:db.prepare(s.sql).all(...s.params)}));db.exec('COMMIT');return rows;}catch(e){db.exec('ROLLBACK');throw e;}}});
 const codec=createProgress(),account='f'.repeat(64),token='a'.repeat(64);let payload;
 const make=pruneOnLoginStart=>createUserAccountStore({db:batch(),googleClient:{async verifyIdToken(){return {getPayload:()=>payload}}},clientId:id,codec,clock:()=>at,pruneOnLoginStart});
 const hash=async v=>Buffer.from(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(v))).toString('hex');
 async function seed(n=100){db.prepare('INSERT INTO user_account VALUES(?,?,?)').run(account,'subject',at-1000);for(let i=0;i<n;i++){
 const x=i.toString(16).padStart(64,'0');
 db.prepare('INSERT INTO user_login_challenge VALUES(?,?,?,NULL)').run(x,x,at-1);
 db.prepare('INSERT INTO user_session VALUES(?,?,?,?)').run(x,account,at-1000,at-1);
 }db.prepare('INSERT INTO user_session VALUES(?,?,?,?)').run(await hash(token),account,at-2,at+300);
 db.prepare('INSERT INTO user_login_challenge VALUES(?,?,?,NULL)').run('e'.repeat(64),'e'.repeat(64),at+300);
 }
 const count=(table)=>db.prepare('SELECT count(*) n FROM '+table).get().n;
 return {db,make,seed,count,token,hash,codec,claim:p=>{payload=p}};
}
test('bounded cleanup drains expired rows in batches, preserving active account, challenge and session',async t=>{
 const f=fixture(t);await f.seed();const a=f.make(false),b=f.make(false);
 const first=await a.pruneExpired();assert.equal(first.challenges,64);assert.equal(first.sessions,64);
 assert.equal(f.count('user_login_challenge'),37);assert.equal(f.count('user_session'),37);
 assert.equal(await b.sessionActive(f.token),true);
 const second=await b.pruneExpired();assert.equal(second.challenges,36);assert.equal(second.sessions,36);
 assert.equal(f.count('user_login_challenge'),1);assert.equal(f.count('user_session'),1);assert.equal(f.count('user_account'),1);assert.equal((await a.readProgress(f.token)).revision,0);
});
test('hosted admitted start performs bounded atomic cleanup; failed creation rolls back deletion',async t=>{
 const f=fixture(t);await f.seed();const a=f.make(true);const c=await a.startLogin();
 assert.equal(c.expiresAt,at+300);assert.equal(f.count('user_login_challenge'),38);assert.equal(f.count('user_session'),37);
 f.db.exec("CREATE TRIGGER deny_new_challenge BEFORE INSERT ON user_login_challenge BEGIN SELECT RAISE(ABORT,'fixture'); END;");
 await assert.rejects(a.startLogin());assert.equal(f.count('user_login_challenge'),38);assert.equal(f.count('user_session'),37);
 assert.equal(await a.sessionActive(f.token),true);
});
test('invalid or expired session cannot cause upload body parsing; context and mutation remain mandatory',async t=>{
 const f=fixture(t);await f.seed();const a=f.make(false),api=isolatedUserAccountHttp(a,origin),invalid='b'.repeat(64),context=await f.hash('cine-account-context-v1:'+invalid);
 let bodyAccesses=0;
 const denied=await api({url:origin+'/account/progress',method:'POST',headers:new Headers({origin,'content-type':'application/json','if-match':'0','x-cine-session-context':context,cookie:'__Host-cineorder-user-session='+invalid}),get body(){bodyAccesses++;throw Error('upload body must not be accessed')}});
 assert.equal(denied.status,403);assert.equal(bodyAccesses,0);
 const activeContext=await f.hash('cine-account-context-v1:'+f.token),backup=f.codec.encodeBackup({...f.codec.empty(),watched:['fixture']});
 const activeHeaders={origin,'content-type':'application/json','if-match':'0','x-cine-session-context':activeContext,cookie:'__Host-cineorder-user-session='+f.token};
 const resp=await api(new Request(origin+'/account/progress',{method:'POST',headers:activeHeaders,body:backup}));assert.equal(resp.status,200);
 // Revoke between admission and the transactional principal check.
 const racing=isolatedUserAccountHttp({...a,sessionActive:async token=>{await a.logout(token);return true}},origin);
 const stale=await racing(new Request(origin+'/account/progress',{method:'POST',headers:{...activeHeaders,'if-match':'1'},body:backup}));assert.equal(stale.status,403);
 assert.equal(f.db.prepare('SELECT revision FROM user_progress').get().revision,1);
});
test('published host budget cannot be enlarged by mutating exported nested arrays',()=>{assert.throws(()=>{hostedBudgetLimits.entry[0]=999});assert.equal(hostedBudgetLimits.entry[0],6);assert.equal(Object.values(hostedBudgetLimits).reduce((s,v)=>s+v[1],0),2940);});
