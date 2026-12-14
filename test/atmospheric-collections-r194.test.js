import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import progress from '../src/progress-source.js';
import client from '../src/foundation-client.js';
import {renderRoute} from '../src/site.js';
const P=vm.runInNewContext(progress),plain=x=>JSON.parse(JSON.stringify(x));
const fixture={watched:['a'],saved:['world'],orders:{world:'release'},extension:{keep:true}};
const create=(v,id='one',name='Film night')=>P.collectionChange(v,id,'create',name);
const add=(v,id='one',title='a')=>P.collectionChange(v,id,'add',title);
const storage=raw=>{const map=new Map([[P.key,raw]]);return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};};
test('create, rename, add, remove and delete are reversible, distinct from progress and do not mutate inputs',()=>{
 const a=create(fixture),b=add(a),c=P.collectionChange(b,'one','rename','Favorites'),d=P.collectionChange(c,'one','remove','a'),e=P.collectionChange(d,'one','delete');
 assert.deepEqual(plain(P.collections(a).items.one),{name:'Film night',ids:[]});assert.deepEqual(plain(P.collections(b).items.one),{name:'Film night',ids:['a']});assert.equal(P.collections(c).items.one.name,'Favorites');assert.equal(P.collections(d).items.one.ids.length,0);assert.equal(Object.keys(P.collections(e).items).length,0);
 for(const v of [a,b,c,d,e]){assert.deepEqual(plain(v.watched),fixture.watched);assert.deepEqual(plain(v.saved),fixture.saved);assert.deepEqual(plain(v.orders),fixture.orders);assert.deepEqual(plain(v.extension),fixture.extension);}
 assert.deepEqual(plain(P.parseBackup(P.encodeBackup(fixture))),fixture);
});
test('collection backup round trip preserves unavailable IDs and merge retains current same-ID list',()=>{
 const a=add(create(fixture),'one','future-42'),b=add(create(create(P.empty(),'one','Incoming'),'two','New'),'two','b');
 assert.deepEqual(plain(P.parseBackup(P.encodeBackup(a))),plain(a));const merged=P.merge(a,b);assert.deepEqual(plain(P.collections(merged).items),{one:{name:'Film night',ids:['future-42']},two:{name:'New',ids:['b']}});assert.deepEqual(plain(a.watched),['a']);
});
test('invalid, duplicate and oversize lists fail without discarding existing progress',()=>{
 const a=add(create(fixture));for(const name of ['', 'x'.repeat(81),'bad\nname','\ud800',' x '])assert.throws(()=>create(a,'two',name));assert.throws(()=>create(a));assert.throws(()=>add(a));assert.throws(()=>P.collectionChange(a,'missing','delete'));assert.throws(()=>create(a,'constructor','Unsafe'));
 for(const bad of [{version:2,items:{}},{version:1,items:{one:{name:'x',ids:['a','a']}}},{version:1,items:{one:{name:'x',ids:[1]}}},{version:1,items:Object.fromEntries(Array.from({length:51},(_,i)=>['c'+i,{name:'x',ids:[]}]))}])assert.throws(()=>P.decode(JSON.stringify({...fixture,cineorderCollectionsV1:bad})));
 const large={...fixture,cineorderCollectionsV1:{version:1,items:{one:{name:'x',ids:Array.from({length:500},(_,i)=>'t'+i)}}}};assert.throws(()=>add(large,'one','new'));assert.equal(P.collections(a).items.one.ids.length,1);
});
test('collection removal and delete use existing recovery and stale-save protections',()=>{
 const a=add(create(fixture)),raw=JSON.stringify(a),s=storage(raw),next=P.collectionChange(a,'one','delete');P.commit(s,raw,next,{bulk:true});assert.equal(P.readSnapshot(s.getItem(P.recoveryKey)),raw);assert.deepEqual(plain(P.collections(P.decode(P.readSnapshot(s.getItem(P.recoveryKey)))).items.one),{name:'Film night',ids:['a']});assert.throws(()=>P.commit(s,raw,a,{bulk:true}));assert.equal(Object.keys(P.collections(P.decode(s.getItem(P.key))).items).length,0);
});
test('watchlist, privacy and data vault expose private lists and backup warnings without enabling indexing',()=>{
 const html=renderRoute('/watchlist').html;for(const id of ['collections-heading','collection-select','collection-name','collection-create','collection-rename','collection-delete','collection-add-select','collection-add','collection-remove-select','collection-remove','collection-items','collection-feedback'])assert.equal(html.split('id="'+id+'"').length,2);assert.match(html,/nothing is shared publicly/);assert.match(html,/noindex,nofollow/);assert.match(renderRoute('/data-vault').html,/collections with the same ID/);assert.match(renderRoute('/data-vault').html,/Reset warning:[\s\S]*personal collections/);assert.match(renderRoute('/privacy.html').html,/personal collections/);assert.ok(client.includes('function paintCollections('));assert.ok(!client.includes('__COLLECTIONS__'));new vm.Script(client);
});
test('browser collection controls save locally, preserve unknown members, refresh across tabs and fail closed on corrupt state',async()=>{
 class El{constructor(dataset={}){this.dataset=dataset;this.listeners={};this.children=[];this.value='';this.disabled=false;this.textContent='';}addEventListener(k,f){this.listeners[k]=f;}setAttribute(){}replaceChildren(){this.children=[];}append(...nodes){this.children.push(...nodes);}}
 const rows=[{id:'a',guide:'world',label:'A',universe:'World',kind:'Film',runtime:100,episodes:[]},{id:'b',guide:'world',label:'B',universe:'World',kind:'Film',runtime:90,episodes:[]}];
 const ids=Object.fromEntries(['personal-list','continue-list','recent-list','personal-summary','runtime-summary','tracking-filter','global-storage-note','collection-select','collection-name','collection-create','collection-rename','collection-delete','collection-add-select','collection-add','collection-remove-select','collection-remove','collection-items','collection-count','collection-feedback'].map(k=>['#'+k,new El()]));ids['#progress-dashboard']=new El({catalogue:JSON.stringify(rows)});ids['#tracking-filter'].value='all';
 const s=storage(JSON.stringify(fixture)),events={},document={querySelector:k=>ids[k]||null,querySelectorAll:()=>[],createElement:()=>new El(),documentElement:{dataset:{}}};
 vm.runInNewContext(client,{document,localStorage:s,navigator:{},window:{addEventListener:(k,f)=>events[k]=f},URL,matchMedia:()=>({matches:false}),confirm:()=>true,crypto:{randomUUID:()=> '12345678-1234-4234-8234-123456789abc'}});
 const id='collection-12345678-1234-4234-8234-123456789abc';ids['#collection-name'].value='<b>Private list</b>';await ids['#collection-create'].listeners.click();assert.equal(P.collections(P.decode(s.getItem(P.key))).items[id].name,'<b>Private list</b>');assert.equal(ids['#collection-select'].value,id);
 ids['#collection-add-select'].value='b';await ids['#collection-add'].listeners.click();assert.deepEqual(plain(P.collections(P.decode(s.getItem(P.key))).items[id].ids),['b']);assert.equal(ids['#collection-items'].children[0].children[0].href,'/title/b');
 s.setItem(P.key,JSON.stringify(P.collectionChange(P.decode(s.getItem(P.key)),id,'add','unknown-1')));events.storage({key:P.key});assert.match(ids['#collection-items'].children[1].textContent,/unknown-1/);
 ids['#collection-remove-select'].value='unknown-1';await ids['#collection-remove'].listeners.click();assert.deepEqual(plain(P.collections(P.decode(s.getItem(P.key))).items[id].ids),['b']);assert.ok(s.getItem(P.recoveryKey));
 await ids['#collection-delete'].listeners.click();assert.equal(Object.keys(P.collections(P.decode(s.getItem(P.key))).items).length,0);assert.deepEqual(plain(P.decode(s.getItem(P.key)).watched),['a']);s.setItem(P.key,'{broken');events.storage({key:P.key});assert.equal(ids['#collection-create'].disabled,true);assert.equal(s.getItem(P.key),'{broken');
});
