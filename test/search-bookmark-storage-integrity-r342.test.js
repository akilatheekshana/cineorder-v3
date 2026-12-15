import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {searchBookmarkModel,setupSearchBookmarks} from '../src/search-bookmarks.js';
import client from '../src/foundation-client.js';
const model=searchBookmarkModel();
const damaged=['{"version":2,"version":1,"items":[]}',String.raw`{"version":1,"items":[],"\u0069tems":[]}`,'{"version":1,"items":[{"q":"old","q":"new"}]}',String.raw`{"version":1,"items":[{"q":"old","\u0071":"new"}]}`,'{"version":1,"items":[{"q":{"nested":true},"q":"new"}]}'];
test('R342 exact saved-search storage rejects duplicate envelope and filter keys, preserving legitimate quoted punctuation',()=>{
 for(const raw of damaged)assert.throws(()=>model.decode(raw),/Ambiguous saved search keys/);
 const valid=[{q:'A: "quoted" \\ : {x}',language:'English',type:'film'}];assert.deepEqual(model.decode(model.encode(valid)),valid);assert.deepEqual(model.decode('{ "items": [], "version": 1 }'),[]);assert.deepEqual(model.decode(null),[]);new vm.Script(client);
});
test('R342 damaged tab storage is not replaced by save; explicit clear is required',()=>{
 const make=()=>({disabled:true,children:[],dataset:{},textContent:'',listeners:{},addEventListener(k,f){this.listeners[k]=f;},replaceChildren(){this.children=[];},append(x){this.children.push(x);}});
 const panel=make();panel.dataset.search='{"q":"New search"}';const nodes=new Map([['#search-bookmarks',panel],...['save','clear','status','list'].map(k=>['#search-bookmarks-'+k,make()])]);const get=k=>nodes.get('#search-bookmarks-'+k);let raw=damaged[2],writes=0,removals=0;
 const store={getItem:()=>raw,setItem(k,v){assert.equal(k,model.key);writes++;raw=v;},removeItem(k){assert.equal(k,model.key);removals++;raw=null;}};
 setupSearchBookmarks({querySelector:k=>nodes.get(k),createElement:make},()=>store,model);assert.equal(get('save').disabled,true);assert.match(get('status').textContent,/invalid/);get('save').listeners.click();assert.equal(raw,damaged[2]);assert.equal(writes,0);assert.equal(removals,0);
 get('clear').listeners.click();assert.equal(removals,1);assert.equal(get('save').disabled,false);get('save').listeners.click();assert.equal(writes,1);assert.deepEqual(model.decode(raw),[{q:'New search'}]);
});
