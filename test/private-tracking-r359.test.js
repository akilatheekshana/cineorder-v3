import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {createProgress} from '../src/progress-source.js';
import {createTrackingBridge,privateTrackingClient} from '../src/private-tracking-bridge.js';
import {guardPrivateAccount} from '../src/private-account-abuse.js';
import {createPrivateAccountApp} from '../src/private-account-app.js';
import worker from '../src/worker.js';
const P=createProgress(),ctx='a'.repeat(64),other='b'.repeat(64),origin='http://localhost:8787';
function fixture(){let data={revision:0,backup:P.encodeBackup(P.empty())},context=ctx,failure=null,calls=[];const fetcher=async(path,o)=>{assert.equal(path,'/account/progress');assert.equal(o.credentials,'same-origin');calls.push(o);if(failure==='network')throw Error('network');if(failure==='rate')return Response.json({}, {status:429});if(o.headers['x-cine-session-context']&&o.headers['x-cine-session-context']!==context)return Response.json({}, {status:403});if(o.method==='POST'){if(Number(o.headers['if-match'])!==data.revision)return Response.json({...data,status:'conflict'},{status:409,headers:{'x-cine-session-context':context}});data={revision:data.revision+1,backup:P.encodeBackup(P.parseBackup(o.body))};}return Response.json(o.method==='POST'?{...data,status:'saved'}:data,{headers:{'x-cine-session-context':context}});};return {fetcher,calls,data:()=>data,remote:v=>data={revision:data.revision+1,backup:P.encodeBackup(v)},switch:()=>context=other,fail:v=>failure=v};}
const change=(bridge,fn,bulk=false)=>bridge.run(()=>{const raw=bridge.storage.getItem(P.key);P.commit(bridge.storage,raw,fn(P.decode(raw)),{bulk});});
test('original codec operations save title, episodes, status, saved guide, order, route, collection and reset through revision CAS',async()=>{const f=fixture(),b=await createTrackingBridge(P,f.fetcher);const operations=[v=>P.track(v,'title','movie',true),v=>P.track(v,'episode','ep1',true),v=>P.track(v,'status','movie','watching'),v=>P.mutate(v,'saved','guide',true),v=>P.mutate(v,'orders','guide','chronological'),v=>P.routeChange(v,'guide','save',['movie']),v=>P.collectionChange(v,'list','create','My list'),v=>P.collectionChange(v,'list','add','movie')];for(const op of operations)await change(b,op);const result=P.parseBackup(f.data().backup);assert.deepEqual(result.watched,['movie']);assert.deepEqual(P.tracking(result).episodes,['ep1']);assert.equal(P.tracking(result).statuses.movie,'watching');assert.deepEqual(result.saved,['guide']);assert.equal(result.orders.guide,'chronological');assert.deepEqual(P.routes(result).items.guide,['movie']);assert.deepEqual(P.collections(result).items.list.ids,['movie']);assert.equal(f.data().revision,8);await change(b,()=>P.empty(),true);assert.equal(f.data().revision,9);const previous=P.readSnapshot(b.storage.getItem(P.recoveryKey));await change(b,()=>P.decode(previous),true);assert.equal(f.data().revision,10);assert.deepEqual(P.parseBackup(f.data().backup).watched,['movie']);assert.ok(f.calls.slice(1).every(o=>o.headers['x-cine-session-context']===ctx));});
test('no-op and failed local mutation never upload, arbitrary storage access denied',async()=>{const f=fixture(),b=await createTrackingBridge(P,f.fetcher);await change(b,v=>v);await assert.rejects(b.run(()=>{b.storage.setItem(P.key,JSON.stringify({...P.empty(),watched:['a']}));throw Error('stop');}));assert.equal(f.calls.length,1);assert.deepEqual(P.decode(b.storage.getItem(P.key)).watched,[]);assert.throws(()=>b.storage.getItem('guest-secret'));assert.throws(()=>b.storage.setItem(P.key,'{}'));});
test('stale CAS preserves actual base, local draft and remote; blocks retries',async()=>{const f=fixture(),b=await createTrackingBridge(P,f.fetcher);f.remote({...P.empty(),watched:['remote']});await assert.rejects(change(b,v=>P.track(v,'title','local',true)));assert.equal(b.state().mode,'conflict');assert.deepEqual(P.decode(b.storage.getItem(P.key)).watched,['remote']);await assert.rejects(change(b,v=>v));const r=await b.exportReview();assert.deepEqual(P.parseBackup(r.base).watched,[]);assert.deepEqual(P.parseBackup(r.draft).watched,['local']);assert.deepEqual(P.parseBackup(r.remote).watched,['remote']);assert.equal(f.data().revision,1);});
test('network and rate failures preserve review draft without automatic retry',async()=>{for(const type of ['network','rate']){const f=fixture(),b=await createTrackingBridge(P,f.fetcher);f.fail(type);await assert.rejects(change(b,v=>P.track(v,'title','local',true)));assert.equal(b.state().mode,'paused');assert.equal(f.data().revision,0);assert.equal(f.calls.length,2);f.fail(null);assert.deepEqual(P.parseBackup((await b.exportReview()).draft).watched,['local']);}});
test('session switch denies write and clears account and review data',async()=>{const f=fixture(),b=await createTrackingBridge(P,f.fetcher);f.switch();await assert.rejects(change(b,v=>P.track(v,'title','local',true)));assert.equal(b.state().mode,'denied');assert.throws(()=>b.storage.getItem(P.key));await assert.rejects(b.exportReview());assert.equal(f.data().revision,0);});
test('focus refresh picks up remote changes without upload and clears recovery',async()=>{const f=fixture(),b=await createTrackingBridge(P,f.fetcher);await change(b,v=>P.track(v,'title','a',true),true);assert.ok(b.storage.getItem(P.recoveryKey));f.remote({...P.empty(),watched:['b']});assert.equal(await b.refresh(),true);assert.deepEqual(P.decode(b.storage.getItem(P.key)).watched,['b']);assert.equal(b.storage.getItem(P.recoveryKey),null);assert.equal(f.calls.filter(x=>x.method==='POST').length,1);});
test('rate guard caps route requests and active calls without trusting headers',async()=>{let now=0,count=0;const g=guardPrivateAccount(async()=>{count++;return new Response('ok')},{clock:()=>now,limits:{start:2,finish:2,read:2,write:2,other:2},maxActive:1});const r=(path='/account/login/start')=>new Request(origin+path,{method:'POST',headers:{'x-forwarded-for':String(Math.random())}});assert.equal((await g(r())).status,200);assert.equal((await g(r())).status,200);assert.equal((await g(r())).status,429);assert.equal(count,2);assert.equal((await g(r('/account/login/finish'))).status,200);now=60;assert.equal((await g(r())).status,200);now=59;assert.equal((await g(r())).status,429);let release;const gate=guardPrivateAccount(()=>new Promise(resolve=>release=resolve),{maxActive:1});const first=gate(r());assert.equal((await gate(r())).status,429);release(new Response('ok'));assert.equal((await first).status,200);});
test('private tracking HTML and script are isolated, original public and guest asset bytes unchanged',async()=>{new vm.Script(privateTrackingClient);const app=createPrivateAccountApp({db:{prepare(){throw Error('unused')},batch(){throw Error('unused')}},clientId:'123-fixture.apps.googleusercontent.com',testEmails:['fixture@gmail.com'],enableLocalAcceptance:true});const req=p=>new Request(origin+p);const page=await app(req('/private-tracking/title-directory'));assert.equal(page.status,200);const html=await page.text();assert.match(html,/PRIVATE LOCAL ACCOUNT TRACKING/);assert.match(html,/src="\/private-tracking.js"/);assert.doesNotMatch(html,/src="\/assets\/foundation.js"/);assert.equal((await app(req('/private-tracking.js'))).status,200);assert.equal((await worker.fetch(req('/private-tracking.js'))).status,404);assert.equal(await (await app(req('/assets/foundation.js'))).text(),await (await worker.fetch(req('/assets/foundation.js'))).text());assert.equal((await app(req('/private-tracking/assets/foundation.js'))).status,403);assert.equal((await app(new Request('https://cineorder.top/private-tracking/title-directory'))).status,403);});
test('page invalidation during a pending write cannot restore private memory',async()=>{const f=fixture();let resolve;const fetcher=(path,o)=>o.method==='POST'?new Promise(r=>{resolve=async()=>r(await f.fetcher(path,o));}):f.fetcher(path,o);const b=await createTrackingBridge(P,fetcher);const pending=change(b,v=>P.track(v,'title','a',true));await new Promise(r=>setImmediate(r));b.invalidate();await resolve();await assert.rejects(pending);assert.equal(b.state().mode,'denied');assert.equal(b.state().revision,null);assert.throws(()=>b.storage.getItem(P.key));});
test('page invalidation before an awaited operation finishes never submits an empty snapshot',async()=>{const f=fixture(),b=await createTrackingBridge(P,f.fetcher);let finish;const pending=b.run(async()=>{const raw=b.storage.getItem(P.key);P.commit(b.storage,raw,P.track(P.decode(raw),'title','movie',true));await new Promise(r=>finish=r);});b.invalidate();finish();await assert.rejects(pending);assert.equal(f.calls.length,1);assert.equal(f.data().revision,0);assert.equal(b.state().mode,'denied');});
async function interrupted(f,fetcher=f.fetcher){
 const b=await createTrackingBridge(P,fetcher);
 f.fail('network');
 await assert.rejects(change(b,v=>P.track(v,'title','draft',true),true));
 f.fail(null);return b;
}
test('explicit retry checks session first, writes once and retains bulk recovery',async()=>{
 const f=fixture(),b=await interrupted(f);
 await assert.rejects(b.resolveDraft('retry',false));
 await assert.rejects(b.resolveDraft('unknown',true));
 assert.equal(f.calls.length,2);
 const request=b.resolveDraft('retry',true);
 await assert.rejects(b.resolveDraft('retry',true));
 await request;
 assert.deepEqual(f.calls.map(x=>x.method??'GET'),['GET','POST','GET','POST']);
 assert.equal(f.calls.at(-1).headers['if-match'],'0');
 assert.equal(b.state().dirty,false);
 assert.deepEqual(P.parseBackup(f.data().backup).watched,['draft']);
 assert.deepEqual(P.decode(P.readSnapshot(b.storage.getItem(P.recoveryKey))).watched,[]);
});
test('matching server copy after lost receipt restores bulk undo without replay',async()=>{
 for(const check of ['retry','refresh']){
  const f=fixture(),b=await createTrackingBridge(P,async(p,o)=>{
   const response=await f.fetcher(p,o);
   if(o.method==='POST')throw Error('Receipt lost after commit');
   return response;
  });
  await assert.rejects(change(b,v=>P.track(v,'title','draft',true),true));
  assert.equal(f.data().revision,1);
  if(check==='retry')await b.resolveDraft(check,true);else await b.refresh();
  assert.equal(f.calls.length,3);assert.equal(f.calls.at(-1).method,undefined);
  assert.equal(b.state().mode,'ready');
  assert.deepEqual(P.decode(P.readSnapshot(b.storage.getItem(P.recoveryKey))).watched,[]);
 }
});
test('changed account revision requires review and fresh explicit discard never uploads',async()=>{
 const f=fixture(),b=await interrupted(f);
 f.remote({...P.empty(),watched:['other']});
 await b.resolveDraft('retry',true);
 assert.equal(b.state().mode,'conflict');
 await assert.rejects(b.resolveDraft('retry',true));
 assert.deepEqual(P.parseBackup((await b.exportReview()).draft).watched,['draft']);
 f.remote({...P.empty(),watched:['latest']});
 f.fail('network');await assert.rejects(b.resolveDraft('discard',true));
 assert.equal(b.state().dirty,true);f.fail(null);
 await b.resolveDraft('discard',true);
 assert.deepEqual(P.decode(b.storage.getItem(P.key)).watched,['latest']);
 assert.equal(b.state().dirty,false);
 assert.equal(f.calls.filter(o=>o.method==='POST').length,1);
});
test('a competing save between preflight and retry wins without losing the draft',async()=>{
 const f=fixture();let race=false;
 const b=await interrupted(f,async(p,o)=>{
  if(race&&o.method==='POST')f.remote({...P.empty(),watched:['winner']});
  return f.fetcher(p,o);
 });
 race=true;await assert.rejects(b.resolveDraft('retry',true));
 assert.equal(b.state().mode,'conflict');
 const review=await b.exportReview();
 assert.deepEqual(P.parseBackup(review.draft).watched,['draft']);
 assert.deepEqual(P.parseBackup(review.remote).watched,['winner']);
});
test('invalidated or switched session during recovery clears account memory and prevents replay',async()=>{
 for(const scenario of ['switch','closed']){
  const f=fixture();let close=false;
  const b=await interrupted(f,async(p,o)=>{
   const result=await f.fetcher(p,o);
   if(close)b.invalidate();
   return result;
  });
  if(scenario==='switch')f.switch();else close=true;
  await assert.rejects(b.resolveDraft('retry',true));
  assert.equal(b.state().mode,'denied');assert.equal(b.state().dirty,false);
  assert.equal(f.calls.filter(o=>o.method==='POST').length,1);
 }
});
test('a device conflict invalidates stale undo before returning to account tracking',async()=>{
 const f=fixture(),b=await createTrackingBridge(P,f.fetcher);
 await change(b,v=>P.track(v,'title','first',true),true);
 assert.ok(b.storage.getItem(P.recoveryKey));
 f.remote({...P.empty(),watched:['newer']});
 await assert.rejects(change(b,v=>P.track(v,'title','second',true)));
 await b.resolveDraft('discard',true);
 assert.equal(b.storage.getItem(P.recoveryKey),null);
 assert.deepEqual(P.decode(b.storage.getItem(P.key)).watched,['newer']);
});
test('another rate limit during retry preserves all review copies and bulk recovery',async()=>{
 const f=fixture();let limited=true;
 const b=await interrupted(f,async(p,o)=>o.method==='POST'&&limited?Response.json({},{status:429}):f.fetcher(p,o));
 await assert.rejects(b.resolveDraft('retry',true));
 const copies=await b.exportReview();
 assert.deepEqual(P.parseBackup(copies.draft).watched,['draft']);
 assert.equal(copies.base,copies.remote);
 assert.equal(f.data().revision,0);
 limited=false;await b.resolveDraft('retry',true);
 assert.equal(f.data().revision,1);
 assert.ok(b.storage.getItem(P.recoveryKey));
});
test('private tracking never reads the guest search or local inventory and keeps the original guest controls',async()=>{
 const app=createPrivateAccountApp({db:{prepare(){throw Error()},batch(){throw Error()}},clientId:'123-fixture.apps.googleusercontent.com',testEmails:['fixture@gmail.com'],enableLocalAcceptance:true});
 assert.doesNotMatch(privateTrackingClient,/sessionStorage|window\.localStorage|globalThis\.localStorage|setupSearchBookmarks|setupDeviceDataReview/);
 for(const [path,id] of [['/search?q=star%20wars','search-bookmarks'],['/data-vault','device-data-review']]){
  const guest=await (await app(new Request(origin+path))).text();
  assert.ok(guest.includes('id="'+id+'"'));
  const response=await app(new Request(origin+'/private-tracking'+path));
  assert.equal(response.status,200);
  const html=await response.text();
  assert.ok(!html.includes('id="'+id+'"'));
  assert.match(html,/id="check-session"/);
  assert.match(html,/src="\/private-tracking.js"/);
 }
});
