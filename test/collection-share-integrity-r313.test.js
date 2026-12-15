import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {collectionShareModel,setupCollectionSharing} from '../src/collection-sharing.js';
import source from '../src/progress-source.js';
import client from '../src/foundation-client.js';
const model=collectionShareModel(),schema='cineorder-shared-list-v1';
const good=JSON.stringify({schema,ids:['b','a']});
const bad=[
 '{"schema":"wrong","schema":"'+schema+'","ids":["a"]}',
 '{"schema":"'+schema+'","ids":["b"],"ids":["a"]}',
 String.raw`{"schema":"cineorder-shared-list-v1","ids":["b"],"\u0069ds":["a"]}`,
 String.raw`{"schema":"wrong","\u0073chema":"cineorder-shared-list-v1","ids":["a"]}`,
 '{"schema":"'+schema+'","ids":{"hidden":{"other":1}},"ids":["a"]}',
 '{"schema":"'+schema+'","ids":["a"],"ids":["a"]}'
];
test('R313 share parser rejects ambiguous object members including escaped and overwritten keys',()=>{
 for(const text of bad)assert.throws(()=>model.parse(text),/Ambiguous shared list object keys/);
 for(const text of ['null','[]','{"schema":"'+schema+'"}','{"schema":"'+schema+'","ids":["a"],"extra":true}'])assert.throws(()=>model.parse(text),/Invalid shared list/);
});
test('R313 standard, reordered and escaped unique share members preserve listed order',()=>{
 for(const text of [good,' { "ids" : [ "b", "a" ], "schema" : "'+schema+'" } ',String.raw`{"\u0073chema":"cineorder-shared-list-v1","\u0069ds":["\u0062","a"]}`])assert.deepEqual(model.parse(text),['b','a']);
 const rows=[{id:'a',label:'A'},{id:'b',label:'B'}];assert.deepEqual(model.parse(model.exportList(['b','a'],rows).text),['b','a']);new vm.Script(client);
});
test('R313 ambiguous file clears a previously reviewed draft and cannot write progress',async()=>{
 class E{constructor(){this.events={};this.children=[];this.value='';this.files=[];this.disabled=true;this.textContent='';}addEventListener(k,f){this.events[k]=f;}replaceChildren(){this.children=[];}append(x){this.children.push(x);}}
 const P=vm.runInNewContext(source),nodes=Object.fromEntries(['fields','summary','export','file','review','name','import','preview','status'].map(k=>[k,new E()])),doc={querySelector:s=>nodes[s.slice(12)],createElement:()=>new E()},state=P.empty(),raw=JSON.stringify(state);let writes=0,asked=0;
 const refresh=setupCollectionSharing(doc,P,()=>raw,async()=>{writes++;return true;},()=>{},()=> 'new',()=>{asked++;return true;},model);
 refresh([], [{id:'a',label:'A'},{id:'b',label:'B'}],state,raw,false);
 nodes.file.files=[{size:good.length,text:async()=>good}];await nodes.review.events.click();assert.equal(nodes.import.disabled,false);
 nodes.file.files=[{size:bad[2].length,text:async()=>bad[2]}];await nodes.review.events.click();assert.equal(nodes.import.disabled,true);assert.equal(nodes.preview.children.length,0);assert.match(nodes.status.textContent,/Ambiguous/);await nodes.import.events.click();assert.equal(writes,0);assert.equal(asked,0);
});
