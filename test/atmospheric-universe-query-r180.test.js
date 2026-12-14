import test from 'node:test';
import assert from 'node:assert/strict';
import {catalogueNameQuery,catalogueLayoutHref,filterUniverses,sortUniverses} from '../src/catalogue-discovery.js';
const fixtures=Object.freeze([Object.freeze({id:'star-wars',name:'Star Wars',entries:[]}),Object.freeze({id:'test',name:'Café Cinema',entries:[]})]);
test('R180 malformed UTF-16 is safely normalized before generating links',()=>{
 for(const malformed of ['\ud800','\udfff','Star\ud800 Wars','\udfff\ud800']){
  const q=catalogueNameQuery(malformed);assert.equal(q.isWellFormed(),true);
  const url=new URL(catalogueLayoutHref('list','size',malformed),'https://test.invalid');
  assert.equal(url.searchParams.get('name'),q);assert.equal(url.searchParams.get('mode'),'list');assert.equal(url.searchParams.get('sort'),'size');
 }
});
test('R180 preserves valid Unicode and 120-code-point bound',()=>{
 const q='😀'.repeat(119)+'é';assert.equal(catalogueNameQuery(q+'x'),q);assert.equal(Array.from(q).length,120);
 assert.equal(new URL(catalogueLayoutHref('grid','default',q),'https://test.invalid').searchParams.get('name'),q);
 assert.equal(catalogueNameQuery('  Star \t Wars  '),'Star Wars');
 assert.equal(catalogueNameQuery(null),'');
});
test('R180 catalogue search and sort retain original fixture identity',()=>{
 assert.deepEqual(filterUniverses(fixtures,'WARS star'),[fixtures[0]]);
 assert.deepEqual(filterUniverses(fixtures,'Cafe\u0301'),[fixtures[1]]);
 assert.deepEqual(filterUniverses(fixtures,'\ud800'),[]);
 assert.deepEqual(sortUniverses(fixtures,'name'),[fixtures[1],fixtures[0]]);
 assert.equal(fixtures[0].id,'star-wars');
});
