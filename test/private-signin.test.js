import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {createPrivateAccountApp} from '../src/private-account-app.js';
import {setupSignIn,signInClient} from '../src/private-signin.js';
import {accountClient} from '../src/private-account-interface.js';
import worker from '../src/worker.js';
const origin='http://localhost:8787',clientId='123-fixture.apps.googleusercontent.com',nonce='a'.repeat(64);
const ctx='b'.repeat(64);
test('only the separate login document allows the provider and neither new URL is public',async()=>{
 new vm.Script(signInClient);
 new vm.Script(accountClient);
 assert.doesNotMatch(accountClient,/accounts\.google\.com|google\.accounts|login\/finish/);
 assert.doesNotMatch(signInClient,/localStorage|sessionStorage|account\/progress|account\/export/);
 const app=createPrivateAccountApp({db:{prepare(){throw Error()},batch(){throw Error()}},clientId,testEmails:['test@gmail.com'],enableLocalAcceptance:true});
 for(const path of ['/private-signin','/private-signin.js']){
  const get=(p,cookie='')=>app(new Request(origin+p,{headers:{cookie}}));
  const r=await get(path);
  assert.equal(r.status,200);assert.equal(r.headers.get('cache-control'),'no-store');
  assert.doesNotMatch(await r.text(),/account\/progress|guest-backup|id="summary"/);
  assert.equal((await get(path+'?next=https://other.invalid')).status,403);
  assert.equal((await get(path,'__Host-cineorder-user-session='+ctx)).status,403);
  assert.equal((await worker.fetch(new Request('https://cineorder.top'+path))).status,404);
 }
 const home=await app(new Request(origin));
 assert.doesNotMatch(home.headers.get('content-security-policy'),/google/);
 assert.doesNotMatch(await home.text(),/data-client=|google-button|gsi\/client/);
});
function login(receipt){
 const calls=[],events={},navigations=[],nodes={start:{},notice:{},'google-button':{replaceChildren(){}}};
 let timer,callback,loaded=0;
 const view={setTimeout(fn){timer=fn;},clearTimeout(){timer=null;},addEventListener(k,v){events[k]=v;},
  location:{replace(p){navigations.push(p);}},google:{accounts:{id:{initialize(c){callback=c.callback;},renderButton(){}}}}};
 const doc={getElementById:id=>nodes[id],querySelector:()=>({dataset:{client:clientId}}),createElement:()=>({}),head:{append(s){loaded++;s.onload();}}};
 setupSignIn(doc,view,async (path,options)=>{
  calls.push({path,options});
  return path.endsWith('start')?Response.json({nonce}):receipt();
 });
 return {calls,events,navigations,nodes,start:nodes.start.onclick,expire:()=>timer(),finish:()=>callback({credential:'synthetic'}),loaded:()=>loaded};
}
test('one explicit login, no background load, duplicate callbacks ignored, no credential in redirect',async()=>{
 const f=login(()=>Response.json({signedIn:true},{headers:{'x-cine-session-context':ctx}}));
 assert.equal(f.loaded(),0);assert.equal(f.calls.length,0);
 await Promise.all([f.start(),f.start()]);assert.equal(f.loaded(),1);
 await Promise.all([f.finish(),f.finish()]);
 assert.deepEqual(f.navigations,['/']);
 assert.deepEqual(f.calls.map(x=>x.path),['/account/login/start','/account/login/finish']);
 for(const {options} of f.calls){
  assert.equal(options.redirect,'error');assert.equal(options.credentials,'same-origin');assert.equal(options.cache,'no-store');
 }
});
test('expired prompts and closed pages never submit late credentials',async()=>{
 for(const reason of ['expire','close']){
  const f=login(()=>Response.json({}));await f.start();
  if(reason==='expire')f.expire();else f.events.pagehide();
  await f.finish();assert.equal(f.calls.length,1);assert.deepEqual(f.navigations,[]);
 }
});
test('unconfirmed sign-in cannot navigate or retry automatically',async()=>{
 for(const receipt of [()=>Response.json({signedIn:true}),()=>Response.json({signedIn:false},{headers:{'x-cine-session-context':ctx}}),()=>{throw Error();}]){
  const f=login(receipt);await f.start();await f.finish();await f.start();
  assert.deepEqual(f.navigations,[]);assert.equal(f.calls.length,2);assert.match(f.nodes.notice.textContent,/could not be confirmed/);
 }
});

