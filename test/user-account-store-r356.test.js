import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import vm from 'node:vm';
import progress from '../src/progress-source.js';
import {createUserAccountStore,googleIdTokenVerifier} from '../src/user-account-store.js';
import {isolatedUserAccountHttp} from '../src/user-account-http.js';
const P=vm.runInNewContext(progress),schema=readFileSync(new URL('../database/account-migrations/001-user-accounts.sql',import.meta.url),'utf8'),clientId='123-fixture.apps.googleusercontent.com',credential='header.payload.signature';
const shim=db=>({prepare(sql){return {bind(...params){return {sql,params}}}},async batch(statements){db.exec('BEGIN IMMEDIATE');try{const result=statements.map(s=>({success:true,results:db.prepare(s.sql).all(...s.params)}));db.exec('COMMIT');return result;}catch(e){db.exec('ROLLBACK');throw e;}}});
const input=watched=>P.encodeBackup({...P.empty(),watched});
function fixture(path=':memory:'){
 const db=new DatabaseSync(path);db.exec('PRAGMA foreign_keys=ON;');db.exec(schema);let time=1800000000,claims=null,calls=0,fail=false;
 const googleClient={async verifyIdToken(options){calls++;assert.equal(options.idToken,credential);assert.equal(options.audience,clientId);if(fail)throw Error('untrusted signature');return {getPayload:()=>claims};}};
 const make=(connection=db)=>createUserAccountStore({db:shim(connection),googleClient,clientId,codec:P,clock:()=>time});
 const store=make(),claim=(nonce,sub='123456',patch={})=>{claims={iss:'https://accounts.google.com',aud:clientId,sub,nonce,iat:time,exp:time+3600,...patch};};
 const login=async(sub='123456')=>{const c=await store.startLogin();claim(c.nonce,sub);return store.finishLogin(credential,c.binding);};
 return {db,make,store,claim,login,advance:n=>time+=n,fail:()=>{fail=true;},calls:()=>calls,now:()=>time};
}
const use=fn=>async()=>{const f=fixture();try{await fn(f);}finally{f.db.close();}};
test('regular-user provider verification is mandatory; malformed credentials rejected before verification',use(async f=>{
 assert.throws(()=>googleIdTokenVerifier({},clientId));assert.throws(()=>googleIdTokenVerifier({verifyIdToken(){}},'bad'));
 const c=await f.store.startLogin();f.claim(c.nonce);await assert.rejects(f.store.finishLogin('not a jwt',c.binding));assert.equal(f.calls(),0);f.fail();await assert.rejects(f.store.finishLogin(credential,c.binding),/untrusted signature/);assert.equal(f.db.prepare('SELECT count(*) n FROM user_account').get().n,0);
}));
test('issuer audience nonce freshness and authorized party checked; binding and challenge are single use',use(async f=>{
 const c=await f.store.startLogin();for(const patch of [{aud:'other'},{iss:'https://example.invalid'},{nonce:'0'.repeat(64)},{exp:f.now()},{iat:f.now()-1000},{azp:'other'},{sub:'bad subject'}]){f.claim(c.nonce,'123456',patch);await assert.rejects(f.store.finishLogin(credential,c.binding));}f.claim(c.nonce);await assert.rejects(f.store.finishLogin(credential,'1'.repeat(64)));const a=await f.store.finishLogin(credential,c.binding);assert.equal(a.token.length,64);assert.equal(a.accountActivationAuthorized,false);await assert.rejects(f.store.finishLogin(credential,c.binding));const row=f.db.prepare('SELECT * FROM user_session').get();assert.notEqual(row.session_hash,a.token);assert.equal(f.db.prepare('SELECT count(*) n FROM user_login_challenge').get().n,0);
}));
test('parallel challenge reuse yields one session; repeated Google subject keeps one persistent account',use(async f=>{
 const c=await f.store.startLogin();f.claim(c.nonce);const r=await Promise.allSettled([f.store.finishLogin(credential,c.binding),f.store.finishLogin(credential,c.binding)]);assert.equal(r.filter(x=>x.status==='fulfilled').length,1);await f.login();assert.equal(f.db.prepare('SELECT count(*) n FROM user_account').get().n,1);assert.equal(f.db.prepare('SELECT count(*) n FROM user_session').get().n,2);
}));
test('cross-device shared progress, CAS conflicts and cross-account isolation',use(async f=>{
 const a=await f.login(),b=await f.login(),other=await f.login('654321');assert.equal((await f.store.readProgress(a.token)).revision,0);const s=await f.store.replaceProgress(a.token,0,input(['film-a']));assert.equal(s.status,'saved');assert.equal(s.revision,1);assert.deepEqual(JSON.parse((await f.store.readProgress(b.token)).backup).watched,['film-a']);assert.equal((await f.store.readProgress(other.token)).revision,0);const race=await Promise.all([f.store.replaceProgress(a.token,1,input(['film-b'])),f.store.replaceProgress(b.token,1,input(['film-c']))]);assert.equal(race.filter(x=>x.status==='saved').length,1);assert.equal(race.filter(x=>x.status==='conflict').length,1);assert.equal((await f.store.readProgress(a.token)).revision,2);assert.equal((await f.store.replaceProgress(other.token,1,input(['film-z']))).status,'conflict');
}));
test('backup validation rejects unknown/private extensions, malformed and duplicate JSON, oversized uploads without writes',use(async f=>{
 const a=await f.login();for(const s of ['{}','{"version":1,"watched":[],"watched":[],"saved":[],"orders":{}}',JSON.stringify({version:1,watched:[],saved:[],orders:{},privateNote:'secret'}),JSON.stringify({version:1,watched:[],saved:[],orders:{},cineorderV3:{version:1,episodes:[],statuses:{},activity:{},extra:'secret'}}),'x'.repeat(1000001)])await assert.rejects(f.store.replaceProgress(a.token,0,s));assert.equal((await f.store.readProgress(a.token)).revision,0);const full=P.encodeBackup({...P.empty(),cineorderV3:{version:1,episodes:['ep-a'],statuses:{'film-a':'watching'},activity:{'film-a':'2026-12-15T00:00:00.000Z'}},cineorderRoutesV1:{version:1,items:{route:['film-a']}},cineorderCollectionsV1:{version:1,items:{list:{name:'My list',ids:['film-a']}}}});assert.deepEqual(JSON.parse((await f.store.replaceProgress(a.token,0,full)).backup),JSON.parse(full));
}));
test('session expiry, nonce expiry, explicit revocation and maintenance deny stale tokens',use(async f=>{
 const c=await f.store.startLogin();f.advance(301);f.claim(c.nonce);await assert.rejects(f.store.finishLogin(credential,c.binding));const a=await f.login();const b=await f.login();await f.store.logout(a.token);await assert.rejects(f.store.readProgress(a.token));assert.equal((await f.store.readProgress(b.token)).revision,0);f.advance(604801);await assert.rejects(f.store.readProgress(b.token));const r=await f.store.pruneExpired();assert.equal(r.challenges,1);assert.equal(r.sessions,1);
}));
test('account deletion requires recent sign-in and exact confirmation; active data and all sessions cascade, other account stays',use(async f=>{
 const a=await f.login(),b=await f.login(),other=await f.login('999');await f.store.replaceProgress(a.token,0,input(['film-a']));await assert.rejects(f.store.deleteAccount(a.token,'delete'));f.advance(301);await assert.rejects(f.store.deleteAccount(a.token,'DELETE MY ACCOUNT'));const fresh=await f.login();assert.equal((await f.store.deleteAccount(fresh.token,'DELETE MY ACCOUNT')).deleted,true);for(const t of [a,b,fresh])await assert.rejects(f.store.readProgress(t.token));assert.equal((await f.store.readProgress(other.token)).revision,0);assert.equal(f.db.prepare('SELECT count(*) n FROM user_progress').get().n,0);
}));
test('real SQLite file persists across store reconstruction and database reopen',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'cine-user-')),path=join(dir,'accounts.db'),f=fixture(path);let reopened;try{const a=await f.login();await f.store.replaceProgress(a.token,0,input(['film-a']));f.db.close();reopened=new DatabaseSync(path);reopened.exec('PRAGMA foreign_keys=ON');const store=f.make(reopened);assert.equal((await store.readProgress(a.token)).revision,1);assert.deepEqual(JSON.parse((await store.readProgress(a.token)).backup).watched,['film-a']);}finally{if(f.db.isOpen)f.db.close();reopened?.close();rmSync(dir,{recursive:true,force:true});}
});
test('isolated HTTP boundary enforces origin, bounded JSON, host-only cookies and explicit sync revision',use(async f=>{
 const origin='https://acceptance.example.invalid',api=isolatedUserAccountHttp(f.store,origin),req=(path,{method='POST',body='{}',cookie='',source=origin,extra={}}={})=>new Request(origin+path,{method,headers:{origin:source,'content-type':'application/json',...(cookie?{cookie}:{}),...extra},...(method==='GET'?{}:{body})});
 assert.equal((await api(req('/account/login/start',{source:'https://evil.invalid'}))).status,403);assert.equal((await api(req('/account/login/start',{body:'{"extra":1}'}))).status,403);const start=await api(req('/account/login/start'));assert.equal(start.status,200);const c=await start.json(),binding=start.headers.getSetCookie()[0].split(';')[0];assert.match(start.headers.getSetCookie()[0],/Secure; HttpOnly; SameSite=Strict/);assert.equal(start.headers.get('cache-control'),'no-store');f.claim(c.nonce);assert.equal((await api(req('/account/login/finish',{cookie:binding,body:'{"credential":"x","credential":"y"}'}))).status,403);
 const finish=await api(req('/account/login/finish',{cookie:binding,body:JSON.stringify({credential})}));assert.equal(finish.status,200);assert.deepEqual(await finish.json(),{signedIn:true});const session=finish.headers.getSetCookie()[1].split(';')[0],ctx=finish.headers.get('x-cine-session-context');assert.match(ctx,/^[a-f0-9]{64}$/);assert.match(finish.headers.getSetCookie()[1],/Secure; HttpOnly; SameSite=Strict/);assert.equal((await api(req('/account/progress',{method:'GET',cookie:session+'; '+session}))).status,403);assert.equal((await api(req('/account/progress',{cookie:session,body:input(['a'])}))).status,403);const save=await api(req('/account/progress',{cookie:session,body:input(['a']),extra:{'if-match':'0','x-cine-session-context':ctx}}));assert.equal(save.status,200);assert.equal((await api(req('/account/progress',{cookie:session,body:input(['b']),extra:{'if-match':'0','x-cine-session-context':ctx}}))).status,409);assert.equal((await api(req('/account/progress',{method:'GET',cookie:session}))).status,200);assert.equal((await api(req('/account/logout',{cookie:session,extra:{'x-cine-session-context':ctx}}))).status,200);assert.equal((await api(req('/account/progress',{method:'GET',cookie:session}))).status,403);
}));
test('private account export and session revocation are bound to a recent principal and preserve progress',use(async f=>{
 const a=await f.login(),a2=await f.login(),b=await f.login('other');
 const origin='https://fixture.invalid',api=isolatedUserAccountHttp(f.store,origin);
 const cookie=x=>'__Host-cineorder-user-session='+x.token;
 const read=await api(new Request(origin+'/account/progress',{headers:{cookie:cookie(a)}}));
 const context=read.headers.get('x-cine-session-context');
 const request=(route,data={},who=a)=>api(new Request(origin+'/account/'+route,{method:'POST',headers:{origin,'content-type':'application/json',cookie:cookie(who),'x-cine-session-context':context},body:JSON.stringify(data)}));
 await f.store.replaceProgress(a.token,0,input(['movie']));
 assert.equal((await request('export',{},b)).status,403);
 assert.equal((await request('export',{id:'other'})).status,403);
 const response=await request('export'),data=await response.json();
 assert.equal(response.headers.get('cache-control'),'no-store');
 assert.equal(response.headers.get('x-cine-session-context'),context);
 assert.equal(data.account.googleSubject,'123456');assert.equal(data.progress.revision,1);
 assert.deepEqual(data.progress.backup.watched,['movie']);
 assert.deepEqual(Object.keys(data.account).sort(),['createdAt','googleSubject','id']);
 assert.ok(!JSON.stringify(data).includes(a.token));
 const confirm={confirmation:'SIGN OUT EVERYWHERE'};
 assert.equal((await request('revoke-sessions',confirm,b)).status,403);
 assert.equal((await request('revoke-sessions')).status,403);
 assert.equal(await f.store.sessionActive(a2.token),true);
 const revoke=await request('revoke-sessions',confirm);
 assert.equal(revoke.status,200);assert.match(revoke.headers.get('set-cookie'),/Max-Age=0/);
 for(const x of [a,a2])assert.equal(await f.store.sessionActive(x.token),false);
 assert.equal(await f.store.sessionActive(b.token),true);
 assert.equal((await request('export')).status,403);
 assert.equal((await f.store.readProgress((await f.login()).token)).backup,input(['movie']));
}));
test('stale and future-issued sessions cannot export, revoke all or delete',use(async f=>{
 const a=await f.login();
 for(const delta of [-1,302]){
  f.advance(delta);
  await assert.rejects(f.store.exportAccount(a.token));
  await assert.rejects(f.store.revokeSessions(a.token));
  await assert.rejects(f.store.deleteAccount(a.token,'DELETE MY ACCOUNT'));
 }
 assert.equal(await f.store.sessionActive(a.token),true);
}));
test('a clock rollback cannot redeem a future login challenge or consume it early',use(async f=>{
 const c=await f.store.startLogin();
 f.advance(-1);f.claim(c.nonce);
 await assert.rejects(f.store.finishLogin(credential,c.binding));
 assert.equal(f.db.prepare('SELECT count(*) n FROM user_account').get().n,0);
 f.advance(1);f.claim(c.nonce);
 assert.ok((await f.store.finishLogin(credential,c.binding)).token);
}));
test('before session issuance both progress write paths and reads fail without data loss',use(async f=>{
 const a=await f.login(),b=await f.login('999');
 await f.store.replaceProgress(a.token,0,input(['film-a']));
 f.advance(-1);
 assert.equal(await f.store.sessionActive(a.token),false);
 await assert.rejects(f.store.readProgress(a.token));
 await assert.rejects(f.store.replaceProgress(a.token,1,input(['film-b'])));
 await assert.rejects(f.store.replaceProgress(b.token,0,input(['film-b'])));
 f.advance(1);
 assert.equal(await f.store.sessionActive(a.token),true);
 assert.deepEqual(JSON.parse((await f.store.readProgress(a.token)).backup).watched,['film-a']);
 assert.equal((await f.store.readProgress(b.token)).revision,0);
}));
test('HTTP session-ending receipts identify the original session and require deletion evidence',use(async f=>{
 const origin='https://acceptance.example.invalid';
 for(const action of ['logout','delete','unconfirmed']){
  const {token}=await f.login();
  const api=isolatedUserAccountHttp(action==='unconfirmed'?{...f.store,deleteAccount:async()=>({})}:f.store,origin);
  const cookie='__Host-cineorder-user-session='+token;
  const read=await api(new Request(origin+'/account/progress',{headers:{cookie,origin}}));
  assert.equal(read.status,200);
  const ctx=read.headers.get('x-cine-session-context');
  const r=await api(new Request(origin+'/account/'+(action==='logout'?'logout':'delete'),{method:'POST',headers:{origin,cookie,'content-type':'application/json','x-cine-session-context':ctx},body:JSON.stringify(action==='logout'?{}:{confirmation:'DELETE MY ACCOUNT'})}));
  if(action==='unconfirmed'){assert.equal(r.status,403);assert.equal(await f.store.sessionActive(token),true);continue;}
  assert.equal(r.status,200);
  assert.equal(r.headers.get('x-cine-session-context'),ctx);
  assert.deepEqual(await r.json(),action==='logout'?{signedIn:false}:{deleted:true});
  assert.equal(await f.store.sessionActive(token),false);
 }
}));
test('temporary storage outages return no account data and remain distinct from invalid sessions',use(async f=>{
 const a=await f.login(),origin='https://acceptance.example.invalid',cookie='__Host-cineorder-user-session='+a.token;
 const read=()=>new Request(origin+'/account/progress',{headers:{origin,cookie}});
 const context=(await isolatedUserAccountHttp(f.store,origin)(read())).headers.get('x-cine-session-context');
 for(const failure of ['prepare','batch','receipt']){
  const db=shim(f.db);
  if(failure==='prepare')db.prepare=()=>{throw Error('sensitive detail');};
  else db.batch=async()=>{if(failure==='batch')throw Error('sensitive detail');return [{success:false}];};
  const store=createUserAccountStore({db,clientId,googleClient:{verifyIdToken(){}},codec:P,clock:f.now});
  const api=isolatedUserAccountHttp(store,origin);
  for(const req of [read(),new Request(origin+'/account/progress',{method:'POST',headers:{origin,cookie,'x-cine-session-context':context,'if-match':'0','content-type':'application/json'},body:input(['movie'])})]){
   const response=await api(req);
   assert.equal(response.status,503);assert.equal(response.headers.get('cache-control'),'no-store');
   assert.equal(response.headers.has('set-cookie'),false);
   assert.deepEqual(await response.json(),{error:'Account temporarily unavailable'});
  }
 }
 assert.equal((await f.store.readProgress(a.token)).revision,0);
 await f.store.logout(a.token);
 assert.equal((await isolatedUserAccountHttp(f.store,origin)(read())).status,403);
}));
test('bad stored progress stays intact and unavailable for read, export and replacement',use(async f=>{
 const {token}=await f.login(),origin='https://acceptance.example.invalid';
 const headers={origin,cookie:'__Host-cineorder-user-session='+token};
 const api=isolatedUserAccountHttp(f.store,origin);
 const get=()=>api(new Request(origin+'/account/progress',{headers}));
 const ctx=(await get()).headers.get('x-cine-session-context');
 await f.store.replaceProgress(token,0,input(['keep']));
 for(const [value,at] of [['{}',f.now()],[input(['keep']),f.now()-1],[input(['keep']),f.now()+1]]){
  f.db.prepare('UPDATE user_progress SET backup=?,changed_at=?').run(value,at);
  for(const r of [await get(),await api(new Request(origin+'/account/progress',{method:'POST',
   headers:{...headers,'x-cine-session-context':ctx,'content-type':'application/json','if-match':'1'},body:input(['other'])}))]){
   assert.equal(r.status,503);assert.equal(r.headers.has('set-cookie'),false);
   assert.deepEqual(await r.json(),{error:'Account temporarily unavailable'});
  }
  await assert.rejects(f.store.exportAccount(token));
  assert.deepEqual({...f.db.prepare('SELECT backup,revision,changed_at FROM user_progress').get()},
   {backup:value,revision:1,changed_at:at});
 }
}));
test('a same-revision replacement between validation and write cannot be lost',use(async f=>{
 const {token}=await f.login();
 await f.store.replaceProgress(token,0,input(['initial']));
 const db=shim(f.db),batch=db.batch;
 let swapped=false;
 db.batch=async statements=>{
  if(!swapped&&statements[0].sql.startsWith('UPDATE user_progress')){
   swapped=true;f.db.prepare('UPDATE user_progress SET backup=?').run(input(['other']));
  }
  return batch(statements);
 };
 const store=createUserAccountStore({db,clientId,googleClient:{verifyIdToken(){}},codec:P,clock:f.now});
 await assert.rejects(store.replaceProgress(token,1,input(['local'])));
 assert.equal(swapped,true);assert.equal((await f.store.readProgress(token)).backup,input(['other']));
}));
test('incomplete reads and inconsistent committed receipts never report an empty account or successful save',use(async f=>{
 const {token}=await f.login();
 const db=shim(f.db),batch=db.batch;
 let incomplete=true;
 db.batch=async statements=>{
  const result=await batch(statements);
  if(incomplete)delete result[0].results[0].backup;
  else if(statements.length===2)result[0].results[0].revision++;
  return result;
 };
 const store=createUserAccountStore({db,clientId,googleClient:{verifyIdToken(){}},codec:P,clock:f.now});
 await assert.rejects(store.readProgress(token));
 await assert.rejects(store.replaceProgress(token,0,input(['draft'])));
 assert.equal(f.db.prepare('SELECT count(*) n FROM user_progress').get().n,0);
 incomplete=false;
 await assert.rejects(store.replaceProgress(token,0,input(['draft'])));
 const current=await f.store.readProgress(token);
 assert.equal(current.revision,1);assert.equal(current.backup,input(['draft']));
 assert.equal((await store.replaceProgress(token,0,input(['changed']))).status,'conflict');
}));
