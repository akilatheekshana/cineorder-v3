import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import client from '../src/foundation-client.js';
import progress from '../src/progress-source.js';
const P=vm.runInNewContext(progress);
class E{constructor(){this.listeners={};this.dataset={};this.disabled=false;this.textContent='';this.value='';this.files=[];}addEventListener(k,f){this.listeners[k]=f;}setAttribute(){}focus(){}}
function fixture(){
 const ids=['vault-summary','recovery-summary','import-preview','import-file','merge-progress','replace-progress','global-storage-note','import-impact','import-merge-impact','import-replace-impact'];
 const nodes=Object.fromEntries(ids.map(k=>['#'+k,new E()]));const original=JSON.stringify({watched:['old'],saved:[],orders:{}}),store=new Map([[P.key,original]]),writes=[];let pending=null,confirmations=0;
 const document={querySelector:k=>nodes[k]||null,querySelectorAll:()=>[],documentElement:{dataset:{}}};
 const localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>{writes.push(k);store.set(k,v);},removeItem:k=>{writes.push(k);store.delete(k);}};
 const navigator={locks:{request:(name,fn)=>new Promise((resolve,reject)=>{assert.equal(name,'cineorder-progress-write');assert.equal(pending,null);pending=()=>{pending=null;try{resolve(fn());}catch(e){reject(e);}};})}};
 vm.runInNewContext(client,{document,localStorage,navigator,window:{addEventListener(){}},URL,matchMedia:()=>({matches:false}),confirm:()=>{confirmations++;return true;}});
 const file=id=>{const text=P.encodeBackup({watched:[id],saved:[],orders:{}});return {size:text.length,text:async()=>text};};
 const select=async(...files)=>{nodes['#import-file'].files=files;await nodes['#import-file'].listeners.change({target:nodes['#import-file']});};
 const flush=async()=>{assert.ok(pending);pending();await new Promise(resolve=>setImmediate(resolve));};
 return {nodes,original,store,writes,file,select,flush,confirmations:()=>confirmations,pending:()=>!!pending};
}
test('R318 selection changed during lock wait cannot commit stale reviewed backup; newly reviewed file is preserved',async()=>{
 const f=fixture(),a=f.file('first'),b=f.file('second');await f.select(a);assert.equal(f.nodes['#replace-progress'].disabled,false);
 f.nodes['#replace-progress'].listeners.click();assert.ok(f.pending());assert.equal(f.confirmations(),1);await f.select(b);await f.flush();
 assert.equal(f.writes.length,0);assert.equal(f.store.get(P.key),f.original);assert.equal(f.nodes['#replace-progress'].disabled,false);
 f.nodes['#replace-progress'].listeners.click();await f.flush();assert.equal(f.confirmations(),2);assert.deepEqual(JSON.parse(f.store.get(P.key)).watched,['second']);assert.equal(P.readSnapshot(f.store.get(P.recoveryKey)),f.original);
});
test('R318 changed selection without event and multiple selected files fail closed before any confirmation',async()=>{
 const f=fixture(),a=f.file('first'),b=f.file('second');await f.select(a);f.nodes['#import-file'].files=[b];f.nodes['#merge-progress'].listeners.click();assert.equal(f.confirmations(),0);assert.equal(f.pending(),false);assert.equal(f.writes.length,0);
 await f.select(a,b);assert.equal(f.nodes['#replace-progress'].disabled,true);f.nodes['#replace-progress'].listeners.click();assert.equal(f.confirmations(),0);assert.equal(f.writes.length,0);
});
