import test from 'node:test';
import assert from 'node:assert/strict';
import {recordDiscoveryFilters,searchCatalogue} from '../src/search.js';
import {titles,renderRoute} from '../src/site.js';
import {episodes} from '../src/editorial.js';
import worker from '../src/worker.js';
test('R344 related discovery filters use recorded years and individual runtimes without season or episode inference',()=>{
 const all=new Map(searchCatalogue('').map(r=>[r.id,r])),cached=new Map();let years=0,runtimes=0;
 for(const [kind,records] of [['title',titles.map(t=>t.e)],['episode',episodes]])for(const record of records){
  const row=all.get(record.id),filters=recordDiscoveryFilters(record.id),html=renderRoute('/'+kind+'/'+record.id).html;
  assert.equal(filters.some(f=>f.href.includes('year=')),Number.isInteger(row.year));assert.equal(filters.some(f=>f.href.includes('runtime=')),Number.isInteger(row.runtime));
  for(const f of filters){assert.ok(html.includes('href="'+f.href.replaceAll('&','&amp;')+'"'),record.id);const q=Object.fromEntries(new URL(f.href,'https://staging.invalid').searchParams);if(!cached.has(f.href))cached.set(f.href,new Set(searchCatalogue('',q).map(r=>r.id)));assert.ok(cached.get(f.href).has(record.id));if(q.year)years++;else{assert.equal(q.type,row.type);runtimes++;}}
 }
 assert.ok(years>300);assert.ok(runtimes>300);assert.deepEqual(recordDiscoveryFilters('not-a-record'),[]);assert.deepEqual(recordDiscoveryFilters('star-wars'),[]);
});
test('R344 related filter links preserve preview restrictions and exact query scope',async()=>{
 const filters=recordDiscoveryFilters('star-wars-1');assert.equal(filters.length,2);
 for(const f of filters){const response=await worker.fetch(new Request('https://staging.invalid'+f.href));assert.equal(response.status,200);assert.equal(response.headers.get('X-Robots-Tag'),'noindex, nofollow');assert.equal(response.headers.get('Cache-Control'),'no-store');const html=await response.text();assert.match(html,/name="type"/);assert.doesNotMatch(html,/rel="canonical"|application\/ld\+json/);}
});
