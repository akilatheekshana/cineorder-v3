import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {collectionSharingClient} from '../src/collection-sharing.js';
import source from '../src/progress-source.js';
import client from '../src/foundation-client.js';
const P=vm.runInNewContext(source);
class E{constructor(){this.events={};this.children=[];this.value='';this.files=[];this.disabled=true;this.textContent='';}addEventListener(k,f){this.events[k]=f;}replaceChildren(){this.children=[];}append(x){this.children.push(x);}}
function fixture(){
 const nodes=Object.fromEntries(['fields','summary','export','file','review','name','import','preview','status'].map(k=>[k,new E()]));
 const document={querySelector:s=>nodes[s.slice(12)],createElement:()=>new E()};
 const state=P.empty(),initial=JSON.stringify(state),store=new Map([[P.key,initial]]),writes=[];let pending,asked=0,serial=0;
 const localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>{writes.push(k);store.set(k,v);},removeItem:k=>{writes.push(k);store.delete(k);}};
 const context={document,P,localStorage,key:P.key,operation:fn=>new Promise(resolve=>{assert.equal(pending,undefined);pending=()=>{pending=undefined;try{fn();resolve(true);}catch{resolve(false);}};}),$:()=>null,paintCollections:()=>{},download:()=>{},crypto:{randomUUID:()=>String(++serial)},confirm:()=>{asked++;return true;}};
 // Execute the exact emitted production adapter and its real P.commit in a controlled lock simulation.
 context.$=s=>s==='#progress-dashboard'?{dataset:{catalogue:'[]'}}:null;
 const refresh=vm.runInNewContext(collectionSharingClient+'\npaintCollectionShare',context);
 const rows=[{id:'a',label:'A'},{id:'b',label:'B'}];refresh([],rows,state,initial,false);
 const file=id=>{const text=JSON.stringify({schema:'cineorder-shared-list-v1',ids:[id]});return {size:text.length,text:async()=>text};};
 const select=async(...files)=>{nodes.file.files=files;nodes.file.events.change();await nodes.review.events.click();};
 return {nodes,initial,store,writes,file,select,flush:()=>{assert.ok(pending);pending();},asked:()=>asked,pending:()=>!!pending};
}
test('R319 shared list changed while waiting for lock cannot write old collection or erase newer review',async()=>{
 const f=fixture(),n=f.nodes;await f.select(f.file('a'));n.name.value='First';const old=n.import.events.click();assert.ok(f.pending());
 await f.select(f.file('b'));n.name.value='Second';f.flush();await old;
 assert.equal(f.writes.length,0);assert.equal(f.store.get(P.key),f.initial);assert.equal(n.import.disabled,false);assert.equal(n.preview.children[0].textContent,'B');
 const fresh=n.import.events.click();f.flush();await fresh;assert.equal(f.asked(),2);const state=P.decode(f.store.get(P.key));assert.equal(P.collections(state).items['collection-2'].name,'Second');assert.equal(JSON.stringify(P.collections(state).items['collection-2'].ids),'["b"]');assert.equal(P.readSnapshot(f.store.get(P.recoveryKey)),f.initial);
});
test('R319 changed name, silent file replacement and multiple selections fail before writing',async()=>{
 const f=fixture(),n=f.nodes,a=f.file('a'),b=f.file('b');await f.select(a);n.name.value='Original';const old=n.import.events.click();n.name.value='Changed';f.flush();await old;assert.equal(f.writes.length,0);
 await f.select(a);n.file.files=[b];await n.import.events.click();assert.equal(f.pending(),false);assert.equal(f.asked(),1);
 await f.select(a);n.file.files=[a,b];await n.import.events.click();assert.equal(f.pending(),false);assert.equal(f.asked(),1);assert.equal(f.writes.length,0);new vm.Script(client);
});
