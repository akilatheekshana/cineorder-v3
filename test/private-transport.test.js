import test from 'node:test';
import assert from 'node:assert/strict';
import {privateTransport} from '../src/private-transport.js';
import {createTrackingBridge} from '../src/private-tracking-bridge.js';
import {createProgress} from '../src/progress-source.js';
const path='/account/progress',ctx='b'.repeat(64);
const headers={'content-type':'application/json','cache-control':'no-store','x-cine-session-context':ctx};
const tick=()=>new Promise(resolve=>setImmediate(resolve));
function fixture(send,allowed=['GET '+path,'POST '+path]){
 const timers=new Set();let hide;
 const transport=privateTransport(send,allowed,{
  addEventListener(name,fn){assert.equal(name,'pagehide');hide=fn;},
  setTimeout(fn,ms){assert.equal(ms,20000);timers.add(fn);return fn;},
  clearTimeout(fn){timers.delete(fn);}
 });
 return {transport,hide,timers,expire(){for(const fn of timers)fn();}};
}
test('only authorized routes and methods can carry a private request',async()=>{
 let calls=0;
 const f=fixture(async(p,o)=>{
  calls++;
  assert.equal(o.cache,'no-store');assert.equal(o.redirect,'error');
  assert.equal(o.credentials,'same-origin');assert.equal(o.mode,'same-origin');
  assert.equal(o.referrerPolicy,'no-referrer');
  return Response.json({revision:3},{headers});
 });
 for(const p of ['//other.invalid/account/progress','/account/delete',path+'?x=1'])await assert.rejects(f.transport(p));
 await assert.rejects(f.transport(path,{method:'DELETE'}));
 assert.equal((await (await f.transport(path,{redirect:'follow'})).json()).revision,3);
 assert.equal(calls,1);assert.equal(f.timers.size,0);
});
test('closed page aborts simultaneous reads and writes even if the network ignores cancellation',async()=>{
 const signals=[];
 const f=fixture((p,o)=>{signals.push(o.signal);return new Promise(()=>{});});
 const reads=[f.transport(path),f.transport(path,{method:'POST'})];
 f.hide();
 for(const item of reads)await assert.rejects(item,/interrupted/);
 assert.equal(signals.length,2);assert.ok(signals.every(s=>s.aborted));
 await assert.rejects(f.transport(path));assert.equal(f.timers.size,0);
});
test('streamed response bytes, JSON type, encoding, status and caching are checked',async()=>{
 const route='/account/login/start',run=response=>fixture(()=>response,['POST '+route]).transport(route,{method:'POST'});
 const bytes=new TextEncoder().encode('{"name":"සි"}');
 const fragmented=new ReadableStream({start(c){for(const b of bytes)c.enqueue(Uint8Array.of(b));c.close();}});
 assert.equal((await (await run(new Response(fragmented,{headers}))).json()).name,'සි');
 for(const invalid of [
  new Response('{}',{headers:{...headers,'content-length':'4097'}}),
  new Response(' '.repeat(4095)+'{}',{headers}),
  new Response('{}',{headers:{...headers,'content-type':'text/html'}}),
  new Response('{}',{headers:{...headers,'cache-control':'public'}}),
  new Response(Uint8Array.of(34,255,34),{headers}),
  new Response('{}',{headers,status:202})
 ])await assert.rejects(run(invalid));
 for(const status of [403,429,503])assert.equal((await run(new Response(null,{status}))).status,status);
});
test('timeout before or after commit preserves a draft and never repeats the write',async()=>{
 const P=createProgress();
 for(const committed of [false,true]){
  let data={revision:0,backup:P.encodeBackup(P.empty())},writes=0,signal;
  const f=fixture((p,o)=>{
   if(o.method==='GET')return Response.json(data,{headers});
   writes++;signal=o.signal;
   if(!committed)return new Promise(()=>{});
   data={revision:1,backup:o.body};
   return new Response(new ReadableStream({start(c){c.enqueue(new TextEncoder().encode('{"partial":'));}}),{headers});
  });
  const b=await createTrackingBridge(P,f.transport);
  const write=b.run(()=>b.storage.setItem(P.key,JSON.stringify({...P.empty(),watched:['movie']})));
  await tick();f.expire();await assert.rejects(write,/interrupted/);
  assert.equal(signal.aborted,true);assert.equal(b.state().dirty,true);assert.equal(b.state().busy,false);
  assert.equal(await b.refresh(),committed);assert.equal(b.state().dirty,!committed);
  if(!committed)assert.deepEqual(P.parseBackup((await b.exportReview()).draft).watched,['movie']);
  assert.equal(writes,1);assert.equal(f.timers.size,0);
 }
});

import {protectSessionView} from '../src/private-session-view.js';
test('sign-out signals force a new server check in other tabs and cannot reveal progress on their own',async t=>{
 const events={},pending=[],main={},controls={},retry={};
 const doc={hidden:false,getElementById:id=>({main,'private-tracking-controls':controls,'check-session':retry})[id],
  addEventListener(k,fn){events[k]=fn;}};
 const view={...doc,BroadcastChannel,setTimeout,clearTimeout};
 let denied=0,resumed=0,resolvePeer;
 const peer=new Promise(resolve=>resolvePeer=resolve);
 protectSessionView(doc,view,(p,o)=>{
  assert.equal(p,path);assert.equal(o.method,'HEAD');assert.equal(o.headers['x-cine-session-context'],ctx);
  return new Promise(resolve=>{pending.push(resolve);if(pending.length===2)resolvePeer();});
 },()=>ctx,()=>denied++,()=>resumed++,'main');
 const cleanup=events.pagehide;
 t.after(cleanup);
 events.focus();
 const route='/account/logout';
 const sender=privateTransport(async()=>Response.json({signedIn:false},{headers}),['POST '+route],view,{},[route]);
 const listener=new BroadcastChannel('cineorder-private-session-v1');
 t.after(()=>listener.close());
 const message=new Promise(resolve=>listener.onmessage=e=>resolve(e.data));
 await sender(route,{method:'POST'});
 let timer;
 try{
  await Promise.race([peer,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('No peer check')),2000);})]);
  assert.equal(await message,'recheck');
 }finally{clearTimeout(timer);}
 pending[0](new Response(null,{status:204,headers}));await tick();
 assert.equal(main.hidden,true);assert.equal(controls.inert,true);assert.equal(resumed,0);
 pending[1](new Response(null,{status:403}));await tick();
 assert.equal(denied,1);assert.equal(resumed,0);
});
test('no channel support still requires a valid session to reveal tracking controls after focus',async()=>{
 const events={},main={},controls={},retry={};
 const view={hidden:false,getElementById:id=>({main,'private-tracking-controls':controls,'check-session':retry})[id],
  addEventListener(k,fn){events[k]=fn;}};
 let status=503;
 protectSessionView(view,view,async()=>new Response(null,{status,headers}),()=>ctx,()=>assert.fail(),()=>{},'main');
 events.focus();await tick();
 assert.equal(main.hidden,true);assert.equal(controls.hidden,true);assert.equal(retry.disabled,false);
 status=204;await retry.onclick();
 assert.equal(main.hidden,false);assert.equal(controls.hidden,false);assert.equal(controls.inert,false);
});
