import test from 'node:test';
import assert from 'node:assert/strict';
import {createProgress} from '../src/progress-source.js';
import {setupPrivateSync} from '../src/private-account-sync-ui.js';
import {createTrackingBridge} from '../src/private-tracking-bridge.js';
import {catalogueEdit,independentMigration} from '../src/private-catalogue-sync.js';
import {reconcileProgressModel} from '../src/progress-reconciliation.js';
import {isolatedUserAccountHttp} from '../src/user-account-http.js';
const P=createProgress(),ctx='a'.repeat(64),empty=P.encodeBackup(P.empty()),encode=watched=>P.encodeBackup({...P.empty(),watched});
const inventory=[{id:'guide',label:'Guide',titles:[{id:'movie',label:'Movie',episodes:[]}]}];
function element(){return {value:'',textContent:'',checked:false,hidden:false,disabled:false,files:[],children:[],replaceChildren(...nodes){this.children=nodes;this.value=nodes[0]?.value??'';},append(...nodes){this.children.push(...nodes);if(this.children.length===1)this.value=this.children[0].value;}};}
function mock(operation,confirm=()=>false){const elements=new Map(),events={};const listen=(k,v)=>{const previous=events[k];events[k]=(...args)=>{previous?.(...args);return v(...args);};};const doc={addEventListener:listen,getElementById(id){if(!elements.has(id))elements.set(id,element());return elements.get(id);},createElement:element,querySelector:()=>({dataset:{}})};const get=id=>doc.getElementById(id);get('field').value='title';let data={revision:0,backup:empty},failure=null,posts=0;
 const response=(d,status=200,context=ctx)=>Response.json(d,{status,headers:{'x-cine-session-context':context}});
 const fetcher=async(path,o)=>{if(operation&&path!=='/account/progress')return operation(path,o,response);assert.equal(path,'/account/progress');if(o.method!=='POST')return response(data);posts++;if(failure==='lost-before')throw Error('network');if(failure==='rate')return response({},429);if(failure==='bad-conflict')return response({...data,status:'conflict'},409);if(failure==='wrong-context')return response({...data,status:'saved'},200,'b'.repeat(64));if(+o.headers['if-match']!==data.revision)return response({...data,status:'conflict'},409);data={revision:data.revision+1,backup:o.body};if(failure==='lost-after')throw Error('network');if(failure==='wrong-content')return response({...data,backup:empty,status:'saved'});if(failure==='wrong-status')return response({...data,status:'conflict'});return response({...data,status:'saved'});};
 return {get,events,posts:()=>posts,data:()=>data,fail:v=>failure=v,remote:watched=>data={revision:data.revision+1,backup:encode(watched)},fetcher,async init(){await setupPrivateSync(doc,P,inventory,independentMigration,reconcileProgressModel,catalogueEdit,fetcher,{confirm,addEventListener:listen});},async stage(){get('value').value='true';await get('edit').onclick();get('consent').checked=true;get('consent').onchange();},async save(){await get('save').onclick();}};}