import {protectSessionView} from '../src/private-session-view.js';
import {hostedRequestBucket} from '../src/private-hosted-budget.js';
import {isolatedUserAccountHttp} from '../src/user-account-http.js';
test('session probe uses the shared read budget and discloses no progress, even on failure',async()=>{
 const cookie='__Host-cineorder-user-session='+'f'.repeat(64);
 let mode='active',reads=0,checks=0;
 const api=isolatedUserAccountHttp({
  async readProgress(){reads++;return {revision:1};},
  async sessionActive(){checks++;if(mode==='offline')throw Error();return mode==='active';}
 },origin,{localAcceptance:true});
 const init=await api(new Request(origin+'/account/progress',{headers:{cookie}}));
 const context=init.headers.get('x-cine-session-context');
 for(const [key,scenario,status] of [['','active',403],[ctx,'active',403],[context,'active',204],[context,'offline',503],[context,'expired',403]]){
  mode=scenario;
  const req=new Request(origin+'/account/progress',{method:'HEAD',headers:{cookie,'x-cine-session-context':key}});
  assert.equal(hostedRequestBucket(req),'read');
  const r=await api(req);assert.equal(r.status,status);
  assert.equal(r.body,null);assert.equal(r.headers.get('cache-control'),'no-store');
  assert.equal(r.headers.get('x-cine-session-context'),status===204?context:null);
 }
 assert.equal(reads,1);assert.equal(checks,3);
});
function curtain(){
 const events={},content={},button={},pending=[];
 let denied=0,resumed=0;
 const doc={hidden:false,addEventListener(k,v){events[k]=v;},getElementById:id=>id==='check-session'?button:content};
 protectSessionView(doc,doc,(url,options)=>new Promise(resolve=>pending.push({url,options,resolve})),()=>ctx,()=>denied++,()=>resumed++);
 return {events,content,button,pending,counts:()=>[denied,resumed],visible(v){doc.hidden=!v;events.visibilitychange();}};
}
const probe=(status,key=ctx)=>new Response(null,{status,headers:{'x-cine-session-context':key}});
const tick=()=>new Promise(resolve=>setImmediate(resolve));
test('temporary errors keep content hidden and permit a matching recovery without reading a backup',async()=>{
 const f=curtain();f.visible(false);assert.equal(f.content.hidden,true);
 f.visible(true);f.events.focus();assert.equal(f.pending.length,1);
 const {options,resolve}=f.pending[0];assert.equal(options.method,'HEAD');assert.equal(options.headers['x-cine-session-context'],ctx);
 resolve(probe(503));await tick();assert.equal(f.content.inert,true);assert.equal(f.button.disabled,false);
 const retry=f.button.onclick();f.pending[1].resolve(probe(204));await retry;
 assert.equal(f.content.hidden,false);assert.deepEqual(f.counts(),[0,1]);
});
test('old and late session replies cannot reveal a hidden or signed-out page',async()=>{
 for(const bad of [probe(403),probe(204,nonce)]){
  const f=curtain();f.visible(false);f.visible(true);f.visible(false);f.visible(true);
  f.pending[0].resolve(probe(204));await tick();assert.equal(f.content.hidden,true);
  f.pending[1].resolve(bad);await tick();assert.deepEqual(f.counts(),[1,0]);
  f.events.focus();assert.equal(f.pending.length,2);assert.equal(f.content.hidden,true);
 }
 const f=curtain();f.visible(false);f.visible(true);f.events.pagehide();
 f.pending[0].resolve(probe(204));await tick();assert.equal(f.content.hidden,true);assert.deepEqual(f.counts(),[0,0]);
});
