import {privateTransport} from '../src/private-transport.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {createHostedBudget,hostedBudgetLimits} from '../src/private-hosted-budget.js';
import {createProtectedHttpsAcceptance} from '../src/private-https-acceptance.js';
const migration=n=>readFileSync(new URL('../database/account-migrations/'+n,import.meta.url),'utf8');
function fixture(t){const db=new DatabaseSync(':memory:');t.after(()=>db.close());db.exec('PRAGMA foreign_keys=ON;');db.exec(migration('001-user-accounts.sql'));db.exec(migration('002-hosted-acceptance-budget.sql'));const binding=()=>({prepare(sql){return {bind(...params){return {sql,params};}}},async batch(ss){db.exec('BEGIN IMMEDIATE');try{const r=ss.map(s=>({success:true,results:db.prepare(s.sql).all(...s.params)}));db.exec('COMMIT');return r;}catch(e){db.exec('ROLLBACK');throw e;}}});return {db,binding};}
const origin='https://cineorder-v3-auth-acceptance.fixture.workers.dev',code='a'.repeat(64),digest=Buffer.from(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(code))).toString('hex');
const start=1800000000;
test('independent admission instances share atomic minute and daily budgets with bounded inventory',async t=>{const f=fixture(t);let now=start;const a=createHostedBudget(f.binding(),()=>now),b=createHostedBudget(f.binding(),()=>now);const r=await Promise.all(Array.from({length:20},(_,i)=>(i%2?a:b).reserve('entry')));assert.equal(r.filter(Boolean).length,6);now+=60;assert.equal(await b.reserve('entry'),true);now-=60;assert.equal(await a.reserve('entry'),false);now+=120;for(let i=0;i<53;i++){now+=60;assert.equal(await a.reserve('entry'),true);}now+=60;assert.equal(await b.reserve('entry'),false);now=(Math.floor(now/86400)+1)*86400;assert.equal(await b.reserve('entry'),true);assert.equal(await b.reserve('invented'),false);assert.equal(f.db.prepare('SELECT count(*) n FROM acceptance_budget').get().n,1);assert.equal(f.db.prepare('SELECT day_count n FROM acceptance_budget').get().n,1);assert.equal(Object.values(hostedBudgetLimits).reduce((s,v)=>s+v[1],0),2940);});
test('database error or malformed D1 receipt fails closed',async()=>{for(const batch of [async()=>{throw Error('quota')},async()=>[{success:false,results:[{bucket:'entry'}]}],async()=>[{success:true,results:[]}],async()=>[{success:true,results:[{bucket:'write'}]}]]){const b=createHostedBudget({prepare(){return {bind(){return {}}}},batch},()=>start);assert.equal(await b.reserve('entry'),false);}});
test('assembled HTTPS candidate denies direct access and exposes no unprotected account paths',async t=>{const f=fixture(t);const config={origin,db:f.binding(),clientId:'123-fixture.apps.googleusercontent.com',testEmails:['fixture@gmail.com'],invitationDigest:digest,signingKey:'b'.repeat(64),clock:()=>start,fetchKeys:async()=>{throw Error('network forbidden')},enableSyntheticAcceptance:true};for(const patch of [{origin:'https://cineorder.top'},{origin:'https://cineorder-v3-auth-acceptance.fake.extra.workers.dev'},{enableSyntheticAcceptance:false}])assert.throws(()=>createProtectedHttpsAcceptance({...config,...patch}));const app=createProtectedHttpsAcceptance(config);const req=(path,method='GET',cookie='',body,extra={})=>new Request(origin+path,{method,headers:{origin,cookie,...extra},...(body?{body}:{})});for(const path of ['/account/progress','/private-account.js','/private-tracking/title-directory','/assets/foundation.js'])assert.equal((await app(req(path))).status,403);assert.equal(f.db.prepare('SELECT count(*) n FROM acceptance_budget').get().n,0);const entry=await app(req('/__acceptance/enter','POST','','code='+code,{'content-type':'application/x-www-form-urlencoded'}));assert.equal(entry.status,303);const cookie=entry.headers.get('set-cookie').split(';')[0];const page=await app(req('/','GET',cookie));assert.equal(page.status,200);assert.match(page.headers.get('x-robots-tag'),/noindex/);assert.equal(page.headers.get('cache-control'),'no-store');assert.equal((await app(req('/account/progress','GET',cookie))).status,403);const login=await app(req('/account/login/start','POST',cookie,'{}',{'content-type':'application/json'}));assert.equal(login.status,200);assert.match(login.headers.get('set-cookie'),/Secure; HttpOnly; SameSite=Strict/);assert.equal(f.db.prepare('SELECT count(*) n FROM user_login_challenge').get().n,1);const other=createProtectedHttpsAcceptance({...config,db:f.binding()});for(let i=0;i<5;i++)assert.equal((await other(req('/account/login/start','POST',cookie,'{}',{'content-type':'application/json'}))).status,200);assert.equal((await app(req('/account/login/start','POST',cookie,'{}',{'content-type':'application/json'}))).status,429);assert.equal(f.db.prepare('SELECT count(*) n FROM user_login_challenge').get().n,6);});
test('protected HTTPS account end-to-end with synthetic signed identity, revision and logout across instances',async t=>{const f=fixture(t),id='123-fixture.apps.googleusercontent.com',email='fixture@gmail.com';const kp=await crypto.subtle.generateKey({name:'RSASSA-PKCS1-v1_5',modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'},true,['sign','verify']);const jwk={...await crypto.subtle.exportKey('jwk',kp.publicKey),kid:'fixture-key',alg:'RS256',use:'sig'};const fetchKeys=async url=>{assert.equal(url,'https://www.googleapis.com/oauth2/v3/certs');return Response.json({keys:[jwk]},{headers:{'cache-control':'public, max-age=30'}})};const cfg={origin,db:f.binding(),clientId:id,testEmails:[email],invitationDigest:digest,signingKey:'b'.repeat(64),clock:()=>start,fetchKeys,enableSyntheticAcceptance:true};const a=createProtectedHttpsAcceptance(cfg),b=createProtectedHttpsAcceptance({...cfg,db:f.binding()});const req=(path,method='GET',cookie='',body,extra={})=>new Request(origin+path,{method,headers:{origin,cookie,...extra},...(body!==undefined?{body}:{})});const cookieOf=(res,i=0)=>res.headers.getSetCookie()[i].split(';')[0];const enter=await a(req('/__acceptance/enter','POST','','code='+code,{'content-type':'application/x-www-form-urlencoded'}));const gate=cookieOf(enter);const json={'content-type':'application/json'};const challenge=await a(req('/account/login/start','POST',gate,'{}',json)),nonce=(await challenge.json()).nonce,binding=cookieOf(challenge);const b64=x=>Buffer.from(x).toString('base64url');const input=b64(JSON.stringify({alg:'RS256',kid:jwk.kid,typ:'JWT'}))+'.'+b64(JSON.stringify({iss:'https://accounts.google.com',aud:id,sub:'fixture-subject',iat:start,exp:start+3600,nonce,email,email_verified:true}));const credential=input+'.'+b64(await crypto.subtle.sign('RSASSA-PKCS1-v1_5',kp.privateKey,new TextEncoder().encode(input)));const finish=await b(req('/account/login/finish','POST',gate+'; '+binding,JSON.stringify({credential}),json));assert.equal(finish.status,200);assert.equal(finish.headers.getSetCookie().length,2);const session=cookieOf(finish,1),ctx=finish.headers.get('x-cine-session-context'),both=gate+'; '+session;assert.equal((await a(req('/account/progress','GET',session))).status,403);assert.equal((await a(req('/account/progress','GET',gate))).status,403);const initial=await a(req('/account/progress','GET',both));assert.equal(initial.status,200);const initialData=await initial.json();assert.equal(initialData.revision,0);const {createProgress}=await import('../src/progress-source.js');const codec=createProgress();const backup=codec.encodeBackup({...codec.empty(),watched:['title-a']});const headers={...json,'if-match':'0','x-cine-session-context':ctx};assert.equal((await b(req('/account/progress','POST',both,backup,headers))).status,200);assert.equal((await a(req('/account/progress','POST',both,backup,headers))).status,409);const privateExport=await b(req('/account/export','POST',both,'{}',headers));
 assert.equal(privateExport.status,200);assert.deepEqual((await privateExport.json()).progress.backup.watched,['title-a']);
 assert.equal((await a(req('/account/export','POST',session,'{}',headers))).status,403);
 assert.equal((await a(req('/account/logout','POST',both,'{}',{...json,'x-cine-session-context':ctx}))).status,200);assert.equal((await b(req('/account/progress','GET',both))).status,403);assert.equal(f.db.prepare('SELECT count(*) n FROM user_session').get().n,0);});
test('hot buckets suppress repeat database calls but a new instance must still consult the primary',async t=>{
 const f=fixture(t),db=f.binding(),run=db.batch;
 let calls=0,time=start;
 db.batch=async q=>{calls++;return run(q);};
 const create=()=>createHostedBudget(db,()=>time);
 const a=create();
 for(let n=0;n<6;n++)assert.equal(await a.reserve('entry'),true);
 for(let n=0;n<100;n++)assert.equal(await a.reserve('entry'),false);
 assert.equal(calls,6);
 const b=create();
 assert.equal(await b.reserve('entry'),false);assert.equal(calls,7);
 assert.equal(await b.reserve('entry'),false);assert.equal(calls,7);
 assert.equal(await b.reserve('read'),true);
 time+=60;assert.equal(await a.reserve('entry'),true);
 assert.equal(f.db.prepare("SELECT day_count FROM acceptance_budget WHERE bucket='entry'").get().day_count,7);
});
test('queued calls are bounded and invalid counter receipts never grant access',async()=>{
 const pending=[],db={prepare(){return {bind(){return {};}}},batch(){return new Promise(done=>pending.push(done));}};
 const a=createHostedBudget(db,()=>start);
 const attempts=Array.from({length:100},()=>a.reserve('entry'));
 assert.equal(pending.length,6);
 const row={bucket:'entry',minute:Math.floor(start/60),day:Math.floor(start/86400),minute_count:2,day_count:2};
 const bad=[{minute_count:7},{day_count:1},{day_count:61},{minute:0},{day:0},{day_count:null}];
 pending.forEach((done,i)=>done([{success:true,results:[{...row,...bad[i]}]}]));
 assert.equal((await Promise.all(attempts)).some(Boolean),false);
 const next=a.reserve('entry');
 pending.at(-1)([{success:true,results:[row]}]);
 assert.equal(await next,true);
});

test('separate signed synthetic clients resolve concurrent tracking, recover a receipt and revoke sessions',async t=>{
 const {createTrackingBridge}=await import('../src/private-tracking-bridge.js');
 const {createProgress}=await import('../src/progress-source.js');
 const {validatePrivateExport}=await import('../src/private-sync-receipts.js');
 const P=createProgress(),f=fixture(t),clientId='123-fixture.apps.googleusercontent.com',email='fixture@gmail.com';
 const keys=await crypto.subtle.generateKey({name:'RSASSA-PKCS1-v1_5',modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'},true,['sign','verify']);
 const jwk={...await crypto.subtle.exportKey('jwk',keys.publicKey),kid:'test',alg:'RS256',use:'sig'};
 const b64=x=>Buffer.from(x).toString('base64url');
 let time=start;
 async function connect(){
  const app=createProtectedHttpsAcceptance({origin,db:f.binding(),clientId,testEmails:[email],
   invitationDigest:digest,signingKey:'c'.repeat(64),clock:()=>time,enableSyntheticAcceptance:true,
   fetchKeys:async()=>Response.json({keys:[jwk]},{headers:{'cache-control':'max-age=60'}})});
  const jar=new Map();
  let lost=false,writes=0;
  async function send(path,options={}){
   const headers={...options.headers,origin,cookie:[...jar.values()].join('; ')};
   const r=await app(new Request(origin+path,{...options,headers}));
   for(const item of r.headers.getSetCookie()){
    const cookie=item.split(';')[0],name=cookie.split('=')[0];
    if(cookie.endsWith('='))jar.delete(name);else jar.set(name,cookie);
   }
   if(path==='/account/progress'&&options.method==='POST'){
    writes++;if(lost){lost=false;throw Error('Receipt lost');}
   }
   return r;
  }
  const enter=await send('/__acceptance/enter',{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded'},body:'code='+code});
  assert.equal(enter.status,303);
  assert.equal((await send('/private-signin')).status,200);
  const transport=privateTransport(send,['POST /account/login/start','POST /account/login/finish',
   'GET /account/progress','POST /account/progress','HEAD /account/progress','POST /account/export',
   'POST /account/revoke-sessions'],{setTimeout,clearTimeout,addEventListener(){}});
  const post=(path,value,ctx)=>transport(path,{method:'POST',headers:{'content-type':'application/json',...(ctx?{'x-cine-session-context':ctx}:{})},body:JSON.stringify(value)});
  const challenge=await post('/account/login/start',{});
  const {nonce}=await challenge.json();
  const input=b64(JSON.stringify({alg:'RS256',kid:'test'}))+'.'+b64(JSON.stringify({
   iss:'https://accounts.google.com',aud:clientId,sub:'user-1',iat:time,exp:time+3600,email,email_verified:true,nonce}));
  const signed=await crypto.subtle.sign('RSASSA-PKCS1-v1_5',keys.privateKey,new TextEncoder().encode(input));
  const finish=await post('/account/login/finish',{credential:input+'.'+b64(signed)});
  assert.equal(finish.status,200);assert.equal((await send('/private-signin')).status,403);
  const bridge=await createTrackingBridge(P,transport);
  const ctx=bridge.sessionContext();
  return {bridge,ctx,lose:()=>lost=true,writes:()=>writes,
   probe:()=>transport('/account/progress',{method:'HEAD',headers:{'x-cine-session-context':ctx}}),
   command:(path,body)=>post('/account/'+path,body,ctx),
   mark:id=>bridge.run(()=>{const raw=bridge.storage.getItem(P.key);P.commit(bridge.storage,raw,P.track(P.decode(raw),'title',id,true));})};
 }
 const a=await connect(),b=await connect();
 assert.notEqual(a.ctx,b.ctx);
 assert.equal((await a.probe()).status,204);
 await a.mark('first');
 await assert.rejects(b.mark('second'));
 const review=await b.bridge.exportReview();
 assert.deepEqual(P.parseBackup(review.remote).watched,['first']);
 assert.deepEqual(P.parseBackup(review.draft).watched,['second']);
 await b.bridge.resolveDraft('discard',true);
 b.lose();await assert.rejects(b.mark('second'));
 await b.bridge.resolveDraft('retry',true);
 assert.equal(b.writes(),2);
 await a.bridge.refresh();
 const backup=P.encodeBackup(P.decode(a.bridge.storage.getItem(P.key)));
 assert.deepEqual(P.parseBackup(backup).watched,['first','second']);
 validatePrivateExport(P,await (await a.command('export',{})).json(),{revision:2,backup});
 time+=301;assert.equal((await b.command('export',{})).status,403);
 const c=await connect();
 assert.equal((await c.command('revoke-sessions',{confirmation:'SIGN OUT EVERYWHERE'})).status,200);
 for(const client of [a,b,c]){
  assert.equal((await client.probe()).status,403);
  await client.bridge.refresh();assert.equal(client.bridge.state().mode,'denied');
 }
 assert.equal(f.db.prepare('SELECT revision FROM user_progress').get().revision,2);
});

async function uploadFixture(t){
 const f=fixture(t),token='a'.repeat(64),account='e'.repeat(64);
 const app=createProtectedHttpsAcceptance({origin,db:f.binding(),clientId:'123-fixture.apps.googleusercontent.com',
  testEmails:['fixture@gmail.com'],invitationDigest:digest,signingKey:'c'.repeat(64),clock:()=>start,
  enableSyntheticAcceptance:true,fetchKeys:async()=>{throw Error('Unexpected provider call');}});
 // Seed a synthetic active session to isolate the upload path. Signed identity
 // and credential exchange are covered separately by the multi-client test.
 f.db.prepare('INSERT INTO user_account VALUES(?,?,?)').run(account,'upload-test',start);
 f.db.prepare('INSERT INTO user_session VALUES(?,?,?,?)').run(
  Buffer.from(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token))).toString('hex'),account,start,start+600);
 const invitation=body=>app(new Request(origin+'/__acceptance/enter',{method:'POST',duplex:'half',body,
  headers:{origin,'content-type':'application/x-www-form-urlencoded'}}));
 const entered=await invitation('code='+code);
 assert.equal(entered.status,303);
 const cookie=entered.headers.get('set-cookie').split(';')[0]+'; __Host-cineorder-user-session='+token;
 const read=await app(new Request(origin+'/account/progress',{headers:{cookie}}));
 assert.equal(read.status,200);
 const context=read.headers.get('x-cine-session-context');
 const send=(path,options)=>app(new Request(origin+path,{...options,duplex:'half',
  headers:{cookie,origin,'x-cine-session-context':context,...options.headers}}));
 const transport=privateTransport(send,['POST /account/progress','POST /account/export','GET /account/progress'],
  {setTimeout,clearTimeout,addEventListener(){}},{'/account/progress':2001024,'/account/export':1004096});
 const post=(body,rev,headers={})=>transport('/account/progress',{method:'POST',body,
  headers:{'content-type':'application/json','if-match':String(rev),...headers}});
 return {post,transport,invitation,db:f.db};
}
test('one million byte canonical progress survives a second write, conflict, export and one-byte overflow',async t=>{
 const {post,transport,db}=await uploadFixture(t);
 const P=(await import('../src/progress-source.js')).createProgress();
 const watched=Array.from({length:7515},(_,i)=>String(i).padEnd(125,'x'));
 const encode=()=>P.encodeBackup({...P.empty(),watched});
 const gap=1000000-Buffer.byteLength(encode());
 const add=Math.ceil(gap/136);
 let remaining=gap-8*add;
 for(let i=0;i<add;i++){
  const size=Math.ceil(remaining/(add-i));
  watched.push(String.fromCharCode(97+i).repeat(size));remaining-=size;
 }
 const first=encode();
 assert.equal(Buffer.byteLength(first),1000000);
 const initial=await post(first,0);
 assert.equal(initial.status,200);assert.equal((await initial.json()).backup,first);
 watched.reverse();const second=encode();
 const saved=await post(second,1);
 assert.equal(saved.status,200);assert.equal((await saved.json()).revision,2);
 const conflict=await post(first,1);
 assert.equal(conflict.status,409);assert.equal((await conflict.json()).backup,second);
 assert.equal((await post(first+' ',2)).status,403);
 assert.equal((await post(first,2,{'content-encoding':'gzip'})).status,403);
 const result=await transport('/account/export',{method:'POST',headers:{'content-type':'application/json'},body:'{}'});
 assert.equal(result.status,200);assert.equal(JSON.stringify((await result.json()).progress.backup,null,2),second);
 assert.equal((await (await transport('/account/progress')).json()).backup,second);
 assert.equal(db.prepare('SELECT revision FROM user_progress').get().revision,2);
});
test('a stalled invitation or partial upload times out even when stream cancellation stalls',async t=>{
 const {post,invitation,db}=await uploadFixture(t);
 t.mock.timers.enable({apis:['setTimeout']});
 let cancellations=0;
 for(const enter of [true,false]){
  let started;
  const reading=new Promise(resolve=>started=resolve);
  const body=new ReadableStream({
   start(c){c.enqueue(new TextEncoder().encode(enter?'code='+code:'{"version":1}'));},
   pull(){started();},
   cancel(){cancellations++;return new Promise(()=>{});}
  },{highWaterMark:0});
  const pending=enter?invitation(body):post(body,0);
  await reading;
  t.mock.timers.tick(15000);
  const response=await pending;
  assert.equal(response.status,503);assert.equal(response.headers.has('set-cookie'),false);
 }
 assert.equal(cancellations,2);
 assert.equal(db.prepare('SELECT count(*) n FROM user_progress').get().n,0);
});
