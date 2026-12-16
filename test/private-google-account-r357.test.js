import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {createPrivateGoogleClient} from '../src/google-private-verifier.js';
import {createPrivateAccountApp} from '../src/private-account-app.js';
import {createProgress} from '../src/progress-source.js';
import {accountClient,accountPage} from '../src/private-account-interface.js';
import vm from 'node:vm';
const id='123-fixture.apps.googleusercontent.com',email='fixture@gmail.com',now=1800000000,nonce='1'.repeat(64),origin='http://localhost:8787';
const kp=await crypto.subtle.generateKey({name:'RSASSA-PKCS1-v1_5',modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'},true,['sign','verify']);
const jwk={...await crypto.subtle.exportKey('jwk',kp.publicKey),kid:'fixture-key',alg:'RS256',use:'sig'};
const b64=x=>Buffer.from(x).toString('base64url');
async function token(patch={},header={}){const head=b64(JSON.stringify({alg:'RS256',kid:jwk.kid,typ:'JWT',...header})),body=b64(JSON.stringify({iss:'https://accounts.google.com',aud:id,sub:'fixture-subject',iat:now,exp:now+3600,nonce,email,email_verified:true,...patch})),input=head+'.'+body;return input+'.'+b64(await crypto.subtle.sign('RSASSA-PKCS1-v1_5',kp.privateKey,new TextEncoder().encode(input)));}
function fixture(){let count=0,at=now,keys=[jwk];const fetchKeys=async(u,o)=>{count++;assert.equal(u,'https://www.googleapis.com/oauth2/v3/certs');assert.equal(o.redirect,'error');assert.equal(o.credentials,'omit');return Response.json({keys},{headers:{'cache-control':'public, max-age=30'}});};const clock=()=>at;return {fetchKeys,clock,client:createPrivateGoogleClient({clientId:id,testEmails:[email],fetchKeys,clock}),count:()=>count,advance:n=>at+=n,setKeys:v=>keys=v};}
const verify=(f,t)=>f.client.verifyIdToken({idToken:t,audience:id});
test('real RSA SHA256 signature verified and key cached',async()=>{const f=fixture();assert.equal((await verify(f,await token())).getPayload().sub,'fixture-subject');await verify(f,await token());assert.equal(f.count(),1);f.advance(31);await verify(f,await token());assert.equal(f.count(),2);});
test('modified payload, signature, algorithm and attacker-supplied key URLs rejected',async()=>{const f=fixture(),t=await token(),[h,p,s]=t.split('.');for(const invalid of [h+'.'+b64(JSON.stringify({sub:'attacker'}))+'.'+s,h+'.'+p+'.'+b64(Buffer.alloc(256)),await token({},{alg:'none'}),await token({},{jku:'https://attacker.invalid'})])await assert.rejects(verify(f,invalid));});
test('wrong audience, issuer, expiry, nonce, email and unapproved account rejected',async()=>{const f=fixture();for(const patch of [{aud:'wrong'},{azp:'wrong'},{iss:'https://evil.invalid'},{exp:now},{iat:now-361},{iat:now+61},{nonce:'bad'},{sub:''},{email_verified:false},{email:'other@gmail.com'}])await assert.rejects(verify(f,await token(patch)));});
test('unknown keys fail closed; refreshing is throttled; duplicate or invalid keys rejected',async()=>{const f=fixture();await assert.rejects(verify(f,await token({},{kid:'unknown'})));await assert.rejects(verify(f,await token({},{kid:'unknown2'})));assert.equal(f.count(),1);f.advance(31);f.setKeys([jwk,jwk]);await assert.rejects(verify(f,await token()));assert.equal(f.count(),2);});
test('empty test allowlist rejected; local-only app held by default',()=>{assert.throws(()=>createPrivateGoogleClient({clientId:id,testEmails:[]}));assert.throws(()=>createPrivateAccountApp({}));assert.throws(()=>accountPage('<script>'));new vm.Script(accountClient);});
test('integrated local HTTP with real signature, challenge binding and persistent progress',async()=>{const f=fixture(),db=new DatabaseSync(':memory:');db.exec('PRAGMA foreign_keys=ON');db.exec(readFileSync(new URL('../database/account-migrations/001-user-accounts.sql',import.meta.url),'utf8'));const shim={prepare(sql){return {bind(...params){return {sql,params}}}},async batch(ss){db.exec('BEGIN IMMEDIATE');try{const r=ss.map(s=>({success:true,results:db.prepare(s.sql).all(...s.params)}));db.exec('COMMIT');return r;}catch(e){db.exec('ROLLBACK');throw e;}}};try{const app=createPrivateAccountApp({db:shim,clientId:id,testEmails:[email],enableLocalAcceptance:true,fetchKeys:f.fetchKeys,clock:f.clock});const req=(path,{method='GET',cookie='',body,headers={}}={})=>new Request(origin+path,{method,headers:{origin,'content-type':'application/json',cookie,...headers},...(body===undefined?{}:{body:JSON.stringify(body)})});const page=await app(req('/'));assert.equal(page.status,200);assert.match(await page.text(),/PRIVATE LOCAL ACCEPTANCE/);assert.doesNotMatch(page.headers.get('content-security-policy'),/accounts.google.com/);assert.match((await app(req('/private-signin'))).headers.get('content-security-policy'),/accounts.google.com\/gsi\/client/);assert.equal((await app(new Request('https://cineorder.top/'))).status,403);assert.equal((await app(req('/account/login/start',{method:'POST',body:{},headers:{'sec-fetch-site':'cross-site'}}))).status,403);const start=await app(req('/account/login/start',{method:'POST',body:{}})),challenge=await start.json(),binding=start.headers.getSetCookie()[0].split(';')[0];assert.equal(start.status,200);const credential=await token({nonce:challenge.nonce});const finish=await app(req('/account/login/finish',{method:'POST',cookie:binding,body:{credential}}));assert.equal(finish.status,200);const session=finish.headers.getSetCookie()[1].split(';')[0],ctx=finish.headers.get('x-cine-session-context');assert.match(ctx,/^[a-f0-9]{64}$/);assert.match(finish.headers.getSetCookie()[1],/Secure; HttpOnly; SameSite=Strict/);assert.equal((await app(req('/account/login/finish',{method:'POST',cookie:binding,body:{credential}}))).status,403);const backup=createProgress().encodeBackup({...createProgress().empty(),watched:['title-a']});const put=await app(new Request(origin+'/account/progress',{method:'POST',headers:{origin,cookie:session,'content-type':'application/json','if-match':'0','x-cine-session-context':ctx},body:backup}));assert.equal(put.status,200);assert.equal((await app(req('/account/progress',{cookie:session}))).status,200);assert.equal(db.prepare('SELECT COUNT(*) n FROM user_progress').get().n,1);assert.equal((await app(req('/account/logout',{method:'POST',cookie:session,body:{},headers:{'x-cine-session-context':ctx}}))).status,200);assert.equal((await app(req('/account/progress',{cookie:session}))).status,403);}finally{db.close();}});

test('private local launch fails closed before opening unsafe or unapproved storage',async()=>{const {startPrivateAccountLocal}=await import('../scripts/private-account-local.js');const {mkdtempSync,rmSync,chmodSync,writeFileSync,existsSync}=await import('node:fs');const {tmpdir}=await import('node:os');const {join}=await import('node:path');const root=mkdtempSync(join(tmpdir(),'cine-private-account-'));try{const path=join(root,'account.sqlite'),config={clientId:id,testEmails:[email],databasePath:path};assert.throws(()=>startPrivateAccountLocal(config));assert.equal(existsSync(path),false);if(process.platform==='win32'||process.getuid?.()===0){assert.throws(()=>startPrivateAccountLocal({...config,ownerRuntimeApproved:true}));assert.equal(existsSync(path),false);return;}chmodSync(root,0o755);assert.throws(()=>startPrivateAccountLocal({...config,ownerRuntimeApproved:true}),/Private storage parent/);assert.equal(existsSync(path),false);chmodSync(root,0o700);writeFileSync(path,'fixture',{mode:0o644});assert.throws(()=>startPrivateAccountLocal({...config,ownerRuntimeApproved:true}),/Unsafe private database file/);assert.equal(existsSync(path+'.acceptance-lock'),false);assert.equal(readFileSync(path,'utf8'),'fixture');}finally{rmSync(root,{recursive:true,force:true});}});
test('even signed duplicate identity or header fields are rejected after Unicode unescaping',async()=>{
 const f=fixture(),[head,body]=(await token()).split('.');
 for(const [index,field] of [[0,'"alg":"RS256",'],[1,'"su\\u0062":"alternate",']]){
  const pieces=[head,body];
  pieces[index]=b64('{'+field+Buffer.from(pieces[index],'base64url').toString().slice(1));
  const input=pieces.join('.');
  const signature=await crypto.subtle.sign('RSASSA-PKCS1-v1_5',kp.privateKey,new TextEncoder().encode(input));
  await assert.rejects(verify(f,input+'.'+b64(signature)));
 }
});
test('ambiguous provider keys, partial key responses, oversized metadata and clock rollback fail closed',async()=>{
 const signed=await token(),valid=JSON.stringify({keys:[jwk]});
 for(const [raw,status] of [[valid.replace('"keys":','"keys":[],"keys":'),200],[valid,206],[valid+' '.repeat(65536),200],[JSON.stringify({keys:[{...jwk,p:'private'}]}),200]]){
  const client=createPrivateGoogleClient({clientId:id,testEmails:[email],clock:()=>now,fetchKeys:async()=>new Response(raw,{status,headers:{'content-type':'application/json'}})});
  await assert.rejects(client.verifyIdToken({idToken:signed,audience:id}));
 }
 const f=fixture();await verify(f,signed);f.advance(-1);await assert.rejects(verify(f,signed));
});
test('key retrieval cannot carry a token past expiry or mask a backward clock',async()=>{
 for(const delta of [2,-1]){
  let time=now;
  const client=createPrivateGoogleClient({clientId:id,testEmails:[email],clock:()=>time,fetchKeys:async()=>{
   time+=delta;
   return Response.json({keys:[jwk]},{headers:{'cache-control':'max-age=60'}});
  }});
  const signed=await token({exp:now+1});
  await assert.rejects(client.verifyIdToken({idToken:signed,audience:id}));
 }
});
test('ambiguous lifetimes and stale key responses permit no cached reuse',async()=>{
 const signed=await token();
 for(const [control,age] of [['max-age=900, max-age=300','0'],['max-age=60','1.5'],['max-age=60','60'],['no-store, max-age=60','0']]){
  let time=now,calls=0;
  const client=createPrivateGoogleClient({clientId:id,testEmails:[email],clock:()=>time,fetchKeys:async()=>{
   calls++;return Response.json({keys:[jwk]},{headers:{'cache-control':control,age}});
  }});
  await verify({client},signed);time+=16;await verify({client},signed);assert.equal(calls,2);
 }
});
test('even a valid signed nonce must be a scalar string',async()=>{
 const f=fixture();await assert.rejects(verify(f,await token({nonce:[nonce]})));
});