test('manual lost receipt after real commit: refresh confirms saved data without retransmission',async()=>{const f=mock();await f.init();await f.stage();f.fail('lost-after');await f.save();assert.equal(f.get('save').disabled,true);assert.equal(f.get('consent').checked,false);assert.equal(f.get('discard').disabled,true);assert.match(f.get('status').textContent,/unconfirmed/);let warned=false;f.events.beforeunload({preventDefault(){warned=true;}});assert.ok(warned);f.get('consent').checked=true;await f.save();assert.equal(f.posts(),1);await f.get('refresh').onclick();assert.match(f.get('status').textContent,/matches the submitted draft/);assert.equal(f.data().revision,1);assert.equal(f.posts(),1);assert.match(f.get('revision').textContent,/revision 1$/);});
test('manual uncertain write and competing device preserve both edits via genuine base and new explicit consent',async()=>{const f=mock();await f.init();await f.stage();f.fail('lost-before');await f.save();f.remote(['other']);await f.get('refresh').onclick();assert.match(f.get('status').textContent,/common-base/);assert.equal(f.get('save').disabled,true);await f.get('resolve').onclick();assert.equal(f.get('consent').checked,false);f.fail(null);await f.save();assert.equal(f.posts(),1);f.get('consent').checked=true;await f.save();assert.equal(f.posts(),2);assert.deepEqual(P.parseBackup(f.data().backup).watched,['movie','other']);});
test('manual and automatic clients reject misleading successful and non-advancing conflict receipts',async()=>{for(const failure of ['wrong-content','wrong-status','bad-conflict','rate']){const f=mock();await f.init();await f.stage();f.fail(failure);await f.save();assert.match(f.get('status').textContent,/unconfirmed/);assert.equal(f.get('save').disabled,true);assert.equal(f.posts(),1);const g=mock(),b=await createTrackingBridge(P,g.fetcher);g.fail(failure);await assert.rejects(b.run(()=>b.storage.setItem(P.key,JSON.stringify({...P.empty(),watched:['movie']}))));assert.equal(b.state().mode,'paused');assert.equal(b.state().dirty,true);assert.deepEqual(P.parseBackup((await b.exportReview()).draft).watched,['movie']);}});
test('valid different session context clears both clients instead of retaining private draft',async()=>{const f=mock();await f.init();await f.stage();f.fail('wrong-context');await f.save();assert.equal(f.get('account').hidden,true);assert.equal(f.get('summary').textContent,'');assert.equal(f.get('save').disabled,true);const g=mock(),b=await createTrackingBridge(P,g.fetcher);g.fail('wrong-context');await assert.rejects(b.run(()=>b.storage.setItem(P.key,JSON.stringify({...P.empty(),watched:['movie']}))));assert.equal(b.state().mode,'denied');assert.throws(()=>b.storage.getItem(P.key));});
test('bounded request reader handles fragmented UTF-8, rejects oversized and invalid uploads before mutation',async()=>{const origin='https://fixture.invalid',token='f'.repeat(64),calls=[];const store={sessionActive:async()=>true,readProgress:async()=>({revision:0,backup:empty}),replaceProgress:async(...a)=>{calls.push(a);return {status:'saved',revision:1,backup:empty};}};const api=isolatedUserAccountHttp(store,origin),cookie='__Host-cineorder-user-session='+token,read=await api(new Request(origin+'/account/progress',{headers:{cookie}})),context=read.headers.get('x-cine-session-context');const headers={cookie,origin,'content-type':'application/json','if-match':'0','x-cine-session-context':context};
 const post=(body,extra={})=>api(new Request(origin+'/account/progress',{method:'POST',headers:{...headers,...extra},body,duplex:'half'}));const body=P.encodeBackup(P.collectionChange(P.empty(),'list','create','映画'));const bytes=new TextEncoder().encode(body);let i=0;const tiny=new ReadableStream({pull(c){if(i===bytes.length)c.close();else c.enqueue(bytes.subarray(i,++i));}});assert.equal((await post(tiny)).status,200);assert.equal(calls[0][2],body);assert.equal((await post(new Uint8Array([0xc3,0x28]))).status,403);assert.equal((await post(body,{'content-length':'1000001'})).status,403);assert.equal((await post(body,{'content-length':'1'})).status,403);let canceled=false;const overflow=new ReadableStream({pull(c){c.enqueue(new Uint8Array(600000));},cancel(){canceled=true;}});assert.equal((await post(overflow)).status,403);assert.equal(canceled,true);assert.equal(calls.length,1);});
test('manual page invalidation during a pending write clears private data and cannot restore it',async()=>{const f=mock();await f.init();await f.stage();const pending=f.save();f.events.pagehide();await pending;assert.equal(f.get('account').hidden,true);assert.equal(f.get('summary').textContent,'');assert.equal(f.get('revision').textContent,'');assert.equal(f.get('save').disabled,true);assert.match(f.get('status').textContent,/closed/);});
test('automatic recovery recognizes only the next matching revision and never retries a write',async()=>{
 for(const failure of ['lost-after','lost-before','rate']){
  const f=mock(),b=await createTrackingBridge(P,f.fetcher);
  f.fail(failure);
  await assert.rejects(b.run(()=>b.storage.setItem(P.key,JSON.stringify({...P.empty(),watched:['movie']}))));
  if(failure==='lost-before')f.remote(['other']);
  assert.equal(await b.refresh(),failure==='lost-after');
  assert.equal(b.state().dirty,failure!=='lost-after');
  assert.equal(b.state().mode,failure==='lost-after'?'ready':'paused');
  assert.equal(f.posts(),1);
 }
});
test('a late rate limit cannot revive an invalidated private session',async()=>{
 const f=mock();let release;
 const b=await createTrackingBridge(P,(path,o)=>o.method==='POST'?new Promise(resolve=>{release=resolve;}):f.fetcher(path,o));
 const pending=b.run(()=>b.storage.setItem(P.key,JSON.stringify({...P.empty(),watched:['movie']})));
 await new Promise(resolve=>setImmediate(resolve));b.invalidate();release(Response.json({},{status:429}));
 await assert.rejects(pending);assert.equal(b.state().mode,'denied');assert.equal(b.state().dirty,false);assert.throws(()=>b.storage.getItem(P.key));
});
test('cancelled logout and deletion keep the staged draft without a request',async()=>{
 let requests=0;
 const f=mock(()=>requests++);
 await f.init();await f.stage();
 f.get('confirmation').value='DELETE MY ACCOUNT';
 await f.get('delete').onclick();await f.get('logout').onclick();
 assert.equal(requests,0);
 assert.equal(f.get('save').disabled,false);
 await f.save();assert.equal(f.posts(),1);
});
test('logout and deletion require matching receipts and hide local data even on lost responses',async()=>{
 for(const action of ['delete','logout'])for(const mode of ['ok','wrong-session','bad','lost']){
  const calls=[];
  const f=mock((path,o,respond)=>{
   calls.push([path,o.headers['x-cine-session-context']]);
   if(mode==='lost')throw Error();
   return respond(mode==='bad'?{}:action==='delete'?{deleted:true}:{signedIn:false},200,mode==='wrong-session'?'b'.repeat(64):ctx);
  });
  await f.init();f.get('confirmation').value='DELETE MY ACCOUNT';
  await f.get(action).onclick();
  assert.deepEqual(calls,[['/account/'+action,ctx]]);
  assert.equal(f.get('account').hidden,true);
  assert.equal(f.get('summary').textContent,'');
  assert.match(f.get('status').textContent,mode==='ok'?/deleted|Signed out/:/unconfirmed/);
 }
});
test('a changed private export context immediately hides stale progress',async()=>{
 const f=mock((path,o,respond)=>respond({},200,'b'.repeat(64)));
 await f.init();await f.get('account-export').onclick();
 assert.equal(f.get('account').hidden,true);
 assert.match(f.get('status').textContent,/Session changed/);
});

import {validatePrivateExport} from '../src/private-sync-receipts.js';
test('private export rejects unrelated credentials, stale content, unexpected fields and invalid timestamps',()=>{
 const current={revision:2,backup:encode(['movie'])};
 const data={format:'cineorder-account-v1',exportedAt:6,account:{id:ctx,googleSubject:'user-1',createdAt:1},
  progress:{revision:2,changedAt:4,backup:JSON.parse(current.backup)}};
 validatePrivateExport(P,data,current);
 for(const change of [
  d=>d.token='secret',d=>d.account.email='private',d=>d.progress.backup.note='private',
  d=>d.progress.revision--,d=>d.progress.backup.watched=[],d=>d.exportedAt=2,d=>d.account.createdAt=5,
  d=>d.account.googleSubject={},d=>d.progress.changedAt=null,d=>d.account.id='bad'
 ]){
  const changed=structuredClone(data);change(changed);
  assert.throws(()=>validatePrivateExport(P,changed,current));
 }
});
test('unsupported guest fields cannot leave automatic tracking even inside a valid backup',async()=>{
 const f=mock(),b=await createTrackingBridge(P,f.fetcher);
 for(const extension of [{localNote:'private'},{cineorderCollectionsV1:{version:1,items:{list:{name:'List',ids:[],privateNote:'secret'}}}}]){
  await assert.rejects(b.run(()=>b.storage.setItem(P.key,JSON.stringify({...P.empty(),...extension}))));
  assert.equal(f.posts(),0);assert.deepEqual(P.decode(b.storage.getItem(P.key)),P.empty());
 }
});
test('the serialized account UI signs in on a separate page without touching guest data',async()=>{
 const f=mock();await f.init();assert.equal(f.get('account').hidden,false);
 const view={location:{assign(path){view.path=path;}},addEventListener(){}};
 const doc={getElementById:f.get,createElement:element,addEventListener(){}};
 const {accountClient}=await import('../src/private-account-interface.js');
 const {runInNewContext}=await import('node:vm');
 const calls=[];
 runInNewContext(accountClient,{document:doc,addEventListener(){},location:view.location,TextEncoder,TextDecoder,AbortController,setTimeout,clearTimeout,fetch:async path=>{
  calls.push(path);return Response.json({},{status:403});
 }});
 await new Promise(resolve=>setImmediate(resolve));
 f.get('login').onclick();assert.equal(view.path,'/private-signin');
 assert.deepEqual(calls,['/account/progress']);
});
